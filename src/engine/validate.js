// Validasi otomatis soal kontribusi (dan soal bawaan). Tanpa AI: semua pemeriksaan bersifat
// deterministik dan numerik. Mengembalikan daftar galat (memblokir) dan peringatan (saran).
import { grade } from './grade.js';
import { compile, evalNumber, parse } from '../math/expr.js';
import { rich } from '../math/tex.js';
import { simpson, deriv, roots } from '../math/numeric.js';
import { TOPIC, QUESTIONS } from '../data/bank.js';

export const AUTHOR_FORMATS = { num: 'Angka', expr: 'Ekspresi (fungsi x)', list: 'Daftar angka', mc: 'Pilihan ganda' };
export const VERIFY_KINDS = {
  none: 'Tanpa verifikasi independen',
  deriv: 'Kunci = turunan dari f(x)',
  anti: 'Kunci = anti-turunan dari f(x)',
  int: 'Kunci = ∫ₐᵇ f(x) dx',
  lim: 'Kunci = lim x→a f(x)',
  eval: 'Kunci = nilai ekspresi angka',
  roots: 'Kunci = semua akar f(x) = 0 di [a, b]',
};

const val = (a) => (typeof a === 'string' ? evalNumber(a) : a);
const near = (a, b, rel = 1e-5) => Math.abs(a - b) <= 1e-6 + rel * Math.max(Math.abs(a), Math.abs(b));
const texOk = (s) => {
  const str = String(s);
  if ((str.match(/(?<!\\)\$/g) || []).length % 2) return false; // $ tanpa pasangan
  const h = rich(str);
  return !h.includes('<code>') && !h.includes('undefined') && !/<mtext>\\/.test(h) && !/<mfrac>(<mrow><\/mrow>|[^]*<mrow><\/mrow><\/mfrac>)/.test(h);
};

function correctResponse(q) {
  switch (q.fmt) {
    case 'mc': case 'tf': case 'graph': return q.ans;
    case 'num': return String(q.ans);
    case 'expr': return q.ans;
    case 'list': return q.ans.map(String).join(', ');
    case 'multi': case 'uraian': return q.parts.map(correctResponse);
    default: return null;
  }
}

/** Verifikasi independen kunci jawaban. Melempar Error berisi alasan bila tidak cocok. */
export function verifyKey(q, v) {
  if (!v || v.k === 'none') return null;
  const t = v.part != null ? q.parts[v.part] : q;
  if (v.k === 'deriv' || v.k === 'anti') {
    const f = compile(v.f), a = compile(t.ans);
    const dom = v.dom || t.dom || q.dom || [-2, 2];
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const x = dom[0] + ((dom[1] - dom[0]) * (i + 0.5)) / 30;
      const lhs = v.k === 'deriv' ? a(x) : deriv(a, x, 1e-5);
      const rhs = v.k === 'deriv' ? deriv(f, x, 1e-5) : f(x);
      if (!isFinite(lhs) || !isFinite(rhs)) continue;
      n++;
      if (!near(lhs, rhs, 1e-4)) throw new Error(`Kunci tidak cocok dengan ${v.k === 'deriv' ? 'turunan' : 'anti-turunan'} f di x = ${+x.toFixed(3)}.`);
    }
    if (n < 15) throw new Error('Terlalu sedikit titik terdefinisi untuk memeriksa; atur domain x.');
  } else if (v.k === 'int') {
    const got = simpson(compile(v.f), Number(v.a), Number(v.b), 4000);
    if (!near(got, val(t.ans), 1e-5)) throw new Error(`Integral numerik ≈ ${+got.toFixed(6)}, kunci ${+val(t.ans).toFixed(6)}.`);
  } else if (v.k === 'lim') {
    const f = compile(v.f), exp = val(t.ans);
    const at = v.at ?? v.a;
    const ok = at === 'inf' ? near(f(1e6), exp, 1e-3) : near(f(Number(at) + 1e-5), exp, 1e-3) && near(f(Number(at) - 1e-5), exp, 1e-3);
    if (!ok) throw new Error('Limit numerik tidak cocok dengan kunci.');
  } else if (v.k === 'eval') {
    if (!near(evalNumber(v.e), val(t.ans), 1e-9)) throw new Error('Nilai ekspresi tidak sama dengan kunci.');
  } else if (v.k === 'roots') {
    const rs = roots(compile(v.f), Number(v.a ?? v.lo ?? -10), Number(v.b ?? v.hi ?? 10), 4000).sort((a, b) => a - b);
    const exp = (v.expect || (Array.isArray(t.ans) ? t.ans : [t.ans])).map(val).sort((a, b) => a - b);
    if (rs.length !== exp.length || rs.some((r, i) => !near(r, exp[i], 1e-5))) throw new Error(`Akar numerik: ${rs.map((r) => +r.toFixed(4)).join(', ') || 'tidak ada'}; kunci: ${exp.join(', ')}.`);
  } else throw new Error('Jenis verifikasi tidak dikenal.');
  return true;
}

