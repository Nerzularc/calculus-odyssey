// Laboratorium 2D interaktif: fungsi, lingkaran satuan, limit, kekontinuan, turunan,
// analisis grafik (f, f′, f″), jumlah Riemann, luas antar kurva, panjang busur, matriks.
import { Plot } from '../ui/plot.js';
import { compile, exprToTex } from '../math/expr.js';
import { deriv, deriv2, simpson, roots, fmt } from '../math/numeric.js';
import { texToMathML, esc } from '../math/tex.js';

const M = (t, d = false) => texToMathML(t, d);
function shell(el, stageId, ctrlHTML) {
  el.innerHTML = `<div class="lab card parch"><div><div class="lab-stage" id="${stageId}"></div><div class="readout" data-readout style="margin-top:10px"></div></div><div class="lab-ctrl">${ctrlHTML}</div></div>`;
  return { stage: el.querySelector(`#${stageId}`), readout: el.querySelector('[data-readout]') };
}
const slider = (id, label, min, max, step, val) => `<div class="ctrl"><label for="${id}">${label} <output id="${id}-o">${val}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
const sel = (id, label, opts) => `<div class="ctrl"><label for="${id}">${label}</label><select id="${id}">${opts.map((o, i) => `<option value="${i}">${esc(o.name)}</option>`).join('')}</select></div>`;
const num = (el, id) => Number(el.querySelector('#' + id).value);
function bind(el, ids, fn) {
  ids.forEach((id) => el.querySelector('#' + id)?.addEventListener('input', () => {
    const o = el.querySelector(`#${id}-o`); if (o) o.textContent = el.querySelector('#' + id).value;
    fn();
  }));
  fn();
}
const F = (s) => { const c = compile(s); return (x) => c({ x }); };

// ---------------- Transformasi fungsi & invers ----------------
const BASES = [
  { name: 'x²', f: 'x^2', tex: 'x^2' }, { name: 'x³', f: 'x^3', tex: 'x^3' }, { name: '|x|', f: 'abs(x)', tex: '|x|' },
  { name: '√x', f: 'sqrt(x)', tex: '\\sqrt{x}' }, { name: '1/x', f: '1/x', tex: '\\frac{1}{x}' }, { name: 'sin x', f: 'sin(x)', tex: '\\sin x' },
  { name: '2ˣ', f: '2^x', tex: '2^{x}' }, { name: 'log₂ x', f: 'log_2(x)', tex: '\\log_2 x' }, { name: 'garis x', f: 'x', tex: 'x' },
];
export function transformLab(el) {
  const { stage, readout } = shell(el, 'tl', `${sel('tl-f', 'Fungsi dasar', BASES)}
    ${slider('tl-a', 'a (regang/cermin vertikal)', -3, 3, 0.1, 1)}${slider('tl-b', 'b (regang horizontal)', -3, 3, 0.1, 1)}
    ${slider('tl-h', 'h (geser kanan)', -4, 4, 0.1, 0)}${slider('tl-k', 'k (geser atas)', -4, 4, 0.1, 0)}
    <label class="row small"><input type="checkbox" id="tl-inv"> Tampilkan invers (cermin terhadap y = x)</label>`);
  const draw = () => {
    const B = BASES[num(el, 'tl-f')], f0 = F(B.f);
    const a = num(el, 'tl-a'), b = num(el, 'tl-b'), h = num(el, 'tl-h'), k = num(el, 'tl-k');
    const f = (x) => a * f0(b * (x - h)) + k;
    const p = new Plot({ xmin: -6, xmax: 6, ymin: -5, ymax: 5, height: 420 });
    p.grid().fn(f0, { color: '#c9b998', width: 2, dash: '6 5' }).fn(f, { color: '#1b6f8f', width: 3.5 });
    if (el.querySelector('#tl-inv').checked) {
      p.line(-6, -6, 6, 6, { color: '#9a8a70', width: 1.5, dash: '4 6' });
      const pts = [];
      for (let i = 0; i <= 600; i++) { const x = -6 + (12 * i) / 600, y = f(x); if (isFinite(y)) pts.push([y, x]); }
      p.add(`<polyline points="${pts.filter(([x, y]) => Math.abs(x) < 20).map(([x, y]) => `${p.sx(x)},${p.sy(y)}`).join(' ')}" fill="none" stroke="#ef7b62" stroke-width="3" clip-path="url(#${p.cid})"/>`);
    }
    stage.innerHTML = p.svg();
    readout.innerHTML = `${M(`y=${a}\\,f\\big(${b}(x-(${h}))\\big)+(${k})`, true)}<div class="small">Garis putus-putus: ${M(`f(x)=${B.tex}`)}. Biru: hasil transformasi.${el.querySelector('#tl-inv').checked ? ' Merah: cermin terhadap y = x. Jika merah gagal uji garis tegak, fungsi tidak satu-satu sehingga tidak punya invers.' : ''}</div>`;
  };
  bind(el, ['tl-f', 'tl-a', 'tl-b', 'tl-h', 'tl-k', 'tl-inv'], draw);
  el.querySelector('#tl-f').addEventListener('change', draw);
  el.querySelector('#tl-inv').addEventListener('change', draw);
}

