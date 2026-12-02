// Komponen soal: semua format input, validasi, petunjuk bertahap, diagnosis, pembahasan.
import { rich, esc, texToMathML } from '../math/tex.js';
import { parse, toTex, compile } from '../math/expr.js';
import { grade, answerText, prepInput, splitList } from '../engine/grade.js';
import { miuEl } from './art.js';
import { MIU, pickLine } from '../data/dialog.js';
import { TOPIC, LEVELS, CATEGORIES } from '../data/bank.js';
import { miniPlot, Plot } from './plot.js';
import { mulberry32, shuffle, hashStr, deriv, fmt } from '../math/numeric.js';
import { modal } from './dom.js';
import { keyboardActive, insertAtCursor } from './mathkeys.js';
import { ESTIMATE_BUCKETS, bucketOf, CONF_LEVELS } from '../engine/deepen.js';
import { WHATIF } from '../data/whatif.js';

const KEYS = ['^', 'sqrt(', 'pi', '/', '(', ')', 'sin(', 'cos(', 'tan(', 'ln(', 'log_2(', '|'];

function choiceOrder(q, n) {
  return shuffle(mulberry32(hashStr(String(q.id))), [...Array(n).keys()]);
}

export function inputHTML(q, key, value) {
  const v = value ?? '';
  switch (q.fmt) {
    case 'mc': case 'tf': {
      const order = choiceOrder(q, q.choices.length);
      return `<div class="choices" role="radiogroup">${order.map((i, k) => `<button type="button" class="choice ${String(v) === String(i) && v !== '' ? 'sel' : ''}" role="radio" aria-checked="${String(v) === String(i)}" data-key="${key}" data-choice="${i}"><span class="k">${'ABCDEFGH'[k]}</span><span>${rich(q.choices[i])}</span></button>`).join('')}</div>`;
    }
    case 'graph': {
      const order = choiceOrder(q, q.plots.length);
      return `<div class="choices graph-choices" role="radiogroup">${order.map((i, k) => {
        const f = compile(q.plots[i]);
        return `<button type="button" class="choice ${String(v) === String(i) && v !== '' ? 'sel' : ''}" role="radio" aria-label="Grafik ${'ABCD'[k]}" data-key="${key}" data-choice="${i}"><span class="k">${'ABCD'[k]}</span>${miniPlot((x) => f({ x }), q.view || [-3, 3, -3, 3])}</button>`;
      }).join('')}</div>`;
    }
    case 'num': case 'expr': case 'list': {
      const ph = q.fmt === 'num' ? 'contoh: 8pi/3, 2.5, sqrt(2)' : q.fmt === 'list' ? 'pisahkan dengan koma, contoh: -2, 3' : `contoh: 3x^2 - 2x, sqrt(x), sin(x^2)${q.constant ? ' (+ C boleh)' : ''}`;
      return `<div class="ans-row"><input class="math-input" data-key="${key}" value="${esc(v)}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jawaban ${q.label ? esc(q.label) : ''}"></div>
        <div class="preview" data-preview="${key}" aria-live="polite"></div>
        ${q.fmt !== 'list' && !keyboardActive() ? `<div class="keypad" data-pad="${key}">${KEYS.map((k) => `<button type="button" data-ins="${k}">${k.replace('(', '()').replace('sqrt()', '√').replace('pi', 'π')}</button>`).join('')}</div>` : ''}`;
    }
    case 'order': {
      const order = Array.isArray(v) && v.length ? v : shuffle(mulberry32(hashStr(q.id + 'o')), [...q.items.keys()]);
      return `<ol class="order-list" data-key="${key}">${order.map((i, k) => `<li data-item="${i}"><span class="n">${k + 1}</span><span>${rich(q.items[i])}</span><button type="button" class="btn sm" data-move="-1" aria-label="Naikkan">↑</button><button type="button" class="btn sm" data-move="1" aria-label="Turunkan">↓</button></li>`).join('')}</ol>`;
    }
    case 'slider': {
      const [lo, hi] = q.range;
      const start = v === '' ? lo + (hi - lo) * 0.15 : Number(v);
      return `<div class="lab-stage" data-sliderplot="${key}"></div>
        <div class="ctrl" style="margin-top:8px"><label>Posisi x <output data-out="${key}">${fmt(start, 2)}</output></label>
        <input type="range" data-key="${key}" min="${lo}" max="${hi}" step="0.01" value="${start}" aria-label="Geser posisi x"></div>`;
    }
    case 'multi':
      return q.parts.map((p, i) => `<div class="part" data-partwrap="${i}"><div class="part-label">${rich(p.label)}</div>${inputHTML(p, `${key}.${i}`, Array.isArray(v) ? v[i] : '')}</div>`).join('');
    case 'uraian':
      return `<div class="rubric-note small muted">Soal uraian: tiap langkah dinilai terpisah sesuai bobot poinnya, seperti lembar jawaban ujian. Total ${q.parts.reduce((a, p) => a + (p.pts ?? 1), 0)} poin.</div>` +
        q.parts.map((p, i) => `<div class="part step" data-partwrap="${i}"><div class="part-label">${rich(p.label)} <span class="chip pts">${p.pts ?? 1} poin</span></div>${inputHTML(p, `${key}.${i}`, Array.isArray(v) ? v[i] : '')}<div class="step-fb" data-stepfb="${i}"></div></div>`).join('');
  }
  return '';
}

