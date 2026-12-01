// QA kunci jawaban: setiap soal (dan setiap variasi generator) diverifikasi secara numerik
// secara independen dari kunci yang ditulis tangan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, TOPIC, TOPICS, instantiate, ISLANDS } from '../src/data/bank.js';
import { grade } from '../src/engine/grade.js';
import { compile, evalNumber } from '../src/math/expr.js';
import { simpson, deriv, roots } from '../src/math/numeric.js';
import { texToMathML, rich } from '../src/math/tex.js';

const FMTS = ['mc', 'graph', 'tf', 'num', 'expr', 'list', 'order', 'slider', 'multi'];
const val = (a) => (typeof a === 'string' ? evalNumber(a) : a);
const near = (a, b, rel = 1e-4) => Math.abs(a - b) <= 1e-6 + rel * Math.max(Math.abs(a), Math.abs(b));

function correctResponse(q) {
  switch (q.fmt) {
    case 'mc': case 'graph': case 'tf': return q.ans;
    case 'num': return typeof q.ans === 'string' ? q.ans : String(q.ans);
    case 'slider': return val(q.ans);
    case 'expr': return q.ans;
    case 'list': return q.ans.map(String).join(', ');
    case 'order': return q.items.map((_, i) => i);
    case 'multi': return q.parts.map(correctResponse);
  }
  throw new Error('fmt ' + q.fmt);
}

function target(q, part) { return part != null ? q.parts[part] : q; }

function verify(q) {
  const v = q.verify;
  if (!v) return;
  const t = target(q, v.part);
  const dom = v.dom || t.dom || q.dom || [-2, 2];
  if (v.k === 'deriv' || v.k === 'anti') {
    const f = compile(v.f), a = compile(t.ans);
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const x = dom[0] + ((dom[1] - dom[0]) * (i + 0.5)) / 30;
      const lhs = v.k === 'deriv' ? a(x) : deriv(a, x, 1e-5);
      const rhs = v.k === 'deriv' ? deriv(f, x, 1e-5) : f(x);
      if (!isFinite(lhs) || !isFinite(rhs)) continue;
      n++;
      assert.ok(near(lhs, rhs, 1e-4), `${q.id}: ${v.k} mismatch at x=${x}: ${lhs} vs ${rhs}`);
    }
    assert.ok(n > 15, `${q.id}: too few points`);
  } else if (v.k === 'int') {
    const got = simpson(compile(v.f), v.a, v.b, 4000);
    assert.ok(near(got, val(t.ans), 1e-5), `${q.id}: integral ${got} vs ${val(t.ans)}`);
  } else if (v.k === 'lim') {
    const f = compile(v.f);
    const exp = val(t.ans);
    if (v.at === 'inf') assert.ok(near(f(1e6), exp, 1e-3), `${q.id}: lim inf ${f(1e6)}`);
    else {
      assert.ok(near(f(v.at + 1e-5), exp, 1e-3) && near(f(v.at - 1e-5), exp, 1e-3), `${q.id}: lim ${f(v.at + 1e-5)} vs ${exp}`);
    }
  } else if (v.k === 'eval') {
    assert.ok(near(evalNumber(v.e), val(t.ans), 1e-9), `${q.id}: eval`);
  } else if (v.k === 'roots') {
    const rs = roots(compile(v.f), v.lo ?? -10, v.hi ?? 10, 4000).sort((a, b) => a - b);
    const exp = v.expect.slice().sort((a, b) => a - b);
    assert.equal(rs.length, exp.length, `${q.id}: root count ${rs}`);
    rs.forEach((r, i) => assert.ok(near(r, exp[i], 1e-5), `${q.id}: root ${r} vs ${exp[i]}`));
    if (t.fmt === 'list') {
      const ans = t.ans.map(val).sort((a, b) => a - b);
      ans.forEach((a, i) => assert.ok(near(a, exp[i], 1e-6), `${q.id}: list key ${a} vs ${exp[i]}`));
    }
  } else if (v.k === 'max') {
    const f = compile(v.f);
    let m = -Infinity;
    for (let i = 0; i <= 60000; i++) m = Math.max(m, f(v.lo + ((v.hi - v.lo) * i) / 60000));
    assert.ok(near(m, v.expect, 1e-5) && near(m, val(t.ans), 1e-5), `${q.id}: max ${m}`);
  } else throw new Error('verify kind ' + v.k);
}

