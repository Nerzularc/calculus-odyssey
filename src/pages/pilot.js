// Pilot & Data: persetujuan penelitian, tes awal/akhir bentuk paralel, ringkasan dan ekspor log kejadian.
import { mountQuestion, responseText } from '../ui/question.js';
import { grade } from '../engine/grade.js';
import { TOPIC } from '../data/bank.js';
import { setConsent, buildPilotTest, scorePilot, normalizedGain, gainBand, eventsCSV, summarizeEvents, logEvent, pendingEvents, PILOT_TOPICS } from '../engine/telemetry.js';
import { esc, on, fmtDate, confirmBox } from '../ui/dom.js';
import { miuEl } from '../ui/art.js';
import { cloudEnabled, currentUser } from '../cloud.js';

export function render(root, { app, params }) {
  if (params.parts[1] === 'test') return runTest(root, app, params.parts[2] === 'post' ? 'post' : 'pre');
  const draw = () => {
    const s = app.s, R = s.research || {};
    const sum = summarizeEvents(s);
    const g = normalizedGain(R.pre?.pct, R.post?.pct);
    const signed = cloudEnabled() && currentUser();
    root.innerHTML = `<h1>🧪 Pilot & Data Belajar</h1>
      <p class="muted">Halaman ini membantu menguji apakah Calculus Odyssey benar-benar meningkatkan pemahaman: tes awal, belajar seperti biasa, lalu tes akhir dengan soal setara (angka berbeda). Data dicatat <b>di perangkat ini</b> dan bisa kamu ekspor kapan saja.</p>
      <div class="grid g2">
        <div class="card"><h3>1. Persetujuan</h3>
          <label class="row"><input type="checkbox" id="consent" ${R.consent ? 'checked' : ''}> <span><b>Saya bersedia ikut pilot</b><br><span class="small muted">Yang dicatat: soal yang dikerjakan, benar/salah, pemakaian petunjuk, skor ujian simulasi, dan waktu. Tidak ada nama, email, atau isi jawaban bebas. ${cloudEnabled() ? 'Jika kamu masuk akun, log anonim ikut diunggah ke database proyek; tanpa persetujuan, tidak ada yang diunggah.' : 'Situs ini tidak tersambung ke cloud, jadi data hanya ada di perangkat ini.'}</span></span></label>
          ${R.consent ? `<p class="small" style="margin-top:8px">Kode peserta anonim: <b class="mono">${esc(R.pid)}</b> (sebutkan kode ini, bukan nama, bila diminta peneliti).</p>` : ''}
          ${R.consent && signed ? `<p class="small muted">Unggahan: ${pendingEvents(s).length} kejadian menunggu · terakhir ${R.sentT ? fmtDate(R.sentT) : 'belum pernah'}.</p>` : ''}
        </div>
        <div class="card"><h3>2. Tes awal & tes akhir</h3>
          <p class="small muted">${PILOT_TOPICS.length} soal pendek, satu per topik inti RPS, tanpa petunjuk, satu kesempatan. Tes akhir memakai soal yang sama strukturnya dengan angka berbeda. Kerjakan tes akhir setelah belajar minimal satu minggu.</p>
          <dl class="kv"><dt>Tes awal</dt><dd>${R.pre ? `<b>${R.pre.pct}%</b> (${R.pre.ok}/${R.pre.n}) · ${fmtDate(R.pre.at)}` : '<span class="muted">belum</span>'}</dd>
            <dt>Tes akhir</dt><dd>${R.post ? `<b>${R.post.pct}%</b> (${R.post.ok}/${R.post.n}) · ${fmtDate(R.post.at)}` : '<span class="muted">belum</span>'}</dd>
            ${g != null ? `<dt>Gain ternormalisasi</dt><dd><b>${g}</b> (${gainBand(g)}) <span class="small muted">= (akhir − awal) / (100 − awal), ukuran Hake yang lazim di riset pendidikan sains</span></dd>` : ''}</dl>
          <div class="row" style="margin-top:8px"><a class="btn ${R.pre ? '' : 'primary'}" href="#/pilot/test/pre">${R.pre ? 'Ulangi tes awal' : 'Mulai tes awal'}</a><a class="btn ${R.pre && !R.post ? 'primary' : ''}" href="#/pilot/test/post" ${R.pre ? '' : 'aria-disabled="true" style="opacity:.5;pointer-events:none"'}>${R.post ? 'Ulangi tes akhir' : 'Mulai tes akhir'}</a></div>
        </div>
      </div>
      <div class="card" style="margin-top:18px"><h3>3. Log kejadian</h3>
        <div class="grid g4 small"><div><b>${sum.total}</b><br>kejadian</div><div><b>${sum.attempts}</b><br>percobaan soal</div><div><b>${sum.firstTry}</b><br>benar tanpa petunjuk</div><div><b>${sum.activeDays}</b><br>hari aktif</div></div>
        <p class="small muted" style="margin-top:8px">Log lokal menyimpan ${(s.events || []).length} kejadian terbaru (maksimal 3000). Ekspor CSV bisa dibuka di Excel/Sheets untuk analisis.</p>
        <div class="row"><button class="btn teal" id="csv">⬇️ Ekspor CSV</button><button class="btn" id="json">⬇️ Ekspor JSON</button><button class="btn coral" id="clear">Hapus log</button></div>
      </div>`;
  };
  app.onCloud = () => { if (root.isConnected && !params.parts[1]) draw(); };
  const dl = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  on(root, 'change', '#consent', (e, t) => { app.store.update((s) => setConsent(s, t.checked)); app.syncNow?.(); draw(); });
  on(root, 'click', '#csv', () => dl(`calculus-odyssey-log-${app.s.research?.pid || 'lokal'}.csv`, eventsCSV(app.s), 'text/csv'));
  on(root, 'click', '#json', () => dl(`calculus-odyssey-log-${app.s.research?.pid || 'lokal'}.json`, JSON.stringify({ pid: app.s.research?.pid || null, pre: app.s.research?.pre || null, post: app.s.research?.post || null, events: app.s.events }, null, 1), 'application/json'));
  on(root, 'click', '#clear', async () => { if (await confirmBox('Hapus seluruh log kejadian di perangkat ini? Progres belajar tidak ikut terhapus.', 'Hapus log')) { app.store.update((s) => { s.events = []; }); draw(); } });
  draw();
}

