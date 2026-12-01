// Penggambar grafik SVG ringan untuk laboratorium dan soal grafik.
import { fmt } from '../math/numeric.js';

let CLIP_SEQ = 0;
export class Plot {
  constructor({ xmin = -5, xmax = 5, ymin = -5, ymax = 5, width = 640, height = 400, pad = 34, bg = '#fffdf7' } = {}) {
    Object.assign(this, { xmin, xmax, ymin, ymax, width, height, pad, bg });
    this.parts = [];
    this.defs = [];
    this.cid = `clip${++CLIP_SEQ}`;
  }
  sx(x) { return this.pad + ((x - this.xmin) / (this.xmax - this.xmin)) * (this.width - 2 * this.pad); }
  sy(y) { return this.height - this.pad - ((y - this.ymin) / (this.ymax - this.ymin)) * (this.height - 2 * this.pad); }
  ix(px) { return this.xmin + ((px - this.pad) / (this.width - 2 * this.pad)) * (this.xmax - this.xmin); }
  add(s) { this.parts.push(s); return this; }
  niceStep(range) {
    const raw = range / 8, p = 10 ** Math.floor(Math.log10(raw));
    const n = raw / p;
    return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
  }
  grid({ labels = true, piX = false } = {}) {
    const g = [];
    const sxStep = piX ? Math.PI / 2 : this.niceStep(this.xmax - this.xmin);
    const syStep = this.niceStep(this.ymax - this.ymin);
    for (let x = Math.ceil(this.xmin / sxStep) * sxStep; x <= this.xmax + 1e-9; x += sxStep) {
      g.push(`<line x1="${this.sx(x)}" y1="${this.pad}" x2="${this.sx(x)}" y2="${this.height - this.pad}" stroke="#e9dfc8" stroke-width="1"/>`);
      if (labels && Math.abs(x) > 1e-9) {
        const lbl = piX ? piLabel(x) : fmt(x, 2);
        g.push(`<text x="${this.sx(x)}" y="${Math.min(this.height - this.pad + 14, Math.max(this.pad + 12, this.sy(0) + 14))}" font-size="11" text-anchor="middle" fill="#7a6a50">${lbl}</text>`);
      }
    }
    for (let y = Math.ceil(this.ymin / syStep) * syStep; y <= this.ymax + 1e-9; y += syStep) {
      g.push(`<line x1="${this.pad}" y1="${this.sy(y)}" x2="${this.width - this.pad}" y2="${this.sy(y)}" stroke="#e9dfc8" stroke-width="1"/>`);
      if (labels && Math.abs(y) > 1e-9) g.push(`<text x="${Math.min(this.width - this.pad - 4, Math.max(this.pad + 4, this.sx(0) - 6))}" y="${this.sy(y) + 4}" font-size="11" text-anchor="end" fill="#7a6a50">${fmt(y, 2)}</text>`);
    }
    if (this.ymin <= 0 && this.ymax >= 0) g.push(`<line x1="${this.pad}" y1="${this.sy(0)}" x2="${this.width - this.pad}" y2="${this.sy(0)}" stroke="#5a4630" stroke-width="1.6"/>`);
    if (this.xmin <= 0 && this.xmax >= 0) g.push(`<line x1="${this.sx(0)}" y1="${this.pad}" x2="${this.sx(0)}" y2="${this.height - this.pad}" stroke="#5a4630" stroke-width="1.6"/>`);
    return this.add(g.join(''));
  }
  /** Lintasan fungsi; memutus garis pada titik tak terdefinisi/loncatan besar. */
  fnPath(f, from = this.xmin, to = this.xmax, n = 400) {
    let d = '', pen = false, prev = null;
    const span = this.ymax - this.ymin;
    for (let i = 0; i <= n; i++) {
      const x = from + ((to - from) * i) / n;
      let y;
      try { y = f(x); } catch (e) { y = NaN; }
      if (!isFinite(y) || (prev != null && Math.abs(y - prev) > span * 1.5)) { pen = false; prev = isFinite(y) ? y : null; continue; }
      const yy = Math.max(this.ymin - span, Math.min(this.ymax + span, y));
      d += `${pen ? 'L' : 'M'}${this.sx(x).toFixed(2)} ${this.sy(yy).toFixed(2)}`;
      pen = true; prev = y;
    }
    return d;
  }
  fn(f, { color = '#1b6f8f', width = 3, dash = '', from, to, n, opacity = 1, cls = '' } = {}) {
    return this.add(`<path class="${cls}" d="${this.fnPath(f, from, to, n)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}" clip-path="url(#${this.cid})"/>`);
  }
  area(f, g, a, b, { fill = 'rgba(46,196,182,.25)', n = 200 } = {}) {
    let d = '';
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; d += `${i ? 'L' : 'M'}${this.sx(x)} ${this.sy(f(x))}`; }
    for (let i = n; i >= 0; i--) { const x = a + ((b - a) * i) / n; d += `L${this.sx(x)} ${this.sy(g(x))}`; }
    return this.add(`<path d="${d}Z" fill="${fill}" stroke="none" clip-path="url(#${this.cid})"/>`);
  }
  line(x1, y1, x2, y2, { color = '#ef7b62', width = 2.5, dash = '' } = {}) {
    return this.add(`<line x1="${this.sx(x1)}" y1="${this.sy(y1)}" x2="${this.sx(x2)}" y2="${this.sy(y2)}" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} clip-path="url(#${this.cid})"/>`);
  }
  /** Garis tak terbatas melalui (x0,y0) dengan gradien m. */
  ray(x0, y0, m, opts) { return this.line(this.xmin, y0 + m * (this.xmin - x0), this.xmax, y0 + m * (this.xmax - x0), opts); }
  vline(x, opts = {}) { return this.line(x, this.ymin, x, this.ymax, { color: '#9a8a70', width: 1.5, dash: '5 5', ...opts }); }
  hline(y, opts = {}) { return this.line(this.xmin, y, this.xmax, y, { color: '#9a8a70', width: 1.5, dash: '5 5', ...opts }); }
  point(x, y, { color = '#ef7b62', r = 6, hollow = false, label = '' } = {}) {
    return this.add(`<circle cx="${this.sx(x)}" cy="${this.sy(y)}" r="${r}" fill="${hollow ? '#fffdf7' : color}" stroke="${color}" stroke-width="2.5"/>${label ? `<text x="${this.sx(x) + 9}" y="${this.sy(y) - 9}" font-size="13" font-weight="700" fill="${color}">${label}</text>` : ''}`);
  }
  rect(x, y0, w, y1, { fill = 'rgba(233,180,76,.35)', stroke = '#b9791a' } = {}) {
    const X = this.sx(x), W = this.sx(x + w) - X, Ya = this.sy(Math.max(y0, y1)), H = Math.abs(this.sy(y0) - this.sy(y1));
    return this.add(`<rect x="${X}" y="${Ya}" width="${W}" height="${H}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`);
  }
  poly(pts, { fill = 'none', stroke = '#ef7b62', width = 2 } = {}) {
    return this.add(`<polyline points="${pts.map(([x, y]) => `${this.sx(x)},${this.sy(y)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" clip-path="url(#${this.cid})"/>`);
  }
  text(x, y, s, { color = '#3a2a14', size = 13, anchor = 'start', weight = 700 } = {}) {
    return this.add(`<text x="${this.sx(x)}" y="${this.sy(y)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${s}</text>`);
  }
  band(x1, x2, fill) {
    return this.add(`<rect x="${this.sx(x1)}" y="${this.pad}" width="${Math.max(0, this.sx(x2) - this.sx(x1))}" height="${this.height - 2 * this.pad}" fill="${fill}"/>`);
  }
  svg(attrs = '') {
    return `<svg viewBox="0 0 ${this.width} ${this.height}" xmlns="http://www.w3.org/2000/svg" ${attrs}>
      <defs><clipPath id="${this.cid}"><rect x="${this.pad}" y="${this.pad}" width="${this.width - 2 * this.pad}" height="${this.height - 2 * this.pad}"/></clipPath>${this.defs.join('')}</defs>
      <rect width="${this.width}" height="${this.height}" fill="${this.bg}"/>${this.parts.join('')}</svg>`;
  }
}

function piLabel(x) {
  const k = Math.round(x / (Math.PI / 2));
  if (k === 0) return '0';
  const map = { 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π', '-1': '−π/2', '-2': '−π', '-3': '−3π/2', '-4': '−2π' };
  return map[k] || `${k}π/2`;
}

/** Grafik kecil untuk pilihan ganda berbentuk grafik. */
export function miniPlot(f, [xmin, xmax, ymin, ymax], color = '#1b6f8f') {
  const p = new Plot({ xmin, xmax, ymin, ymax, width: 260, height: 170, pad: 14 });
  p.grid({ labels: false }).fn(f, { color, width: 3 });
  return p.svg();
}