// ---------------- Lingkaran satuan ----------------
export function unitCircleLab(el) {
  const { stage, readout } = shell(el, 'uc', `${slider('uc-t', 'Sudut θ (radian)', 0, 6.283, 0.01, 0.785)}
    <div class="row"><button class="btn sm" data-ang="${Math.PI / 6}">π/6</button><button class="btn sm" data-ang="${Math.PI / 4}">π/4</button><button class="btn sm" data-ang="${Math.PI / 3}">π/3</button><button class="btn sm" data-ang="${(5 * Math.PI) / 6}">5π/6</button><button class="btn sm" data-ang="${(4 * Math.PI) / 3}">4π/3</button></div>`);
  const draw = () => {
    const t = num(el, 'uc-t'), c = Math.cos(t), s = Math.sin(t);
    const W = 760, H = 320, cx = 150, cy = 160, R = 110, gx = 300, gw = 430;
    const sx = (x) => gx + (x / (2 * Math.PI)) * gw;
    let wave = '';
    for (let i = 0; i <= 200; i++) { const x = (2 * Math.PI * i) / 200; wave += `${i ? 'L' : 'M'}${sx(x)} ${cy - R * Math.sin(x)}`; }
    const q = t < Math.PI / 2 ? 'I' : t < Math.PI ? 'II' : t < (3 * Math.PI) / 2 ? 'III' : 'IV';
    stage.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fffdf7"/>
      <line x1="${cx - R - 20}" y1="${cy}" x2="${cx + R + 20}" y2="${cy}" stroke="#5a4630"/><line x1="${cx}" y1="${cy - R - 20}" x2="${cx}" y2="${cy + R + 20}" stroke="#5a4630"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#c9b998" stroke-width="2"/>
      <path d="M${cx + 28} ${cy} A28 28 0 ${t > Math.PI ? 1 : 0} 0 ${cx + 28 * c} ${cy - 28 * s}" fill="none" stroke="#e9b44c" stroke-width="3"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + R * c}" y2="${cy - R * s}" stroke="#1b6f8f" stroke-width="3"/>
      <line x1="${cx + R * c}" y1="${cy}" x2="${cx + R * c}" y2="${cy - R * s}" stroke="#ef7b62" stroke-width="3"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + R * c}" y2="${cy}" stroke="#2f9e63" stroke-width="3"/>
      <circle cx="${cx + R * c}" cy="${cy - R * s}" r="7" fill="#1b6f8f"/>
      <line x1="${gx}" y1="${cy}" x2="${gx + gw}" y2="${cy}" stroke="#5a4630"/>
      <path d="${wave}" fill="none" stroke="#c9b998" stroke-width="2"/>
      <line x1="${cx + R * c}" y1="${cy - R * s}" x2="${sx(t)}" y2="${cy - R * s}" stroke="#ef7b62" stroke-dasharray="4 5"/>
      <circle cx="${sx(t)}" cy="${cy - R * s}" r="6" fill="#ef7b62"/>
      ${['π/2', 'π', '3π/2', '2π'].map((l, i) => `<text x="${sx(((i + 1) * Math.PI) / 2)}" y="${cy + 18}" font-size="12" text-anchor="middle" fill="#7a6a50">${l}</text>`).join('')}
      <text x="${cx + R * c + 10}" y="${cy - R * s - 10}" font-size="13" font-weight="700" fill="#1b6f8f">(cos θ, sin θ)</text></svg>`;
    readout.innerHTML = `<table><tr><th>θ</th><td>${fmt(t, 3)} rad = ${fmt((t * 180) / Math.PI, 1)}°</td></tr><tr><th style="color:#2f9e63">cos θ</th><td>${fmt(c, 4)}</td></tr><tr><th style="color:#ef7b62">sin θ</th><td>${fmt(s, 4)}</td></tr><tr><th>tan θ</th><td>${Math.abs(c) < 1e-3 ? 'tak terdefinisi' : fmt(s / c, 4)}</td></tr></table>
      <p class="small" style="margin:6px 0 0">Kuadran ${q}: sin ${s >= 0 ? 'positif' : 'negatif'}, cos ${c >= 0 ? 'positif' : 'negatif'}. Tinggi titik di lingkaran (merah) sama dengan tinggi gelombang sinus.</p>`;
  };
  bind(el, ['uc-t'], draw);
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-ang]'); if (b) { el.querySelector('#uc-t').value = b.dataset.ang; el.querySelector('#uc-t-o').textContent = fmt(Number(b.dataset.ang), 3); draw(); } });
}

// ---------------- Limit ----------------
const LIMITS = [
  { name: '(x² − 1)/(x − 1), a = 1', f: (x) => (x * x - 1) / (x - 1), a: 1, view: [-1, 3, -1, 4], L: 2, note: 'Ada lubang di (1, 2): f(1) tak terdefinisi, tetapi limitnya 2.' },
  { name: 'sin x / x, a = 0', f: (x) => Math.sin(x) / x, a: 0, view: [-8, 8, -0.5, 1.4], L: 1, note: 'Limit trigonometri dasar = 1.' },
  { name: '|x| / x, a = 0', f: (x) => Math.abs(x) / x, a: 0, view: [-3, 3, -2, 2], L: null, note: 'Kiri −1, kanan 1: limit tidak ada (loncatan).' },
  { name: '1 / x², a = 0', f: (x) => 1 / (x * x), a: 0, view: [-3, 3, -1, 10], L: Infinity, note: 'Nilai membesar tanpa batas: limit tak hingga (asimtot tegak).' },
  { name: 'sin(1/x), a = 0', f: (x) => Math.sin(1 / x), a: 0, view: [-1, 1, -1.5, 1.5], L: null, note: 'Berosilasi makin cepat: limit tidak ada.' },
];
export function limitLab(el) {
  const { stage, readout } = shell(el, 'lm', `${sel('lm-f', 'Fungsi', LIMITS)}${slider('lm-k', 'Kedekatan (makin kanan makin dekat)', 0, 4, 0.05, 0.5)}`);
  const draw = () => {
    const L = LIMITS[num(el, 'lm-f')], k = num(el, 'lm-k'), d = 10 ** -k;
    const [xmin, xmax, ymin, ymax] = L.view;
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 380 });
    p.grid().fn(L.f, { n: 1200 });
    const xl = L.a - d, xr = L.a + d, yl = L.f(xl), yr = L.f(xr);
    p.vline(L.a);
    if (isFinite(yl)) p.point(Math.max(xmin, xl), Math.min(ymax, yl), { color: '#2f9e63' });
    if (isFinite(yr)) p.point(Math.min(xmax, xr), Math.min(ymax, yr), { color: '#ef7b62' });
    if (L.L != null && isFinite(L.L)) p.point(L.a, L.L, { hollow: true, color: '#1b6f8f' });
    stage.innerHTML = p.svg();
    const rows = [1, 0.1, 0.01, 0.001].map((h) => `<tr><td>${h}</td><td>${fmt(L.f(L.a - h), 5)}</td><td>${fmt(L.f(L.a + h), 5)}</td></tr>`).join('');
    readout.innerHTML = `<table><tr><th>jarak ke a</th><th style="color:#2f9e63">dari kiri</th><th style="color:#ef7b62">dari kanan</th></tr>${rows}
      <tr><td><b>${fmt(d, 5)}</b></td><td><b>${fmt(yl, 5)}</b></td><td><b>${fmt(yr, 5)}</b></td></tr></table>
      <p class="small" style="margin:6px 0 0"><b>Kesimpulan:</b> ${L.L === null ? 'limit tidak ada' : L.L === Infinity ? 'limit = ∞ (tidak ada sebagai bilangan real)' : `limit = ${L.L}`}. ${L.note}</p>`;
  };
  bind(el, ['lm-k'], draw);
  el.querySelector('#lm-f').addEventListener('change', draw);
}

// ---------------- Kekontinuan ----------------
export function continuityLab(el) {
  const { stage, readout } = shell(el, 'ct', `<p class="small" style="margin:0">${M('f(x)=\\begin{cases}x+a,&x<1\\\\ b,&x=1\\\\ c\\,x^2,&x>1\\end{cases}')}</p>
    ${slider('ct-a', 'a', -2, 3, 0.5, 1)}${slider('ct-b', 'b = f(1)', -1, 4, 0.5, 1)}${slider('ct-c', 'c', 0, 4, 0.5, 2)}
    <div class="row"><button class="btn sm" data-pre="1,2,2">Kontinu</button><button class="btn sm" data-pre="1,3,2">Lubang</button><button class="btn sm" data-pre="0,1,3">Loncatan</button></div>
    <label class="row small"><input type="checkbox" id="ct-asy"> Contoh asimtot tegak: ${M('\\frac{1}{x-1}')}</label>`);
  const draw = () => {
    const a = num(el, 'ct-a'), b = num(el, 'ct-b'), c = num(el, 'ct-c');
    const asy = el.querySelector('#ct-asy').checked;
    const p = new Plot({ xmin: -1, xmax: 3, ymin: -2, ymax: 6, height: 380 });
    p.grid();
    if (asy) {
      p.fn((x) => 1 / (x - 1), { n: 800 }).vline(1, { color: '#ef7b62' });
      stage.innerHTML = p.svg();
      readout.innerHTML = '<ul class="check-list"><li class="no">f(1) terdefinisi</li><li class="no">Limit di x = 1 ada (kiri → −∞, kanan → +∞)</li><li class="no">Kontinu</li></ul><p class="small">Diskontinuitas tak hingga: tidak bisa diperbaiki dengan mendefinisikan satu nilai.</p>';
      return;
    }
    p.fn((x) => x + a, { to: 1 }).fn((x) => c * x * x, { from: 1 });
    const L = 1 + a, R = c;
    p.point(1, L, { hollow: true, color: '#2f9e63' }).point(1, R, { hollow: true, color: '#ef7b62' }).point(1, b, { color: '#1b6f8f', label: 'f(1)' });
    stage.innerHTML = p.svg();
    const limEx = Math.abs(L - R) < 1e-9, cont = limEx && Math.abs(L - b) < 1e-9;
    const type = cont ? 'Kontinu di x = 1 ✓' : !limEx ? 'Diskontinuitas loncatan (limit kiri ≠ kanan)' : 'Diskontinuitas dapat dihapus (lubang): limit ada tetapi ≠ f(1)';
    readout.innerHTML = `<ul class="check-list"><li class="ok">f(1) = ${b} terdefinisi</li><li class="${limEx ? 'ok' : 'no'}">Limit kiri ${fmt(L)} ${limEx ? '=' : '≠'} limit kanan ${fmt(R)}</li><li class="${cont ? 'ok' : 'no'}">lim = f(1)</li></ul><p class="small" style="margin:6px 0 0"><b>${type}</b></p>`;
  };
  bind(el, ['ct-a', 'ct-b', 'ct-c'], draw);
  el.querySelector('#ct-asy').addEventListener('change', draw);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pre]'); if (!b) return;
    const [a, bb, c] = b.dataset.pre.split(',');
    [['ct-a', a], ['ct-b', bb], ['ct-c', c]].forEach(([id, v]) => { el.querySelector('#' + id).value = v; el.querySelector(`#${id}-o`).textContent = v; });
    el.querySelector('#ct-asy').checked = false;
    draw();
  });
}

