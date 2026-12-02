// Fitur pendalaman pemahaman (tanpa AI). Semua pembangkit di sini murni dan deterministik
// terhadap benih, sehingga bisa diuji di tests/.
import { QUESTIONS, TOPIC, instantiate } from '../data/bank.js';
import { evalNumber, exprToTex } from '../math/expr.js';
import { mulberry32, shuffle, randInt, pick, fmt } from '../math/numeric.js';
import { familyOf, MISC } from '../data/misconceptions.js';

// ---------------- Keyakinan & perkiraan ----------------
export const CONF_LEVELS = [
  { id: 'sure', icon: '✅', label: 'Yakin' },
  { id: 'unsure', icon: '🤔', label: 'Ragu' },
  { id: 'guess', icon: '🎲', label: 'Menebak' },
];
export const ESTIMATE_BUCKETS = [
  { label: 'negatif (< 0)' }, { label: '0 sampai 1' }, { label: '1 sampai 10' }, { label: '10 sampai 100' }, { label: 'lebih dari 100' },
];
export function bucketOfValue(v) {
  if (!isFinite(v)) return null;
  if (v < 0) return 0;
  if (v <= 1) return 1;
  if (v <= 10) return 2;
  if (v <= 100) return 3;
  return 4;
}
export function bucketOf(q) {
  if (q.fmt !== 'num') return null;
  try { return bucketOfValue(typeof q.ans === 'number' ? q.ans : evalNumber(String(q.ans))); } catch { return null; }
}

// ---------------- Temukan Kesalahan ----------------
const valueText = (part, v) => {
  if (['mc', 'tf', 'graph'].includes(part.fmt)) return part.choices[v];
  if (Array.isArray(v)) return v.map((x) => `$${exprToTex(String(x))}$`).join(', ');
  try { return `$${typeof v === 'number' ? fmt(v) : exprToTex(String(v))}$`; } catch { return String(v); }
};
const keyText = (part) => {
  if (['mc', 'tf', 'graph'].includes(part.fmt)) return part.choices[part.ans];
  if (part.fmt === 'expr') return `$${part.ansTex || exprToTex(String(part.ans))}$`;
  return valueText(part, part.ans);
};
let REASONS = null;
function reasonPool() {
  if (REASONS) return REASONS;
  const set = new Set();
  for (const q of QUESTIONS) for (const p of q.parts || []) for (const w of p.wrong || []) if (w[1] && w[1].length > 15) set.add(w[1]);
  REASONS = [...set];
  return REASONS;
}
export function spotCandidates() {
  return QUESTIONS.filter((q) => q.fmt === 'uraian' && q.parts.some((p) => (p.wrong || []).length));
}
/**
 * Lembar jawaban dengan tepat satu langkah keliru. Kesalahan diambil dari jawaban keliru
 * yang sudah diverifikasi pada soal uraian, sehingga pasti salah dan diagnosisnya jelas.
 */
export function buildSpot(seed, baseId = null) {
  const rnd = mulberry32(seed);
  const base = baseId ? QUESTIONS.find((q) => q.id === baseId) : pick(rnd, spotCandidates());
  const q = base.gen ? instantiate(base, Math.floor(rnd() * 1e6) + 1) : instantiate(base);
  const options = q.parts.map((p, i) => ({ i, w: p.wrong || [] })).filter((x) => x.w.length);
  if (!options.length) return buildSpot(seed + 1);
  const o = pick(rnd, options);
  const [wv, wmsg] = pick(rnd, o.w);
  const steps = q.parts.map((p, i) => ({ label: p.label, text: i === o.i ? valueText(p, wv) : keyText(p), tag: p.tag }));
  const others = shuffle(rnd, reasonPool().filter((m) => m !== wmsg)).slice(0, 3);
  const reasons = shuffle(rnd, [wmsg, ...others]);
  return {
    id: `spot:${base.id}:${seed}`, baseId: base.id, topic: q.topic, statement: q.q, steps, wrongStep: o.i,
    reasons, reasonAns: reasons.indexOf(wmsg), correctText: keyText(q.parts[o.i]), tag: q.parts[o.i].tag,
    fam: familyOf(q.parts[o.i].tag), famName: MISC[familyOf(q.parts[o.i].tag)]?.name || null,
  };
}

