// Lab Sketsa Turunan: dari grafik f, seret titik-titik untuk menggambar f′.
// Penilaian numerik (tanda dan besar relatif), tanpa AI.
import { compile } from '../math/expr.js';
import { deriv } from '../math/numeric.js';
import { texToMathML } from '../math/tex.js';
import { SKETCH_FUNCS, scoreSketch } from '../engine/deepen.js';

const N = 9;

export function sketchLab(host, { onResult } = {}) {
  let fi = 0, user = [], checked = null, showTruth = false, drag = -1;
  host.innerHTML = `<div class="card sketch-lab">
    <div class="spread"><div class="small muted">Fungsi</div><div class="row"><button class="btn sm" id="sk-prev">‹</button><span id="sk-f"></span><button class="btn sm" id="sk-next">›</button></div></div>
    <canvas id="sk-top" height="200" aria-label="Grafik f"></canvas>
    <div class="small muted" style="margin:6px 0 2px">Seret titik oranye naik/turun untuk menggambar <b>f′(x)</b>. Garis putus-putus = sumbu-x.</div>
    <canvas id="sk-bot" height="220" aria-label="Sketsa f aksen" style="touch-action:none"></canvas>
    <div class="row" style="margin-top:10px"><button class="btn teal" id="sk-check">✔ Periksa sketsa</button><button class="btn" id="sk-show">👁 Tampilkan f′ sebenarnya</button><button class="btn" id="sk-reset">↺ Ulang</button></div>
    <div id="sk-fb" style="margin-top:10px"></div>
    <details class="small" style="margin-top:8px"><summary>Cara berpikir</summary><ul><li>Di mana f naik, f′ positif (di atas sumbu); di mana f turun, f′ negatif.</li><li>Di puncak dan lembah f, f′ = 0.</li><li>Makin curam f, makin jauh f′ dari sumbu.</li></ul></details>
  </div>`;
  const top = host.querySelector('#sk-top'), bot = host.querySelector('#sk-bot');
  const F = () => SKETCH_FUNCS[fi];
  const xs = () => { const [a, b] = F().dom; return Array.from({ length: N }, (_, i) => a + ((b - a) * (i + 0.5)) / N); };
  const truth = () => { const f = compile(F().f); return xs().map((x) => deriv(f, x, 1e-4)); };
  const range = () => { const t = truth(); const m = Math.max(1, ...t.map(Math.abs)) * 1.4; return m; };
  const fit = () => { for (const c of [top, bot]) { const w = c.parentElement.clientWidth - 2; const r = window.devicePixelRatio || 1; c.style.width = w + 'px'; c.width = Math.round(w * r); c.height = Math.round((c === top ? 200 : 220) * r); c.style.height = (c === top ? 200 : 220) + 'px'; } };

  function axes(ctx, W, H, yMid) {
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(43,33,23,.35)'; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(0, yMid); ctx.lineTo(W, yMid); ctx.stroke(); ctx.setLineDash([]);
  }
  function drawTop() {
    const ctx = top.getContext('2d'), W = top.width, H = top.height, r = window.devicePixelRatio || 1;
    const f = compile(F().f), [a, b] = F().dom;
    const ys = []; for (let i = 0; i <= 200; i++) ys.push(f(a + ((b - a) * i) / 200));
    const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.15 || 1;
    const Y = (y) => H - ((y - (lo - pad)) / (hi - lo + 2 * pad)) * H;
    axes(ctx, W, H, Y(0) > 0 && Y(0) < H ? Y(0) : -10);
    ctx.strokeStyle = '#1f6f9e'; ctx.lineWidth = 3 * r; ctx.beginPath();
    ys.forEach((y, i) => { const X = (i / 200) * W; i ? ctx.lineTo(X, Y(y)) : ctx.moveTo(X, Y(y)); }); ctx.stroke();
    ctx.fillStyle = 'rgba(43,33,23,.25)'; xs().forEach((x) => { const X = ((x - a) / (b - a)) * W; ctx.fillRect(X - 0.5 * r, 0, 1 * r, H); });
  }
  function drawBot() {
    const ctx = bot.getContext('2d'), W = bot.width, H = bot.height, r = window.devicePixelRatio || 1, m = range();
    const [a, b] = F().dom;
    const Y = (v) => H / 2 - (v / m) * (H / 2), X = (x) => ((x - a) / (b - a)) * W;
    axes(ctx, W, H, H / 2);
    if (showTruth) {
      const f = compile(F().f); ctx.strokeStyle = '#2f9e63'; ctx.lineWidth = 2.5 * r; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const x = a + ((b - a) * i) / 200, v = deriv(f, x, 1e-4); i ? ctx.lineTo(X(x), Y(v)) : ctx.moveTo(X(x), Y(v)); } ctx.stroke();
    }
    ctx.strokeStyle = '#e8743b'; ctx.lineWidth = 2 * r; ctx.beginPath();
    xs().forEach((x, i) => { i ? ctx.lineTo(X(x), Y(user[i])) : ctx.moveTo(X(x), Y(user[i])); }); ctx.stroke();
    xs().forEach((x, i) => {
      ctx.beginPath(); ctx.arc(X(x), Y(user[i]), 9 * r, 0, Math.PI * 2);
      ctx.fillStyle = checked ? (checked.pts[i] ? '#2f9e63' : '#d3573e') : '#e8743b'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * r; ctx.stroke();
    });
  }
  const redraw = () => { fit(); drawTop(); drawBot(); };
  function load(i) {
    fi = (i + SKETCH_FUNCS.length) % SKETCH_FUNCS.length;
    user = Array(N).fill(0); checked = null; showTruth = false;
    host.querySelector('#sk-f').innerHTML = texToMathML(`f(x)=${F().tex}`);
    host.querySelector('#sk-fb').innerHTML = '';
    redraw();
  }
  const valAt = (e) => {
    const rect = bot.getBoundingClientRect(), m = range();
    const px = (e.clientX - rect.left) / rect.width, py = (e.clientY - rect.top) / rect.height;
    return { idx: Math.max(0, Math.min(N - 1, Math.floor(px * N))), v: Math.max(-m, Math.min(m, (0.5 - py) * 2 * m)) };
  };
  bot.addEventListener('pointerdown', (e) => { const { idx, v } = valAt(e); drag = idx; user[idx] = v; checked = null; bot.setPointerCapture(e.pointerId); drawBot(); });
  bot.addEventListener('pointermove', (e) => { if (drag < 0) return; const { v } = valAt(e); user[drag] = v; drawBot(); });
  const end = () => { drag = -1; };
  bot.addEventListener('pointerup', end); bot.addEventListener('pointercancel', end);
  host.querySelector('#sk-prev').onclick = () => load(fi - 1);
  host.querySelector('#sk-next').onclick = () => load(fi + 1);
  host.querySelector('#sk-reset').onclick = () => load(fi);
  host.querySelector('#sk-show').onclick = () => { showTruth = true; drawBot(); };
  host.querySelector('#sk-check').onclick = () => {
    checked = scoreSketch(truth(), user);
    drawBot();
    const t = truth();
    const signMiss = checked.pts.map((ok, i) => (!ok && Math.sign(user[i]) !== Math.sign(t[i]) ? i : -1)).filter((i) => i >= 0).length;
    host.querySelector('#sk-fb').innerHTML = `<div class="feedback ${checked.pass ? 'ok' : 'no'}" style="padding:10px 12px"><b>${checked.ok}/${checked.total} titik tepat.</b> ${checked.pass ? 'Bentuk f′ sudah benar! Tekan "Tampilkan f′ sebenarnya" untuk membandingkan.' : signMiss ? `Ada ${signMiss} titik dengan tanda keliru: cek di mana f naik (f′ > 0) dan turun (f′ < 0).` : 'Tandanya sudah benar; atur besar kecilnya: bagian f yang curam berarti f′ jauh dari sumbu.'}</div>`;
    onResult?.({ ok: checked.pass, score: checked.ok, total: checked.total });
  };
  const ro = new ResizeObserver(() => redraw());
  ro.observe(host);
  load(0);
  return () => ro.disconnect();
}