function drawSlider(el, q, key) {
  const box = el.querySelector(`[data-sliderplot="${key}"]`);
  const inp = el.querySelector(`input[data-key="${key}"]`);
  if (!box || !inp) return;
  const f = compile(q.fn), f2 = q.fn2 ? compile(q.fn2) : null;
  const x = Number(inp.value);
  const [xmin, xmax, ymin, ymax] = q.view;
  const p = new Plot({ xmin, xmax, ymin, ymax, width: 600, height: 320 });
  p.grid();
  if (f2) p.fn((t) => f2({ x: t }), { color: '#9b7fd1', dash: '8 6' });
  p.fn((t) => f({ x: t }));
  const y = f({ x }), m = deriv((t) => f({ x: t }), x);
  p.ray(x, y, m, { color: '#ef7b62', width: 2 });
  p.point(x, y, { label: `m ≈ ${fmt(m, 2)}` });
  box.innerHTML = p.svg();
  el.querySelector(`[data-out="${key}"]`).textContent = fmt(x, 2);
}

export function readResponse(el, q, key) {
  switch (q.fmt) {
    case 'mc': case 'tf': case 'graph': {
      const s = el.querySelector(`.choice.sel[data-key="${key}"]`);
      return s ? Number(s.dataset.choice) : null;
    }
    case 'num': case 'expr': case 'list': return el.querySelector(`input[data-key="${key}"]`)?.value ?? '';
    case 'order': return [...el.querySelectorAll(`ol[data-key="${key}"] li`)].map((li) => Number(li.dataset.item));
    case 'slider': return Number(el.querySelector(`input[data-key="${key}"]`)?.value);
    case 'multi': case 'uraian': return q.parts.map((p, i) => readResponse(el, p, `${key}.${i}`));
  }
  return null;
}

export function responseText(q, r) {
  if (r == null || r === '') return '(kosong)';
  if (['mc', 'tf'].includes(q.fmt)) return q.choices[r] ?? '(kosong)';
  if (q.fmt === 'graph') return `Grafik: $${toTex(parse(q.plots[r]))}$`;
  if (q.fmt === 'order') return r.map((i, k) => `${k + 1}. ${q.items[i]}`).join('\n');
  if (q.fmt === 'slider') return `x = ${fmt(r, 2)}`;
  if (q.fmt === 'multi' || q.fmt === 'uraian') return q.parts.map((p, i) => `${p.label} ${responseText(p, r[i])}`).join('\n');
  return String(r);
}

function previewOf(q, val) {
  const t = prepInput(val);
  if (!t) return '';
  try {
    if (q.fmt === 'list') return splitList(t).map((s) => texToMathML(toTex(parse(prepInput(s))))).join(' , ');
    return texToMathML(toTex(parse(t)) + (q.constant && !/[CcKk]/.test(t) ? '' : ''), false);
  } catch (e) {
    return `<span class="err">⚠ ${esc(e.message)}</span>`;
  }
}