// ---------------- Turunan: garis potong → garis singgung ----------------
const DFUNS = [
  { name: 'x²', f: 'x^2', d: '2x', view: [-3, 3, -2, 8] }, { name: 'x³ − 3x', f: 'x^3-3x', d: '3x^2-3', view: [-3, 3, -5, 5] },
  { name: 'sin x', f: 'sin(x)', d: 'cos(x)', view: [-1, 7, -2, 2] }, { name: '√x', f: 'sqrt(x)', d: '1/(2sqrt(x))', view: [0, 6, -1, 3] },
  { name: 'sin(x²) (aturan rantai)', f: 'sin(x^2)', d: '2x cos(x^2)', view: [-2.5, 2.5, -2, 2] },
  { name: '√(25 − x²) (implisit)', f: 'sqrt(25-x^2)', d: '-x/sqrt(25-x^2)', view: [-6, 6, -1, 7] },
];
export function derivativeLab(el) {
  const { stage, readout } = shell(el, 'dv', `${sel('dv-f', 'Fungsi', DFUNS)}${slider('dv-x', 'Titik x', -3, 3, 0.01, 1)}${slider('dv-h', 'Jarak h ke titik kedua', 0.001, 2, 0.001, 1.5)}
    <button class="btn sm" id="dv-play">▶ Dekatkan h → 0</button>`);
  let anim = null;
  const draw = () => {
    const D = DFUNS[num(el, 'dv-f')], f = F(D.f), df = F(D.d);
    const [xmin, xmax, ymin, ymax] = D.view;
    const xi = el.querySelector('#dv-x');
    xi.min = xmin + 0.05; xi.max = xmax - 0.05;
    const x = Math.min(Math.max(num(el, 'dv-x'), xmin + 0.05), xmax - 0.05), h = num(el, 'dv-h');
    const y = f(x), y2 = f(x + h), ms = (y2 - y) / h, mt = df(x);
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 400 });
    p.grid().fn(f);
    if (isFinite(y2)) { p.ray(x, y, ms, { color: '#e9b44c', width: 2.5, dash: '8 5' }); p.point(x + h, y2, { color: '#e9b44c', r: 5 }); }
    p.ray(x, y, mt, { color: '#ef7b62', width: 2.5 }).point(x, y, { color: '#1b6f8f' });
    stage.innerHTML = p.svg();
    readout.innerHTML = `<table><tr><th>Laju rata-rata (garis potong, kuning)</th><td>${fmt(ms, 5)}</td></tr><tr><th>Laju sesaat ${M("f'(x)")} (garis singgung, merah)</th><td>${fmt(mt, 5)}</td></tr><tr><th>Selisih</th><td>${fmt(Math.abs(ms - mt), 5)}</td></tr></table>
      <p class="small" style="margin:6px 0 0">${M(`\\frac{f(x+h)-f(x)}{h}\\to f'(x)\\text{ saat }h\\to0`)}. Rumus turunan: ${M(`f'(x)=${exprToTex(D.d)}`)}</p>`;
  };
  bind(el, ['dv-x', 'dv-h'], draw);
  el.querySelector('#dv-f').addEventListener('change', () => { el.querySelector('#dv-x').value = 1; draw(); });
  el.querySelector('#dv-play').addEventListener('click', () => {
    cancelAnimationFrame(anim);
    const hi = el.querySelector('#dv-h');
    let h = 2;
    const step = () => { h *= 0.96; hi.value = h; el.querySelector('#dv-h-o').textContent = fmt(h, 3); draw(); if (h > 0.002) anim = requestAnimationFrame(step); };
    step();
  });
  return () => cancelAnimationFrame(anim);
}

