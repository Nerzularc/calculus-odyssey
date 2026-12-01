// Validasi jawaban deterministik + diagnosis kesalahan.
// Prinsip: tidak pernah mencocokkan string. Ekspresi diuji di titik-titik acak berbenih
// (seperti WeBWorK/STACK), angka diuji dengan toleransi, pilihan ganda lewat indeks.

import { parse, evaluate, varsOf, evalNumber, MathError, exprToTex, fmtNum } from '../math/expr.js';
import { mulberry32 } from '../math/numeric.js';

export function prepInput(s) {
  let t = String(s ?? '').trim();
  if (t.includes('=')) t = t.slice(t.lastIndexOf('=') + 1);
  return t.trim();
}

const CONST_NAMES = ['C', 'c', 'K', 'k'];
function hasConst(ast) { return [...varsOf(ast)].some((v) => CONST_NAMES.includes(v)); }

function domFor(opt, v) {
  if (opt.dom && !Array.isArray(opt.dom)) return opt.dom[v] || [-3, 3];
  return opt.dom || [-3, 3];
}

function safe(ast, env) {
  try { return evaluate(ast, env); } catch (e) { return NaN; }
}

/**
 * Bandingkan dua ekspresi secara numerik.
 * opt: { vars: ['x'], dom: [lo,hi] | {x:[..], y:[..]}, constant: bool, n, seed }
 * return { ok, reason: 'equal'|'neq'|'parse'|'var'|'cannot'|'approx', msg, missingC, ratio, diff }
 */
export function exprEquivalent(input, ref, opt = {}) {
  let sa;
  try { sa = typeof input === 'string' ? parse(prepInput(input)) : input; }
  catch (e) { return { ok: false, reason: 'parse', msg: e instanceof MathError ? e.message : 'Penulisan belum bisa dibaca' }; }
  const ra = typeof ref === 'string' ? parse(ref) : ref;
  const vars = opt.vars || ['x'];
  const allowed = new Set([...vars, ...(opt.constant ? CONST_NAMES : [])]);
  for (const v of varsOf(sa)) {
    if (!allowed.has(v)) return { ok: false, reason: 'var', msg: `Variabel "${v}" tidak ada di soal ini. Gunakan ${vars.join(', ')}.` };
  }
  const r = mulberry32(opt.seed ?? 20261201);
  const N = opt.n ?? 40;
  const pairs = [];
  for (let i = 0; i < N * 3 && pairs.length < N; i++) {
    const env = { C: 0, c: 0, K: 0, k: 0 };
    for (const v of vars) {
      const [lo, hi] = domFor(opt, v);
      env[v] = lo + (hi - lo) * (0.02 + 0.96 * r());
    }
    const a = safe(sa, env), b = safe(ra, env);
    if (!isFinite(a) || !isFinite(b) || Math.abs(b) > 1e8) continue;
    pairs.push([a, b]);
  }
  if (pairs.length < 8) return { ok: false, reason: 'cannot', msg: 'Ekspresimu tidak terdefinisi di domain soal. Periksa akar/penyebut/logaritma.' };
  const tol = (a, b) => 1e-7 + 1e-6 * Math.max(Math.abs(a), Math.abs(b));
  let ok;
  if (opt.constant) {
    const d0 = pairs[0][0] - pairs[0][1];
    ok = pairs.every(([a, b]) => Math.abs(a - b - d0) <= tol(a, b) * 10);
  } else ok = pairs.every(([a, b]) => Math.abs(a - b) <= tol(a, b));
  if (ok) return { ok: true, reason: 'equal', missingC: !!opt.constant && !hasConst(sa) };
  // Analisis kedekatan untuk diagnosis
  const rel = pairs.map(([a, b]) => Math.abs(a - b) / Math.max(1e-9, Math.abs(b)));
  if (!opt.constant && Math.max(...rel) < 0.01) return { ok: false, reason: 'approx', msg: 'Hampir tepat, tapi gunakan bentuk eksak (pecahan/akar), bukan desimal hasil pembulatan.' };
  const ratios = pairs.filter(([, b]) => Math.abs(b) > 1e-6).map(([a, b]) => a / b);
  const ratio = ratios.length > 5 && ratios.every((q) => Math.abs(q - ratios[0]) < 1e-5 * Math.max(1, Math.abs(ratios[0]))) ? ratios[0] : null;
  const diffs = pairs.map(([a, b]) => a - b);
  const diff = !opt.constant && diffs.every((d) => Math.abs(d - diffs[0]) < 1e-6 * Math.max(1, Math.abs(diffs[0]))) ? diffs[0] : null;
  return { ok: false, reason: 'neq', ratio, diff };
}

export function parseNumber(input) {
  const t = prepInput(input).replace(/\s+/g, ' ');
  if (!t) throw new MathError('Jawaban masih kosong');
  return evalNumber(t);
}

export function numClose(a, b, tol) {
  if (tol != null) return Math.abs(a - b) <= tol;
  return Math.abs(a - b) <= 1e-6 + 2e-3 * Math.abs(b);
}