export function solutionHTML(q, { showWrong = true } = {}) {
  const lab = q.viz || TOPIC[q.topic]?.lab;
  const wrongs = (q.parts ? q.parts.flatMap((p) => [...(p.wrong || []).map(([, m]) => m), ...(p.fb ? [p.fb] : [])]) : (q.wrong || []).map(([, m]) => m));
  return `<div class="solution"><h4 style="margin:0 0 8px">🧭 Pembahasan langkah demi langkah</h4>
    <ol>${q.sol.map(([tex, why]) => `<li>${rich(tex)}<div class="why">${rich(why)}</div></li>`).join('')}</ol>
    <p style="margin-top:10px"><b>Jawaban:</b> ${rich(answerText(q))}</p>
    ${q.interp ? `<p><b>Interpretasi:</b> ${rich(q.interp)}</p>` : ''}
    ${showWrong && wrongs.length ? `<details><summary>Pendekatan keliru yang sering terjadi</summary><ul>${wrongs.map((m) => `<li>${rich(m)}</li>`).join('')}</ul></details>` : ''}
    ${lab ? `<p class="small" style="margin-top:8px"><a href="#/lab/${lab}">🔬 Visualisasikan di Laboratorium</a></p>` : ''}
  </div>`;
}

/**
 * Pasang soal ke elemen.
 * opts: { mode: 'practice'|'guided'|'challenge'|'exam', value, onChange, onFirst, onDone, onNext, onNewNumbers, onRemind, acc, meta: true, nextLabel }
 */