// ---------------- Analisis grafik f, f′, f″ ----------------
const AFUNS = [
  { name: 'x³ − 3x', f: 'x^3-3x', view: [-3, 3, -5, 5] }, { name: 'x³ − 6x² + 9x + 1', f: 'x^3-6x^2+9x+1', view: [-1, 5, -3, 8] },
  { name: 'x⁴ − 4x³', f: 'x^4-4x^3', view: [-1.5, 4.5, -30, 12] }, { name: 'x⁴ (uji II gagal)', f: 'x^4', view: [-2, 2, -1, 5] },
  { name: 'sin x', f: 'sin(x)', view: [0, 6.3, -1.5, 1.5] }, { name: 'x/(x² + 1)', f: 'x/(x^2+1)', view: [-5, 5, -0.8, 0.8] },
  { name: 'x + 4/x (x > 0)', f: 'x+4/x', view: [0.2, 6, 0, 10] },
];
export function analysisLab(el) {
  const { stage, readout } = shell(el, 'an', `${sel('an-f', 'Fungsi', AFUNS)}${slider('an-x', 'Kursor x', -3, 3, 0.01, 0.5)}
    <label class="row small"><input type="checkbox" id="an-2" checked> Tampilkan f″</label>
    <div class="small"><span class="chip" style="background:#d9f3e2;color:#1d6b3e">naik (f′ > 0)</span> <span class="chip" style="background:#fbe1da;color:#8a2d18">turun (f′ < 0)</span><br><span style="color:#1b9aaa;font-weight:800">━</span> cekung atas <span style="color:#d08a12;font-weight:800">━</span> cekung bawah</div>`);
  const draw = () => {
    const A = AFUNS[num(el, 'an-f')], f = F(A.f);
    const d1 = (x) => deriv(f, x, 1e-5), d2 = (x) => deriv2(f, x, 1e-3);
    const [xmin, xmax, ymin, ymax] = A.view;
    const xi = el.querySelector('#an-x'); xi.min = xmin; xi.max = xmax;
    const x = Math.min(Math.max(num(el, 'an-x'), xmin), xmax);
    const crit = roots(d1, xmin + 1e-3, xmax - 1e-3, 600).map((c) => {
      const l = d1(c - 1e-3), r = d1(c + 1e-3);
      return { c, kind: l > 0 && r < 0 ? 'maks' : l < 0 && r > 0 ? 'min' : 'datar' };
    });
    const infl = roots(d2, xmin + 1e-3, xmax - 1e-3, 600).filter((c) => d2(c - 0.02) * d2(c + 0.02) < 0);
    const panel = (g, lbl, h, yr) => {
      const p = new Plot({ xmin, xmax, ymin: yr[0], ymax: yr[1], height: h, pad: 28 });
      return p;
    };
    // panel f
    const p = panel(f, 'f', 300, [ymin, ymax]);
    const pts = [xmin, ...crit.map((c) => c.c), xmax];
    for (let i = 0; i < pts.length - 1; i++) { const m = (pts[i] + pts[i + 1]) / 2; p.band(pts[i], pts[i + 1], d1(m) > 0 ? 'rgba(92,201,138,.14)' : 'rgba(239,123,98,.14)'); }
    p.grid();
    const ip = [xmin, ...infl, xmax];
    for (let i = 0; i < ip.length - 1; i++) { const m = (ip[i] + ip[i + 1]) / 2; p.fn(f, { from: ip[i], to: ip[i + 1], color: d2(m) > 0 ? '#1b9aaa' : '#d08a12', width: 3.5 }); }
    crit.forEach(({ c, kind }) => p.point(c, f(c), { color: kind === 'maks' ? '#d3573e' : kind === 'min' ? '#1b6f8f' : '#7a6a50', label: kind }));
    infl.forEach((c) => p.point(c, f(c), { color: '#9b7fd1', r: 5, label: 'belok' }));
    p.vline(x, { color: '#3a2a14' });
    // panel f'
    const y1 = [-1, 1].map((s) => s * Math.max(1, ...Array.from({ length: 60 }, (_, i) => Math.abs(d1(xmin + ((xmax - xmin) * i) / 59)) || 0).filter(isFinite)) * 1.1);
    const q1 = panel(d1, "f'", 170, y1); q1.grid({ labels: false }).fn(d1, { color: '#ef7b62' }).vline(x, { color: '#3a2a14' }).point(x, d1(x), { color: '#ef7b62', r: 4 });
    q1.text(xmin, y1[1] * 0.85, " f′", { color: '#ef7b62' });
    let html = p.svg() + q1.svg();
    if (el.querySelector('#an-2').checked) {
      const y2 = [-1, 1].map((s) => s * Math.max(1, ...Array.from({ length: 60 }, (_, i) => Math.abs(d2(xmin + ((xmax - xmin) * i) / 59)) || 0).filter(isFinite)) * 1.1);
      const q2 = panel(d2, "f''", 170, y2); q2.grid({ labels: false }).fn(d2, { color: '#9b7fd1' }).vline(x, { color: '#3a2a14' }).point(x, d2(x), { color: '#9b7fd1', r: 4 });
      q2.text(xmin, y2[1] * 0.85, ' f″', { color: '#9b7fd1' });
      html += q2.svg();
    }
    stage.innerHTML = html;
    const s1 = d1(x), s2 = d2(x);
    readout.innerHTML = `<table><tr><th>x</th><td>${fmt(x, 2)}</td></tr><tr><th>f(x)</th><td>${fmt(f(x), 3)}</td></tr><tr><th>f′(x)</th><td>${fmt(s1, 3)}</td></tr><tr><th>f″(x)</th><td>${fmt(s2, 3)}</td></tr></table>
      <p class="small" style="margin:6px 0 0">Di x ini, f′ ${s1 > 1e-6 ? 'positif ⇒ grafik <b>naik</b>' : s1 < -1e-6 ? 'negatif ⇒ grafik <b>turun</b>' : '≈ 0 ⇒ garis singgung <b>mendatar</b>'}; f″ ${s2 > 1e-4 ? 'positif ⇒ <b>cekung ke atas</b>' : s2 < -1e-4 ? 'negatif ⇒ <b>cekung ke bawah</b>' : '≈ 0 (calon titik belok)'}.</p>
      <p class="small" style="margin:0">Titik kritis: ${crit.map((c) => `x = ${fmt(c.c, 3)} (${c.kind})`).join(', ') || 'tidak ada'}. Titik belok: ${infl.map((c) => fmt(c, 3)).join(', ') || 'tidak ada'}.</p>`;
  };
  bind(el, ['an-x'], draw);
  el.querySelector('#an-f').addEventListener('change', () => { const A = AFUNS[num(el, 'an-f')]; el.querySelector('#an-x').value = (A.view[0] + A.view[1]) / 2; draw(); });
  el.querySelector('#an-2').addEventListener('change', draw);
}

