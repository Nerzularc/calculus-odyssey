// Simulasi Badai: 100 soal sulit Limit & Turunan. Setiap soal = animasi makna + langkah tebak-dulu + jawaban akhir.
// Langkah dibuka hanya SETELAH mahasiswa menebak, agar simulasi melatih berpikir, bukan menjadi mesin contekan.
import { BADAI, BADAI_BY_N, PARTS, partOf } from '../data/badai/index.js';
import { mountAnim } from '../badai/anims.js';
import { grade, answerText } from '../engine/grade.js';
import { logDeepen } from '../engine/progress.js';
import { TOPIC } from '../data/bank.js';
import { rich } from '../math/tex.js';
import { esc, toast } from '../ui/dom.js';
import { mulberry32, shuffle } from '../math/numeric.js';

const KIND_LABEL = { limit: 'kapal mendekati limit', limitInf: 'zoom ke tak hingga', pieces: 'menyambung potongan', secant: 'sekan → singgung', corner: 'lensa titik sudut', tangentHunt: 'berburu garis singgung',
  trace: 'menelusuri turunan', implicit: 'kurva implisit', analysis: 'peta naik-turun', family: 'keluarga F + C', cone: 'kerucut terisi', balloon: 'balon mengembang', ladder: 'tangga tergelincir', ripple: 'riak air',
  cylinder: 'tabung dikuras', box: 'karton dilipat', fence: 'pagar tepi sungai', can: 'kaleng hemat bahan', rectParab: 'persegi di parabola' };
const LETTER = 'ABCDE';

const rec = (s, n) => (s.badai || {})[n] || null;
function stats(s) {
  const B = s.badai || {};
  const done = BADAI.filter((p) => B[p.n]?.done).length, perfect = BADAI.filter((p) => B[p.n]?.perfect).length;
  let hit = 0, tot = 0;
  for (const r of Object.values(B)) for (const v of r.first || []) { if (v != null) { tot++; if (v) hit++; } }
  return { done, perfect, acc: tot ? Math.round((hit / tot) * 100) : null };
}

export function render(root, { app, params }) {
  const n = Number(params.q.n);
  if (BADAI_BY_N[n]) return scene(root, app, BADAI_BY_N[n]);
  return hub(root, app, params.q.part ? Number(params.q.part) : 0);
}

