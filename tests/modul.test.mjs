// Modul EAS bersama Miu: struktur, TeX, dan verifikasi numerik independen setiap kunci yang dinilai otomatis.
// Kunci turunan dicek dengan beda pusat, integral tak tentu dengan menurunkan kunci, integral tertentu dengan Simpson,
// dan turunan implisit dengan -Fx/Fy. Jadi kesalahan ketik di kunci (atau di modul sumber) ikut tertangkap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BABS, PAKET, RUMUS, JADWAL, latihanItems, contohOf } from '../src/data/modul/index.js';
import { compile, evalNumber } from '../src/math/expr.js';
import { rich } from '../src/math/tex.js';
import { grade } from '../src/engine/grade.js';

const num = (s) => (typeof s === 'number' ? s : evalNumber(String(s)));
const near = (a, b, tol = 1e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const samples = ([a, b], k = 6) => Array.from({ length: k }, (_, i) => a + ((b - a) * (i + 0.5)) / k);
const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };

function* strings(o) {
  if (typeof o === 'string') { yield o; return; }
  if (Array.isArray(o)) { for (const v of o) yield* strings(v); return; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!['g', 'chk', 'plot', 't', 'id', 'f', 'pts', 's'].includes(k)) yield* strings(v);
}
/** Semua bagian berkunci (latihan + paket) beserta labelnya. */
function gradedParts() {
  const out = [];
  for (const B of BABS) for (const it of latihanItems(B)) if (it.part.g) out.push([`Bab ${B.no} L${it.key}`, it.part]);
  for (const P of PAKET) for (const S of P.soal) S.parts.forEach((p, i) => { if (p.g) out.push([`Paket ${P.id}.${S.n}${'abc'[i]}`, p]); });
  return out;
}

test('struktur bab: 7 bab berurutan, setiap bagian punya isi, contoh bernomor unik', () => {
  assert.deepEqual(BABS.map((b) => b.no), [0, 1, 2, 3, 4, 5, 6]);
  for (const B of BABS) {
    assert.ok(B.title && B.miu && B.sections.length && B.latihan.length, `Bab ${B.no}`);
    const nos = contohOf(B).map((c) => c.no);
    assert.equal(new Set(nos).size, nos.length, `nomor contoh ganda di Bab ${B.no}`);
    for (const c of contohOf(B)) assert.ok(c.q && c.lines.length >= 2, `Contoh ${c.no} terlalu pendek`);
    for (const L of B.latihan) assert.ok(L.key || L.parts?.every((p) => p.key), `Bab ${B.no} latihan ${L.n} tanpa kunci`);
  }
  // Banyak contoh sesuai modul sumber
  assert.deepEqual(BABS.map((b) => contohOf(b).length), [1, 16, 13, 11, 18, 9, 15]);
  assert.deepEqual(BABS.map((b) => b.latihan.length), [1, 14, 13, 10, 13, 10, 15]);
});

test('struktur paket: A, B, C masing-masing 5 soal, setiap bagian punya pembahasan', () => {
  assert.deepEqual(PAKET.map((p) => p.id), ['A', 'B', 'C']);
  for (const P of PAKET) {
    assert.equal(P.soal.length, 5);
    for (const S of P.soal) for (const p of S.parts) assert.ok(p.q && p.bahas?.length, `Paket ${P.id}.${S.n}`);
  }
  assert.equal(JADWAL.length, 5);
});

test('semua teks dan rumus bisa dirender (tidak ada perintah TeX yang tak dikenal)', () => {
  const bad = [];
  for (const s of strings([BABS, PAKET, RUMUS])) {
    const h = rich(s);
    if (h.includes('<code>') || /<mtext>\\[a-zA-Z]/.test(h) || h.includes('undefined')) bad.push(s.slice(0, 80));
    if ((s.match(/\$/g) || []).length % 2) bad.push('$ ganjil: ' + s.slice(0, 80));
  }
  assert.deepEqual(bad, []);
});