// ---------------- Jumlah Riemann ----------------
const RFUNS = [
  { name: 'x² pada [0, 2]', f: 'x^2', a: 0, b: 2, view: [-0.2, 2.2, -0.5, 4.5] }, { name: 'sin x pada [0, π]', f: 'sin(x)', a: 0, b: Math.PI, view: [-0.2, 3.4, -0.3, 1.3] },
  { name: '√x pada [0, 4]', f: 'sqrt(x)', a: 0, b: 4, view: [-0.2, 4.2, -0.3, 2.3] }, { name: 'x³ − 3x pada [−2, 2] (luas bertanda)', f: 'x^3-3x', a: -2, b: 2, view: [-2.2, 2.2, -2.5, 2.5] },
  { name: '1 + x³/8 pada [0, 3]', f: '1+x^3/8', a: 0, b: 3, view: [-0.2, 3.2, -0.3, 4.6] },
];
export function riemannLab(el) {
  const { stage, readout } = shell(el, 'rm', `${sel('rm-f', 'Fungsi & selang', RFUNS)}${slider('rm-n', 'Banyak persegi panjang n', 1, 100, 1, 6)}
    <div class="seg" id="rm-m"><button data-m="L" class="on">Kiri</button><button data-m="R">Kanan</button><button data-m="M">Tengah</button><button data-m="T">Trapesium</button></div>
    <button class="btn sm" id="rm-play">▶ Naikkan n</button>`);
  let method = 'L', anim = null;
  const draw = () => {
    const R = RFUNS[num(el, 'rm-f')], f = F(R.f), n = num(el, 'rm-n');
    const [xmin, xmax, ymin, ymax] = R.view;
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 400 });
    p.grid();
    const dx = (R.b - R.a) / n;
    let S = 0;
    for (let i = 0; i < n; i++) {
      const x0 = R.a + i * dx, x1 = x0 + dx;
      if (method === 'T') {
        const y0 = f(x0), y1 = f(x1); S += ((y0 + y1) / 2) * dx;
        p.add(`<polygon points="${p.sx(x0)},${p.sy(0)} ${p.sx(x0)},${p.sy(y0)} ${p.sx(x1)},${p.sy(y1)} ${p.sx(x1)},${p.sy(0)}" fill="rgba(233,180,76,.35)" stroke="#b9791a"/>`);
      } else {
        const xs = method === 'L' ? x0 : method === 'R' ? x1 : (x0 + x1) / 2, y = f(xs); S += y * dx;
        p.rect(x0, 0, dx, y, { fill: y >= 0 ? 'rgba(233,180,76,.35)' : 'rgba(239,123,98,.3)', stroke: y >= 0 ? '#b9791a' : '#c95a43' });
        if (n <= 30) p.point(xs, y, { r: 3, color: '#3a2a14' });
      }
    }
    p.fn(f);
    stage.innerHTML = p.svg();
    const exact = simpson(f, R.a, R.b, 4000);
    readout.innerHTML = `<table><tr><th>Δx = (b − a)/n</th><td>${fmt(dx, 5)}</td></tr><tr><th>Jumlah ${method === 'T' ? 'trapesium' : 'Riemann'} ${M(method === 'T' ? 'T_n' : `\\sum_{i=1}^{${n}} f(x_i^*)\\,\\Delta x`)}</th><td><b>${fmt(S, 5)}</b></td></tr>
      <tr><th>Integral eksak ${M(`\\int_a^b f(x)\\,dx`)}</th><td>${fmt(exact, 5)}</td></tr><tr><th>Galat</th><td>${fmt(Math.abs(S - exact), 5)}</td></tr></table>
      <p class="small" style="margin:6px 0 0">Saat n → ∞, semua metode menuju nilai integral. Persegi panjang di bawah sumbu-x (merah) menyumbang nilai negatif.</p>`;
  };
  bind(el, ['rm-n'], draw);
  el.querySelector('#rm-f').addEventListener('change', draw);
  el.querySelector('#rm-m').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; method = b.dataset.m; el.querySelectorAll('#rm-m button').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
  el.querySelector('#rm-play').addEventListener('click', () => {
    clearInterval(anim);
    let n = 1;
    const ni = el.querySelector('#rm-n');
    anim = setInterval(() => { n = n < 10 ? n + 1 : Math.min(100, Math.round(n * 1.25)); ni.value = n; el.querySelector('#rm-n-o').textContent = n; draw(); if (n >= 100) clearInterval(anim); }, 280);
  });
  return () => clearInterval(anim);
}