function checkQuestion(q) {
  assert.ok(q.id && TOPIC[q.topic], `${q.id}: topic`);
  assert.ok([1, 2, 3].includes(q.level), `${q.id}: level`);
  assert.ok('ABCDEFGHIJ'.includes(q.cat) && q.cat.length === 1, `${q.id}: cat`);
  assert.ok(FMTS.includes(q.fmt), `${q.id}: fmt`);
  assert.ok(q.q && q.obj, `${q.id}: statement/objective`);
  assert.equal(q.hints?.length, 3, `${q.id}: 3 hints`);
  assert.ok(q.sol?.length >= 1, `${q.id}: solution`);
  if (['mc', 'tf'].includes(q.fmt)) assert.ok(q.ans >= 0 && q.ans < q.choices.length, `${q.id}: mc ans`);
  if (q.fmt === 'graph') assert.ok(q.ans >= 0 && q.ans < q.plots.length, `${q.id}: graph ans`);
  // Jawaban benar harus dinilai benar
  const g = grade(q, correctResponse(q));
  assert.ok(g.correct, `${q.id}: key not accepted: ${JSON.stringify(g)}`);
  // Setiap "jawaban salah" yang didiagnosis harus benar-benar salah
  const checkWrong = (qq) => {
    for (const [w] of qq.wrong || []) {
      const resp = ['mc', 'graph', 'tf'].includes(qq.fmt) ? w : qq.fmt === 'list' ? (Array.isArray(w) ? w : [w]).map(String).join(', ') : String(w);
      assert.ok(!grade({ topic: q.topic, ...qq }, resp).correct, `${q.id}: wrong answer ${w} graded correct`);
    }
  };
  if (q.fmt === 'multi') q.parts.forEach(checkWrong); else checkWrong(q);
  // TeX harus bisa dirender
  for (const s of [q.q, ...(q.choices || []), ...q.sol.flat(), ...q.hints, q.interp || '', ...(q.items || []), ...(q.wrong || []).map((w) => w[1]), ...(q.parts || []).flatMap((p) => [p.label, ...(p.choices || []), ...(p.wrong || []).map((w) => w[1])])]) {
    const html = rich(s);
    assert.ok(!html.includes('<code>') && !html.includes('undefined'), `${q.id}: TeX error in ${s}`);
  }
  verify(q);
}

test('bank size and coverage', () => {
  assert.ok(QUESTIONS.length >= 120, `only ${QUESTIONS.length}`);
  for (const t of TOPICS) assert.ok(QUESTIONS.filter((q) => q.topic === t.id).length >= 2, `topic ${t.id}`);
  for (const isl of ISLANDS) assert.ok(QUESTIONS.some((q) => q.boss && isl.topics.includes(q.topic)), `boss for ${isl.id}`);
  for (const lvl of [1, 2, 3]) assert.ok(QUESTIONS.some((q) => q.level === lvl));
  const ids = new Set(QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, QUESTIONS.length, 'duplicate ids');
});

for (const q of QUESTIONS) {
  test(`question ${q.id}`, () => checkQuestion(q));
}

test('parameterised generators: 30 seeds each stay valid and verified', () => {
  for (const q of QUESTIONS.filter((x) => x.gen)) {
    for (let seed = 1; seed <= 30; seed++) {
      const v = instantiate(q, seed);
      checkQuestion(v);
      assert.deepEqual(JSON.stringify(instantiate(q, seed).ans), JSON.stringify(v.ans), `${q.id}: deterministic`);
    }
  }
});

test('lessons: guided steps accept their own keys', () => {
  for (const t of TOPICS) {
    const L = t.lesson;
    assert.ok(L.discover.what && L.discover.why && L.discover.connect && L.example.steps.length >= 3, `${t.id}: lesson parts`);
    for (const s of L.guided.steps) {
      const g = grade({ topic: t.id, ...s }, correctResponse(s));
      assert.ok(g.correct, `${t.id}: guided step "${s.prompt}" key rejected ${JSON.stringify(g)}`);
    }
    for (const [, tex] of L.example.steps) assert.ok(!rich(tex).includes('<code>') && !rich(tex).includes('undefined'), `${t.id}: example TeX`);
    for (const v of Object.values(L.discover)) assert.ok(!/undefined|<code>/.test(rich(v)), `${t.id}: discover TeX`);
    for (const st of L.guided.steps) assert.ok(!/undefined|<code>/.test(rich(st.prompt) + rich(st.why) + rich(st.hint)), `${t.id}: guided TeX`);
    assert.ok(!/undefined|<code>/.test(rich(L.example.problem) + L.example.steps.map((x) => rich(x[2])).join('')), `${t.id}: example text`);
  }
});

test('formula journal renders', async () => {
  const { FORMULAS } = await import('../src/data/formulas.js');
  const { texToMathML } = await import('../src/math/tex.js');
  for (const f of FORMULAS) for (const v of [f.tex]) assert.ok(!texToMathML(v, true).includes('undefined') && !texToMathML(v, true).includes('<code>'), f.id);
  for (const f of FORMULAS) for (const v of [f.ex, f.cond, f.vars, f.meaning, f.mistakes, f.when]) assert.ok(!/undefined|<code>/.test(rich(v)), f.id);
});

test('MathML renderer handles core constructs', () => {
  assert.match(texToMathML(String.raw`\frac34`), /<mfrac><mn>3<\/mn><mn>4<\/mn><\/mfrac>/);
  const m = texToMathML(String.raw`\int_0^2 \pi\left[f(x)\right]^2\,dx=\frac{8\pi}{3}`, true);
  assert.match(m, /<msubsup><mo largeop="true">∫<\/mo><mn>0<\/mn><mn>2<\/mn><\/msubsup>/);
  assert.match(m, /<mfrac>/);
  assert.match(texToMathML(String.raw`\begin{pmatrix}1&2\\3&4\end{pmatrix}`), /<mtable>.*<mtr>.*<\/mtr><mtr>/);
  assert.match(texToMathML(String.raw`\lim_{x\to0}`, true), /<munder><mi>lim<\/mi>/);
  assert.match(texToMathML(String.raw`\sqrt[3]{x}`), /<mroot>/);
});
