// Pengubah LaTeX (subset) → MathML Core, dirender native oleh browser modern.
// Mendukung: \frac \dfrac \sqrt[n]{} ^ _ \int \sum \lim \left \right, matriks, cases,
// huruf Yunani, operator relasi, \text, \mathbb, \overline, spasi.

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', vartheta: 'ϑ',
  lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', omega: 'ω', xi: 'ξ',
  Delta: 'Δ', Gamma: 'Γ', Sigma: 'Σ', Omega: 'Ω', Pi: 'Π', Phi: 'Φ', Theta: 'Θ', Lambda: 'Λ',
};
const IDENT = { infty: '∞', emptyset: '∅', varnothing: '∅', partial: '∂', ell: 'ℓ', angle: '∠', triangle: '△', prime: '′' };
const OPS = {
  cdot: '⋅', times: '×', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', implies: '⇒', iff: '⇔',
  Leftrightarrow: '⇔', leftrightarrow: '↔', in: '∈', notin: '∉', cup: '∪', cap: '∩', subset: '⊂', subseteq: '⊆', circ: '∘',
  lt: '<', gt: '>', mid: '∣', sim: '∼', equiv: '≡', cdots: '⋯', ldots: '…', dots: '…', vdots: '⋮',
  forall: '∀', exists: '∃', neg: '¬', perp: '⊥', parallel: '∥', setminus: '∖', mapsto: '↦', star: '⋆',
  nearrow: '↗', searrow: '↘', uparrow: '↑', downarrow: '↓', lvert: '|', rvert: '|', vert: '|', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', bullet: '∙', square: '□', Box: '□', checkmark: '✓', triangle: '△', angle: '∠', degree: '°', perp: '⊥', parallel: '∥',
};
const FUNCS = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'arcsin', 'arccos', 'arctan', 'ln', 'log', 'exp',
  'det', 'max', 'min', 'sup', 'inf', 'deg', 'dim', 'sinh', 'cosh', 'tanh'];
const LIMITS = ['lim', 'max', 'min', 'sup', 'inf'];
const BIG = { int: '∫', iint: '∬', oint: '∮', sum: '∑', prod: '∏', bigcup: '⋃', bigcap: '⋂' };
const SPACES = { ',': '0.17em', ':': '0.22em', ';': '0.28em', ' ': '0.25em', quad: '1em', qquad: '2em', '!': '-0.1em' };

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