// ---------------- Luas antar kurva ----------------
const BPAIRS = [
  { name: 'y = x dan y = x²', f: 'x', g: 'x^2', a: 0, b: 1, view: [-0.3, 1.3, -0.2, 1.2] },
  { name: 'y = 4 − x² dan y = x + 2', f: '4-x^2', g: 'x+2', a: -2, b: 1, view: [-3, 2, -1, 5] },
  { name: 'y = cos x dan y = sin x pada [0, π/2]', f: 'cos(x)', g: 'sin(x)', a: 0, b: Math.PI / 2, view: [-0.2, 1.8, -0.2, 1.2] },
  { name: 'y = √x dan y = x/2', f: 'sqrt(x)', g: 'x/2', a: 0, b: 4, view: [-0.3, 4.5, -0.3, 2.4] },
];
export function betweenLab(el) {
  const { stage, readout } = shell(el, 'bt', `${sel('bt-f', 'Pasangan kurva', BPAIRS)}${slider('bt-x', 'Posisi persegi panjang representatif', 0, 1, 0.005, 0.5)}`);
  const draw = () => {
    const B = BPAIRS[num(el, 'bt-f')], f = F(B.f), g = F(B.g);
    const t = num(el, 'bt-x'), x = B.a + t * (B.b - B.a);
    const [xmin, xmax, ymin, ymax] = B.view;
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 400 });
    p.grid().area((u) => Math.max(f(u), g(u)), (u) => Math.min(f(u), g(u)), B.a, B.b, { fill: 'rgba(155,127,209,.28)' });
    p.fn(f, { color: '#1b6f8f' }).fn(g, { color: '#ef7b62' });
    const top = Math.max(f(x), g(x)), bot = Math.min(f(x), g(x)), w = (B.b - B.a) / 40;
    p.rect(x - w / 2, bot, w, top, { fill: 'rgba(233,180,76,.6)', stroke: '#8a5a12' });
    const cross = roots((u) => f(u) - g(u), xmin, xmax, 2000);
    cross.forEach((c) => p.point(c, f(c), { r: 5, color: '#3a2a14', label: `x=${fmt(c, 2)}` }));
    stage.innerHTML = p.svg();
    const A = simpson((u) => Math.abs(f(u) - g(u)), B.a, B.b, 4000), net = simpson((u) => f(u) - g(u), B.a, B.b, 4000);
    readout.innerHTML = `<table><tr><th>Tinggi irisan di x = ${fmt(x, 3)}</th><td>atas − bawah = ${fmt(top - bot, 4)}</td></tr><tr><th>Luas ${M('\\int_a^b|f-g|\\,dx')}</th><td><b>${fmt(A, 5)}</b></td></tr>
      <tr><th>${M('\\int_a^b(f-g)\\,dx')} tanpa nilai mutlak</th><td>${fmt(net, 5)}</td></tr></table>
      <p class="small" style="margin:6px 0 0">${Math.abs(A - Math.abs(net)) > 1e-6 ? '⚠ Kurva bersilangan: tanpa memecah integral (atau nilai mutlak), bagian-bagian luas saling menghapus.' : 'Kurva biru selalu di atas pada selang ini, jadi atas − bawah tidak berubah urutan.'}</p>`;
  };
  bind(el, ['bt-x'], draw);
  el.querySelector('#bt-f').addEventListener('change', draw);
}

