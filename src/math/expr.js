// Parser + evaluator ekspresi matematika (tanpa dependensi).
// Dipakai untuk memvalidasi jawaban mahasiswa, pratinjau rumus, dan simulasi.

export class MathError extends Error {}

export const FN = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => 1 / Math.tan(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  ln: Math.log, log: Math.log10, sqrt: Math.sqrt, exp: Math.exp, abs: Math.abs, cbrt: Math.cbrt,
};
const ALIAS = { asin: 'arcsin', acos: 'arccos', atan: 'arctan' };
const NAMES = [...Object.keys(FN), 'pi'].sort((a, b) => b.length - a.length);

function splitWord(w) {
  const out = [];
  let p = 0;
  while (p < w.length) {
    const lower = w.slice(p).toLowerCase();
    const name = NAMES.find((n) => lower.startsWith(n));
    if (name) {
      if (name === 'pi') out.push({ k: 'const', v: 'pi' });
      else out.push({ k: 'fn', v: ALIAS[name] || name });
      p += name.length;
    } else {
      const ch = w[p];
      if (ch === 'e') out.push({ k: 'const', v: 'e' });
      else out.push({ k: 'var', v: ch });
      p += 1;
    }
  }
  return out;
}

export function tokenize(src) {
  const s = String(src)
    .replace(/[×·⋅∙]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-')
    .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/\*\*/g, '^')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/,(?=\d)/g, '.');
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const str = s.slice(i, j);
      if (str === '.' || (str.match(/\./g) || []).length > 1) throw new MathError(`Angka "${str}" tidak valid`);
      toks.push({ k: 'num', v: parseFloat(str) });
      i = j; continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      const parts = splitWord(s.slice(i, j));
      toks.push(...parts);
      i = j;
      const last = parts[parts.length - 1];
      if (last.k === 'fn' && last.v === 'log') {
        const m = s.slice(i).match(/^_?\{?(\d+(?:\.\d+)?)\}?(?=\s*\()/);
        if (m) { last.base = parseFloat(m[1]); i += m[0].length; }
      }
      continue;
    }
    if ('+-*/^()|'.includes(c)) { toks.push({ k: 'op', v: c }); i++; continue; }
    if (c === '[' || c === '{') { toks.push({ k: 'op', v: '(' }); i++; continue; }
    if (c === ']' || c === '}') { toks.push({ k: 'op', v: ')' }); i++; continue; }
    throw new MathError(`Karakter "${c}" tidak dikenali`);
  }
  return toks;
}

class Parser {
  constructor(t) { this.t = t; this.i = 0; }
  peek() { return this.t[this.i]; }
  next() { return this.t[this.i++]; }
  isOp(v) { const k = this.peek(); return !!k && k.k === 'op' && k.v === v; }
  expect(v) {
    if (!this.isOp(v)) throw new MathError(v === ')' ? 'Kurung tutup ")" kurang' : `Diharapkan "${v}"`);
    this.i++;
  }
  parse() {
    if (!this.t.length) throw new MathError('Jawaban masih kosong');
    const e = this.expr();
    if (this.i < this.t.length) {
      const k = this.peek();
      throw new MathError(k.v === ')' ? 'Kurung tutup ")" berlebih' : `Simbol "${k.v}" tidak terduga`);
    }
    return e;
  }
  expr() {
    let a = this.term();
    while (this.isOp('+') || this.isOp('-')) {
      const o = this.next().v;
      a = { t: 'bin', o, a, b: this.term() };
    }
    return a;
  }
  startsPrimary() {
    const k = this.peek();
    if (!k) return false;
    if (k.k !== 'op') return true;
    return k.v === '(';
  }
  term() {
    let a = this.unary();
    for (;;) {
      if (this.isOp('*') || this.isOp('/')) {
        const o = this.next().v;
        a = { t: 'bin', o, a, b: this.unary() };
      } else if (this.startsPrimary()) {
        a = { t: 'bin', o: '*', a, b: this.power() };
      } else break;
    }
    return a;
  }
  unary() {
    if (this.isOp('-')) { this.next(); return { t: 'neg', a: this.unary() }; }
    if (this.isOp('+')) { this.next(); return this.unary(); }
    return this.power();
  }
  power() {
    const base = this.primary();
    if (this.isOp('^')) { this.next(); return { t: 'bin', o: '^', a: base, b: this.unary() }; }
    return base;
  }
  primary() {
    const k = this.next();
    if (!k) throw new MathError('Ekspresi belum lengkap');
    if (k.k === 'num') return { t: 'num', v: k.v };
    if (k.k === 'var') return { t: 'var', n: k.v };
    if (k.k === 'const') return { t: 'num', v: k.v === 'pi' ? Math.PI : Math.E, c: k.v };
    if (k.k === 'op' && k.v === '(') { const e = this.expr(); this.expect(')'); return e; }
    if (k.k === 'op' && k.v === '|') { const e = this.expr(); this.expect('|'); return { t: 'fn', n: 'abs', a: e }; }
    if (k.k === 'fn') {
      let pw = null;
      if (this.isOp('^')) { this.next(); pw = this.unary(); }
      let arg;
      if (this.isOp('(')) { this.next(); arg = this.expr(); this.expect(')'); }
      else {
        if (!this.startsPrimary()) throw new MathError(`Fungsi ${k.v} butuh argumen, misalnya ${k.v}(x)`);
        arg = this.power();
        while (this.peek() && ['num', 'var', 'const'].includes(this.peek().k)) arg = { t: 'bin', o: '*', a: arg, b: this.power() };
      }
      let node = { t: 'fn', n: k.v, a: arg };
      if (k.base) node.base = k.base;
      if (pw) {
        const inv = pw.t === 'neg' && pw.a.t === 'num' && pw.a.v === 1 && ['sin', 'cos', 'tan'].includes(k.v);
        node = inv ? { ...node, n: 'arc' + k.v } : { t: 'bin', o: '^', a: node, b: pw };
      }
      return node;
    }
    throw new MathError(`Simbol "${k.v}" tidak terduga`);
  }
}