// ---------------- Jelaskan Langkah ----------------
const WHYS = {};
/** Alasan pengecoh diambil dari pulau (bab) yang sama agar masuk akal; tanpa angka khusus soal. */
function whyPool(island = '*') {
  if (WHYS[island]) return WHYS[island];
  const set = new Set();
  for (const q of QUESTIONS) {
    if (island !== '*' && TOPIC[q.topic]?.island !== island) continue;
    for (const s of q.sol || []) { const w = (s[1] || '').trim(); if (w.length >= 4 && !/\d/.test(w)) set.add(w); }
  }
  WHYS[island] = [...set];
  return WHYS[island];
}
export function explainCandidates() {
  return QUESTIONS.filter((q) => {
    const st = (q.sol || []).filter((s) => s[1] && s[1].trim().length >= 4);
    return st.length >= 2 && st.length === (q.sol || []).length && new Set(st.map((s) => s[1].trim())).size === st.length;
  });
}
export function buildExplain(seed, baseId = null) {
  const rnd = mulberry32(seed);
  const base = baseId ? QUESTIONS.find((q) => q.id === baseId) : pick(rnd, explainCandidates());
  const q = base.gen ? instantiate(base, Math.floor(rnd() * 1e6) + 1) : instantiate(base);
  const own = q.sol.map((s) => s[1].trim());
  const steps = q.sol.map(([tex, why]) => {
    const w = why.trim();
    const isl = TOPIC[q.topic]?.island;
    let distract = shuffle(rnd, whyPool(isl).filter((x) => x !== w && !own.includes(x))).slice(0, 3);
    if (distract.length < 3) distract = [...distract, ...shuffle(rnd, whyPool().filter((x) => x !== w && !own.includes(x) && !distract.includes(x)))].slice(0, 3);
    const choices = shuffle(rnd, [w, ...distract]);
    return { tex, choices, ans: choices.indexOf(w) };
  });
  return { id: `explain:${base.id}:${seed}`, baseId: base.id, topic: q.topic, statement: q.q, steps };
}

// ---------------- Contoh Memudar ----------------
/** Tiga soal uraian bertopik sama: 2 langkah contoh, lalu 1, lalu 0 (dikerjakan penuh). */
export function buildFading(seed, topic = null) {
  const rnd = mulberry32(seed);
  const pool = QUESTIONS.filter((q) => q.fmt === 'uraian' && q.gen && q.parts.length >= 3 && (!topic || q.topic === topic));
  const base = pick(rnd, pool.length ? pool : QUESTIONS.filter((q) => q.fmt === 'uraian' && q.gen));
  const n = base.parts.length;
  const levels = [Math.min(2, n - 1), 1, 0];
  return levels.map((revealed, k) => ({ q: instantiate(base, seed * 10 + k + 1), revealed }));
}

// ---------------- Pilih Strategi ----------------
const L_OPTS = ['Substitusi langsung', 'Faktorkan lalu coret faktor yang sama', 'Kalikan dengan bentuk sekawan', 'Bagi dengan pangkat tertinggi'];
const D_OPTS = ['Aturan rantai', 'Aturan hasil bagi', 'Aturan hasil kali', 'Turunan implisit'];
const I_OPTS = ['Aturan pangkat langsung', 'Substitusi u', 'Bagi suku per suku dulu', 'Teorema Fundamental + aturan rantai'];
const V_OPTS = ['Metode cakram', 'Metode cincin', 'Luas antar kurva (bukan volume)', 'Panjang busur'];
const sg = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);