export function splitList(input) {
  return String(input ?? '')
    .split(/[;,]|\bdan\b|\batau\b|\band\b|\bor\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function checkList(input, ans, tol) {
  let vals;
  try { vals = splitList(input).map(parseNumber); }
  catch (e) { return { ok: false, reason: 'parse', msg: e.message }; }
  if (!vals.length) return { ok: false, reason: 'parse', msg: 'Tuliskan nilai-nilai dipisah koma, misalnya: -2, 3' };
  const remaining = ans.slice();
  let hit = 0;
  const extra = [];
  for (const v of vals) {
    const idx = remaining.findIndex((a) => numClose(v, a, tol));
    if (idx >= 0) { remaining.splice(idx, 1); hit++; } else extra.push(v);
  }
  const ok = remaining.length === 0 && extra.length === 0;
  return { ok, reason: ok ? 'equal' : 'neq', hit, total: ans.length, extra: extra.length, vals };
}

const ansValue = (q) => (typeof q.ans === 'string' ? evalNumber(q.ans) : q.ans);

/** Heuristik diagnosis numerik umum (jika tidak ada pesan spesifik). */
function numericDiagnosis(v, a, topic) {
  if (!isFinite(v) || !isFinite(a) || Math.abs(a) < 1e-12) return [null, null];
  const near = (x, y) => Math.abs(x - y) <= 1e-6 + 2e-3 * Math.abs(y);
  if (near(v, -a)) return ['Nilainya benar tetapi tandanya terbalik. Periksa lagi tanda minus di setiap langkah.', 'sign'];
  if (near(v, a / Math.PI) || near(v, a * Math.PI)) return ['Selisihnya tepat sebesar faktor π. Apakah kamu lupa (atau menambahkan) π pada rumus luas/volume?', 'pi-factor'];
  if (['disk', 'surface'].includes(topic) && near(v, 4 * a)) return ['Hasilmu 4 kali lipat. Sepertinya kamu memakai diameter sebagai jari-jari: jari-jari adalah jarak dari kurva ke sumbu putar.', 'diameter-radius'];
  if (near(v, 2 * a) || near(v, a / 2)) return ['Hasilmu meleset tepat faktor 2. Cek koefisien: faktor ½ dari substitusi, faktor dari aturan rantai, atau batas integral.', 'factor-2'];
  if (near(v, 1 / a)) return ['Hasilmu adalah kebalikan dari jawaban. Periksa apakah pembilang dan penyebut tertukar (misalnya Δy/Δx).', 'reciprocal'];
  if (near(v, a * a) || near(v * v, a)) return ['Hasilmu terkait kuadrat jawaban. Periksa langkah mengkuadratkan/mengakarkan.', 'square-root'];
  return [null, null];
}

/**
 * Nilai satu respons terhadap satu soal (atau satu bagian soal).
 * return { correct, msg, info }
 */
export function grade(q, resp) {
  const fmt = q.fmt;
  const wrong = q.wrong || [];
  try {
    if (fmt === 'mc' || fmt === 'graph' || fmt === 'tf') {
      const idx = Number(resp);
      if (resp === null || resp === undefined || resp === '' || Number.isNaN(idx)) return { correct: false, empty: true, msg: 'Pilih salah satu jawaban dulu.' };
      if (idx === q.ans) return { correct: true };
      const w = wrong.find(([k]) => k === idx);
      return { correct: false, msg: w ? w[1] : null, tag: w?.[2] || null };
    }
    if (fmt === 'num' || fmt === 'slider') {
      if (resp === '' || resp == null) return { correct: false, empty: true, msg: 'Jawaban masih kosong.' };
      const v = typeof resp === 'number' ? resp : parseNumber(resp);
      const a = ansValue(q);
      if (numClose(v, a, q.tol)) return { correct: true };
      for (const [w, m] of wrong) {
        const wv = typeof w === 'string' ? evalNumber(w) : w;
        if (numClose(v, wv, q.tol)) return { correct: false, msg: m, tag: null };
      }
      if (Math.abs(v - a) <= 0.02 * Math.abs(a) + 1e-9 && q.tol == null) return { correct: false, msg: 'Sangat dekat! Periksa pembulatan, atau tulis bentuk eksak seperti 8pi/3 atau sqrt(2).', tag: 'decimal' };
      const [msg, tag] = numericDiagnosis(v, a, q.topic);
      return { correct: false, msg, tag };
    }
    if (fmt === 'expr') {
      const opt = { vars: q.vars || ['x'], dom: q.dom, constant: !!q.constant };
      const res = exprEquivalent(resp, q.ans, opt);
      if (res.ok) return { correct: true, info: res.missingC ? 'Jangan lupa menuliskan konstanta integrasi + C.' : null, tag: res.missingC ? 'plus-c' : null };
      if (res.reason === 'parse' || res.reason === 'var' || res.reason === 'cannot') return { correct: false, invalid: true, msg: res.msg };
      for (const [w, m] of wrong) {
        try { if (exprEquivalent(resp, w, opt).ok) return { correct: false, msg: m }; } catch (e) { /* abaikan */ }
      }
      if (res.reason === 'approx') return { correct: false, msg: res.msg, tag: 'decimal' };
      if (res.ratio != null) {
        if (Math.abs(res.ratio + 1) < 1e-6) return { correct: false, msg: 'Bentuknya tepat, tetapi tandanya terbalik. Lacak tanda minus.', tag: 'sign' };
        return { correct: false, msg: `Bentuk ekspresimu benar, tetapi ada faktor pengali yang salah (hasilmu ${+res.ratio.toFixed(4)} kali jawaban). Cek koefisien dari aturan rantai, pangkat, atau substitusi.`, tag: 'coef-factor' };
      }
      if (res.diff != null) return { correct: false, msg: `Hampir! Ekspresimu hanya berbeda konstanta ${+res.diff.toFixed(4)} dari jawaban. Periksa suku konstantanya.`, tag: 'constant-term' };
      return { correct: false, msg: null };
    }
    if (fmt === 'list') {
      const res = checkList(resp, q.ans.map((a) => (typeof a === 'string' ? evalNumber(a) : a)), q.tol);
      if (res.ok) return { correct: true };
      if (res.reason === 'parse') return { correct: false, invalid: true, msg: res.msg };
      for (const [w, m] of wrong) {
        const wl = (Array.isArray(w) ? w : [w]).map((a) => (typeof a === 'string' ? evalNumber(a) : a));
        if (checkList(resp, wl, q.tol).ok) return { correct: false, msg: m };
      }
      if (res.hit > 0 && res.hit < res.total) return { correct: false, msg: `Kamu sudah menemukan ${res.hit} dari ${res.total} nilai. Masih ada yang terlewat${res.extra ? ' dan ada nilai yang tidak memenuhi' : ''}.` };
      if (res.hit === res.total && res.extra) return { correct: false, msg: 'Semua nilai yang benar sudah ada, tetapi ada nilai tambahan yang tidak memenuhi (cek domain/syarat).' };
      return { correct: false, msg: null };
    }
    if (fmt === 'order') {
      const arr = (resp || []).map(Number);
      const ok = arr.length === q.items.length && arr.every((v, i) => v === i);
      if (ok) return { correct: true };
      const pos = arr.findIndex((v, i) => v !== i);
      return { correct: false, msg: `Urutan sudah benar sampai langkah ke-${pos}. Langkah ke-${pos + 1} belum tepat: apa yang harus diketahui dulu sebelum melakukannya?` };
    }
    if (fmt === 'multi' || fmt === 'uraian') {
      // Rubrik per langkah: setiap bagian punya bobot `pts` (bawaan 1). Langkah dinilai mandiri
      // terhadap kuncinya, sehingga kesalahan di awal tidak otomatis menghapus nilai langkah berikutnya.
      const parts = q.parts.map((p, i) => {
        const g = grade({ topic: q.topic, ...p }, (resp || [])[i]);
        const pts = p.pts ?? 1;
        const empty = (resp || [])[i] == null || (resp || [])[i] === '';
        return { ...g, pts, earned: g.correct ? pts : 0, empty, msg: g.correct ? null : (g.msg || (empty ? null : p.fb) || null), fb: p.fb || null, tag: p.tag || g.tag || null };
      });
      const total = parts.reduce((a, p) => a + p.pts, 0);
      const score = parts.reduce((a, p) => a + p.earned, 0);
      const correct = score === total;
      return { correct, parts, score, total, msg: correct ? null : parts.find((p) => !p.correct && p.msg)?.msg || null };
    }
  } catch (e) {
    return { correct: false, invalid: true, msg: e instanceof MathError ? e.message : 'Penulisan jawaban belum bisa dibaca.' };
  }
  return { correct: false, msg: 'Format soal tidak dikenal' };
}

/** Teks jawaban benar (untuk ditampilkan). */
export function answerText(q) {
  if (q.ansText) return q.ansText;
  if (['mc', 'graph', 'tf'].includes(q.fmt)) return q.choices[q.ans];
  const tx = (a) => (typeof a === 'string' ? exprToTex(a) : fmtNum(a));
  if (q.fmt === 'expr') return `$${q.ansTex || tx(q.ans)}${q.constant ? ' + C' : ''}$`;
  if (q.fmt === 'list') return q.ans.map((a) => `$${tx(a)}$`).join(', ');
  if (q.fmt === 'order') return q.items.map((s, i) => `${i + 1}. ${s}`).join('\n');
  if (q.fmt === 'multi') return q.parts.map((p) => `**${p.label}**: ${answerText(p)}`).join('\n');
  if (q.fmt === 'uraian') return q.parts.map((p) => `- ${p.label} ${answerText(p)} (${p.pts ?? 1} poin)`).join('\n');
  return `$${q.ansTex || tx(q.ans)}$`;
}