export function mountQuestion(host, q, opts = {}) {
  // Wadah baru setiap pemasangan agar listener soal lama tidak ikut terpicu.
  host.innerHTML = '';
  const el = document.createElement('div');
  host.append(el);
  const mode = opts.mode || 'practice';
  const S = { attempts: 0, hints: 0, solved: false, first: false, wrongCount: 0, lastDiag: null, conf: null, est: null };
  const acc = opts.acc || [];
  const topic = TOPIC[q.topic];
  const exam = mode === 'exam';
  const challenge = mode === 'challenge';
  const guided = mode === 'guided';
  const stepwise = q.fmt === 'uraian' && !exam;
  const hasGen = !!q.gen && !!opts.onNewNumbers;

  el.innerHTML = `<div class="qcard ${guided ? '' : 'card parch'}">
    ${opts.meta === false ? '' : `<div class="qhead">
      <span class="chip teal">${esc(topic?.name || '')}</span>
      <span class="chip gold">Level ${q.level} · ${LEVELS[q.level]}</span>
      <span class="chip" title="Kategori pola soal">${q.cat} · ${CATEGORIES[q.cat]}</span>
      ${q.boss ? '<span class="chip coral">👑 Boss</span>' : ''}${q.variant ? '<span class="chip">🎲 Angka baru</span>' : ''}
      ${opts.progress ? `<span class="chip" style="margin-left:auto">${opts.progress}</span>` : ''}
    </div>
    <details class="qobj"><summary>🎯 Tujuan belajar & prasyarat</summary><p style="margin:6px 0 0">${rich(q.obj)}</p>
      <p class="small" style="margin:4px 0 0">Prasyarat: ${(topic?.prereq || []).map((p) => esc(TOPIC[p].name)).join(', ') || 'tidak ada'}</p>
      <p class="src-tag" style="margin:4px 0 0">Soal ditulis baru untuk aplikasi ini; cakupan mengikuti RPS ITS (${esc(topic?.rps || '')}).</p></details>`}
    <div class="qstatement">${rich(q.q)}</div>
    <div class="qinput">${inputHTML(q, 'r', opts.value)}</div>
    ${!exam && opts.estimate && q.fmt === 'num' && !challenge ? `<div class="meta-row est-row"><span class="small"><b>🧮 Perkiraan dulu:</b> jawabannya kira-kira…</span><div class="chips">${ESTIMATE_BUCKETS.map((b, i) => `<button type="button" class="chip-btn" data-est="${i}">${b.label}</button>`).join('')}</div></div>` : ''}
    ${!exam && opts.confidence && !stepwise ? `<div class="meta-row conf-row"><span class="small"><b>Seberapa yakin?</b></span><div class="chips">${CONF_LEVELS.map((c) => `<button type="button" class="chip-btn" data-conf="${c.id}">${c.icon} ${c.label}</button>`).join('')}</div></div>` : ''}
    ${exam ? '' : `<div class="qactions">
      ${stepwise ? '' : '<button class="btn teal" data-act="check">✔ Periksa</button>'}
      ${challenge ? '' : `<button class="btn" data-act="hint">💡 Petunjuk <span data-hc>0</span>/3</button>`}
      ${challenge || guided ? '' : `<button class="btn" data-act="solution" disabled title="Tersedia setelah satu percobaan sungguh-sungguh">📖 Lihat solusi</button>`}
      ${hasGen && !challenge ? `<button class="btn" data-act="new">🎲 Angka baru</button>` : ''}
      <button class="btn primary" data-act="next" hidden>${opts.nextLabel || 'Lanjut ➜'}</button>
    </div>
    <div class="hints"></div><div class="fb"></div><div class="calnote"></div><div class="whatif"></div><div class="sol"></div>`}
  </div>`;

  const $q = (s) => el.querySelector(s);
  const change = () => opts.onChange?.(readResponse(el, q, 'r'));

  // ---- Interaksi input ----
  el.addEventListener('click', (e) => {
    const c = e.target.closest('.choice');
    if (c && !c.disabled) {
      el.querySelectorAll(`.choice[data-key="${c.dataset.key}"]`).forEach((b) => { b.classList.remove('sel'); b.setAttribute('aria-checked', 'false'); });
      c.classList.add('sel'); c.setAttribute('aria-checked', 'true');
      change();
    }
    const ins = e.target.closest('[data-ins]');
    if (ins) {
      const pad = ins.closest('[data-pad]').dataset.pad;
      const inp = el.querySelector(`input[data-key="${pad}"]`);
      inp.focus();
      insertAtCursor(inp, ins.dataset.ins);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const mv = e.target.closest('[data-move]');
    if (mv) {
      const li = mv.closest('li'), d = Number(mv.dataset.move);
      const sib = d < 0 ? li.previousElementSibling : li.nextElementSibling;
      if (sib) { d < 0 ? sib.before(li) : sib.after(li); [...li.parentElement.children].forEach((x, i) => (x.querySelector('.n').textContent = i + 1)); mv.focus(); change(); }
    }
    const act = e.target.closest('[data-act]');
    if (act) handlers[act.dataset.act]?.();
  });
  el.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('input.math-input')) {
      const key = t.dataset.key;
      const sub = key === 'r' ? q : q.parts[Number(key.split('.')[1])];
      const pv = el.querySelector(`[data-preview="${key}"]`);
      if (pv) { pv.innerHTML = previewOf(sub, t.value); pv.classList.toggle('err', pv.querySelector('.err') != null); }
      change();
    }
    if (t.matches('input[type=range][data-key]')) {
      const key = t.dataset.key;
      drawSlider(el, key === 'r' ? q : q.parts[Number(key.split('.')[1])], key);
      change();
    }
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input.math-input') && !exam) {
      e.preventDefault();
      if (stepwise) { const i = Number(e.target.dataset.key.split('.')[1]); stepCheck(i); } else handlers.check();
    }
  });
  // gambar slider awal & pratinjau awal
  el.querySelectorAll('input[type=range][data-key]').forEach((inp) => { const k = inp.dataset.key; drawSlider(el, k === 'r' ? q : q.parts[Number(k.split('.')[1])], k); });
  el.querySelectorAll('input.math-input').forEach((inp) => { if (inp.value) inp.dispatchEvent(new Event('input', { bubbles: true })); });

  function feedback(kind, mood, html) {
    $q('.fb').innerHTML = `<div class="feedback ${kind}"><div class="mentor">${miuEl(mood, acc)}<div class="speech"><b>Kapiten Miu</b><div>${html}</div></div></div></div>`;
  }
  function lock() { el.querySelectorAll('.qinput input, .qinput button, .meta-row button').forEach((b) => (b.disabled = true)); }
  el.addEventListener('click', (e) => {
    const c = e.target.closest('[data-conf], [data-est]');
    if (!c || S.first) return;
    const row = c.closest('.meta-row');
    row.querySelectorAll('.chip-btn').forEach((b) => b.classList.toggle('on', b === c));
    if (c.dataset.conf) S.conf = c.dataset.conf; else S.est = Number(c.dataset.est);
  });
  /** Catatan kalibrasi setelah percobaan pertama: keyakinan dan perkiraan dibandingkan hasil. */
  function calibrationNote(ok) {
    const out = [];
    if (S.conf === 'sure' && !ok) out.push('⚠️ <b>Yakin tapi keliru.</b> Ini jenis kesalahan paling berbahaya di ujian, jadi topik ini dijadwalkan review lebih awal.');
    else if (S.conf === 'guess' && ok) out.push('🎯 Benar walau menebak: tandanya konsep ini belum mantap. Coba satu soal serupa lagi.');
    if (S.est != null) {
      const actual = bucketOf(q);
      if (actual != null) out.push(actual === S.est ? `🧮 Perkiraanmu tepat (${ESTIMATE_BUCKETS[actual].label}).` : `🧮 Perkiraanmu ${ESTIMATE_BUCKETS[S.est].label}, jawaban sebenarnya di ${ESTIMATE_BUCKETS[actual].label}. ${ok ? 'Hitunganmu benar, tapi intuisi besarnya perlu dilatih.' : 'Cek apakah hasil hitunganmu masuk akal dengan perkiraan ini.'}`);
    }
    if (out.length) $q('.calnote').innerHTML = `<div class="notice small" style="margin-top:8px">${out.join('<br>')}</div>`;
  }
  /** Pertanyaan lanjutan "Bagaimana jika?" setelah soal selesai. */
  function showWhatIf() {
    const W = opts.whatif === false ? null : WHATIF[q.baseId || q.id];
    const box = $q('.whatif');
    if (!W || !box) return;
    const order = shuffle(mulberry32(hashStr(String(q.seed ?? q.id)) + 7), W.choices.map((_, i) => i));
    box.innerHTML = `<div class="card whatif-card"><div class="small muted">🤔 Bagaimana jika?</div><div style="margin:4px 0 8px">${rich(W.q)}</div>
      <div class="stack">${order.map((i, k) => `<button type="button" class="choice" data-wi="${i}"><span class="k">${'ABCD'[k]}</span><span>${rich(W.choices[i])}</span></button>`).join('')}</div><div class="wi-fb"></div></div>`;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wi]');
      if (!b || box.dataset.done) return;
      box.dataset.done = '1';
      const i = Number(b.dataset.wi), ok = i === W.ans;
      box.querySelectorAll('[data-wi]').forEach((x) => { x.disabled = true; if (Number(x.dataset.wi) === W.ans) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      box.querySelector('.wi-fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}" style="padding:8px 12px;margin-top:8px">${ok ? '✔ Tepat.' : '✘ Belum.'} ${rich(W.why)}</div>`;
      opts.onWhatIf?.({ ok, id: q.baseId || q.id });
    });
  }
  function markParts(g) {
    if (!g.parts) return;
    g.parts.forEach((p, i) => { const w = el.querySelector(`[data-partwrap="${i}"]`); w?.classList.toggle('ok', p.correct); w?.classList.toggle('no', !p.correct); });
  }
  function showSolution() { $q('.sol').innerHTML = solutionHTML(q); }

  // ---- Mode uraian langkah demi langkah (latihan) ----
  // Percobaan pertama tiap langkah menentukan poin (seperti ujian); boleh mencoba lagi untuk belajar,
  // atau membuka kunci langkah agar bisa lanjut tanpa poin (seperti "error carried forward" yang dimaafkan).
  const SW = { cur: 0, first: [], revealed: [], done: [], tags: [], diag: null };
  const REVEALED = stepwise ? Math.max(0, Math.min((opts.revealed | 0), q.parts.length - 1)) : 0;
  function stepWrap(i) { return el.querySelector(`[data-partwrap="${i}"]`); }
  function stepLock(i, locked) { stepWrap(i)?.querySelectorAll('input, button').forEach((b) => { if (!b.dataset.stepact) b.disabled = locked; }); stepWrap(i)?.classList.toggle('locked', locked); }
  function stepControls(i) {
    const w = stepWrap(i);
    if (!w || w.querySelector('.step-actions')) return;
    w.insertAdjacentHTML('beforeend', `<div class="row step-actions" style="margin-top:6px"><button class="btn sm teal" data-stepact="check" data-i="${i}">✔ Periksa langkah ${i + 1}</button><button class="btn sm" data-stepact="reveal" data-i="${i}" hidden>🔑 Buka kunci langkah ini</button></div>`);
  }
  function stepFb(i, kind, html) { const b = el.querySelector(`[data-stepfb="${i}"]`); if (b) b.innerHTML = html ? `<div class="step-note ${kind}">${html}</div>` : ''; }
  function stepAdvance(i) {
    SW.done[i] = true;
    stepWrap(i)?.querySelectorAll('input, button').forEach((x) => (x.disabled = true));
    stepWrap(i)?.querySelector('.step-actions')?.remove();
    const nxt = i + 1;
    if (nxt < q.parts.length) { SW.cur = nxt; stepLock(nxt, false); stepControls(nxt); stepWrap(nxt)?.querySelector('input,button.choice')?.focus(); }
    else stepFinish();
  }
  function stepCheck(i) {
    if (S.solved || i !== SW.cur || SW.done[i]) return;
    const p = q.parts[i];
    const resp = readResponse(el, p, `r.${i}`);
    const g = grade({ topic: q.topic, ...p }, resp);
    if (g.empty || g.invalid) { stepFb(i, 'info', esc(g.msg || 'Isi jawaban langkah ini dulu.')); return; }
    if (SW.first[i] == null) { SW.first[i] = g.correct; if (!g.correct) { SW.tags.push(p.tag, g.tag); SW.diag = SW.diag || g.msg || p.fb || null; } }
    S.attempts++;
    const w = stepWrap(i);
    w?.classList.toggle('ok', g.correct); w?.classList.toggle('no', !g.correct);
    if (g.correct) {
      const pts = SW.first[i] ? p.pts ?? 1 : 0;
      stepFb(i, 'ok', `✔ Benar${pts ? ` · +${pts} poin` : ' · 0 poin (benar setelah percobaan ulang)'}${g.info ? ` · ${esc(g.info)}` : ''}`);
      stepAdvance(i);
      return;
    }
    S.wrongCount++;
    S.lastDiag = g.msg || p.fb || null;
    stepFb(i, 'no', `✘ Belum tepat. ${g.msg ? rich(g.msg) : p.fb ? rich(p.fb) : 'Periksa lagi langkah ini, atau buka petunjuk.'}<br><span class="small muted">Poin langkah ini hangus, tetapi kamu tetap boleh memperbaikinya untuk belajar.</span>`);
    const rv = w?.querySelector('[data-stepact=reveal]'); if (rv) rv.hidden = false;
    const sb = $q('[data-act=solution]'); if (sb) sb.disabled = false;
    el.querySelectorAll(`.choice.wrong`).forEach((b) => b.classList.remove('wrong'));
    opts.onWrong?.({ attempts: S.attempts, diag: g.msg });
  }
  function stepReveal(i) {
    if (i !== SW.cur || SW.done[i]) return;
    SW.revealed[i] = true;
    if (SW.first[i] == null) { SW.first[i] = false; SW.tags.push(q.parts[i].tag); }
    stepFb(i, 'info', `🔑 Kunci langkah ini: ${rich(answerText(q.parts[i]))} · 0 poin. Lanjutkan dengan kunci ini.`);
    stepAdvance(i);
  }
  function stepScore() {
    const rows = q.parts.map((p, i) => ({ p, earned: SW.first[i] ? p.pts ?? 1 : 0, worked: i < REVEALED })).filter((r) => !r.worked);
    return { rows, score: rows.reduce((a, r) => a + r.earned, 0), total: rows.reduce((a, r) => a + (r.p.pts ?? 1), 0) };
  }
  function rubricTable({ rows, score, total }) {
    return `<table class="tbl rubric"><thead><tr><th>Langkah</th><th>Poin</th></tr></thead><tbody>${rows.map(({ p, earned }) => `<tr class="${earned ? 'ok' : 'no'}"><td>${rich(p.label)}</td><td><b>${earned}</b>/${p.pts ?? 1}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td><b>${score}</b>/${total}</td></tr></tfoot></table>`;
  }
  function stepFinish(revealedAll = false) {
    if (S.solved) return;
    S.solved = true;
    lock();
    const sc = stepScore();
    const full = sc.score === sc.total && !revealedAll;
    const resp = readResponse(el, q, 'r');
    if (!S.first) {
      S.first = true;
      opts.onFirst?.({ ok: full, hint: S.hints > 0, given: responseText(q, resp), diag: SW.diag, resp, score: sc.score, total: sc.total, tags: SW.tags.filter(Boolean) });
    }
    const pct = Math.round((sc.score / sc.total) * 100);
    const line = full ? (S.hints ? pickLine(MIU.correct, q.id.length) : pickLine(MIU.correctNoHint, q.id.length)) : pct >= 60 ? 'Sebagian besar langkahmu sudah benar. Lihat langkah yang kehilangan poin, lalu coba soal serupa dengan angka baru.' : pickLine(MIU.wrongRepeated, q.id.length);
    feedback(full ? 'ok' : pct >= 60 ? 'info' : 'no', full ? 'celebrate' : pct >= 60 ? 'happy' : 'encourage', `<b>Nilai uraian: ${sc.score}/${sc.total} (${pct}%)</b><br>${esc(line)}${rubricTable(sc)}
      ${!full ? `<div class="row" style="margin-top:8px"><button class="btn sm" data-act="explain">🔍 Jelaskan kesalahanku</button>${hasGen ? '<button class="btn sm" data-act="new">🎲 Coba angka baru</button>' : ''}${opts.onRemind ? '<button class="btn sm" data-act="remind">📅 Ulang besok</button>' : ''}</div>` : ''}`);
    showSolution();
    showWhatIf();
    const nx = $q('[data-act=next]'); if (nx) { nx.hidden = false; nx.focus(); }
    $q('[data-act=solution]')?.setAttribute('disabled', '');
    opts.onDone?.({ ok: full, attempts: S.attempts, hints: S.hints, firstOk: full && S.hints === 0, score: sc.score, total: sc.total });
  }
  if (stepwise) {
    // Contoh memudar: langkah awal ditampilkan sebagai contoh yang sudah dikerjakan (tanpa poin).
    q.parts.forEach((_, i) => stepLock(i, i !== REVEALED));
    for (let i = 0; i < REVEALED; i++) {
      SW.done[i] = true;
      const w = stepWrap(i);
      w.classList.add('worked');
      w.querySelectorAll('input, button').forEach((x) => (x.disabled = true));
      w.querySelector('.chip.pts')?.remove();
      stepFb(i, 'info', `📘 Contoh: ${rich(answerText(q.parts[i]))}`);
    }
    SW.cur = REVEALED;
    stepControls(REVEALED);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-stepact]');
      if (!b) return;
      const i = Number(b.dataset.i);
      if (b.dataset.stepact === 'check') stepCheck(i); else stepReveal(i);
    });
  }

  const handlers = {
    check() {
      if (S.solved) return;
      const resp = readResponse(el, q, 'r');
      const g = grade(q, resp);
      if (g.empty || g.invalid) { feedback('info', 'confused', `${esc(g.msg || '')}<br><span class="small">${esc(MIU.invalid[0])}</span>`); return; }
      S.attempts++;
      if (!S.first) {
        S.first = true;
        const tags = (g.parts ? g.parts.filter((p) => !p.correct).map((p) => p.tag) : [g.tag]).filter(Boolean);
        const estOk = S.est != null && bucketOf(q) != null ? S.est === bucketOf(q) : null;
        // Catatan kalibrasi dulu, baru onFirst: halaman (mis. Arena) boleh menambahkan catatan lain
        // ke .calnote, dan urutan ini mencegah catatan itu tertimpa.
        calibrationNote(g.correct);
        opts.onFirst?.({ ok: g.correct, hint: S.hints > 0, given: responseText(q, resp), diag: g.msg || null, resp, tags: [...new Set(tags)], conf: S.conf, estOk });
      }
      markParts(g);
      if (['mc', 'graph', 'tf'].includes(q.fmt)) {
        const sel = el.querySelector('.choice.sel');
        sel?.classList.add(g.correct ? 'right' : 'wrong');
      }
      if (g.correct) {
        S.solved = true;
        lock();
        const line = S.wrongCount ? pickLine(MIU.correctAfterWrong, S.attempts) : S.hints === 0 ? pickLine(MIU.correctNoHint, S.attempts + q.id.length) : pickLine(MIU.correct, q.id.length);
        feedback('ok', S.hints === 0 && !S.wrongCount ? 'celebrate' : 'happy', `${esc(line)}${g.info ? `<br><b>Catatan:</b> ${esc(g.info)}` : ''}${S.hints && !challenge ? '<br><span class="small">Karena memakai petunjuk, soal ini belum dihitung sebagai bukti penguasaan. Coba soal serupa tanpa petunjuk!</span>' : ''}`);
        if (!guided) { showSolution(); showWhatIf(); }
        const nx = $q('[data-act=next]'); if (nx) { nx.hidden = false; nx.focus(); }
        $q('[data-act=check]')?.setAttribute('disabled', '');
        opts.onDone?.({ ok: true, attempts: S.attempts, hints: S.hints, firstOk: S.attempts === 1 && S.hints === 0 });
        return;
      }
      S.wrongCount++;
      S.lastDiag = g.msg;
      if (challenge) {
        lock();
        feedback('no', 'confused', `${esc(pickLine(MIU.wrong, q.id.length))}${g.msg ? `<br><b>Diagnosis:</b> ${rich(g.msg)}` : ''}`);
        showSolution();
        const nx = $q('[data-act=next]'); if (nx) nx.hidden = false;
        $q('[data-act=check]')?.setAttribute('disabled', '');
        opts.onDone?.({ ok: false, attempts: S.attempts, hints: S.hints });
        return;
      }
      const diag = g.msg ? rich(g.msg) : esc(MIU.topic[q.topic] || pickLine(MIU.wrong, S.attempts));
      const more = S.wrongCount >= 2 ? `<br><span class="small">${esc(pickLine(MIU.wrongRepeated, S.wrongCount))}</span>` : '';
      feedback('no', S.wrongCount >= 2 ? 'encourage' : 'confused', `<b>${esc(pickLine(MIU.wrong, S.attempts))}</b><br>${diag}${more}
        <div class="row" style="margin-top:10px">
          <button class="btn sm" data-act="explain">🔍 Jelaskan kesalahanku</button>
          <button class="btn sm" data-act="similar">📘 Contoh serupa</button>
          ${hasGen ? '<button class="btn sm" data-act="new">🎲 Coba angka baru</button>' : ''}
          ${opts.onRemind ? '<button class="btn sm" data-act="remind">📅 Ulang besok</button>' : ''}
        </div>`);
      const sb = $q('[data-act=solution]'); if (sb) sb.disabled = false;
      // pilihan salah bisa diubah lagi
      el.querySelectorAll('.choice.wrong').forEach((b) => b.classList.remove('wrong', 'sel'));
      opts.onWrong?.({ attempts: S.attempts, diag: g.msg });
    },
    hint() {
      if (S.hints >= 3) return;
      const labels = ['Konsep', 'Metode/rumus', 'Langkah berikutnya'];
      $q('.hints').insertAdjacentHTML('beforeend', `<div class="hint"><b>Petunjuk ${S.hints + 1} · ${labels[S.hints]}:</b> ${rich(q.hints[S.hints])}</div>`);
      S.hints++;
      $q('[data-hc]').textContent = S.hints;
      if (S.hints >= 3) { $q('[data-act=hint]').disabled = true; const sb = $q('[data-act=solution]'); if (sb) sb.disabled = false; }
      opts.onHint?.(S.hints);
    },
    solution() {
      if (stepwise) {
        if (!S.wrongCount && S.hints < 3) return;
        for (let i = SW.cur; i < q.parts.length; i++) if (SW.first[i] == null) { SW.first[i] = false; SW.tags.push(q.parts[i].tag); }
        stepFinish(true);
        return;
      }
      if (!S.first && S.hints < 3) return;
      showSolution();
      if (!S.solved) {
        S.solved = true;
        lock();
        $q('[data-act=check]')?.setAttribute('disabled', '');
        const nx = $q('[data-act=next]'); if (nx) nx.hidden = false;
        opts.onDone?.({ ok: false, attempts: S.attempts, hints: S.hints, revealed: true });
      }
    },
    explain() {
      const wrongs = (q.parts ? q.parts.flatMap((p) => p.wrong || []) : q.wrong || []).map(([, m]) => m);
      modal(`<div class="mentor">${miuEl('thinking', acc)}<div class="speech"><h3>Mari bedah kesalahannya</h3>
        <p><b>Apa yang diuji soal ini:</b> ${rich(q.obj)}</p>
        <p><b>Diagnosis jawabanmu:</b> ${S.lastDiag ? rich(S.lastDiag) : 'Tidak cocok dengan pola kesalahan umum yang kukenal. Coba periksa ulang setiap langkah, atau buka petunjuk pertama.'}</p>
        ${wrongs.length ? `<p><b>Jebakan yang sering terjadi di soal ini:</b></p><ul>${wrongs.map((m) => `<li>${rich(m)}</li>`).join('')}</ul>` : ''}
        <p><b>Ingat:</b> ${esc(MIU.topic[q.topic] || '')}</p></div></div>
        <div class="row" style="justify-content:flex-end"><button class="btn primary" data-close>Siap mencoba lagi</button></div>`);
    },
    similar() {
      const ex = topic?.lesson?.example;
      if (!ex) return;
      modal(`<h3>📘 Contoh serupa: ${esc(topic.name)}</h3><p>${rich(ex.problem)}</p>
        ${ex.steps.map(([tag, tex, why]) => `<div class="wex-step"><div class="tag">${esc(tag)}</div><div>${rich(tex)}<div class="why">${rich(why)}</div></div></div>`).join('')}
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-close>Kembali ke soal</button></div>`);
    },
    new() { opts.onNewNumbers?.(); },
    remind() { opts.onRemind?.(); const b = $q('[data-act=remind]'); if (b) { b.textContent = '✔ Dijadwalkan besok'; b.disabled = true; } },
    next() { opts.onNext?.(); },
  };

  return {
    getResponse: () => readResponse(el, q, 'r'),
    check: () => handlers.check(),
    state: S,
  };
}