// ---------------- Hub ----------------
function hub(root, app, partFilter) {
  const s = app.s, st = stats(s);
  const next = BADAI.find((p) => !rec(s, p.n)?.done);
  const tile = (p) => {
    const r = rec(s, p.n), cls = r?.perfect ? 'perfect' : r?.done ? 'done' : r ? 'tried' : '';
    return `<a class="bd-tile ${cls}" href="#/badai?n=${p.n}" title="${esc(KIND_LABEL[p.anim.kind] || '')}">${p.n}${r?.perfect ? '<i>★</i>' : r?.done ? '<i>✓</i>' : ''}</a>`;
  };
  root.innerHTML = `<h1>🌩️ Simulasi Badai</h1>
    <p class="muted" style="max-width:860px">100 soal sulit Limit &amp; Turunan. Setiap soal dibuka dengan <b>animasi</b> yang memperlihatkan maknanya. Setelah itu kamu <b>menebak langkah demi langkah</b>; pembahasan tiap langkah baru terbuka setelah kamu memilih. Terakhir, tulis jawaban akhirnya untuk dinilai otomatis.</p>
    <div class="grid g3" style="margin:14px 0">
      <div class="card tile"><div class="ico">⛵</div><div style="flex:1"><div class="big">${st.done}<span class="small muted"> / 100</span></div><div class="small muted">badai ditaklukkan</div><div class="bar" style="margin-top:8px"><i style="width:${st.done}%"></i></div></div></div>
      <div class="card tile"><div class="ico">★</div><div><div class="big">${st.perfect}</div><div class="small muted">sempurna (semua langkah tertebak)</div></div></div>
      <div class="card tile"><div class="ico">🎯</div><div><div class="big">${st.acc ?? '–'}${st.acc != null ? '%' : ''}</div><div class="small muted">tebakan langkah yang tepat</div></div></div>
    </div>
    <div class="spread" style="flex-wrap:wrap;gap:10px;margin-bottom:12px">
      <nav class="pill-tabs" aria-label="Bagian"><a href="#/badai" class="${partFilter ? '' : 'on'}">Semua</a>${PARTS.map((P) => `<a href="#/badai?part=${P.id}" class="${partFilter === P.id ? 'on' : ''}">${P.icon} ${['I', 'II', 'III', 'IV', 'V'][P.id - 1]}</a>`).join('')}</nav>
      ${next ? `<a class="btn primary" href="#/badai?n=${next.n}">⛵ Lanjut: Soal ${next.n}</a>` : '<span class="chip gold">🏆 Semua badai sudah ditaklukkan</span>'}
    </div>
    ${PARTS.filter((P) => !partFilter || P.id === partFilter).map((P) => {
      const items = BADAI.filter((p) => p.n >= P.range[0] && p.n <= P.range[1]);
      const d = items.filter((p) => rec(s, p.n)?.done).length;
      return `<section class="card bd-part"><div class="spread" style="gap:10px;flex-wrap:wrap"><h2 style="margin:0">${P.icon} Bagian ${['I', 'II', 'III', 'IV', 'V'][P.id - 1]} · ${esc(P.name)}</h2><span class="chip">${d}/${items.length}</span></div>
        <p class="small muted" style="margin:6px 0 12px">${esc(P.blurb)}</p><div class="bd-tiles">${items.map(tile).join('')}</div></section>`;
    }).join('')}
    <p class="small muted" style="margin-top:14px">Sumber soal: bank latihan "100 Soal Latihan Pemantapan: Limit dan Turunan". Kunci jawaban disusun dan diverifikasi numerik untuk aplikasi ini.</p>`;
}

