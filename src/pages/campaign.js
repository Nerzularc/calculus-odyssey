// Kampanye 14 Hari: diagnostik, linimasa harian adaptif, jadwal sesi fokus, dan tugas yang tercentang otomatis.
import { DAYS, MATRIX_DAYS, campaignDay, dayTasks, buildDiagnostic, diagnosticSummary, scheduleBlocks } from '../engine/campaign.js';
import { TOPIC, ISLAND } from '../data/bank.js';
import { EXAM_MODES } from '../engine/exam.js';
import { checkAchievements, MASTERY } from '../engine/progress.js';
import { dayKey } from '../engine/store.js';
import { practiceQuestion } from '../ui/practice.js';
import { miuEl } from '../ui/art.js';
import { esc, on, confirmBox } from '../ui/dom.js';

const BLOCK_COLORS = { review: '#7de2d1', concept: '#f4d58d', lab: '#cdbdf0', practice: '#2ec4b6', mixed: '#e9b44c', mistakes: '#f6a28f' };
const MODE_TXT = {
  normal: ['Jalur normal', 'Ikuti urutan konsep → visualisasi → latihan.'],
  fast: ['Jalur cepat', 'Diagnostikmu kuat di sini: waktu konsep dipangkas, soal campuran ditambah.'],
  remedial: ['Jalur remedial', 'Ada tanda prasyarat yang belum kokoh: waktu review ditambah dan tugas remedial muncul.'],
};