const STRAT = [
  (r) => { const a = randInt(r, 1, 4), b = randInt(r, 1, 6), c = randInt(r, 1, 5);
    return { topic: 'limcalc', opts: L_OPTS, ans: 0, tex: `\\lim_{x\\to${a}}\\dfrac{x^2${sg(b)}}{x${sg(c)}}`, why: `Penyebut di x = ${a} tidak nol, jadi fungsi kontinu di sana: substitusi langsung saja.` }; },
  (r) => { const a = randInt(r, 1, 5), k = randInt(r, 1, 6);
    return { topic: 'limcalc', opts: L_OPTS, ans: 1, tex: `\\lim_{x\\to${a}}\\dfrac{x^2${sg(k - a)}x${sg(-a * k)}}{x-${a}}`, why: `Substitusi memberi 0/0 dan pembilangnya polinom yang memuat faktor (x − ${a}).` }; },
  (r) => { const c = randInt(r, 2, 5), a = randInt(r, 1, 7), b = c * c - a;
    return { topic: 'limcalc', opts: L_OPTS, ans: 2, tex: `\\lim_{x\\to${a}}\\dfrac{\\sqrt{x${sg(b)}}-${c}}{x-${a}}`, why: 'Bentuk 0/0 dengan akar: kalikan sekawan agar faktor (x − a) muncul.' }; },
  (r) => { const p = randInt(r, 2, 6), q = randInt(r, 1, 5), s = randInt(r, 1, 4);
    return { topic: 'liminf', opts: L_OPTS, ans: 3, tex: `\\lim_{x\\to\\infty}\\dfrac{${p}x^2${sg(q)}}{${s}x^2${sg(randInt(r, 1, 7))}x}`, why: 'Limit di tak hingga untuk fungsi rasional: bagi dengan pangkat tertinggi penyebut.' }; },
  (r) => { const a = randInt(r, 2, 5), b = randInt(r, 1, 6), n = randInt(r, 3, 7);
    return { topic: 'chain', opts: D_OPTS, ans: 0, tex: pick(r, [`\\dfrac{d}{dx}\\sin(${a}x^2${sg(b)})`, `\\dfrac{d}{dx}(${a}x${sg(b)})^{${n}}`, `\\dfrac{d}{dx}\\sqrt{${a}x^3${sg(b)}}`]), why: 'Ada fungsi di dalam fungsi: turunan luar dikali turunan dalam.' }; },
  (r) => { const a = randInt(r, 2, 5), b = randInt(r, 1, 6), c = randInt(r, 1, 9);
    return { topic: 'rules', opts: D_OPTS, ans: 1, tex: `\\dfrac{d}{dx}\\,\\dfrac{${a}x${sg(b)}}{x^2${sg(c)}}`, why: 'Pembagian dua fungsi yang sama-sama memuat x: aturan hasil bagi.' }; },
  (r) => { const n = randInt(r, 2, 5);
    return { topic: 'rules', opts: D_OPTS, ans: 2, tex: pick(r, [`\\dfrac{d}{dx}\\,x^{${n}}\\sin x`, `\\dfrac{d}{dx}\\,x^{${n}}e^{x}`, `\\dfrac{d}{dx}\\,x^{${n}}\\ln x`]), why: 'Perkalian dua fungsi yang sama-sama memuat x: aturan hasil kali.' }; },
  (r) => { const c = randInt(r, 3, 20), a = randInt(r, 1, 4);
    return { topic: 'implicit', opts: D_OPTS, ans: 3, tex: `\\dfrac{dy}{dx}\\ \\text{dari}\\ x^2${sg(a)}xy+y^3=${c}`, why: 'y tidak bisa dipisahkan dengan mudah: turunkan kedua ruas terhadap x (implisit).' }; },
  (r) => { const a = randInt(r, 2, 6), b = randInt(r, 1, 9);
    return { topic: 'antider', opts: I_OPTS, ans: 0, tex: `\\int (${a}x^3${sg(b)}x)\\,dx`, why: 'Polinom biasa: pakai aturan pangkat suku demi suku.' }; },
  (r) => { const a = randInt(r, 1, 9), n = randInt(r, 2, 6);
    return { topic: 'subst', opts: I_OPTS, ans: 1, tex: pick(r, [`\\int x\\,(x^2${sg(a)})^{${n}}\\,dx`, `\\int x\\cos(x^2${sg(a)})\\,dx`, `\\int \\dfrac{x}{\\sqrt{x^2${sg(a)}}}\\,dx`]), why: 'Ada fungsi dalam beserta (kelipatan) turunannya: substitusi u = bagian dalam.' }; },
  (r) => { const a = randInt(r, 1, 9);
    return { topic: 'antider', opts: I_OPTS, ans: 2, tex: pick(r, [`\\int \\dfrac{x^3${sg(a)}}{x^2}\\,dx`, `\\int \\dfrac{x^2${sg(a)}x}{\\sqrt{x}}\\,dx`]), why: 'Pecah dulu menjadi suku-suku berpangkat, baru pakai aturan pangkat.' }; },
  (r) => { const a = randInt(r, 1, 9);
    return { topic: 'ftc', opts: I_OPTS, ans: 3, tex: `\\dfrac{d}{dx}\\int_1^{x^2}\\sqrt{t${sg(a)}}\\,dt`, why: 'Turunan dari integral dengan batas atas fungsi: TFK lalu kalikan turunan batasnya.' }; },
  (r) => { const b = randInt(r, 1, 9);
    return { topic: 'disk', opts: V_OPTS, ans: 0, tex: `\\text{Volume daerah di bawah}\\ y=\\sqrt{x},\\ 0\\le x\\le${b},\\ \\text{diputar mengelilingi sumbu-}x`, why: 'Daerah menempel ke sumbu putar: irisannya cakram penuh.' }; },
  (r) => { const k = randInt(r, 1, 4);
    return { topic: 'disk', opts: V_OPTS, ans: 1, tex: `\\text{Volume daerah antara}\\ y=${k === 1 ? '' : k}x\\ \\text{dan}\\ y=x^2\\ \\text{diputar mengelilingi sumbu-}x`, why: 'Ada celah antara daerah dan sumbu putar: irisannya cincin (R² − r²).' }; },
  (r) => { const a = randInt(r, 1, 6);
    return { topic: 'between', opts: V_OPTS, ans: 2, tex: `\\text{Luas daerah antara}\\ y=x^2\\ \\text{dan}\\ y=${a === 1 ? '' : a}x`, why: 'Yang ditanya luas, bukan benda putar: integralkan atas − bawah.' }; },
  (r) => { const b = randInt(r, 1, 8);
    return { topic: 'arc', opts: V_OPTS, ans: 3, tex: `\\text{Panjang kurva}\\ y=x^{3/2}\\ \\text{dari}\\ x=0\\ \\text{sampai}\\ x=${b}`, why: 'Panjang kurva: ∫√(1 + (y′)²) dx.' }; },
];
export const STRATEGY_FAMILIES = STRAT.length;
/** Satu soal "pilih strategi" sebagai soal pilihan ganda standar. */
export function buildStrategy(seed, k = null) {
  const r = mulberry32(seed);
  const fam = k == null ? Math.floor(r() * STRAT.length) : k;
  const it = STRAT[fam](r);
  return {
    id: `strat-${fam}`, baseId: `strat-${fam}`, topic: it.topic, level: 2, cat: 'E', fmt: 'mc', mode: 'strategy',
    obj: 'Mengenali metode yang tepat sebelum menghitung.',
    q: `Tanpa menghitung: metode apa yang paling tepat untuk $${it.tex}$?`,
    choices: it.opts, ans: it.ans, hints: ['Coba substitusi dalam kepala dulu: apa yang terjadi?', 'Perhatikan bentuknya: pembagian, perkalian, komposisi, atau akar?', 'Pilih metode yang langsung menangani bentuk itu.'],
    sol: [[it.opts[it.ans], it.why]], wrong: [],
  };
}