// ---------------- Panjang busur ----------------
const ARCS = [
  { name: '(2/3)x^{3/2} pada [0, 3]', f: '2/3 x^(3/2)', d: 'sqrt(x)', a: 0, b: 3, view: [-0.2, 3.3, -0.3, 3.8] },
  { name: 'x² pada [0, 2]', f: 'x^2', d: '2x', a: 0, b: 2, view: [-0.2, 2.3, -0.3, 4.4] },
  { name: 'sin x pada [0, π]', f: 'sin(x)', d: 'cos(x)', a: 0, b: Math.PI, view: [-0.2, 3.4, -0.4, 1.4] },
  { name: 'x³/6 + 1/(2x) pada [1, 2]', f: 'x^3/6+1/(2x)', d: 'x^2/2-1/(2x^2)', a: 1, b: 2, view: [0.8, 2.2, 0.5, 1.8] },
];
export function arcLab(el) {
  const { stage, readout } = shell(el, 'ar', `${sel('ar-f', 'Kurva', ARCS)}${slider('ar-n', 'Banyak ruas garis', 1, 60, 1, 3)}`);
  const draw = () => {
    const A = ARCS[num(el, 'ar-f')], f = F(A.f), d = F(A.d), n = num(el, 'ar-n');
    const [xmin, xmax, ymin, ymax] = A.view;
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 400 });
    p.grid().fn(f, { color: '#c9b998', width: 6 });
    const pts = Array.from({ length: n + 1 }, (_, i) => { const x = A.a + ((A.b - A.a) * i) / n; return [x, f(x)]; });
    p.poly(pts, { stroke: '#ef7b62', width: 3 });
    pts.forEach(([x, y]) => p.point(x, y, { r: 4, color: '#1b6f8f' }));
    stage.innerHTML = p.svg();
    let poly = 0;
    for (let i = 0; i < n; i++) poly += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    const L = simpson((x) => Math.sqrt(1 + d(x) ** 2), A.a, A.b, 4000);
    readout.innerHTML = `<table><tr><th>Panjang poligon (${n} ruas)</th><td><b>${fmt(poly, 5)}</b></td></tr><tr><th>${M("\\int_a^b\\sqrt{1+[f'(x)]^2}\\,dx")}</th><td>${fmt(L, 5)}</td></tr></table>
      <p class="small" style="margin:6px 0 0">Setiap ruas: ${M('\\sqrt{\\Delta x^2+\\Delta y^2}=\\sqrt{1+\\left(\\tfrac{\\Delta y}{\\Delta x}\\right)^2}\\,\\Delta x')}. Poligon selalu sedikit lebih pendek dan naik menuju panjang sebenarnya.</p>`;
  };
  bind(el, ['ar-n'], draw);
  el.querySelector('#ar-f').addEventListener('change', draw);
}