export function render(root, { app, params }) {
  if (params.q.diag) return diagnostic(root, app);
  const s = app.s;
  if (!s.campaign.start) return setup(root, app);
  const today = campaignDay(s);
  let sel = Number(params.q.day || today || 1);
  const draw = () => {
    const st = app.s;
    const D = dayTasks(st, sel);
    const doneDays = DAYS.map((d) => { const t = dayTasks(st, d.day).tasks.filter((x) => !x.soft); return t.length && t.every((x) => x.done); });
    const blocks = D.blocks, total = blocks.reduce((a, b) => a + b.minutes, 0);
    const href = { review: D.tasks[0].href, concept: `#/learn/${D.topics[0]}`, lab: `#/learn/${D.topics[0]}?stage=1`, practice: `#/arena?mode=topic&topic=${D.topics[0]}`, mixed: '#/arena?mode=mixed', mistakes: '#/mistakes' };
    root.innerHTML = `<div class="spread"><div><h1 style="margin:0">📅 Kampanye 14 Hari</h1><p class="muted" style="margin:4px 0 0">Mulai ${esc(st.campaign.start)} · hari ini hari ke-${today} · target: ${esc(EXAM_MODES[st.profile.exam]?.label || st.profile.exam)}${st.campaign.diagnostic ? ' · diagnostik ✔' : ''}</p></div>
      <div class="row">${st.campaign.diagnostic ? '' : '<a class="btn teal" href="#/campaign?diag=1">🗺️ Tes diagnostik</a>'}<button class="btn sm ghost" id="reset">Atur ulang kampanye</button></div></div>
      <div class="timeline" style="margin-top:16px">${DAYS.map((d, i) => `<button class="dayc ${d.day === today ? 'today' : ''} ${d.day === sel ? 'sel' : ''} ${doneDays[i] ? 'done' : ''}" data-day="${d.day}"><b>Hari ${d.day}</b> ${doneDays[i] ? '✔' : d.day === today ? '⛵' : ''}<div class="small">${esc(d.title)}</div></button>`).join('')}</div>
      <div class="grid g2" style="margin-top:18px">
        <div class="card parch"><div class="spread"><h2 style="margin:0">Hari ${sel}: ${esc(D.title)}</h2><span class="chip ${D.mode === 'fast' ? 'teal' : D.mode === 'remedial' ? 'coral' : 'gold'}">${MODE_TXT[D.mode][0]}</span></div>
          <p class="small muted">${MODE_TXT[D.mode][1]} Topik: ${D.topics.map((t) => `${esc(TOPIC[t].name)} (${MASTERY[st.topics[t]?.level || 0]})`).join(', ')}.</p>
          <h3>Tugas hari ini</h3><div class="stack">${D.tasks.map((t) => `<a class="task ${t.done ? 'done' : ''}" href="${t.href}"><span class="box">${t.done ? '✓' : ''}</span><span>${esc(t.text)}</span></a>`).join('')}</div>
          <p class="small muted" style="margin-top:10px">Tugas tercentang otomatis dari aktivitas nyata: Ruang Belajar selesai ≥5 tahap, topik mencapai level Cakap, review jatuh tempo habis, dan seterusnya.</p></div>
        <div class="card"><h3>Jadwal sesi fokus (${total} menit)</h3>
          <div class="blocks">${blocks.map((b) => `<div style="flex:${b.minutes};background:${BLOCK_COLORS[b.kind]}" title="${esc(b.name)}: ${b.minutes} menit">${b.minutes}′</div>`).join('')}</div>
          <div class="stack" style="margin-top:12px">${blocks.map((b) => `<a class="topic-row" href="${href[b.kind]}"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${BLOCK_COLORS[b.kind]};margin-right:8px"></i>${esc(b.name)}</span><span class="small">${b.minutes} menit ›</span></a>`).join('')}</div>
          <p class="small muted" style="margin-top:10px">Durasi harian bisa diatur (saat ini ${st.profile.dailyMinutes} menit) di <a href="#/settings">Pengaturan</a>. Istirahat 5 menit di antara blok membantu ingatan mengendap.</p>
          <hr class="soft"><h3>Tambahan Minggu 15: Matriks (masuk EAS)</h3>
          ${MATRIX_DAYS.map((m) => `<div class="spread small" style="padding:4px 0"><span><b>${m.day}</b> · ${esc(m.title)}</span><span>${m.topics.map((t) => `<a href="#/learn/${t}">${esc(TOPIC[t].name)}</a>`).join(' · ')}</span></div>`).join('')}
          <p class="small muted">Matriks ada di RPS Minggu 15 sehingga termasuk cakupan EAS. Sisipkan dua sesi ini setelah Hari 14 bila targetmu EAS. Proporsinya di simulasi EAS bisa diatur di Pengaturan.</p></div>
      </div>`;
  };
  draw();
  on(root, 'click', '[data-day]', (e, b) => { sel = Number(b.dataset.day); draw(); });
  on(root, 'click', '#reset', async () => { if (await confirmBox('Atur ulang tanggal mulai dan hasil diagnostik kampanye? Progres belajar lain tetap aman.', 'Atur ulang')) { app.store.update((st) => { st.campaign = { start: null, diagnostic: null }; }); render(root, { app, params: { q: {} } }); } });
}

function setup(root, app) {
  const s = app.s;
  root.innerHTML = `<div class="card parch" style="max-width:820px;margin:0 auto"><div class="mentor">${miuEl('happy', app.acc())}<div class="speech">
    <h2 style="margin:0">Siapkan pelayaran 14 hari</h2><p>Kampanye ini menyusun materi harian dari bilangan real sampai metode cakram, lalu menyesuaikan diri dengan hasil diagnostik dan performamu. Hari 14 ditutup dengan ujian akhir simulasi 100 menit.</p></div></div>
    <div class="grid g2" style="margin-top:12px">
      <label class="ctrl"><span class="small"><b>Tanggal mulai</b></span><input class="input" type="date" id="start" value="${dayKey()}"></label>
      <label class="ctrl"><span class="small"><b>Target ujian</b></span><select class="input" id="exam">${Object.entries(EXAM_MODES).filter(([k]) => k !== 'mock').map(([k, m]) => `<option value="${k}" ${s.profile.exam === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select></label>
      <label class="ctrl"><span class="small"><b>Tanggal ujian (opsional)</b></span><input class="input" type="date" id="edate" value="${esc(s.profile.examDate)}"></label>
      <label class="ctrl"><span class="small"><b>Waktu belajar harian</b>: <output id="mins-o">${s.profile.dailyMinutes}</output> menit</span><input type="range" id="mins" min="60" max="180" step="15" value="${s.profile.dailyMinutes}"></label>
    </div>
    <p class="small">Saran: mulai dengan <b>tes diagnostik</b> (14 soal, ±20 menit). Hasilnya menentukan hari mana yang memakai jalur cepat atau jalur remedial.</p>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="skip">Mulai tanpa diagnostik</button><button class="btn primary" id="diag">🗺️ Mulai dengan diagnostik</button></div></div>`;
  root.querySelector('#mins').addEventListener('input', (e) => (root.querySelector('#mins-o').textContent = e.target.value));
  const save = () => app.store.update((st) => {
    st.started = true;
    st.campaign.start = root.querySelector('#start').value || dayKey();
    st.profile.exam = root.querySelector('#exam').value;
    st.profile.examDate = root.querySelector('#edate').value;
    st.profile.dailyMinutes = Number(root.querySelector('#mins').value);
  });
  root.querySelector('#skip').addEventListener('click', () => { save(); location.hash = '#/campaign'; render(root, { app, params: { q: {} } }); });
  root.querySelector('#diag').addEventListener('click', () => { save(); location.hash = '#/campaign?diag=1'; });
}

function diagnostic(root, app) {
  const qs = buildDiagnostic(Date.now() % 1e6);
  const res = [];
  let k = 0;
  root.innerHTML = `<div class="spread"><h1 style="margin:0">🗺️ Tes Diagnostik</h1><span class="muted small">2 soal per pulau · tanpa petunjuk · satu kesempatan</span></div>
    <p class="muted">Jawab sejujurnya; jika belum tahu, tulis tebakan terbaik atau kosongkan dengan memilih jawaban apa pun lalu lanjut. Hasilnya hanya untuk menyusun jalurmu.</p>
    <div class="qprogress" id="qp">${qs.map(() => '<i></i>').join('')}</div><div id="qhost" style="margin-top:14px"></div>`;
  const host = root.querySelector('#qhost');
  const bar = () => root.querySelectorAll('#qp i').forEach((i, j) => { i.className = j < res.length ? (res[j].ok ? 'ok' : 'no') : j === res.length ? 'cur' : ''; });
  const next = () => {
    bar();
    if (k >= qs.length) return finish();
    const q = qs[k];
    practiceQuestion(host, q, { app, mode: 'challenge', progress: `${k + 1}/${qs.length} · ${ISLAND[TOPIC[q.topic].island].short}`, onResult: (r) => res.push({ topic: q.topic, ok: r.ok }), onNext: () => { k++; next(); } });
  };
  const finish = () => {
    const by = diagnosticSummary(res);
    app.handle(app.store.update((st) => { st.campaign.diagnostic = { at: Date.now(), byIsland: by }; if (!st.campaign.start) st.campaign.start = dayKey(); return checkAchievements(st); }));
    host.innerHTML = `<div class="card parch"><div class="mentor">${miuEl('celebrate', app.acc())}<div class="speech"><h2 style="margin:0">Peta kekuatanmu sudah terbaca!</h2>
      <table class="tbl" style="color:var(--ink-900)"><tr><th>Pulau</th><th>Hasil</th><th>Jalur</th></tr>${Object.entries(by).map(([i, v]) => `<tr><td>${esc(ISLAND[i].name)}</td><td>${v.ok}/${v.n}</td><td>${v.ok === v.n ? '🚀 cepat' : v.ok === 0 ? '🧱 remedial' : '⛵ normal'}</td></tr>`).join('')}</table>
      <p class="small">Jalur setiap hari kampanye menyesuaikan tabel ini, lalu diperbarui lagi berdasarkan akurasimu selama belajar.</p></div></div>
      <div class="row" style="justify-content:flex-end"><a class="btn primary" href="#/campaign">Lihat rencana 14 hari ➜</a></div></div>`;
  };
  next();
}
