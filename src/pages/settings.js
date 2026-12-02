import { EXAM_MODES } from '../engine/exam.js';
import { ISLANDS, ISLAND, TOPIC } from '../data/bank.js';
import { ACCESSORIES } from '../data/islands.js';
import { exportJSON, importJSON, defaultState } from '../engine/store.js';
import { miuEl } from '../ui/art.js';
import { esc, on, confirmBox, toast } from '../ui/dom.js';

export function render(root, { app }) {
  const draw = () => {
    const s = app.s, P = s.profile;
    const earned = Object.entries(ACCESSORIES).filter(([, a]) => s.islands[a.from]?.boss);
    root.innerHTML = `<h1>⚙️ Pengaturan</h1>
    <div class="grid g2">
      <div class="card"><h3>Profil & target</h3>
        <div class="stack">
          <label class="ctrl"><span class="small"><b>Nama panggilan</b></span><input class="input" id="name" value="${esc(P.name)}" placeholder="Kapten…"></label>
          <label class="ctrl"><span class="small"><b>Ujian yang ditargetkan</b></span><select class="input" id="exam">${Object.entries(EXAM_MODES).filter(([k]) => k !== 'mock').map(([k, m]) => `<option value="${k}" ${P.exam === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select></label>
          <label class="ctrl"><span class="small"><b>Tanggal ujian</b></span><input class="input" type="date" id="examDate" value="${esc(P.examDate)}"></label>
          <label class="ctrl"><span class="small"><b>Waktu belajar harian</b> <output id="dm-o">${P.dailyMinutes}</output> menit</span><input type="range" id="dailyMinutes" min="45" max="180" step="15" value="${P.dailyMinutes}"></label>
          <label class="ctrl"><span class="small"><b>Target Misi Latihan harian</b> <output id="pt-o">${P.practiceTarget}</output> soal</span><input type="range" id="practiceTarget" min="3" max="30" step="1" value="${P.practiceTarget}"></label>
          <label class="ctrl"><span class="small"><b>Proporsi soal matriks di simulasi EAS</b> <output id="mw-o">${P.matrixWeight ?? 15}</output>% (0 = tanpa matriks)</span><input type="range" id="matrixWeight" min="0" max="40" step="5" value="${P.matrixWeight ?? 15}"></label>
        </div></div>
      <div class="card"><h3>Pengalaman</h3>
        <label class="row" style="margin-bottom:10px"><input type="checkbox" id="freeRoam" ${P.freeRoam ? 'checked' : ''}> <span><b>Mode jelajah bebas</b><br><span class="small muted">Semua pulau terbuka tanpa syarat prasyarat (berguna jika kuliahmu sudah sampai materi tertentu).</span></span></label>
        <label class="ctrl" style="margin-bottom:10px"><span class="small"><b>Papan ketik matematika</b> <span class="muted">(tombol √, π, sin, x² di bawah layar)</span></span><select class="input" id="mathKeyboard"><option value="auto" ${(P.mathKeyboard || 'auto') === 'auto' ? 'selected' : ''}>Otomatis: aktif di layar sentuh</option><option value="on" ${P.mathKeyboard === 'on' ? 'selected' : ''}>Selalu aktif</option><option value="off" ${P.mathKeyboard === 'off' ? 'selected' : ''}>Mati (pakai keyboard biasa)</option></select></label>
        <label class="row" style="margin-bottom:10px"><input type="checkbox" id="confidence" ${P.confidence !== false ? 'checked' : ''}> <span><b>Tanya tingkat keyakinan</b><br><span class="small muted">Pilihan Yakin / Ragu / Menebak sebelum memeriksa. "Yakin tapi salah" dijadwalkan review lebih awal.</span></span></label>
        <label class="row" style="margin-bottom:10px"><input type="checkbox" id="estimate" ${P.estimate !== false ? 'checked' : ''}> <span><b>Perkiraan dulu untuk jawaban angka</b><br><span class="small muted">Tebak besar jawaban (negatif, 0–1, 1–10, …) sebelum menghitung, untuk melatih rasa angka.</span></span></label>
        <label class="row"><input type="checkbox" id="reducedMotion" ${P.reducedMotion ? 'checked' : ''}> <span><b>Kurangi animasi</b><br><span class="small muted">Sistem juga otomatis menghormati pengaturan "reduce motion" perangkat.</span></span></label>
        <hr class="soft"><h3>Lemari Kapiten Miu</h3>
        <div class="row" style="align-items:flex-start"><div style="width:120px">${miuEl('happy', s.equipped)}</div>
          <div class="stack" style="flex:1">${Object.entries(ACCESSORIES).map(([k, a]) => { const has = s.islands[a.from]?.boss; return `<label class="row small" style="${has ? '' : 'opacity:.5'}"><input type="checkbox" data-acc="${k}" ${s.equipped.includes(k) ? 'checked' : ''} ${has ? '' : 'disabled'}> ${esc(a.name)} ${has ? '' : `<span class="muted">(kalahkan boss ${esc(ISLAND[a.from].name)})</span>`}</label>`; }).join('')}</div></div>
        <p class="small muted">${earned.length}/8 aksesori terbuka.</p></div>
    </div>
    <div class="card" style="margin-top:18px"><h3>Konfigurasi simulasi ujian</h3><p class="small muted">Cakupan bawaan mengikuti jadwal RPS per minggu (Kuis 1: M1–3, ETS: M1–7, Kuis 2: M9–11, EAS: M9–15). Mencentang pulau akan mengganti cakupan bawaan dengan seluruh topik pulau yang dicentang. Kuis RPS: 100 menit; durasi ETS/EAS ikuti jadwal SKPB.</p>
      <div class="grid g2">${Object.entries(EXAM_MODES).map(([k, m]) => { const o = P.examConfig[k] || {}; const isl = o.islands || [...new Set(m.topics.map((t) => TOPIC[t].island))]; return `<div class="card parch"><b>${esc(m.label)}</b> <span class="small muted">· bawaan ${esc(m.weeks)}</span>
        <div class="row small" style="margin:6px 0"><label>Menit <input class="input" style="width:80px" type="number" min="10" max="240" data-ec="${k}" data-f="minutes" value="${o.minutes || m.minutes}"></label><label>Jumlah soal <input class="input" style="width:70px" type="number" min="4" max="30" data-ec="${k}" data-f="count" value="${o.count || m.count}"></label></div>
        <div class="row small">${ISLANDS.map((i) => `<label><input type="checkbox" data-ecisl="${k}" value="${i.id}" ${isl.includes(i.id) ? 'checked' : ''}> ${esc(i.short)}</label>`).join('')}</div></div>`; }).join('')}</div></div>
    <div class="card" style="margin-top:18px"><h3>Cadangan progres</h3><p class="small muted">Progres disimpan di localStorage peramban ini (tanpa akun, tanpa server). Ekspor ke JSON untuk pindah perangkat atau berjaga-jaga; Safari bisa menghapus data situs yang tidak dibuka selama 7 hari.</p>
      <div class="row"><button class="btn teal" id="export">⬇️ Ekspor JSON</button><label class="btn">⬆️ Impor JSON<input type="file" id="import" accept="application/json,.json" hidden></label><button class="btn coral" id="reset">🗑️ Hapus semua progres</button></div></div>`;
  };
  draw();
  const set = (fn) => { app.store.update(fn); app.refreshTop(); };
  on(root, 'input', 'input[type=range]', (e, t) => { root.querySelector(`#${{ dailyMinutes: 'dm', practiceTarget: 'pt', matrixWeight: 'mw' }[t.id]}-o`).textContent = t.value; set((s) => { s.profile[t.id] = Number(t.value); }); });
  on(root, 'change', '#name, #exam, #examDate', (e, t) => set((s) => { s.profile[t.id] = t.value; }));
  on(root, 'change', '#confidence, #estimate', (e, t) => set((s) => { s.profile[t.id] = t.checked; }));
  on(root, 'change', '#mathKeyboard', (e, t) => set((s) => { s.profile.mathKeyboard = t.value; }));
  on(root, 'change', '#freeRoam, #reducedMotion', (e, t) => { set((s) => { s.profile[t.id] = t.checked; }); document.documentElement.classList.toggle('reduce-motion', !!app.s.profile.reducedMotion); });
  on(root, 'change', '[data-acc]', (e, t) => { set((s) => { s.equipped = t.checked ? [...new Set([...s.equipped, t.dataset.acc])] : s.equipped.filter((a) => a !== t.dataset.acc); }); draw(); });
  on(root, 'change', '[data-ec]', (e, t) => set((s) => { const o = (s.profile.examConfig[t.dataset.ec] ||= {}); o[t.dataset.f] = Number(t.value); }));
  on(root, 'change', '[data-ecisl]', (e, t) => set((s) => { const k = t.dataset.ecisl; const o = (s.profile.examConfig[k] ||= {}); o.islands = [...root.querySelectorAll(`[data-ecisl="${k}"]:checked`)].map((x) => x.value); if (!o.islands.length) delete o.islands; }));
  on(root, 'click', '#export', () => {
    const blob = new Blob([exportJSON(app.s)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `calculus-odyssey-progres-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  on(root, 'change', '#import', async (e, t) => {
    const f = t.files[0]; if (!f) return;
    try {
      const st = importJSON(await f.text());
      if (await confirmBox('Ganti progres saat ini dengan data dari berkas ini?', 'Impor')) { app.store.replace(st); toast('✔ Progres berhasil diimpor'); draw(); app.refreshTop(); }
    } catch (err) { toast('⚠ ' + esc(err.message)); }
  });
  on(root, 'click', '#reset', async () => {
    if (await confirmBox('Hapus <b>semua</b> progres (XP, penguasaan, jurnal, kampanye)? Tindakan ini tidak bisa dibatalkan. Ekspor dulu jika ragu.', 'Hapus semua')) { app.store.replace(defaultState()); toast('Progres dihapus. Selamat berlayar dari awal!'); draw(); app.refreshTop(); }
  });
}
