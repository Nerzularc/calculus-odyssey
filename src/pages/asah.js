// Asah Pemahaman: latihan yang menyasar "mengapa" dan "kapan", bukan sekadar menghitung.
import { buildSpot, buildExplain, buildFading, buildStrategy, STRATEGY_FAMILIES } from '../engine/deepen.js';
import { logDeepen, logWhatIf, calibrationSummary } from '../engine/progress.js';
import { practiceQuestion } from '../ui/practice.js';
import { WHATIF } from '../data/whatif.js';
import { TOPIC, QUESTION } from '../data/bank.js';
import { rich } from '../math/tex.js';
import { esc } from '../ui/dom.js';
import { mulberry32, shuffle } from '../math/numeric.js';

const MODES = {
  spot: { icon: '🔎', name: 'Temukan Kesalahan', desc: 'Lembar jawaban berisi satu langkah keliru. Tunjuk langkahnya, lalu pilih penyebabnya.', n: 5 },
  explain: { icon: '💬', name: 'Jelaskan Langkah', desc: 'Untuk setiap langkah pembahasan, pilih alasan yang membuatnya sah.', n: 3 },
  fading: { icon: '🌗', name: 'Contoh Memudar', desc: 'Tiga soal kembar: dua langkah dicontohkan, lalu satu, lalu kamu kerjakan penuh.', n: 3 },
  strategy: { icon: '🧭', name: 'Pilih Strategi', desc: 'Kilat dan campur: tentukan metodenya tanpa menghitung.', n: 10 },
  whatif: { icon: '🤔', name: 'Bagaimana Jika?', desc: 'Prediksi apa yang berubah bila satu bagian soal diubah.', n: 6 },
  sketch: { icon: '✏️', name: 'Sketsa Turunan', desc: 'Gambar grafik f′ dari grafik f dengan menyeret titik.', link: '#/lab/sketch' },
  modul: { icon: '📘', name: 'Modul EAS bersama Miu', desc: 'Materi EAS Matematika 1 (turunan sampai SPL): contoh ditutup dan dibuka baris demi baris, latihan bintang, tiga paket simulasi 100 menit.', link: '#/modul' },
  badai: { icon: '🌩️', name: 'Simulasi Badai', desc: '100 soal sulit Limit & Turunan: animasi makna, tebak langkah demi langkah, lalu jawaban akhir.', link: '#/badai' },
};

export function render(root, { app, params }) {
  const mode = params.q.mode;
  if (mode && MODES[mode] && !MODES[mode].link) return run(root, app, mode, params);
  const D = app.s.deepen || {};
  const C = calibrationSummary(app.s);
  root.innerHTML = `<h1>🧠 Asah Pemahaman</h1>
    <p class="muted">Latihan biasa melatih <i>bagaimana</i> menghitung. Di sini kamu melatih <i>mengapa</i> sebuah langkah benar, <i>kapan</i> memakai metode tertentu, dan <i>apa yang terjadi</i> bila soal diubah. Inilah yang membedakan paham dari hafal.</p>
    <div class="grid g3">${Object.entries(MODES).map(([k, m]) => {
      const st = D[k] || (k === 'whatif' ? D.whatif : null);
      return `<a class="card mode-card" href="${m.link || `#/asah?mode=${k}`}"><div class="big-ico">${m.icon}</div><h3 style="margin:6px 0 4px">${m.name}</h3><p class="small muted" style="margin:0">${m.desc}</p>${st?.n ? `<p class="small" style="margin:8px 0 0">${st.ok}/${st.n} tepat</p>` : ''}</a>`;
    }).join('')}</div>
    <div class="card" style="margin-top:18px"><h3 style="margin-top:0">🎯 Kalibrasi keyakinan</h3>
      ${C.n ? `<p class="small">Akurasi saat merasa <b>yakin</b>: ${C.sure ?? '–'}% · <b>ragu</b>: ${C.unsure ?? '–'}% · <b>menebak</b>: ${C.guess ?? '–'}%${C.est != null ? ` · perkiraan besar jawaban tepat ${C.est}%` : ''}.</p>
        <p class="small muted">${C.sure != null && C.sure < 80 ? `Kamu cukup sering yakin tetapi keliru (${C.sureWrong}×). Biasakan mengecek satu langkah kunci sebelum menekan Periksa.` : 'Rasa yakinmu cukup bisa dipercaya. Pertahankan dengan tetap memilih tingkat keyakinan sebelum memeriksa.'}</p>`
        : '<p class="small muted">Pilih "Yakin / Ragu / Menebak" sebelum menekan Periksa di latihan biasa. Ringkasannya muncul di sini, dan jawaban "yakin tapi salah" otomatis dijadwalkan review lebih awal.</p>'}</div>`;
}

