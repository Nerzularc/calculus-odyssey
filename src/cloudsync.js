// Penghubung UI ↔ cloud: rekonsiliasi saat masuk, penyimpanan otomatis tertunda, dan pilihan bila data bentrok.
import { cloudEnabled, onAuth, currentUser, pullProgress, pushProgress, pushEvents, pushCrewStats, initCloud, friendlyError } from './cloud.js';
import { pendingEvents } from './engine/telemetry.js';
import { weekStats } from './engine/crew.js';
import { decideSync, summary } from './engine/sync.js';
import { migrate, validateState, defaultState } from './engine/store.js';
import { modal, toast, esc, fmtDate } from './ui/dom.js';

export function startCloudSync(app) {
  app.cloud = { enabled: cloudEnabled(), status: 'idle', syncedAt: null, error: null, recovery: false };
  if (!cloudEnabled()) return Promise.resolve();
  let timer = null, reconciledFor = null;
  const S = app.cloud;
  const refresh = () => { app.refreshTop?.(); app.onCloud?.(); };

  async function push() {
    timer = null;
    const u = currentUser();
    if (!u || app.s.cloud?.userId !== u.id) return;
    S.status = 'saving'; refresh();
    try {
      await pushProgress(app.s);
      // Log pilot: hanya dengan persetujuan eksplisit.
      if (app.s.research?.consent) {
        const pend = pendingEvents(app.s);
        if (pend.length) {
          await pushEvents(app.s.research.pid, pend);
          const last = pend[pend.length - 1].t;
          app.store.update((s) => { s.research.sentT = last; }, { touch: false, sync: true });
        }
      }
      if (app.s.crew?.id) { try { await pushCrewStats(app.s.crew.id, weekStats(app.s)); } catch (e) { /* kru opsional; progres tetap tersimpan */ } }
      const t = Date.now();
      app.store.update((s) => { s.cloud = { userId: u.id, syncedAt: t }; }, { touch: false, sync: true });
      Object.assign(S, { status: 'saved', syncedAt: t, error: null });
    } catch (e) { Object.assign(S, { status: 'error', error: friendlyError(e) }); }
    refresh();
  }
  const schedule = () => { if (!currentUser() || app.s.cloud?.userId !== currentUser().id) return; clearTimeout(timer); timer = setTimeout(push, 4000); S.status = 'pending'; };

  function link(u) { app.store.update((s) => { s.cloud = { userId: u.id, syncedAt: Date.now() }; if (!s.profile.name) s.profile.name = (u.user_metadata?.full_name || u.user_metadata?.name || '').split(' ')[0]; }, { touch: false, sync: true }); }

  async function reconcile(u) {
    if (reconciledFor === u.id) return;
    reconciledFor = u.id;
    S.status = 'syncing'; refresh();
    try {
      const remote = await pullProgress();
      const d = decideSync(app.s, remote, u.id);
      if (d === 'push' || d === 'none') { link(u); if (d === 'push') await push(); }
      else if (d === 'pull') usePull(remote, u);
      else await ask(remote, u);
      Object.assign(S, { status: 'saved', syncedAt: Date.now(), error: null });
    } catch (e) { reconciledFor = null; Object.assign(S, { status: 'error', error: friendlyError(e) }); }
    refresh();
  }
  function usePull(remote, u) {
    if (!validateState(remote.state)) throw new Error('Data cloud tidak valid.');
    const st = migrate(remote.state);
    st.cloud = { userId: u.id, syncedAt: Date.now() };
    app.store.replace(st, { sync: true });
    toast('☁️ Progres dari akunmu dimuat.');
    app.rerender?.();
  }
  function ask(remote, u) {
    return new Promise((resolve) => {
      const L = summary(app.s), R = remote ? summary(remote.state) : null;
      const row = (t, x) => `<div class="card" style="background:rgba(255,255,255,.55)"><b>${t}</b><div class="small">${x.xp} XP · ${x.att} soal · ${x.topics} topik Cakap<br>Terakhir berubah: ${x.updatedAt ? fmtDate(x.updatedAt) : '—'}</div></div>`;
      const body = R
        ? `<h3>☁️ Ada dua versi progres</h3><p>Akun <b>${esc(u.email || '')}</b> sudah punya progres di cloud, dan perangkat ini juga punya progres yang berbeda. Pilih yang ingin dipakai (yang lain akan ditimpa).</p>
           <div class="grid g2">${row('Perangkat ini', L)}${row('Cloud (akun)', R)}</div>
           <div class="row" style="justify-content:flex-end"><button class="btn" data-local>Pakai data perangkat ini</button><button class="btn primary" data-remote>Pakai data cloud</button></div>`
        : `<h3>☁️ Akun baru</h3><p>Perangkat ini menyimpan progres milik akun lain. Apa yang ingin dilakukan untuk akun <b>${esc(u.email || '')}</b>?</p>
           <div class="grid g2">${row('Progres di perangkat ini', L)}</div>
           <div class="row" style="justify-content:flex-end"><button class="btn" data-fresh>Mulai dari nol</button><button class="btn primary" data-local>Bawa progres ini ke akun baru</button></div>`;
      const m = modal(body + '<p class="small muted">Tips: ekspor JSON dulu di Pengaturan bila ragu.</p>', { onClose: () => resolve() });
      m.el.querySelector('[data-remote]')?.addEventListener('click', () => { usePull(remote, u); m.close(); });
      m.el.querySelector('[data-fresh]')?.addEventListener('click', async () => { const st = defaultState(); st.cloud = { userId: u.id, syncedAt: Date.now() }; app.store.replace(st, { sync: true }); await push(); app.rerender?.(); m.close(); });
      m.el.querySelector('[data-local]').addEventListener('click', async () => { link(u); await push(); toast('☁️ Progres perangkat ini disimpan ke akunmu.'); m.close(); });
    });
  }

  onAuth((event, u) => {
    if (event === 'PASSWORD_RECOVERY') { S.recovery = true; location.hash = '#/akun'; }
    if (u && (event === 'SIGNED_IN' || event === 'INIT' || event === 'INITIAL_SESSION')) reconcile(u);
    if (event === 'SIGNED_OUT') { reconciledFor = null; S.status = 'idle'; }
    refresh();
  });
  app.store.subscribe((s, meta) => { if (!meta?.sync && meta?.touch !== false) schedule(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); push(); } });
  app.syncNow = async () => { reconciledFor = null; const u = currentUser(); if (u) await reconcile(u); };
  return initCloud().then((r) => { if (r.error) { S.error = r.error; toast('⚠ ' + esc(r.error), 6000); } refresh(); });
}
