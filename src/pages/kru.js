// Kru Kapal: belajar kooperatif 3–5 orang dengan target bersama mingguan, tanpa papan peringkat.
import { cloudEnabled, currentUser, myCrew, createCrew, joinCrew, leaveCrew, pushCrewStats, friendlyError } from '../cloud.js';
import { weekStats, crewGoals, isoWeek, GOAL_LABEL, PER_MEMBER, MEMBER_MIN, membersForDisplay, daysLeftInWeek } from '../engine/crew.js';
import { grantXp } from '../engine/progress.js';
import { esc, on, toast, confirmBox } from '../ui/dom.js';
import { miuEl } from '../ui/art.js';

export function render(root, { app }) {
  let data = null, busy = false, err = null;
  const intro = `<h1>⛵ Kru Kapal</h1><p class="muted">Berlayar bersama 2–4 teman. Kru punya <b>target bersama</b> setiap minggu: jumlah soal yang terjawab benar, review berjarak, dan soal uraian dari seluruh anggota. Tidak ada peringkat antaranggota; yang ditampilkan hanya kemajuan kolektif dan tanda “sudah ikut mendayung”.</p>`;

  const card = (html, mood = 'thinking') => `<div class="card parch"><div class="mentor">${miuEl(mood, app.acc())}<div class="speech">${html}</div></div></div>`;

  const draw = () => {
    if (!cloudEnabled()) { root.innerHTML = intro + card('Kru membutuhkan akun karena data dibagi antaranggota. Situs ini belum tersambung ke Supabase; pemilik situs bisa mengikuti <b>docs/SUPABASE.md</b>. Semua fitur lain tetap berjalan tanpa akun.'); return; }
    if (!currentUser()) { root.innerHTML = intro + card('Masuk akun dulu agar bisa membuat atau bergabung dengan kru.<div class="row" style="margin-top:10px"><a class="btn primary" href="#/akun">Masuk / Daftar</a></div>'); return; }
    if (busy && !data) { root.innerHTML = intro + '<div class="card">Memuat kru…</div>'; return; }
    if (err) { root.innerHTML = intro + card(`<b>Gagal memuat kru.</b><br>${esc(err)}<div class="row" style="margin-top:10px"><button class="btn" id="retry">Coba lagi</button></div>`, 'confused'); return; }
    const nick = app.s.profile.name || '';
    if (!data) {
      root.innerHTML = intro + `<div class="grid g2">
        <form class="card" id="mk"><h3 style="margin-top:0">Buat kru baru</h3>
          <label class="ctrl"><span class="small"><b>Nama kru</b></span><input class="input" name="crew" required minlength="2" maxlength="40" placeholder="Kru Kalkulus 5051"></label>
          <label class="ctrl"><span class="small"><b>Nama panggilanmu di kru</b></span><input class="input" name="nick" required maxlength="30" value="${esc(nick)}"></label>
          <button class="btn primary">⛵ Buat kru</button><p class="small muted">Kamu akan mendapat kode 6 huruf untuk dibagikan ke teman.</p></form>
        <form class="card" id="jn"><h3 style="margin-top:0">Gabung dengan kode</h3>
          <label class="ctrl"><span class="small"><b>Kode kru</b></span><input class="input mono" name="code" required pattern="[A-Za-z2-9]{6}" maxlength="6" placeholder="AB3XYZ" style="text-transform:uppercase"></label>
          <label class="ctrl"><span class="small"><b>Nama panggilanmu di kru</b></span><input class="input" name="nick" required maxlength="30" value="${esc(nick)}"></label>
          <button class="btn teal">🤝 Gabung</button><p class="small muted">Satu kru maksimal 5 orang; satu akun hanya di satu kru.</p></form></div>`;
      return;
    }
    const { crew, members, stats, me } = data;
    const wk = isoWeek();
    const G = crewGoals(members, stats, wk);
    const mineLocal = weekStats(app.s);
    root.innerHTML = intro + `<div class="card" style="margin-bottom:16px"><div class="spread"><div><div class="small muted">Kru</div><h2 style="margin:0">⛵ ${esc(crew.name)}</h2></div>
        <div style="text-align:right"><div class="small muted">Kode gabung</div><b class="mono" style="font-size:1.4rem;letter-spacing:.1em">${esc(crew.code)}</b><br><button class="btn sm" id="copy">Salin undangan</button></div></div></div>
      <div class="grid g2">
        <div class="card"><h3 style="margin-top:0">Target bersama minggu ini <span class="small muted">(${esc(wk)}, sisa ${daysLeftInWeek()} hari)</span></h3>
          ${G.goals.map((g) => `<div style="margin-bottom:10px"><div class="spread small"><span>${g.done ? '✅' : '🎯'} ${g.target} ${GOAL_LABEL[g.key]}</span><span><b>${g.have}</b>/${g.target}</span></div><div class="bar"><i style="width:${g.pct}%;background:${g.done ? 'var(--green-400)' : 'var(--teal-400)'}"></i></div></div>`).join('')}
          <p class="small muted">Target = ${Object.entries(PER_MEMBER).map(([k, v]) => `${v} ${GOAL_LABEL[k]}`).join(', ')} per anggota, dijumlahkan untuk seluruh kru.</p>
          ${G.allDone ? `<div class="notice">🎉 Semua target kru minggu ini tercapai!${app.s.awarded?.[`crew:${crew.id}:${wk}`] ? '' : ' <button class="btn sm primary" id="claim">Ambil hadiah kru (+30 XP)</button>'}</div>` : ''}</div>
        <div class="card"><h3 style="margin-top:0">Awak kapal (${members.length}/5)</h3>
          <div class="stack">${membersForDisplay(members).map((m) => `<div class="spread"><span>${m.user_id === me ? '🧭' : '⚓'} ${esc(m.display_name)}${m.user_id === me ? ' <span class="small muted">(kamu)</span>' : ''}</span><span class="chip ${G.contributed[m.user_id] ? 'teal' : ''}">${G.contributed[m.user_id] ? '✓ sudah ikut mendayung' : 'belum minggu ini'}</span></div>`).join('')}</div>
          <p class="small muted" style="margin-top:8px">“Ikut mendayung” = minimal ${MEMBER_MIN.solved} soal benar minggu ini. Angka per orang sengaja tidak ditampilkan agar kru saling membantu, bukan bersaing.</p>
          ${members.length < 3 ? '<p class="small">Ajak minimal 1–2 teman lagi: kru 3–5 orang paling efektif untuk saling menjelaskan.</p>' : ''}</div>
      </div>
      <div class="card" style="margin-top:16px"><h3 style="margin-top:0">Kontribusimu minggu ini</h3>
        <p>${mineLocal.solved} soal benar · ${mineLocal.reviews} review · ${mineLocal.essays} uraian · ${mineLocal.minutes} menit. <span class="small muted">Dikirim otomatis saat progres tersinkron.</span></p>
        <div class="row"><button class="btn teal" id="sync">🔄 Kirim sekarang</button><a class="btn" href="#/arena?mode=uraian">📝 Latihan Uraian</a><a class="btn" href="#/arena?mode=review">🔁 Review</a><button class="btn coral" id="leave" style="margin-left:auto">Keluar dari kru</button></div>
        <details style="margin-top:10px"><summary class="small">Ide kegiatan kru (tanpa aplikasi tambahan)</summary><ul class="small"><li>Setiap anggota memilih satu soal uraian yang ia kuasai, lalu menjelaskannya ke kru (efek “belajar dengan mengajar”).</li><li>Tukar berkas Bank Soal Kontribusi: tiap orang menulis 2 soal, saling mengerjakan.</li><li>Sebelum ETS/EAS, kerjakan simulasi format ITS bersamaan lalu bahas Peta Miskonsepsi masing-masing.</li></ul></details></div>`;
  };

  const load = async () => {
    busy = true; err = null; draw();
    try {
      data = await myCrew();
      app.store.update((s) => { s.crew = data ? { id: data.crew.id, name: data.crew.name, code: data.crew.code } : null; }, { touch: false });
    } catch (e) { err = friendlyError(e); }
    busy = false; draw();
  };

  on(root, 'submit', '#mk', async (e, f) => {
    e.preventDefault();
    try { await createCrew(f.elements.namedItem('crew').value.trim(), f.elements.namedItem('nick').value.trim()); toast('Kru dibuat! Bagikan kodenya.'); await load(); await sendStats(); } catch (x) { toast(esc(friendlyError(x)), 5000); }
  });
  on(root, 'submit', '#jn', async (e, f) => {
    e.preventDefault();
    try { await joinCrew(f.elements.namedItem('code').value.trim().toUpperCase(), f.elements.namedItem('nick').value.trim()); toast('Selamat bergabung!'); await load(); await sendStats(); } catch (x) { toast(esc(friendlyError(x)), 5000); }
  });
  const sendStats = async () => { if (!data) return; try { await pushCrewStats(data.crew.id, weekStats(app.s)); data = await myCrew(); draw(); } catch (x) { toast(esc(friendlyError(x))); } };
  on(root, 'click', '#sync', sendStats);
  on(root, 'click', '#retry', load);
  on(root, 'click', '#copy', () => {
    const txt = `Gabung Kru "${data.crew.name}" di Calculus Odyssey: buka ${location.origin}${location.pathname}#/kru lalu masukkan kode ${data.crew.code}`;
    navigator.clipboard?.writeText(txt).then(() => toast('Undangan disalin.'), () => toast(esc(txt), 8000));
  });
  on(root, 'click', '#claim', () => {
    const wk = isoWeek();
    app.handle(app.store.update((s) => grantXp(s, `crew:${data.crew.id}:${wk}`, 30, 'Target kru mingguan tercapai')));
    draw();
  });
  on(root, 'click', '#leave', async () => {
    if (!(await confirmBox('Keluar dari kru ini? Kamu bisa bergabung lagi dengan kodenya selama kru belum penuh.', 'Keluar'))) return;
    try { await leaveCrew(data.crew.id); data = null; app.store.update((s) => { s.crew = null; }, { touch: false }); draw(); } catch (x) { toast(esc(friendlyError(x))); }
  });
  if (cloudEnabled() && currentUser()) load(); else draw();
}