class TexParser {
  constructor(src, display) { this.s = src; this.i = 0; this.display = display; }
  peekCh() { return this.s[this.i]; }
  skipWs() { while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++; }
  readCmd() {
    // positioned after backslash
    const m = this.s.slice(this.i).match(/^([a-zA-Z]+|.)/);
    if (!m) return '';
    this.i += m[0].length;
    return m[0];
  }
  readRawGroup() {
    this.skipWs();
    if (this.s[this.i] !== '{') { const c = this.s[this.i++]; return c ?? ''; }
    let depth = 0, start = ++this.i;
    for (; this.i < this.s.length; this.i++) {
      const c = this.s[this.i];
      if (c === '\\') { this.i++; continue; }
      if (c === '{') depth++;
      else if (c === '}') { if (depth === 0) break; depth--; }
    }
    const out = this.s.slice(start, this.i);
    this.i++;
    return out;
  }
  // Parse one argument (group or single atom) and return MathML.
  arg() {
    this.skipWs();
    if (this.s[this.i] === '{') { this.i++; return mrow(this.seq('}')); }
    if (/[0-9]/.test(this.s[this.i] || '')) { return `<mn>${this.s[this.i++]}</mn>`; }
    const a = this.atom();
    return a ? a.ml : '<mrow></mrow>';
  }
  // Parse a sequence until stop condition. Returns array of MathML strings.
  seq(stop) {
    const out = [];
    for (;;) {
      this.skipWs();
      if (this.i >= this.s.length) break;
      const c = this.s[this.i];
      if (stop === '}' && c === '}') { this.i++; break; }
      if (stop === 'right' && this.s.startsWith('\\right', this.i)) break;
      if (stop === 'cell' && (c === '&' || this.s.startsWith('\\\\', this.i) || this.s.startsWith('\\end', this.i))) break;
      if (stop === ']' && c === ']') { this.i++; break; }
      const a = this.atom();
      if (!a) continue;
      out.push(this.scripts(a));
    }
    return out;
  }
  scripts(a) {
    let sub = null, sup = null;
    for (;;) {
      this.skipWs();
      const c = this.s[this.i];
      if (c === '_' && sub === null) { this.i++; sub = this.arg(); }
      else if (c === '^' && sup === null) { this.i++; sup = this.arg(); }
      else if (c === "'" ) { this.i++; sup = (sup ? sup : '') + '<mo>′</mo>'; sup = `<mrow>${sup}</mrow>`; }
      else break;
    }
    if (!sub && !sup) return a.ml;
    const under = a.limits || (a.big && this.display && a.big !== '∫');
    if (under) {
      if (sub && sup) return `<munderover>${a.ml}${sub}${sup}</munderover>`;
      if (sub) return `<munder>${a.ml}${sub}</munder>`;
      return `<mover>${a.ml}${sup}</mover>`;
    }
    if (sub && sup) return `<msubsup>${a.ml}${sub}${sup}</msubsup>`;
    if (sub) return `<msub>${a.ml}${sub}</msub>`;
    return `<msup>${a.ml}${sup}</msup>`;
  }
  delim() {
    this.skipWs();
    let d = this.s[this.i++];
    if (d === '\\') {
      const c = this.readCmd();
      d = c === '{' ? '{' : c === '}' ? '}' : c === '|' ? '‖' : OPS[c] || c;
    }
    return d === '.' ? '' : d;
  }
  env(name) {
    const rows = [[]];
    for (;;) {
      this.skipWs();
      if (this.i >= this.s.length) break;
      if (this.s.startsWith('\\end', this.i)) { this.i += 4; this.readRawGroup(); break; }
      const cell = this.seq('cell');
      rows[rows.length - 1].push(mrow(cell));
      if (this.s[this.i] === '&') { this.i++; continue; }
      if (this.s.startsWith('\\\\', this.i)) { this.i += 2; rows.push([]); continue; }
    }
    const left = name === 'cases';
    const table = `<mtable${left ? ' columnalign="left left"' : ''}>${rows.filter((r) => r.length).map((r) => `<mtr>${r.map((c) => `<mtd>${c}</mtd>`).join('')}</mtr>`).join('')}</mtable>`;
    const fences = { pmatrix: ['(', ')'], bmatrix: ['[', ']'], vmatrix: ['|', '|'], Vmatrix: ['‖', '‖'], cases: ['{', ''] }[name];
    if (!fences) return table;
    return `<mrow><mo stretchy="true">${esc(fences[0])}</mo>${table}${fences[1] ? `<mo stretchy="true">${esc(fences[1])}</mo>` : ''}</mrow>`;
  }
  atom() {
    const c = this.s[this.i];
    if (c === '{' && this.s[this.i + 1] === ',' && this.s[this.i + 2] === '}') { this.i += 3; return { ml: '<mo lspace="0" rspace="0">,</mo>' }; }
    if (c === '{') { this.i++; return { ml: mrow(this.seq('}')) }; }
    if (c === '\\') {
      this.i++;
      const cmd = this.readCmd();
      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        const n = this.arg(), d = this.arg();
        const fr = `<mfrac>${n}${d}</mfrac>`;
        return { ml: cmd === 'dfrac' ? `<mstyle displaystyle="true">${fr}</mstyle>` : fr };
      }
      if (cmd === 'sqrt') {
        this.skipWs();
        if (this.s[this.i] === '[') { this.i++; const idx = mrow(this.seq(']')); return { ml: `<mroot>${this.arg()}${idx}</mroot>` }; }
        return { ml: `<msqrt>${this.arg()}</msqrt>` };
      }
      if (['text', 'textrm', 'mbox', 'textit', 'textbf'].includes(cmd)) {
        const t = this.readRawGroup().replace(/\\([%$&#_{}])/g, '$1');
        const v = cmd === 'textbf' ? ' mathvariant="bold"' : cmd === 'textit' ? ' mathvariant="italic"' : '';
        return { ml: `<mtext${v}>${esc(t).replace(/^ /, '&#160;').replace(/ $/, '&#160;')}</mtext>` };
      }
      if (cmd === 'mathrm' || cmd === 'operatorname') { const t = this.readRawGroup(); return { ml: `<mi mathvariant="normal">${esc(t)}</mi>`, limits: false }; }
      if (cmd === 'mathbf') return { ml: `<mstyle mathvariant="bold">${this.arg()}</mstyle>` };
      if (cmd === 'mathbb') { const t = this.readRawGroup(); const m = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' }; return { ml: `<mi mathvariant="normal">${m[t] || esc(t)}</mi>` }; }
      if (cmd === 'overline' || cmd === 'bar') return { ml: `<mover>${this.arg()}<mo stretchy="true">¯</mo></mover>` };
      if (cmd === 'vec') return { ml: `<mover>${this.arg()}<mo>→</mo></mover>` };
      if (cmd === 'hat') return { ml: `<mover>${this.arg()}<mo>^</mo></mover>` };
      if (cmd === 'boxed') return { ml: `<menclose notation="box">${this.arg()}</menclose>` };
      if (cmd === 'displaystyle') { this.display = true; return null; }
      if (cmd === 'left') {
        const l = this.delim();
        const inner = this.seq('right');
        if (this.s.startsWith('\\right', this.i)) this.i += 6;
        const r = this.delim();
        return { ml: `<mrow>${l ? `<mo stretchy="true" fence="true">${esc(l)}</mo>` : ''}${inner.join('')}${r ? `<mo stretchy="true" fence="true">${esc(r)}</mo>` : ''}</mrow>` };
      }
      if (cmd === 'underbrace') return { ml: `<munder accentunder="true"><mrow>${this.arg()}</mrow><mo stretchy="true">⏟</mo></munder>`, limits: true };
      if (cmd === 'hline') return { ml: '' };
      if (cmd === 'xrightarrow') return { ml: `<mover><mo stretchy="true" minsize="3em">→</mo><mrow><mstyle scriptlevel="1">${this.arg()}</mstyle></mrow></mover>` };
      if (['big', 'Big', 'bigg', 'Bigg', 'bigl', 'bigr', 'Bigl', 'Bigr'].includes(cmd)) {
        const d = this.delim();
        return { ml: `<mo minsize="1.6em" maxsize="1.6em">${esc(d)}</mo>` };
      }
      if (cmd === 'begin') { const name = this.readRawGroup(); return { ml: this.env(name) }; }
      if (cmd in GREEK) return { ml: `<mi>${GREEK[cmd]}</mi>` };
      if (cmd in IDENT) return { ml: `<mi>${IDENT[cmd]}</mi>` };
      if (cmd in OPS) return { ml: `<mo>${esc(OPS[cmd])}</mo>` };
      if (cmd in BIG) return { ml: `<mo largeop="true"${cmd === 'int' ? '' : ' movablelimits="true"'}>${BIG[cmd]}</mo>`, big: BIG[cmd] };
      if (FUNCS.includes(cmd) || cmd === 'lim') return { ml: `<mi>${cmd}</mi>`, limits: LIMITS.includes(cmd) };
      if (cmd in SPACES) return { ml: `<mspace width="${SPACES[cmd]}"></mspace>` };
      if (cmd === '{' || cmd === '}') return { ml: `<mo>${cmd}</mo>` };
      if (cmd === '|') return { ml: '<mo>‖</mo>' };
      if (cmd === '%' || cmd === '$' || cmd === '#' || cmd === '&' || cmd === '_') return { ml: `<mo>${esc(cmd)}</mo>` };
      if (cmd === '\\') return { ml: '<mspace linebreak="newline"></mspace>' };
      return { ml: `<mtext>${esc('\\' + cmd)}</mtext>` };
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(this.s[this.i + 1] || ''))) {
      const m = this.s.slice(this.i).match(/^[0-9]*\.?[0-9]+|^[0-9]+/);
      this.i += m[0].length;
      return { ml: `<mn>${m[0]}</mn>` };
    }
    if (/[a-zA-Z]/.test(c)) { this.i++; return { ml: `<mi>${c}</mi>` }; }
    this.i++;
    if (c === '-') return { ml: '<mo>−</mo>' };
    if (c === '*') return { ml: '<mo>∗</mo>' };
    if (c === '~') return { ml: '<mspace width="0.25em"></mspace>' };
    if (c === '}') return null;
    if ('()[]|'.includes(c)) return { ml: `<mo stretchy="false">${c}</mo>` };
    if (/[^\s]/.test(c)) return { ml: `<mo>${esc(c)}</mo>` };
    return null;
  }
}

function mrow(parts) { return parts.length === 1 ? parts[0] : `<mrow>${parts.join('')}</mrow>`; }

export function texToMathML(tex, display = false) {
  try {
    const src = String(tex).replace(/\\begin\{array\}\{[^}]*\}/g, '\\begin{matrix}').replace(/\\end\{array\}/g, '\\end{matrix}');
    const p = new TexParser(src, display);
    const body = p.seq(null).join('');
    return `<math${display ? ' display="block"' : ''}><mrow>${body}</mrow></math>`;
  } catch (e) {
    return `<code>${esc(tex)}</code>`;
  }
}

// Teks kaya: $...$ (inline), $$...$$ (blok), **tebal** (boleh melintasi rumus), baris "- " jadi daftar.
export function rich(str) {
  if (str == null) return '';
  const s = String(str);
  const math = [];
  let out = '';
  let i = 0;
  while (i < s.length) {
    const j = s.indexOf('$', i);
    if (j < 0) { out += s.slice(i); break; }
    out += s.slice(i, j);
    const isBlock = s[j + 1] === '$';
    const open = isBlock ? j + 2 : j + 1;
    const end = s.indexOf(isBlock ? '$$' : '$', open);
    if (end < 0) { out += s.slice(j); break; }
    math.push(texToMathML(s.slice(open, end), isBlock));
    out += `\u0000${math.length - 1}\u0000`;
    i = end + (isBlock ? 2 : 1);
  }
  return textPart(out).replace(/\u0000(\d+)\u0000/g, (m, k) => math[Number(k)]);
}
function textPart(t) {
  let h = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  if (h.includes('\n- ') || h.startsWith('- ')) {
    h = h.replace(/(?:^|\n)((?:- .*(?:\n|$))+)/g, (m, block) => `<ul>${block.trim().split('\n').map((l) => `<li>${l.replace(/^- /, '')}</li>`).join('')}</ul>`);
  }
  return h.replace(/\n/g, '<br>');
}