// ---------------- Sketsa turunan ----------------
export const SKETCH_FUNCS = [
  { f: 'x^3 - 3x', tex: 'x^3-3x', dom: [-2.2, 2.2] },
  { f: 'x^2 - 2x', tex: 'x^2-2x', dom: [-1, 3] },
  { f: 'sin(x)', tex: '\\sin x', dom: [-3.2, 3.2] },
  { f: '-x^3/3 + x^2 + 3x', tex: '-\\tfrac13x^3+x^2+3x', dom: [-2.5, 4.5] },
  { f: 'x^4/4 - 2x^2', tex: '\\tfrac14x^4-2x^2', dom: [-2.6, 2.6] },
  { f: 'x/(x^2+1)', tex: '\\dfrac{x}{x^2+1}', dom: [-4, 4] },
  { f: 'cos(x) + x/2', tex: '\\cos x+\\tfrac{x}{2}', dom: [-3.2, 3.2] },
];
/** Nilai sketsa: tanda dan besar relatif di setiap titik kendali. */
export function scoreSketch(truth, user) {
  const M = Math.max(1e-9, ...truth.map(Math.abs));
  const pts = truth.map((t, i) => {
    const u = user[i];
    const signOk = Math.abs(t) < 0.12 * M ? Math.abs(u) < 0.25 * M : Math.sign(u) === Math.sign(t);
    const near = Math.abs(u - t) <= 0.4 * M;
    return signOk && near;
  });
  const ok = pts.filter(Boolean).length;
  return { pts, ok, total: truth.length, pass: ok / truth.length >= 0.75 };
}

// ---------------- Kembali ke prasyarat ----------------
/** Setelah 2 kesalahan pertama-coba berturut-turut pada satu topik, sarankan prasyarat terdekat. */
export function prereqSuggestion(recent, topicId) {
  const last = recent.filter((r) => r.topic === topicId).slice(-2);
  if (last.length < 2 || last.some((r) => r.ok)) return null;
  const pre = TOPIC[topicId]?.prereq || [];
  return pre.length ? pre : null;
}