/** Validasi lengkap. opts.builtin: soal bawaan (lewati cek duplikat terhadap dirinya). */
export function validateQuestion(q, opts = {}) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  if (!q || typeof q !== 'object') return { ok: false, errors: ['Bukan objek soal.'], warnings };
  if (!q.id || !/^[a-z0-9][a-z0-9-~]*$/i.test(q.id)) E('ID soal tidak valid.');
  if (!TOPIC[q.topic]) E('Topik tidak dikenal.');
  if (![1, 2, 3].includes(q.level)) E('Level harus 1, 2, atau 3.');
  if (!q.q || String(q.q).trim().length < 8) E('Pernyataan soal terlalu pendek.');
  if (!q.obj) W('Tujuan belajar kosong; isi satu kalimat tentang apa yang diuji.');
  if (!Array.isArray(q.hints) || q.hints.length !== 3 || q.hints.some((h) => !String(h).trim())) E('Isi tepat 3 petunjuk bertahap (konsep, metode, langkah berikutnya).');
  if (!Array.isArray(q.sol) || !q.sol.length || q.sol.some((s) => !Array.isArray(s) || !String(s[0]).trim())) E('Pembahasan minimal 1 langkah.');
  const texts = [q.q, q.obj || '', ...(q.hints || []), ...(q.sol || []).flat(), ...(q.choices || []), ...(q.wrong || []).map((w) => w[1])];
  for (const s of texts) if (s && !texOk(s)) { E(`Penulisan matematika tidak terbaca: “${String(s).slice(0, 60)}”. Periksa pasangan $…$ dan perintah TeX.`); break; }
  if (opts.custom && !['num', 'expr', 'list', 'mc'].includes(q.fmt)) E('Format soal kontribusi: angka, ekspresi, daftar, atau pilihan ganda.');
  if (errors.length) return { ok: false, errors, warnings };

  // Kunci harus bisa dibaca dan diterima penilai
  try {
    if (q.fmt === 'mc') {
      if (!Array.isArray(q.choices) || q.choices.length < 2) E('Pilihan ganda butuh minimal 2 pilihan.');
      else if (!(q.ans >= 0 && q.ans < q.choices.length)) E('Kunci pilihan ganda harus menunjuk salah satu pilihan.');
      else if (new Set(q.choices.map((c) => String(c).trim())).size !== q.choices.length) E('Ada pilihan yang kembar.');
    }
    if (q.fmt === 'expr') {
      parse(String(q.ans));
      const vars = q.vars || ['x'];
      const f = compile(q.ans);
      const domOf = (v) => (q.dom && !Array.isArray(q.dom) ? q.dom[v] : q.dom) || [-3, 3];
      let finite = 0;
      for (let i = 0; i < 20; i++) {
        const env = Object.fromEntries(vars.map((v, j) => { const [lo, hi] = domOf(v); return [v, lo + ((hi - lo) * ((i * (j + 3)) % 20 + 0.5)) / 20]; }));
        if (q.constant) Object.assign(env, { C: 0, c: 0, K: 0, k: 0 });
        if (isFinite(f(env))) finite++;
      }
      if (finite < 8) E('Kunci ekspresi hampir tidak terdefinisi di domain; atur domain x.');
    }
    if (q.fmt === 'num') val(q.ans);
    if (q.fmt === 'list') { if (!Array.isArray(q.ans) || !q.ans.length) E('Daftar kunci kosong.'); else q.ans.forEach(val); }
  } catch (e) { E(`Kunci tidak bisa dibaca: ${e.message}`); }
  if (errors.length) return { ok: false, errors, warnings };
  const g = grade(q, correctResponse(q));
  if (!g.correct) E('Penilai menolak kunci jawabanmu sendiri. Periksa format kunci.');
  for (const [w, m] of q.wrong || []) {
    const resp = q.fmt === 'mc' ? w : q.fmt === 'list' ? (Array.isArray(w) ? w : [w]).map(String).join(', ') : String(w);
    try { if (grade(q, resp).correct) E(`Jawaban keliru “${w}” ternyata dinilai benar (setara dengan kunci).`); } catch (e) { E(`Jawaban keliru “${w}” tidak bisa dibaca.`); }
    if (!m || !String(m).trim()) W(`Jawaban keliru “${w}” belum punya pesan diagnosis.`);
  }
  if (!(q.wrong || []).length) W('Tambahkan minimal satu jawaban keliru yang umum beserta diagnosisnya agar umpan balik lebih tajam.');

  // Verifikasi independen
  const checks = (Array.isArray(q.verify) ? q.verify : q.verify ? [q.verify] : []).filter((v) => v.k !== 'none');
  if (checks.length) {
    for (const v of checks) {
      if (!VERIFY_KINDS[v.k]) { if (opts.custom) E('Jenis verifikasi tidak dikenal.'); continue; } // jenis lanjutan bawaan diuji di tests/
      try { verifyKey(q, v); } catch (e) { E(`Verifikasi independen gagal: ${e.message}`); }
    }
  } else if (opts.custom) W('Tanpa verifikasi independen: kunci hanya diperiksa formatnya. Pilih jenis verifikasi bila memungkinkan.');

  // Duplikat
  if (opts.custom) {
    const norm = (s) => String(s).replace(/\s+/g, '').toLowerCase();
    const dup = QUESTIONS.find((x) => x.id !== q.id && norm(x.q) === norm(q.q));
    if (dup) E(`Pernyataan soal sama persis dengan soal ${dup.id}.`);
  }
  return { ok: !errors.length, errors, warnings };
}

