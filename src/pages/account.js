// Akun & Sinkronisasi: login Google, masuk/daftar dengan email, lupa password, status sinkronisasi.
import { cloudEnabled, currentUser, signInGoogle, signInEmail, signUpEmail, resetPassword, updatePassword, signOut, friendlyError } from '../cloud.js';
import { defaultState } from '../engine/store.js';
import { miuEl } from '../ui/art.js';
import { esc, on, toast, confirmBox, fmtDate } from '../ui/dom.js';

const GOOGLE = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>`;

export function render(root, { app, params }) {
  let tab = params.q.tab || 'masuk';
  const busy = (form, b) => form.querySelectorAll('button, input').forEach((x) => (x.disabled = b));
  const msg = (t, kind = 'info') => { const el = root.querySelector('[data-msg]'); if (el) el.innerHTML = t ? `<div class="feedback ${kind === 'err' ? 'no' : kind === 'ok' ? 'ok' : 'info'}" style="margin-top:12px">${t}</div>` : ''; };

  const draw = () => {
    const u = currentUser();
    const C = app.cloud || {};
    if (!cloudEnabled()) {
      root.innerHTML = `<div class="card parch" style="max-width:760px;margin:0 auto"><div class="mentor">${miuEl('thinking', app.acc())}<div class="speech">
        <h2 style="margin:0">Mode tamu aktif</h2><p>Login cloud belum dikonfigurasi di situs ini, jadi progres hanya tersimpan di peramban ini. Semua fitur belajar tetap berjalan penuh.</p>
        <p class="small"><b>Untuk admin situs:</b> isi <code>SUPABASE_URL</code> dan <code>SUPABASE_KEY</code> di <code>src/config.js</code>, jalankan <code>supabase/schema.sql</code>, lalu ikuti <code>docs/SUPABASE.md</code>.</p></div></div>
        <div class="row" style="justify-content:flex-end"><a class="btn" href="#/settings">Ekspor/impor progres</a></div></div>`;
      return;
    }
    if (C.recovery && u) {
      root.innerHTML = `<div class="card parch" style="max-width:520px;margin:0 auto"><h2>🔑 Buat password baru</h2>
        <form id="f-new" class="stack"><label class="ctrl"><span class="small"><b>Password baru (min. 8 karakter)</b></span><input class="input" type="password" name="pw" minlength="8" required autocomplete="new-password"></label>
        <button class="btn primary">Simpan password</button><div data-msg></div></form></div>`;
      root.querySelector('#f-new').addEventListener('submit', async (e) => {
        e.preventDefault(); const f = e.target; busy(f, true);
        try { await updatePassword(f.elements.namedItem('pw').value); app.cloud.recovery = false; toast('✔ Password diperbarui'); draw(); } catch (err) { msg(esc(friendlyError(err)), 'err'); busy(f, false); }
      });
      return;
    }
    if (u) {
      const name = u.user_metadata?.full_name || u.user_metadata?.name || u.email;
      const prov = (u.app_metadata?.providers || [u.app_metadata?.provider]).filter(Boolean).join(', ');
      const st = { idle: 'Siap', pending: 'Menunggu menyimpan…', saving: 'Menyimpan…', syncing: 'Menyinkronkan…', saved: 'Tersimpan', error: 'Gagal' }[C.status] || C.status;
      root.innerHTML = `<div class="card parch" style="max-width:760px;margin:0 auto"><div class="mentor">${miuEl('happy', app.acc())}<div class="speech">
        <h2 style="margin:0">Ahoy, ${esc(name)}!</h2><p class="small" style="margin:4px 0 0">${esc(u.email || '')} · masuk via ${esc(prov || 'email')}</p></div></div>
        <dl class="kv" style="margin-top:14px"><dt>Sinkronisasi</dt><dd>${esc(st)}${C.syncedAt ? ` · terakhir ${fmtDate(C.syncedAt)} ${new Date(C.syncedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : ''}${C.error ? `<br><span style="color:#a2331d">${esc(C.error)}</span>` : ''}</dd>
        <dt>Cara kerja</dt><dd>Progres disimpan otomatis ke akunmu beberapa detik setelah berubah, sehingga bisa dilanjutkan di perangkat lain. Data hanya bisa dibaca oleh akunmu sendiri (Row Level Security).</dd></dl>
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" id="sync">🔄 Sinkronkan sekarang</button><button class="btn" id="out">Keluar</button><button class="btn coral" id="outwipe" title="Disarankan di komputer bersama">Keluar & hapus data di perangkat ini</button></div><p class="small muted" style="margin-top:10px"><a href="privacy.html">Kebijakan Privasi</a></p></div>`;
      root.querySelector('#sync').addEventListener('click', async () => { await app.syncNow?.(); draw(); });
      root.querySelector('#out').addEventListener('click', async () => { await signOut(); toast('Kamu sudah keluar. Progres tetap ada di perangkat ini.'); draw(); });
      root.querySelector('#outwipe').addEventListener('click', async () => {
        if (!(await confirmBox('Keluar dan hapus progres di peramban ini? Progres di akunmu tetap aman di cloud.', 'Keluar & hapus'))) return;
        await signOut(); app.store.replace(defaultState(), { sync: true }); app.refreshTop(); toast('Keluar. Data lokal dihapus.'); draw();
      });
      return;
    }
    root.innerHTML = `<div class="card parch" style="max-width:520px;margin:0 auto">
      <div style="text-align:center"><div style="width:110px;margin:0 auto">${miuEl('happy', app.acc())}</div><h2 style="margin:6px 0 2px">Masuk ke Calculus Odyssey</h2><p class="small muted">Simpan progres di akun agar bisa lanjut dari HP maupun laptop.</p></div>
      <button class="btn lg" id="google" style="width:100%;background:#fff;color:#1f1f1f;border-color:#dadce0">${GOOGLE} Lanjutkan dengan Google</button>
      <div class="row" style="margin:14px 0;gap:8px"><hr class="soft" style="flex:1;margin:0"><span class="small muted">atau dengan email</span><hr class="soft" style="flex:1;margin:0"></div>
      <div class="seg" style="width:100%;display:flex"><button style="flex:1" data-tab="masuk" class="${tab === 'masuk' ? 'on' : ''}">Masuk</button><button style="flex:1" data-tab="daftar" class="${tab === 'daftar' ? 'on' : ''}">Daftar</button><button style="flex:1" data-tab="lupa" class="${tab === 'lupa' ? 'on' : ''}">Lupa password</button></div>
      <form id="f-auth" class="stack" style="margin-top:12px" novalidate>
        ${tab === 'daftar' ? '<label class="ctrl"><span class="small"><b>Nama panggilan</b></span><input class="input" name="name" autocomplete="nickname" required maxlength="40"></label>' : ''}
        <label class="ctrl"><span class="small"><b>Email</b></span><input class="input" type="email" name="email" autocomplete="email" required></label>
        ${tab !== 'lupa' ? `<label class="ctrl"><span class="small"><b>Password</b>${tab === 'daftar' ? ' (min. 8 karakter)' : ''}</span><input class="input" type="password" name="pw" minlength="8" required autocomplete="${tab === 'daftar' ? 'new-password' : 'current-password'}"></label>` : ''}
        <button class="btn primary" style="width:100%">${tab === 'masuk' ? 'Masuk' : tab === 'daftar' ? 'Buat akun' : 'Kirim tautan reset'}</button>
        <div data-msg></div>
      </form>
      <p class="small muted" style="text-align:center;margin-top:12px">Tidak wajib: kamu tetap bisa belajar sebagai tamu. <a href="#/dashboard">Lanjut tanpa akun</a></p></div>`;
    if (params.q.err) msg(esc(decodeURIComponent(params.q.err)), 'err');
  };

  on(root, 'click', '[data-tab]', (e, b) => { e.preventDefault(); tab = b.dataset.tab; draw(); });
  on(root, 'click', '#google', async (e, b) => { b.disabled = true; try { await signInGoogle(); } catch (err) { msg(esc(friendlyError(err)), 'err'); b.disabled = false; } });
  on(root, 'submit', '#f-auth', async (e, f) => {
    e.preventDefault();
    const el = (n) => f.elements.namedItem(n);
    const email = el('email').value.trim(), pw = el('pw')?.value || '', name = el('name')?.value.trim() || '';
    if (!/^\S+@\S+\.\S+$/.test(email)) return msg('Format email belum benar.', 'err');
    if (tab !== 'lupa' && pw.length < 8) return msg('Password minimal 8 karakter.', 'err');
    if (tab === 'daftar' && !name) return msg('Isi nama panggilan dulu.', 'err');
    busy(f, true); msg('Memproses…');
    try {
      if (tab === 'masuk') { await signInEmail(email, pw); toast('⚓ Berhasil masuk'); }
      else if (tab === 'daftar') {
        const r = await signUpEmail(email, pw, name);
        if (r.needsConfirm) { msg(`📧 Akun dibuat! Buka email <b>${esc(email)}</b> dan klik tautan konfirmasi (cek juga folder spam), lalu kamu akan otomatis masuk.`, 'ok'); busy(f, false); return; }
      } else { await resetPassword(email); msg('📧 Jika email terdaftar, tautan reset password sudah dikirim.', 'ok'); busy(f, false); return; }
      draw();
    } catch (err) { msg(esc(friendlyError(err)), 'err'); busy(f, false); }
  });
  app.onCloud = () => { if (location.hash.startsWith('#/akun')) draw(); };
  if (params.q.welcome && currentUser()) toast('⚓ Berhasil masuk. Selamat datang!');
  draw();
  return () => { app.onCloud = null; };
}