function run(root, app, mode, params) {
  const M = MODES[mode];
  const seed0 = Date.now() % 1e6;
  let k = 0, good = 0;
  root.innerHTML = `<div class="spread" style="margin-bottom:10px"><div><div class="small muted">🧠 Asah Pemahaman</div><h2 style="margin:0">${M.icon} ${M.name}</h2></div><a class="btn sm" href="#/asah">✕ Selesai</a></div>
    <div class="qprogress" id="qp">${Array.from({ length: M.n }, () => '<i></i>').join('')}</div><div id="host" style="margin-top:14px"></div>`;
  const host = root.querySelector('#host');
  const bar = (res) => { const i = root.querySelectorAll('#qp i'); if (res != null) i[k].className = res ? 'ok' : 'no'; if (i[k + 1]) i[k + 1].className = 'cur'; };
  root.querySelector('#qp i').className = 'cur';
  const done = (ok) => { if (ok) good++; bar(ok); };
  const next = () => { k++; if (k >= M.n) return finish(); show(); };
  const finish = () => {
    host.innerHTML = `<div class="card parch"><h2 style="margin-top:0">Sesi selesai: ${good}/${M.n}</h2><p>${good === M.n ? 'Sempurna. Pemahamanmu di bagian ini sudah kokoh.' : 'Bagian yang meleset sudah dicatat di Peta Miskonsepsi bila penyebabnya dikenali.'}</p>
      <div class="row"><a class="btn primary" href="#/asah?mode=${mode}&r=${Date.now()}">Ulangi dengan soal baru</a><a class="btn" href="#/asah">Kembali</a></div></div>`;
  };
  const nextBtn = (label = 'Lanjut ➜') => `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" data-next>${label}</button></div>`;
  const wireNext = () => host.querySelector('[data-next]')?.addEventListener('click', next);

  const show = () => {
    const seed = seed0 + k * 101 + 1;
    if (mode === 'spot') return showSpot(buildSpot(seed));
    if (mode === 'explain') return showExplain(buildExplain(seed));
    if (mode === 'whatif') return showWhatIf(seed);
    if (mode === 'strategy') {
      const fams = shuffle(mulberry32(seed0), Array.from({ length: STRATEGY_FAMILIES }, (_, i) => i));
      const q = buildStrategy(seed, fams[k % fams.length]);
      return practiceQuestion(host, q, { app, mode: 'challenge', progress: `${k + 1}/${M.n}`, extra: { mode: 'strategy' }, qopts: { confidence: false, estimate: false, whatif: false }, onResult: (r) => done(r.ok), onNext: next });
    }
    if (mode === 'fading') {
      if (!run.fade || k === 0) run.fade = buildFading(seed0, params.q.topic);
      const it = run.fade[k];
      const lbl = it.revealed ? `${it.revealed} langkah pertama dicontohkan, sisanya giliranmu.` : 'Sekarang kerjakan penuh tanpa contoh.';
      host.innerHTML = `<div class="notice small" style="margin-bottom:10px">🌗 ${lbl}</div><div id="fq"></div>`;
      return practiceQuestion(host.querySelector('#fq'), it.q, { app, progress: `${k + 1}/${M.n}`, qopts: { revealed: it.revealed, whatif: k === M.n - 1 }, onResult: (r) => done(r.total ? r.score / r.total >= 0.7 : r.ok), onNext: next, nextLabel: k < M.n - 1 ? 'Soal kembar berikutnya ➜' : 'Selesai ➜' });
    }
  };

  function showSpot(S) {
    let stage = 'step', stepOk = false;
    host.innerHTML = `<div class="card parch"><div class="chip teal" style="margin-bottom:8px">${esc(TOPIC[S.topic].name)}</div>
      <div class="qstatement">${rich(S.statement)}</div>
      <p class="small muted">Lembar jawaban seorang mahasiswa. Tepat <b>satu</b> langkah keliru; langkah lain benar. Ketuk langkah yang salah.</p>
      <div class="stack" id="steps">${S.steps.map((st, i) => `<button type="button" class="choice spot-step" data-s="${i}"><span class="k">${i + 1}</span><span>${rich(st.label)} <b>${rich(st.text)}</b></span></button>`).join('')}</div>
      <div id="reason"></div><div id="sfb"></div></div>`;
    host.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      if (stage !== 'step') return;
      stage = 'reason';
      const i = Number(b.dataset.s);
      stepOk = i === S.wrongStep;
      host.querySelectorAll('[data-s]').forEach((x) => { x.disabled = true; if (Number(x.dataset.s) === S.wrongStep) x.classList.add('wrong-step'); });
      b.classList.add(stepOk ? 'right' : 'wrong');
      host.querySelector('#reason').innerHTML = `<div class="notice small" style="margin:10px 0 6px">${stepOk ? '✔ Tepat, langkah itu yang keliru.' : `✘ Bukan langkah itu. Yang keliru adalah langkah ${S.wrongStep + 1}.`} Sekarang: <b>apa penyebab kesalahannya?</b></div>
        <div class="stack">${S.reasons.map((r, j) => `<button type="button" class="choice" data-r="${j}"><span class="k">${'ABCD'[j]}</span><span>${rich(r)}</span></button>`).join('')}</div>`;
      host.querySelectorAll('[data-r]').forEach((rb) => rb.addEventListener('click', () => {
        if (stage !== 'reason') return;
        stage = 'done';
        const j = Number(rb.dataset.r), rOk = j === S.reasonAns;
        host.querySelectorAll('[data-r]').forEach((x) => { x.disabled = true; if (Number(x.dataset.r) === S.reasonAns) x.classList.add('right'); });
        if (!rOk) rb.classList.add('wrong');
        const ok = stepOk && rOk;
        host.querySelector('#sfb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}" style="padding:10px 12px;margin-top:10px">${ok ? '🎉 Mata pemeriksa yang tajam!' : 'Belum tepat seluruhnya.'} Langkah ${S.wrongStep + 1} seharusnya: <b>${rich(S.correctText)}</b>${S.famName ? `<br><span class="small">Pola kesalahan: ${esc(S.famName)}</span>` : ''}</div>${nextBtn()}`;
        wireNext();
        app.store.update((s) => logDeepen(s, 'spot', { ok, topic: S.topic, fam: S.fam }));
        done(ok);
      }));
    }));
  }

  function showExplain(E) {
    let answered = 0, right = 0;
    host.innerHTML = `<div class="card parch"><div class="chip teal" style="margin-bottom:8px">${esc(TOPIC[E.topic].name)}</div>
      <div class="qstatement">${rich(E.statement)}</div><p class="small muted">Untuk setiap langkah pembahasan, pilih alasan yang membuatnya sah.</p>
      ${E.steps.map((st, i) => `<div class="explain-step" data-e="${i}"><div class="ex-tex">${i + 1}. ${rich(st.tex)}</div>
        <div class="chips">${st.choices.map((c, j) => `<button type="button" class="chip-btn" data-c="${j}">${rich(c)}</button>`).join('')}</div></div>`).join('')}
      <div id="efb"></div></div>`;
    host.querySelectorAll('.explain-step').forEach((row) => {
      const i = Number(row.dataset.e), st = E.steps[i];
      row.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
        if (row.dataset.done) return;
        row.dataset.done = '1';
        const j = Number(b.dataset.c), ok = j === st.ans;
        answered++; if (ok) right++;
        row.querySelectorAll('[data-c]').forEach((x) => { x.disabled = true; if (Number(x.dataset.c) === st.ans) x.classList.add('on'); });
        if (!ok) b.classList.add('bad');
        if (answered === E.steps.length) {
          const pass = right === E.steps.length;
          host.querySelector('#efb').innerHTML = `<div class="feedback ${pass ? 'ok' : 'no'}" style="padding:10px 12px;margin-top:10px">${right}/${E.steps.length} alasan tepat. ${pass ? 'Kamu tahu mengapa setiap langkah sah.' : 'Alasan yang benar ditandai hijau. Baca ulang sebelum lanjut.'}</div>${nextBtn()}`;
          wireNext();
          app.store.update((s) => logDeepen(s, 'explain', { ok: pass, score: right, total: E.steps.length, topic: E.topic }));
          done(pass);
        }
      }));
    });
  }

  function showWhatIf(seed) {
    const ids = shuffle(mulberry32(seed0), Object.keys(WHATIF));
    const id = ids[k % ids.length], W = WHATIF[id];
    const order = shuffle(mulberry32(seed), W.choices.map((_, i) => i));
    const topic = QUESTION[id]?.topic;
    host.innerHTML = `<div class="card parch">${topic ? `<div class="chip teal" style="margin-bottom:8px">${esc(TOPIC[topic].name)}</div>` : ''}<p class="small muted" style="margin:0 0 4px">${rich(W.ctx)}</p><div class="qstatement">${rich(W.q)}</div>
      <div class="stack">${order.map((i, j) => `<button type="button" class="choice" data-w="${i}"><span class="k">${'ABCD'[j]}</span><span>${rich(W.choices[i])}</span></button>`).join('')}</div><div id="wfb"></div></div>`;
    host.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => {
      if (host.dataset.lock === String(k)) return;
      host.dataset.lock = String(k);
      const i = Number(b.dataset.w), ok = i === W.ans;
      host.querySelectorAll('[data-w]').forEach((x) => { x.disabled = true; if (Number(x.dataset.w) === W.ans) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      host.querySelector('#wfb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}" style="padding:10px 12px;margin-top:10px">${ok ? '✔ Tepat.' : '✘ Belum.'} ${rich(W.why)}</div>${nextBtn()}`;
      wireNext();
      app.store.update((s) => logWhatIf(s, { ok, id }));
      done(ok);
    }));
  }
  show();
}