test('kunci turunan cocok dengan beda pusat (turunan pertama dan kedua)', () => {
  const bad = [];
  for (const [lab, p] of gradedParts()) {
    const c = p.chk; if (!c || !(c.d || c.d2)) continue;
    const f = compile(c.d || c.d2), a = compile(p.g.ans);
    for (const x of samples(c.dom || [-2, 2])) {
      const F = (t) => f({ x: t });
      const nd = c.d ? (F(x + 1e-5) - F(x - 1e-5)) / 2e-5 : (F(x + 1e-3) - 2 * F(x) + F(x - 1e-3)) / 1e-6;
      if (!near(nd, a({ x }), 1e-3)) { bad.push(`${lab} di x=${x}: ${nd} ≠ ${a({ x })}`); break; }
    }
  }
  assert.deepEqual(bad, []);
});

test('kunci integral tak tentu: turunannya kembali ke integran', () => {
  const bad = [];
  for (const [lab, p] of gradedParts()) {
    const c = p.chk; if (!c?.int) continue;
    const v = c.v || 'x', f = compile(c.int), a = compile(p.g.ans);
    for (const x of samples(c.dom || [-1.3, 1.3])) {
      const A = (t) => a({ [v]: t });
      const nd = (A(x + 1e-5) - A(x - 1e-5)) / 2e-5;
      if (!near(nd, f({ [v]: x }), 1e-4)) { bad.push(`${lab} di ${v}=${x}: ${nd} ≠ ${f({ [v]: x })}`); break; }
    }
  }
  assert.deepEqual(bad, []);
});

test('kunci integral tertentu, luas, dan volume cocok dengan Simpson', () => {
  const bad = [];
  for (const [lab, p] of gradedParts()) {
    const c = p.chk; if (!c?.def) continue;
    const f = compile(c.def), v = simpson((x) => f({ x }), num(c.a), num(c.b));
    if (!near(v, num(p.g.ans), 1e-4)) bad.push(`${lab}: Simpson ${v} ≠ kunci ${num(p.g.ans)}`);
  }
  assert.deepEqual(bad, []);
});

test('kunci turunan implisit cocok dengan -Fx/Fy', () => {
  const bad = [];
  for (const [lab, p] of gradedParts()) {
    const c = p.chk; if (!c?.imp) continue;
    const F = compile(c.imp), a = compile(p.g.ans), h = 1e-6;
    for (const [x, y] of [[0.7, 1.3], [1.6, 0.9], [2.2, 2.7]]) {
      const Fx = (F({ x: x + h, y }) - F({ x: x - h, y })) / (2 * h), Fy = (F({ x, y: y + h }) - F({ x, y: y - h })) / (2 * h);
      if (!near(-Fx / Fy, a({ x, y }), 1e-4)) { bad.push(`${lab} di (${x},${y})`); break; }
    }
  }
  assert.deepEqual(bad, []);
});

test('turunan kedua implisit: Latihan 1 no. 14 (x³+y³=4) dicek di titik pada kurva', () => {
  const p = BABS[1].latihan.find((l) => l.n === 14);
  const a = compile(p.g.ans);
  for (const x of [0.4, 1, 1.4]) {
    const Y = (t) => Math.cbrt(4 - t ** 3), y = Y(x);
    const nd = (Y(x + 1e-3) - 2 * y + Y(x - 1e-3)) / 1e-6;
    assert.ok(near(nd, a({ x, y }), 1e-3), `x=${x}: ${nd} vs ${a({ x, y })}`);
  }
});

test('penilai menerima setiap kunci dan bentuk setaranya, serta menolak jawaban acak', () => {
  for (const [lab, p] of gradedParts()) {
    const q = { topic: 'modul', ...p.g };
    const resp = p.g.fmt === 'list' ? p.g.ans.join(', ') : String(p.g.ans);
    assert.equal(grade(q, resp).correct, true, `${lab} menolak kuncinya sendiri: ${resp}`);
    if (p.g.fmt === 'num') assert.equal(grade(q, String(num(p.g.ans) + Math.max(0.75, 0.05 * Math.abs(num(p.g.ans))))).correct, false, `${lab} menerima jawaban salah`);
    if (p.g.fmt === 'expr') assert.equal(grade(q, `(${p.g.ans})+x^2+1`).correct, false, `${lab} menerima ekspresi salah`);
  }
  // bentuk setara yang lazim ditulis mahasiswa
  const L1 = BABS[1].latihan;
  assert.equal(grade({ fmt: 'expr', ...L1[1].parts[1].g }, '((2)(4)+1)/(x+4)^2').correct, true);
  assert.equal(grade({ fmt: 'expr', ...BABS[3].latihan[1].parts[0].g }, '(5x-1)^8/40 + C').correct, true);
});