// ---------------- Satu soal ----------------
function scene(root, app, P) {
  const part = partOf(P.n), prev = BADAI_BY_N[P.n - 1], next = BADAI_BY_N[P.n + 1];
  const old = rec(app.s, P.n);
  let k = 0;
  const first = [];
  let tries = 0;
  root.innerHTML = `<div class="bd-top"><a class="btn ghost small" href="#/badai${part ? `?part=${part.id}` : ''}">← Semua badai</a>
      <span class="chip">${part.icon} Bagian ${['I', 'II', 'III', 'IV', 'V'][part.id - 1]} · Soal ${P.n}</span>
      <span class="chip">${esc(TOPIC[P.topic]?.name || '')}</span><span style="flex:1"></span>
      ${prev ? `<a class="btn ghost small" href="#/badai?n=${prev.n}" aria-label="Soal sebelumnya">‹ ${prev.n}</a>` : ''}${next ? `<a class="btn ghost small" href="#/badai?n=${next.n}" aria-label="Soal berikutnya">${next.n} ›</a>` : ''}</div>
    <div class="card parch bd-q">${old?.done ? `<span class="chip ${old.perfect ? 'gold' : 'teal'}" style="float:right">${old.perfect ? '★ sempurna' : '✓ selesai'}</span>` : ''}<div class="qstatement">${rich(P.tex)}</div></div>
    <div class="bd-grid">
      <section class="card bd-animcard"><h3 style="margin:0 0 8px">🎬 Simulasi · <span class="muted small">${esc(KIND_LABEL[P.anim.kind] || '')}</span></h3>${old?.done ? '' : '<p class="small bd-lock">🔒 Angka yang merupakan jawaban ditampilkan sebagai <b>?</b> dan terbuka setelah soalnya terjawab.</p>'}<div class="bd-anim"></div></section>
      <section class="card parch bd-steps"><h3 style="margin:0 0 6px">🧭 Tebak langkah berikutnya</h3><p class="small muted" style="margin:0 0 10px">Pilih dulu, baru pembahasannya terbuka. Tebakan pertama yang dicatat.</p>
        <div class="bd-dots">${P.steps.map((_, i) => `<span data-dot="${i}"></span>`).join('')}</div><div class="bd-step"></div><ol class="bd-trail"></ol></section>
    </div>
    <section class="card parch bd-final" hidden></section>`;
  const anim = mountAnim(root.querySelector('.bd-anim'), P.anim, { locked: !old?.done });
  const unlock = () => { anim.unlock(); root.querySelector('.bd-lock')?.remove(); };
  const stepEl = root.querySelector('.bd-step'), trail = root.querySelector('.bd-trail'), finalEl = root.querySelector('.bd-final');

  const drawStep = () => {
    root.querySelectorAll('[data-dot]').forEach((d, i) => { d.className = i < k ? (first[i] ? 'ok' : 'no') : i === k ? 'cur' : ''; });
    if (k >= P.steps.length) { stepEl.innerHTML = ''; showFinal(); return; }
    const S = P.steps[k], order = shuffle(mulberry32(P.n * 97 + k * 13 + 7), S.choices.map((_, i) => i));
    stepEl.innerHTML = `<p class="small muted" style="margin:0">Langkah ${k + 1} dari ${P.steps.length}</p><p style="font-weight:700;margin:4px 0 10px">${rich(S.ask)}</p>
      <div class="choices">${order.map((i, j) => `<button type="button" class="choice" data-c="${i}"><span class="k">${LETTER[j]}</span><span>${rich(S.choices[i])}</span></button>`).join('')}</div><div class="bd-why"></div>`;
    stepEl.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.c))));
  };
  const pick = (i) => {
    const S = P.steps[k], ok = i === S.ans;
    if (first[k] != null) return;
    first[k] = ok;
    stepEl.querySelectorAll('[data-c]').forEach((b) => { b.disabled = true; const c = Number(b.dataset.c); if (c === S.ans) b.classList.add('right'); else if (c === i) b.classList.add('wrong'); });
    stepEl.querySelector('.bd-why').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? 'Tepat!' : 'Belum tepat.'}</b> ${rich(S.why)}${S.work ? `<div class="bd-work">${rich(S.work)}</div>` : ''}</div>
      <button type="button" class="btn primary" data-next style="margin-top:10px">${k + 1 < P.steps.length ? 'Langkah berikutnya →' : 'Ke jawaban akhir →'}</button>`;
    stepEl.querySelector('[data-next]').addEventListener('click', () => {
      trail.insertAdjacentHTML('beforeend', `<li class="${ok ? 'ok' : 'no'}">${rich(S.choices[S.ans])}${S.work ? ` <span class="bd-work-in">${rich(S.work)}</span>` : ''}</li>`);
      k++; drawStep();
    });
    app.store.update((s) => logDeepen(s, 'badai', { ok, topic: P.topic, fam: S.fam }));
  };

  const showFinal = () => {
    finalEl.hidden = false;
    finalEl.innerHTML = `<h3 style="margin:0 0 4px">🏁 Jawaban akhir</h3><p class="small muted" style="margin:0 0 12px">Tulis bentuk eksak bila bisa (misalnya 3/2, sqrt(2), 12/(25pi)). Untuk ekspresi, gunakan x sebagai variabel; papan ketik matematika tersedia.</p>
      <div class="bd-fields">${P.finals.map((F, i) => `<div class="bd-field" data-f="${i}"><label for="bdf${i}">${rich(F.label)}</label>
        ${F.fmt === 'mc' ? `<div class="choices">${shuffle(mulberry32(P.n * 7 + i), F.choices.map((_, j) => j)).map((j, t) => `<button type="button" class="choice" data-mc="${j}"><span class="k">${LETTER[t]}</span><span>${rich(F.choices[j])}</span></button>`).join('')}</div>`
          : `<input id="bdf${i}" class="math-input" autocomplete="off" spellcheck="false" placeholder="${F.fmt === 'list' ? 'contoh: -2, 2' : F.fmt === 'expr' ? 'contoh: 3x^2 - 2x' : 'contoh: 3/2'}">`}
        <div class="bd-fb small"></div></div>`).join('')}</div>
      <div class="spread" style="gap:10px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn primary" data-check>✓ Periksa</button><span class="bd-actions"></span></div>`;
    const mcSel = {};
    finalEl.querySelectorAll('[data-mc]').forEach((b) => b.addEventListener('click', () => {
      const box = b.closest('[data-f]'); box.querySelectorAll('[data-mc]').forEach((x) => x.classList.toggle('sel', x === b)); mcSel[box.dataset.f] = Number(b.dataset.mc);
    }));
    finalEl.querySelectorAll('input.math-input').forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } }));
    finalEl.querySelector('[data-check]').addEventListener('click', check);
    finalEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    function check() {
      let all = true, empty = false;
      P.finals.forEach((F, i) => {
        const box = finalEl.querySelector(`[data-f="${i}"]`), fb = box.querySelector('.bd-fb');
        let res;
        if (F.fmt === 'mc') res = mcSel[i] == null ? { correct: false, empty: true, msg: 'Pilih salah satu.' } : { correct: mcSel[i] === F.ans };
        else {
          const v = box.querySelector('input').value.trim();
          const q = { fmt: F.fmt, ans: F.ans, vars: F.vars, dom: F.dom, wrong: F.wrong, constant: F.constant, topic: P.topic };
          res = grade(q, v);
          if (!res.correct && !res.empty && F.alts) for (const a of F.alts) { if (grade({ ...q, ans: a }, v).correct) { res = { correct: true }; break; } }
        }
        if (res.empty) empty = true;
        all = all && res.correct;
        fb.className = `bd-fb small ${res.correct ? 'ok' : 'no'}`;
        fb.innerHTML = res.correct ? `✓ Benar${res.info ? ` · ${esc(res.info)}` : ''}` : `✗ ${res.msg ? rich(res.msg) : 'Belum tepat.'}`;
      });
      if (empty && !all) return;
      tries++;
      const actions = finalEl.querySelector('.bd-actions');
      if (all) {
        const perfect = first.every(Boolean);
        app.store.update((s) => {
          const B = s.badai || (s.badai = {});
          const r = B[P.n] || (B[P.n] = {});
          const wasDone = r.done;
          r.done = true; r.perfect = r.perfect || perfect; r.first = r.first || first.slice(); r.tries = (r.tries || 0) + tries; r.at = Date.now();
          logDeepen(s, 'badai-final', { ok: true, topic: P.topic, score: first.filter(Boolean).length, total: first.length });
          if (!wasDone && perfect) logDeepen(s, 'badai-perfect', { ok: true, topic: P.topic });
          return s;
        });
        toast(perfect ? '★ Badai ditaklukkan dengan sempurna! Bukti numerik terbuka.' : '⛵ Badai ditaklukkan! Bukti numerik terbuka.');
        unlock();
        actions.innerHTML = `${next ? `<a class="btn teal" href="#/badai?n=${next.n}">Soal ${next.n} →</a>` : ''}<a class="btn ghost" href="#/badai">Daftar badai</a>`;
        finalEl.querySelector('[data-check]').disabled = true;
      } else {
        app.store.update((s) => { const B = s.badai || (s.badai = {}); const r = B[P.n] || (B[P.n] = {}); r.first = r.first || first.slice(); r.tries = (r.tries || 0) + 1; return logDeepen(s, 'badai-final', { ok: false, topic: P.topic }); });
        if (tries >= 2 && !actions.querySelector('[data-key]')) {
          actions.innerHTML = '<button type="button" class="btn ghost" data-key>🔑 Lihat kunci</button>';
          actions.querySelector('[data-key]').addEventListener('click', () => {
            P.finals.forEach((F, i) => { const fb = finalEl.querySelector(`[data-f="${i}"] .bd-fb`); fb.innerHTML += `<div class="bd-key">Kunci: ${rich(F.fmt === 'mc' ? F.choices[F.ans] : answerText({ ...F, ans: F.ans }))}</div>`; });
            actions.innerHTML = '<span class="small muted">Kunci dibuka. Coba soal ini lagi besok tanpa melihat kunci.</span>';
            unlock();
          });
        }
      }
    }
  };
  drawStep();
  return () => anim.stop();
}