// ---------------- Matriks 2×2 ----------------
export function matrixLab(el) {
  const { stage, readout } = shell(el, 'mx', `${slider('mx-a', 'a', -3, 3, 0.5, 2)}${slider('mx-b', 'b', -3, 3, 0.5, 1)}${slider('mx-c', 'c', -3, 3, 0.5, 1)}${slider('mx-d', 'd', -3, 3, 0.5, 3)}`);
  const draw = () => {
    const a = num(el, 'mx-a'), b = num(el, 'mx-b'), c = num(el, 'mx-c'), d = num(el, 'mx-d');
    const p = new Plot({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, width: 520, height: 520 });
    p.grid();
    p.add(`<polygon points="${[[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => `${p.sx(x)},${p.sy(y)}`).join(' ')}" fill="rgba(27,111,143,.25)" stroke="#1b6f8f" stroke-width="2"/>`);
    const T = ([x, y]) => [a * x + b * y, c * x + d * y];
    p.add(`<polygon points="${[[0, 0], [1, 0], [1, 1], [0, 1]].map(T).map(([x, y]) => `${p.sx(x)},${p.sy(y)}`).join(' ')}" fill="rgba(239,123,98,.3)" stroke="#ef7b62" stroke-width="2.5"/>`);
    p.line(0, 0, a, c, { color: '#2f9e63', width: 3 }).line(0, 0, b, d, { color: '#9b7fd1', width: 3 });
    stage.innerHTML = p.svg();
    const det = a * d - b * c;
    readout.innerHTML = `${M(`A=\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix},\\quad \\det A=${a}\\cdot${d}-${b}\\cdot${c}=${fmt(det, 3)}`, true)}
      <p class="small">Luas persegi satuan (biru) = 1 berubah menjadi |det A| = ${fmt(Math.abs(det), 3)} (merah). ${det < 0 ? 'Tanda negatif: orientasi terbalik (tercermin).' : ''}</p>
      ${Math.abs(det) < 1e-9 ? '<p class="small"><b>det = 0:</b> bidang dipipihkan ke satu garis, informasi hilang, jadi <b>tidak ada invers</b>.</p>' : `<p class="small">${M(`A^{-1}=\\frac{1}{${fmt(det, 3)}}\\begin{pmatrix}${d}&${-b}\\\\${-c}&${a}\\end{pmatrix}`)}</p>`}`;
  };
  bind(el, ['mx-a', 'mx-b', 'mx-c', 'mx-d'], draw);
}