/** Normalisasi soal kontribusi dari formulir/JSON menjadi bentuk bank. */
export function normalizeCustom(raw) {
  const q = {
    id: raw.id || `c-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
    topic: raw.topic, level: Number(raw.level) || 1, cat: raw.cat && /^[A-J]$/.test(raw.cat) ? raw.cat : 'C', fmt: raw.fmt,
    obj: String(raw.obj || '').trim(), q: String(raw.q || '').trim(),
    hints: (raw.hints || []).map((h) => String(h).trim()),
    sol: (raw.sol || []).map((s) => (Array.isArray(s) ? [String(s[0]), String(s[1] || '')] : [String(s), ''])).filter((s) => s[0].trim()),
    wrong: (raw.wrong || []).filter((w) => w && w[0] !== '' && w[0] != null).map((w) => [raw.fmt === 'mc' ? Number(w[0]) : w[0], String(w[1] || '')]),
    custom: true, author: String(raw.author || '').slice(0, 60),
  };
  if (!q.id.startsWith('c-')) q.id = `c-${q.id}`.replace(/[^a-z0-9-]/gi, '-').slice(0, 40);
  if (q.fmt === 'mc') { q.choices = (raw.choices || []).map((c) => String(c).trim()).filter(Boolean); q.ans = Number(raw.ans) || 0; }
  else if (q.fmt === 'list') q.ans = Array.isArray(raw.ans) ? raw.ans.map((a) => String(a).trim()) : String(raw.ans || '').split(',').map((a) => a.trim()).filter(Boolean);
  else q.ans = String(raw.ans ?? '').trim();
  if (q.fmt === 'expr') {
    if (raw.dom && raw.dom.length === 2 && raw.dom.every((d) => isFinite(Number(d)))) q.dom = raw.dom.map(Number);
    if (raw.constant) q.constant = true;
  }
  if (raw.verify && raw.verify.k && raw.verify.k !== 'none') q.verify = { ...raw.verify };
  return q;
}