const cache = new Map();
export function parse(src) {
  const key = String(src);
  if (cache.has(key)) return cache.get(key);
  const ast = new Parser(tokenize(key)).parse();
  if (cache.size > 2000) cache.clear();
  cache.set(key, ast);
  return ast;
}

function realPow(a, b) {
  if (a < 0 && !Number.isInteger(b)) {
    for (let q = 3; q <= 15; q += 2) {
      const p = b * q;
      if (Math.abs(p - Math.round(p)) < 1e-9) return (Math.round(p) % 2 === 0 ? 1 : -1) * Math.pow(-a, b);
    }
    return NaN;
  }
  return Math.pow(a, b);
}

export function evaluate(n, env = {}) {
  switch (n.t) {
    case 'num': return n.v;
    case 'var':
      if (!(n.n in env)) throw new MathError(`Variabel "${n.n}" tidak dikenal`);
      return env[n.n];
    case 'neg': return -evaluate(n.a, env);
    case 'fn': {
      const v = evaluate(n.a, env);
      if (n.n === 'log' && n.base) return Math.log(v) / Math.log(n.base);
      return FN[n.n](v);
    }
    case 'bin': {
      const a = evaluate(n.a, env), b = evaluate(n.b, env);
      switch (n.o) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '^': return realPow(a, b);
      }
    }
  }
  throw new MathError('Node tidak dikenal');
}

export function varsOf(n, set = new Set()) {
  if (n.t === 'var') set.add(n.n);
  if (n.a) varsOf(n.a, set);
  if (n.b) varsOf(n.b, set);
  return set;
}

/** Compile an expression string into a fast JS function f(env). */
export function compile(src) {
  const ast = parse(src);
  return (env) => evaluate(ast, typeof env === 'number' ? { x: env } : env);
}

/** Evaluate a constant expression, e.g. "8pi/3", "sqrt(2)/2". */
export function evalNumber(src) {
  const ast = parse(src);
  const vs = varsOf(ast);
  if (vs.size) throw new MathError(`Jawaban harus berupa angka (ada variabel "${[...vs][0]}")`);
  return evaluate(ast, {});
}

// ---------- LaTeX output (untuk pratinjau input & soal terparameter) ----------
const PREC = { '+': 1, '-': 1, '*': 2, '/': 3, '^': 4 };
function prec(n) {
  if (n.t === 'bin') return PREC[n.o];
  if (n.t === 'neg') return 1.5;
  if (n.t === 'num' && n.v < 0) return 1.5;
  return 5;
}
export function fmtNum(v) {
  if (!isFinite(v)) return String(v);
  if (Number.isInteger(v)) return String(v);
  return String(+v.toPrecision(6));
}
const TEXFN = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp', 'arcsin', 'arccos', 'arctan'];
export function toTex(n, need = 0) {
  let s;
  switch (n.t) {
    case 'num': s = n.c === 'pi' ? '\\pi' : n.c === 'e' ? 'e' : fmtNum(n.v); break;
    case 'var': s = n.n; break;
    case 'neg': s = '-' + toTex(n.a, 2); break;
    case 'fn': {
      const inner = toTex(n.a, 0);
      if (n.n === 'sqrt') s = `\\sqrt{${inner}}`;
      else if (n.n === 'cbrt') s = `\\sqrt[3]{${inner}}`;
      else if (n.n === 'abs') s = `\\left|${inner}\\right|`;
      else {
        const nm = n.n === 'log' && n.base ? `\\log_{${fmtNum(n.base)}}` : TEXFN.includes(n.n) ? `\\${n.n}` : `\\operatorname{${n.n}}`;
        s = `${nm}\\left(${inner}\\right)`;
      }
      break;
    }
    case 'bin': {
      const { o, a, b } = n;
      if (o === '/') { s = `\\frac{${toTex(a, 0)}}{${toTex(b, 0)}}`; break; }
      if (o === '^') {
        const base = toTex(a, 0);
        const wrap = !(a.t === 'var' || (a.t === 'num' && a.v >= 0));
        s = `${wrap ? `\\left(${base}\\right)` : base}^{${toTex(b, 0)}}`;
        break;
      }
      if (o === '*') {
        const L = toTex(a, 2), R = toTex(b, 2.1);
        const dot = /^[0-9.]/.test(R) || (a.t === 'num' && b.t === 'num');
        s = `${L}${dot ? ' \\cdot ' : ' '}${R}`;
        break;
      }
      if (o === '+') {
        if (b.t === 'neg') s = `${toTex(a, 1)} - ${toTex(b.a, 2)}`;
        else s = `${toTex(a, 1)} + ${toTex(b, 1)}`;
        break;
      }
      s = `${toTex(a, 1)} - ${toTex(b, 1.1)}`;
      break;
    }
  }
  return prec(n) < need ? `\\left(${s}\\right)` : s;
}
export function exprToTex(src) { return toTex(parse(src)); }
