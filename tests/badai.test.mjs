// Verifikasi independen 100 soal Simulasi Badai: setiap kunci dibuktikan secara numerik,
// bukan dari cara penurunannya. Juga memeriksa struktur, TeX, dan bahwa pengecoh tidak sama dengan kunci.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BADAI, PARTS } from '../src/data/badai/index.js';
import { compile, evalNumber } from '../src/math/expr.js';
import { rich } from '../src/math/tex.js';
import { grade } from '../src/engine/grade.js';

const F = (s, v = 'x') => { const c = compile(s); return (x) => c({ [v]: x }); };
const F2 = (s) => { const c = compile(s); return (x, y) => c({ x, y }); };
const num = (s) => (typeof s === 'number' ? s : evalNumber(s));
const near = (a, b, tol = 1e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const d1 = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const d2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const d3 = (f, x, h = 1e-2) => (f(x + 2 * h) - 2 * f(x + h) + 2 * f(x - h) - f(x - 2 * h)) / (2 * h ** 3);
const samples = ([a, b], k = 7) => Array.from({ length: k }, (_, i) => a + ((b - a) * (i + 0.5)) / k);
const finalVal = (p, i = 0) => num(p.finals[i].ans);
const texOk = (s) => { const h = rich(String(s)); return !h.includes('<code>') && !h.includes('undefined'); };

/** Limit numerik dua sisi dengan ekstrapolasi Richardson sederhana. */
function limitAt(f, a, side = 0) {
  const at = (h) => { const L = f(a - h), R = f(a + h); return side > 0 ? R : side < 0 ? L : (L + R) / 2; };
  const h = 1e-4; return (4 * at(h / 2) - at(h)) / 3;
}

test('struktur: tepat 100 soal bernomor 1–100, lima bagian', () => {
  assert.equal(BADAI.length, 100);
  assert.deepEqual(BADAI.map((p) => p.n), Array.from({ length: 100 }, (_, i) => i + 1));
  for (const p of BADAI) {
    const part = PARTS.find((q) => p.n >= q.range[0] && p.n <= q.range[1]);
    assert.ok(part, `soal ${p.n} di luar bagian`);
    assert.ok(p.steps.length >= 1 && p.finals.length >= 1, `soal ${p.n} tanpa langkah/jawaban`);
    assert.ok(p.anim?.kind, `soal ${p.n} tanpa animasi`);
    for (const s of p.steps) {
      assert.equal(s.ans, 0); assert.ok(s.choices.length >= 2, `soal ${p.n}: pilihan kurang`);
      assert.equal(new Set(s.choices).size, s.choices.length, `soal ${p.n}: pilihan kembar "${s.ask}"`);
    }
  }
});

test('TeX setiap teks terbaca', () => {
  const bad = [];
  for (const p of BADAI) {
    const texts = [p.tex, ...p.steps.flatMap((s) => [s.ask, ...s.choices, s.why, s.work || '']), ...p.finals.flatMap((f) => [f.label, ...(f.choices || [])])];
    for (const t of texts) if (t && !texOk(t)) bad.push(`${p.n}: ${String(t).slice(0, 70)}`);
  }
  assert.deepEqual(bad, []);
});

test('limit: kunci = limit numerik (termasuk sepihak dan tak hingga)', () => {
  const bad = [];
  for (const p of BADAI) {
    const A = p.anim;
    if (A.kind === 'limit') {
      const f = F(A.f);
      if (p.finals.length === 2 && /kanan/i.test(p.finals[0].label)) {
        const R = limitAt(f, A.a, 1), Lf = limitAt(f, A.a, -1);
        if (!near(R, finalVal(p, 0), 1e-3) || !near(Lf, finalVal(p, 1), 1e-3)) bad.push(`${p.n}: kanan ${R} kiri ${Lf}`);
      } else {
        const v = limitAt(f, A.a, A.side === 'right' ? 1 : 0);
        if (!near(v, finalVal(p), 1e-3)) bad.push(`${p.n}: numerik ${v} ≠ kunci ${p.finals[0].ans}`);
        if (!A.side) { const L = limitAt(f, A.a, -1), R = limitAt(f, A.a, 1); if (!near(L, R, 1e-3)) bad.push(`${p.n}: kiri ${L} ≠ kanan ${R}`); }
      }
    }
    if (A.kind === 'limitInf') {
      const f = F(A.f), x = A.dir * 1e7;
      const v = f(x);
      if (!near(v, finalVal(p), 2e-3) || !near(v, A.L, 2e-3)) bad.push(`${p.n}: f(${x}) = ${v}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('kekontinuan: parameter kunci menyambungkan semua potongan', () => {
  const bad = [];
  for (const p of BADAI.filter((q) => q.anim.kind === 'pieces')) {
    const P = p.anim.params;
    const fin = Object.fromEntries(p.finals.filter((f) => f.fmt === 'num').map((f) => [f.label.split(' ').pop(), num(f.ans)]));
    for (const k of Object.keys(fin)) if (!near(fin[k], P[k], 1e-9)) bad.push(`${p.n}: kunci ${k} ${fin[k]} ≠ param ${P[k]}`);
    const fs = p.anim.pieces.map((pc) => { const c = compile(pc.f); return (x) => c({ x, ...P }); });
    for (let i = 0; i + 1 < fs.length; i++) {
      const x0 = p.anim.pieces[i].to;
      const L = limitAt(fs[i], x0, -1), R = limitAt(fs[i + 1], x0, 1);
      if (!near(L, R, 1e-3)) bad.push(`${p.n}: loncat di x=${x0}: ${L} vs ${R}`);
      if (p.anim.point) { const v = compile(p.anim.point.f)(P); if (!near(v, L, 1e-3)) bad.push(`${p.n}: nilai titik ${v} ≠ ${L}`); }
    }
    if (p.n === 35) {
      const list = p.finals[0].ans; assert.deepEqual([...list].sort(), [-2, 2]);
      for (const c of list) if (!near(c * c - 1, 3)) bad.push('35: c salah');
    }
  }
  assert.deepEqual(bad, []);
});

test('turunan: kunci = beda pusat numerik (definisi, aturan, tingkat tinggi)', () => {
  const bad = [];
  for (const p of BADAI.filter((q) => ['secant', 'trace'].includes(q.anim.kind) && q.n < 77)) {
    const f = F(p.anim.f);
    p.finals.forEach((fin, i) => {
      if (fin.fmt !== 'expr') return;
      const order = p.anim.kind === 'trace' ? (p.anim.order || 1) + i : 1;
      const g = F(fin.ans);
      for (const x of samples(fin.dom)) {
        const want = order === 1 ? d1(f, x) : order === 2 ? d2(f, x) : d3(f, x);
        const tol = order === 1 ? 1e-5 : order === 2 ? 1e-3 : 5e-3;
        if (!near(g(x), want, tol)) { bad.push(`${p.n} (orde ${order}) di x=${x.toFixed(3)}: kunci ${g(x)} vs numerik ${want}`); break; }
      }
    });
  }
  assert.deepEqual(bad, []);
});

test('keterdiferensialan: turunan kiri/kanan sesuai kunci', () => {
  const bad = [];
  for (const p of BADAI.filter((q) => q.anim.kind === 'corner')) {
    const A = p.anim, fl = F(A.fl || A.f), fr = F(A.fr || A.f), h = 1e-6;
    const left = (fl(A.x0) - fl(A.x0 - h)) / h, right = (fr(A.x0 + h) - fr(A.x0)) / h;
    if (!near(fl(A.x0), fr(A.x0), 1e-6)) bad.push(`${p.n}: tidak kontinu`);
    if (p.n === 45) { if (!near(left, right, 1e-4)) bad.push('45: turunan kiri ≠ kanan'); continue; }
    if (!near(left, finalVal(p, 0), 1e-4) || !near(right, finalVal(p, 1), 1e-4)) bad.push(`${p.n}: kiri ${left}, kanan ${right}`);
  }
  assert.deepEqual(bad, []);
});

test('garis singgung & normal: kunci menyinggung kurva dengan gradien yang diminta', () => {
  const bad = [];
  for (const p of BADAI.filter((q) => q.anim.kind === 'tangentHunt')) {
    const f = F(p.anim.f), A = p.anim;
    const xs = A.xs || [A.x0];
    p.finals.forEach((fin, i) => {
      const g = F(fin.ans), x0 = xs[Math.min(i, xs.length - 1)];
      const isNormal = A.normal && i === 1;
      const m = isNormal ? -1 / d1(f, x0) : d1(f, x0);
      if (!near(g(x0), f(x0), 1e-6) || !near(d1(g, x0), m, 1e-5)) bad.push(`${p.n}#${i}: garis ${fin.ans}`);
      if (A.m != null && !near(d1(f, x0), A.m, 1e-5)) bad.push(`${p.n}: gradien di ${x0} bukan ${A.m}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('implisit: titik di kurva dan gradien = −Fx/Fy', () => {
  const bad = [];
  for (const p of BADAI.filter((q) => q.anim.kind === 'implicit')) {
    const G = F2(p.anim.F), [x0, y0] = p.anim.pt, h = 1e-6;
    if (Math.abs(G(x0, y0)) > 1e-9) bad.push(`${p.n}: titik tidak di kurva`);
    const Fx = (G(x0 + h, y0) - G(x0 - h, y0)) / (2 * h), Fy = (G(x0, y0 + h) - G(x0, y0 - h)) / (2 * h);
    const m = -Fx / Fy;
    if (p.n === 76) {
      // y″ = −25/y³ dibandingkan dengan turunan kedua numerik dari y = √(25 − x²).
      const y = (x) => Math.sqrt(25 - x * x), fin = p.finals[0], g = F2(fin.ans), alt = F2(fin.alts[0]);
      for (const x of [-3, 0, 2.5]) { const want = d2(y, x); if (!near(g(x, y(x)), want, 1e-3) || !near(alt(x, y(x)), want, 1e-3)) bad.push(`76 di x=${x}`); }
      continue;
    }
    if (!near(m, finalVal(p, 0), 1e-5)) bad.push(`${p.n}: gradien ${m} ≠ ${p.finals[0].ans}`);
    if (p.n === 70) { const g = F(p.finals[1].ans); if (!near(g(x0), y0) || !near(d1(g, x0), m, 1e-5)) bad.push('70: garis singgung'); }
  }
  assert.deepEqual(bad, []);
});

test('laju terkait: kunci sama dengan simulasi beda hingga terhadap waktu', () => {
  const by = Object.fromEntries(BADAI.map((p) => [p.n, p]));
  const dt = 1e-6;
  // 77: tinggi air sebagai fungsi waktu dari V(h) = πh³/12 dan dV/dt = 3.
  const hOfV = (V) => Math.cbrt((12 * V) / Math.PI);
  const V5 = (Math.PI * 125) / 12;
  assert.ok(near((hOfV(V5 + 3 * dt) - hOfV(V5 - 3 * dt)) / (2 * dt), finalVal(by[77]), 1e-6));
  const rOfV = (V) => Math.cbrt((3 * V) / (4 * Math.PI)), V10 = (4 / 3) * Math.PI * 1000;
  assert.ok(near((rOfV(V10 + 10 * dt) - rOfV(V10 - 10 * dt)) / (2 * dt), finalVal(by[78]), 1e-6));
  const yOf = (t) => Math.sqrt(25 - (3 + 0.6 * t) ** 2);
  assert.ok(near(-(yOf(dt) - yOf(-dt)) / (2 * dt), finalVal(by[79]), 1e-6));
  const A = (t) => Math.PI * (6 + 2 * t) ** 2;
  assert.ok(near((A(dt) - A(-dt)) / (2 * dt), finalVal(by[80]), 1e-6));
  const hOf = (t) => (10 - 4 * t) / (4 * Math.PI);
  assert.ok(near(-(hOf(dt) - hOf(-dt)) / (2 * dt), finalVal(by[81]), 1e-6));
});

test('analisis grafik & ekstrem mutlak: titik kritis, nilai, dan titik belok', () => {
  const by = Object.fromEntries(BADAI.map((p) => [p.n, p]));
  const f82 = F(by[82].anim.f);
  assert.ok(near(d1(f82, -1), 0, 1e-6) && near(d1(f82, 3), 0, 1e-6) && near(f82(-1), 10) && near(f82(3), -22) && near(d2(f82, 1), 0, 1e-4));
  const f83 = F(by[83].anim.f);
  assert.ok(near(d1(f83, 3), 0, 1e-6) && near(f83(3), -17) && near(d2(f83, 0), 0, 1e-4) && near(d2(f83, 2), 0, 1e-4));
  assert.ok(d1(f83, -0.1) < 0 && d1(f83, 0.1) < 0, 'x = 0 bukan ekstrem');
  const f84 = F(by[84].anim.f);
  assert.ok(near(f84(1), 1) && near(f84(2), 0) && near(f84(1.5), 0.5) && near(d2(f84, 1.5), 0, 1e-4));
  const f85 = F(by[85].anim.f); let mx = -Infinity, mn = Infinity;
  for (let i = 0; i <= 70000; i++) { const v = f85(-3 + (7 * i) / 70000); mx = Math.max(mx, v); mn = Math.min(mn, v); }
  assert.ok(near(mx, 23, 1e-6) && near(mn, -9, 1e-6));
});

test('optimasi: kunci = hasil pencarian brute-force', () => {
  const by = Object.fromEntries(BADAI.map((p) => [p.n, p]));
  const argmax = (g, a, b) => { let bx = a, bv = -Infinity; for (let i = 0; i <= 200000; i++) { const x = a + ((b - a) * i) / 200000, v = g(x); if (v > bv) { bv = v; bx = x; } } return [bx, bv]; };
  let [x, v] = argmax((t) => t * (18 - 2 * t) ** 2, 0, 9); assert.ok(near(x, 3, 1e-4) && near(v, 432, 1e-6));
  [x, v] = argmax((t) => t * (240 - 2 * t), 0, 120); assert.ok(near(x, 60, 1e-4) && near(240 - 2 * x, 120, 1e-3) && near(v, 7200, 1e-6));
  [x] = argmax((r) => -(2 * Math.PI * r * r + (256 * Math.PI) / r), 0.5, 20); assert.ok(near(x, 4, 1e-3) && near(128 / (x * x), 8, 1e-3));
  [x, v] = argmax((t) => 2 * t * (12 - t * t), 0, Math.sqrt(12)); assert.ok(near(2 * x, 4, 1e-3) && near(12 - x * x, 8, 1e-3) && near(v, 32, 1e-6));
  assert.deepEqual([86, 87, 88, 89].map((n) => by[n].finals.map((f) => num(f.ans))), [[3, 432], [60, 120, 7200], [4, 8], [4, 8, 32]]);
});

test('nilai awal & antiturunan: turunan kunci = f′ yang diberikan, melewati titiknya', () => {
  const given = { 95: '9x^2-6x+4', 96: '4x^3+3x^2-2x+1', 98: '3*cos(x)-2*sin(x)' };
  const by = Object.fromEntries(BADAI.map((p) => [p.n, p]));
  for (const [n, fp] of Object.entries(given)) {
    const p = by[n], g = F(p.finals[0].ans), d = F(fp), [x0, y0] = p.anim.pt;
    for (const x of samples([-2, 2])) assert.ok(near(d1(g, x), d(x), 1e-5), `${n} turunan`);
    assert.ok(near(g(x0), y0), `${n} melewati titik`);
  }
  const v = F(by[97].finals[0].ans, 't'), s = F(by[97].finals[1].ans, 't');
  for (const t of [0.5, 1, 2.5]) { assert.ok(near(d1(v, t), 6 * t - 4, 1e-5)); assert.ok(near(d1(s, t), v(t), 1e-5)); }
  assert.ok(near(v(0), 5) && near(s(0), 2));
  const f100 = F('(2x^3+5)^4'), d100 = F(by[100].finals[0].ans), g100 = F('24x^2*(2x^3+5)^3');
  for (const x of samples([-1, 1])) { assert.ok(near(d1(f100, x), d100(x), 1e-5)); assert.ok(near(d1(F(by[100].finals[1].ans), x), g100(x), 1e-5)); }
});

test('penilaian jawaban akhir: kunci diterima, bentuk setara diterima, pengecoh ditolak', () => {
  const by = Object.fromEntries(BADAI.map((p) => [p.n, p]));
  const q = (fin) => ({ ...fin, fmt: fin.fmt, vars: fin.vars, dom: fin.dom, wrong: fin.wrong });
  for (const p of BADAI) for (const fin of p.finals) {
    if (fin.fmt === 'mc') continue;
    const resp = fin.fmt === 'list' ? fin.ans.join(', ') : fin.ans;
    assert.ok(grade(q(fin), resp).correct, `${p.n}: kunci "${fin.label}" ditolak`);
  }
  // Bentuk setara yang mungkin ditulis mahasiswa.
  assert.ok(grade(q(by[49].finals[0]), '2x + 2/(x*sqrt(x))').correct);
  assert.ok(grade(q(by[52].finals[0]), '((2x-3)(x^2+1)-(x^2-3x+2)(2x))/(x^2+1)^2').correct);
  assert.ok(grade(q(by[61].finals[0]), '-1/sin(x)^2').correct);
  assert.ok(grade(q(by[29].finals[0]), '-1.41421356').correct);
  assert.ok(grade(q(by[100].finals[1]), '(2x^3+5)^4 + C').correct);
  // Kesalahan umum ditolak.
  assert.ok(!grade(q(by[79].finals[0]), '-0.45').correct);
  assert.ok(!grade(q(by[38].finals[0]), '1/(2*sqrt(2x-1))').correct);
  assert.ok(!grade(q(by[18].finals[0]), '3/4').correct);
  assert.ok(!grade(q(by[57].finals[0]), '24x*cos(3x^2+2)^3*sin(3x^2+2)').correct);
});