function runTest(root, app, form) {
  const qs = buildPilotTest(form);
  const items = [];
  let k = 0;
  root.innerHTML = `<div class="spread" style="margin-bottom:10px"><div><div class="small muted">🧪 Pilot</div><h2 style="margin:0">${form === 'pre' ? 'Tes awal' : 'Tes akhir'}</h2></div><a class="btn sm" href="#/pilot">✕ Batalkan</a></div>
    <div class="notice small" style="margin-bottom:12px">Kerjakan sendiri tanpa catatan. Tidak ada petunjuk dan tidak ada pembahasan sampai selesai; hasil tes tidak memengaruhi level atau XP.</div>
    <div class="qprogress" id="qp">${qs.map(() => '<i></i>').join('')}</div><div id="qhost" style="margin-top:14px"></div>`;
  const host = root.querySelector('#qhost');
  const bar = () => root.querySelectorAll('#qp i').forEach((i, j) => { i.className = j < k ? 'ok' : j === k ? 'cur' : ''; });
  const next = () => {
    bar();
    if (k >= qs.length) return finish();
    const q = qs[k];
    const ctl = mountQuestion(host, q, { mode: 'exam', meta: false, acc: app.acc() });
    host.insertAdjacentHTML('beforeend', `<div class="row" style="justify-content:space-between;margin-top:10px"><span class="small muted">Soal ${k + 1}/${qs.length} · ${esc(TOPIC[q.topic].name)}</span><span class="row"><button class="btn" id="skip">Lewati (tidak tahu)</button><button class="btn primary" id="ans">Simpan & lanjut ➜</button></span></div>`);
    const take = (resp) => {
      const g = resp == null ? { correct: false } : grade(q, resp);
      if (g.invalid) { host.querySelector('#ans').insertAdjacentHTML('beforebegin', `<span class="small" style="color:var(--coral-400)">${esc(g.msg)}</span>`); return; }
      items.push({ id: q.baseId, seed: q.seed, topic: q.topic, ok: !!g.correct, given: resp == null ? null : responseText(q, resp) });
      k++; next();
    };
    host.querySelector('#ans').addEventListener('click', () => take(ctl.getResponse()));
    host.querySelector('#skip').addEventListener('click', () => take(null));
  };
  const finish = () => {
    const sc = scorePilot(items);
    const at = Date.now();
    app.store.update((s) => {
      s.research = s.research || {};
      s.research[form] = { at, ...sc, items };
      logEvent(s, form === 'pre' ? 'pretest' : 'posttest', { pct: sc.pct, n: sc.n, correct: sc.ok, items: items.map((x) => `${x.id}:${x.ok ? 1 : 0}`).join(' ') }, at);
    });
    const R = app.s.research, g = normalizedGain(R.pre?.pct, R.post?.pct);
    host.innerHTML = `<div class="card parch"><div class="mentor">${miuEl('happy', app.acc())}<div class="speech"><h2 style="margin:0">${form === 'pre' ? 'Tes awal' : 'Tes akhir'} selesai: ${sc.pct}% (${sc.ok}/${sc.n})</h2>
      <p>${form === 'pre' ? 'Ini titik awalmu, bukan nilai. Belajarlah seperti biasa minimal satu minggu, lalu kerjakan tes akhir.' : g != null ? `Gain ternormalisasi: <b>${g}</b> (${gainBand(g)}).` : ''}</p>
      <p class="small">Topik yang belum tepat: ${esc(items.filter((x) => !x.ok).map((x) => TOPIC[x.topic].name).join(', ') || 'tidak ada')}.</p></div></div>
      <div class="row" style="justify-content:flex-end"><a class="btn primary" href="#/pilot">Kembali ke Pilot</a></div></div>`;
    root.querySelectorAll('#qp i').forEach((i, j) => { i.className = items[j]?.ok ? 'ok' : 'no'; });
  };
  next();
}
