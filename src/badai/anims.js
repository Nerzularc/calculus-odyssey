// Animasi Simulasi Badai: setiap jenis soal punya adegan sendiri yang memperlihatkan MAKNA soalnya
// (bukan jawabannya). Semua digambar sebagai SVG ringan, sekali putar lalu berhenti di frame akhir.
import { Plot } from '../ui/plot.js';
import { compile } from '../math/expr.js';
import { fmt } from '../math/numeric.js';

const C = { sea: '#1b6f8f', left: '#2f9e63', right: '#ef7b62', gold: '#d9a33a', ink: '#3a2a14', mute: '#9a8a70', water: 'rgba(46,150,196,.55)', bad: '#d1495b' };
const F1 = (s, v = 'x') => { const c = compile(s); return (x) => { try { return c({ [v]: x }); } catch (e) { return NaN; } }; };
const F2 = (s) => { const c = compile(s); return (x, y) => { try { return c({ x, y }); } catch (e) { return NaN; } }; };
const MASK = '<b class="bd-mask" title="Terbuka setelah soal terjawab">?</b>';
const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const d1 = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const d2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const reduced = () => document.documentElement.classList.contains('reduce-motion') || matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const boat = (p, x, y, color) => p.add(`<g transform="translate(${p.sx(x)},${p.sy(y)})"><circle r="7" fill="${color}" stroke="#fff" stroke-width="2"/><text y="-12" font-size="18" text-anchor="middle">⛵</text></g>`);

/** Rentang y yang tahan pencilan (persentil 5–95) dari sampel fungsi. */
function autoY(f, x0, x1, include = [], skip = null) {
  const v = [];
  for (let i = 0; i <= 400; i++) { const x = x0 + ((x1 - x0) * i) / 400; if (skip != null && Math.abs(x - skip) < 1e-9) continue; const y = f(x); if (isFinite(y)) v.push(y); }
  v.push(...include.filter(isFinite));
  if (!v.length) return [-5, 5];
  v.sort((a, b) => a - b);
  let lo = v[Math.floor(v.length * 0.05)], hi = v[Math.ceil(v.length * 0.95) - 1];
  for (const y of include) if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const pad = Math.max((hi - lo) * 0.2, 0.5);
  return [lo - pad, hi + pad];
}
function limitNum(f, a, side) { const h = 1e-5; const L = f(a - h), R = f(a + h); return side > 0 ? R : side < 0 ? L : Math.abs(L - R) < 1e-3 * Math.max(1, Math.abs(L)) ? (L + R) / 2 : null; }

/** Kerangka: panggung + keterangan + kendali. run(u) menggambar frame u∈[0,1]. */
function frame(el, { dur = 5, extra = '', draw }) {
  el.innerHTML = `<div class="bd-stage"></div><p class="bd-cap small"></p><div class="readout bd-read"></div>
    <div class="bd-ctrl"><button type="button" class="btn ghost small" data-replay>▶ Putar ulang</button>${extra}</div>`;
  const stage = el.querySelector('.bd-stage'), cap = el.querySelector('.bd-cap'), read = el.querySelector('.bd-read');
  let raf = 0, t0 = 0, last = 0;
  const paint = (u) => { last = u; const r = draw(u) || {}; stage.innerHTML = r.svg || ''; cap.innerHTML = r.cap || ''; read.innerHTML = r.read || ''; };
  const tick = (ts) => {
    if (!el.isConnected) return;
    if (!t0) t0 = ts;
    const u = Math.min(1, (ts - t0) / 1000 / dur);
    paint(u);
    if (u < 1) raf = requestAnimationFrame(tick);
  };
  const play = () => { cancelAnimationFrame(raf); t0 = 0; if (reduced()) paint(1); else raf = requestAnimationFrame(tick); };
  el.querySelector('[data-replay]').addEventListener('click', play);
  play();
  return { stop: () => cancelAnimationFrame(raf), repaint: () => paint(last), el };
}

// ---------------- Limit di suatu titik ----------------
function limitAnim(el, A, L) {
  const f = F1(A.f), a = A.a, span = A.span || Math.max(1, Math.abs(a) * 0.6, 1.5);
  const side = A.side === 'right' ? 1 : 0;
  const Lnum = limitNum(f, a, side), Ll = limitNum(f, a, -1), Lr = limitNum(f, a, 1);
  const x0 = a - (side ? 0.15 * span : 2 * span), x1 = a + 2 * span;
  const [ymin, ymax] = autoY(f, x0, x1, [Ll, Lr], a);
  return frame(el, { dur: 5.5, draw(u) {
    const d = 1.6 * span * 10 ** (-3.2 * ease(u));
    const p = new Plot({ xmin: x0, xmax: x1, ymin, ymax, height: 360 });
    p.grid().fn(f, { n: 900 }).vline(a);
    const xl = a - d, xr = a + d, yl = f(xl), yr = f(xr);
    if (!side && isFinite(yl)) boat(p, xl, Math.max(ymin, Math.min(ymax, yl)), C.left);
    if (isFinite(yr)) boat(p, xr, Math.max(ymin, Math.min(ymax, yr)), C.right);
    if (u >= 1) {
      if (Lnum != null) p.point(a, Lnum, { hollow: true, color: C.sea, r: 7 });
      else { if (isFinite(Ll)) p.point(a, Ll, { hollow: true, color: C.left }); if (isFinite(Lr)) p.point(a, Lr, { hollow: true, color: C.right }); }
    }
    const xs = (x) => fmt(x, 6), ys = (y) => (L.locked ? MASK : isFinite(y) ? fmt(y, 5) : '—');
    const read = `<table><tr><th>jarak ke a</th>${side ? '' : '<th style="color:#2f9e63">dari kiri</th>'}<th style="color:#ef7b62">dari kanan</th></tr><tr><td>${xs(d)}</td>${side ? '' : `<td>${ys(yl)}</td>`}<td>${ys(yr)}</td></tr></table>`;
    const cap = u < 1 ? 'Dua kapal berlayar mendekati garis x = a dari kiri dan kanan. Perhatikan ke ketinggian mana mereka menuju.'
      : L.locked ? 'Ke ketinggian mana kedua kapal menuju? Hitung dengan aljabar di panel langkah; angkanya terbuka setelah jawabanmu benar.'
        : Lnum != null ? `🔓 Bukti numerik: kedua kapal menuju ketinggian yang sama, ≈ <b>${fmt(Lnum, 4)}</b>, walaupun f(a) sendiri belum tentu terdefinisi (lingkaran kosong).`
          : `🔓 Bukti numerik: kapal kiri menuju ≈ <b>${fmt(Ll, 4)}</b>, kapal kanan menuju ≈ <b>${fmt(Lr, 4)}</b>. Tujuannya berbeda, jadi limit dua sisi tidak ada.`;
    return { svg: p.svg(), cap, read };
  } });
}

// ---------------- Limit di tak hingga ----------------
function limitInfAnim(el, A, Lk) {
  const f = F1(A.f), s = A.dir || 1, L = A.L;
  return frame(el, { dur: 6, draw(u) {
    const X = 4 * 10 ** (3 * ease(u));
    const xa = s > 0 ? 0 : -X, xb = s > 0 ? X : 0;
    const [ylo, yhi] = autoY(f, s > 0 ? X * 0.05 : -X, s > 0 ? X : -X * 0.05, [L]);
    const p = new Plot({ xmin: xa, xmax: xb, ymin: Math.min(ylo, L - 1), ymax: Math.max(yhi, L + 1), height: 360 });
    p.grid({ labels: !Lk.locked }).fn(f, { n: 900 });
    if (!Lk.locked) p.hline(L, { color: C.gold, dash: '8 6', width: 2 });
    const xb0 = s * X * 0.92, yb = f(xb0);
    if (isFinite(yb)) boat(p, xb0, yb, C.right);
    if (!Lk.locked) p.text(s > 0 ? xb * 0.02 : xa * 0.98, L, `y = ${fmt(L, 4)}`, { color: '#9b6a12', size: 12 });
    return { svg: p.svg(), cap: Lk.locked ? `Layar terus diperkecil (zoom out) sampai x ≈ ${s > 0 ? '' : '−'}${fmt(X, 0)}. Grafiknya mendatar menuju sebuah nilai: berapa? Angkanya terbuka setelah jawabanmu benar.` : u < 1 ? `Layar terus diperkecil sampai x ≈ ${s > 0 ? '' : '−'}${fmt(X, 0)}. Garis emas adalah asimtot datarnya.` : `🔓 Saat x ${s > 0 ? '→ ∞' : '→ −∞'}, nilai f(x) menempel pada y = <b>${fmt(L, 4)}</b>.`,
      read: `<table><tr><th>x</th><th>f(x)</th></tr><tr><td>${fmt(xb0, 1)}</td><td>${Lk.locked ? MASK : fmt(yb, 6)}</td></tr></table>` };
  } });
}

// ---------------- Fungsi sepotong-sepotong: menyambungkan potongan ----------------
function piecesAnim(el, A, L) {
  const names = Object.keys(A.params), target = { ...A.params }, cur = Object.fromEntries(names.map((k) => [k, target[k] - 2]));
  const comp = A.pieces.map((pc) => compile(pc.f)), ptc = A.point ? compile(A.point.f) : null;
  const [xmin, xmax, ymin, ymax] = A.view;
  const sliders = names.map((k) => `<label class="bd-sl">${k} <input type="range" data-p="${k}" min="${target[k] - 5}" max="${target[k] + 5}" step="0.05" value="${cur[k]}"><output>${fmt(cur[k], 2)}</output></label>`).join('');
  let manual = false;
  const api = frame(el, { dur: 4, extra: `<div class="bd-sliders">${sliders}</div>`, draw(u) {
    if (!manual && !L.locked) for (const k of names) cur[k] = target[k] - 2 + 2 * ease(u);
    el.querySelectorAll('[data-p]').forEach((s) => { s.disabled = L.locked; s.value = cur[s.dataset.p]; s.nextElementSibling.textContent = L.locked ? '?' : fmt(cur[s.dataset.p], 2); });
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 360 }); p.grid();
    const fs = comp.map((c) => (x) => { try { return c({ x, ...cur }); } catch (e) { return NaN; } });
    const colors = [C.sea, C.left, C.right];
    A.pieces.forEach((pc, i) => p.fn(fs[i], { from: pc.from ?? xmin, to: pc.to ?? xmax, color: colors[i % 3], n: 400 }));
    const gaps = [];
    for (let i = 0; i + 1 < A.pieces.length; i++) {
      const x0 = A.pieces[i].to, h = 1e-6, yl = fs[i](x0 - h), yr = fs[i + 1](x0 + h);
      const g = Math.abs(yl - yr); gaps.push([x0, g]);
      if (g > 0.02) p.line(x0, yl, x0, yr, { color: C.bad, width: 3, dash: '4 4' });
      p.point(x0, yl, { color: g > 0.02 ? C.bad : C.left, r: 5 });
      if (ptc) { const v = ptc(cur); p.point(x0, v, { color: Math.abs(v - yl) > 0.02 ? C.bad : C.gold, r: 6 }); }
    }
    const ok = gaps.every(([, g]) => g < 0.02) && (!ptc || Math.abs(ptc(cur) - fs[0](gaps[0][0] - 1e-6)) < 0.02);
    return { svg: p.svg(), cap: L.locked ? 'Garis merah putus-putus adalah celah. Tentukan parameter yang menutup semua celah lewat langkah-langkah di samping; setelah jawabanmu benar, penggeser terbuka dan simulasi menyambungkannya.' : ok ? '✅ Semua potongan tersambung: grafiknya bisa digambar tanpa mengangkat pensil.' : 'Garis merah putus-putus adalah celah. Geser parameter sampai semua celah tertutup.',
      read: gaps.map(([x, g]) => `celah di x = ${fmt(x, 3)}: <b>${fmt(g, 3)}</b>`).join(' · ') + (ptc && !L.locked ? ` · nilai titik = ${fmt(ptc(cur), 3)}` : '') };
  } });
  el.querySelectorAll('[data-p]').forEach((s) => s.addEventListener('input', () => { manual = true; cur[s.dataset.p] = Number(s.value); api.repaint(); }));
  el.querySelector('[data-replay]').addEventListener('click', () => { manual = false; });
  return api;
}

// ---------------- Garis sekan menjadi garis singgung ----------------
function secantAnim(el, A) {
  const f = F1(A.f), x0 = A.x0, y0 = f(x0), m = d1(f, x0);
  const xmin = x0 - 3, xmax = x0 + 3.2;
  const [ymin, ymax] = autoY(f, xmin, xmax, [y0]);
  return frame(el, { dur: 5.5, draw(u) {
    const h = 2.4 * 10 ** (-3 * ease(u));
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 360 });
    p.grid().fn(f, { n: 600 });
    const yq = f(x0 + h), ms = (yq - y0) / h;
    p.ray(x0, y0, ms, { color: C.right, width: 2.5 });
    if (u >= 1) p.ray(x0, y0, m, { color: C.left, width: 3, dash: '7 5' });
    p.point(x0 + h, yq, { color: C.right, label: 'Q' }).point(x0, y0, { color: C.sea, label: 'P' });
    return { svg: p.svg(), cap: u < 1 ? 'Titik Q bergeser mendekati P (h → 0). Garis sekan PQ berputar…' : `…dan berhenti tepat di garis singgung. Gradiennya ≈ <b>${fmt(m, 5)}</b> = f′(${fmt(x0, 3)}).`,
      read: `<table><tr><th>h</th><th>gradien sekan [f(x+h) − f(x)] / h</th></tr><tr><td>${fmt(h, 6)}</td><td><b>${fmt(ms, 6)}</b></td></tr></table>` };
  } });
}

// ---------------- Titik sudut: diperbesar terus ----------------
function cornerAnim(el, A, L) {
  const fl = F1(A.fl || A.f), fr = F1(A.fr || A.f), x0 = A.x0, y0 = fl(x0), h = 1e-6;
  const ml = (fl(x0) - fl(x0 - h)) / h, mr = (fr(x0 + h) - fr(x0)) / h, same = Math.abs(ml - mr) < 1e-3;
  const f = (x) => (x <= x0 ? fl(x) : fr(x));
  return frame(el, { dur: 5, draw(u) {
    const w = 3 * 10 ** (-1.8 * ease(u));
    const sy = Math.max(Math.abs(ml), Math.abs(mr), 1) * w;
    const p = new Plot({ xmin: x0 - w, xmax: x0 + w, ymin: y0 - sy * 1.1, ymax: y0 + sy * 1.1, height: 360 });
    p.grid({ labels: false }).fn(f, { n: 600 });
    p.line(x0 - w, y0 - ml * w, x0, y0, { color: C.left, width: 2.5, dash: '6 5' }).line(x0, y0, x0 + w, y0 + mr * w, { color: C.right, width: 2.5, dash: '6 5' });
    p.point(x0, y0, { color: C.sea });
    return { svg: p.svg(), cap: u < 1 ? `Lensa terus memperbesar sekitar x = ${fmt(x0, 3)}…` : L.locked ? 'Perhatikan: saat diperbesar terus, apakah sudutnya hilang menjadi garis lurus, atau tetap tajam?' : same ? '✅ Makin diperbesar, grafiknya tampak seperti satu garis lurus: turunan kiri = turunan kanan.' : '⚠️ Sudutnya tetap tajam walau diperbesar ribuan kali: turunan kiri ≠ turunan kanan.',
      read: `gradien kiri ≈ <b style="color:#2f9e63">${L.locked ? MASK : fmt(ml, 4)}</b> · gradien kanan ≈ <b style="color:#ef7b62">${L.locked ? MASK : fmt(mr, 4)}</b> · perbesaran ${fmt(3 / w, 0)}×` };
  } });
}

// ---------------- Berburu garis singgung ----------------
function tangentHuntAnim(el, A, L) {
  const f = F1(A.f), xs = A.xs || [A.x0];
  const lo = Math.min(...xs) - 2.2, hi = Math.max(...xs) + 2.2;
  const [ymin, ymax] = autoY(f, lo, hi, xs.map(f));
  return frame(el, { dur: 6, draw(u) {
    const p = new Plot({ xmin: lo, xmax: hi, ymin, ymax, height: 360 });
    p.grid().fn(f, { n: 600 });
    const x = A.x0 != null && !A.xs ? lo + (A.x0 - lo) * ease(u) : lo + (hi - lo) * u;
    const found = xs.filter((t) => (A.x0 != null && !A.xs ? u >= 1 : x >= t));
    for (const t of found) {
      const m = d1(f, t);
      p.ray(t, f(t), m, { color: C.left, width: 2.5 });
      if (A.normal) p.ray(t, f(t), -1 / m, { color: C.gold, width: 2.5, dash: '7 5' });
      p.point(t, f(t), { color: C.left, label: L.locked ? '(?, ?)' : `(${fmt(t, 3)}, ${fmt(f(t), 3)})` });
    }
    const m = d1(f, x);
    if (u < 1) { p.ray(x, f(x), m, { color: C.right, width: 2 }); p.point(x, f(x), { color: C.right }); }
    const hit = A.m != null && Math.abs(m - A.m) < 0.15;
    return { svg: p.svg(), cap: A.m != null ? (u < 1 ? `Kapal menyusuri kurva sambil membawa garis singgung. Dicari gradien = <b>${fmt(A.m, 3)}</b>.` : `Ditemukan ${found.length} titik dengan gradien ${fmt(A.m, 3)} (garis hijau).`)
      : (u < 1 ? 'Menuju titik singgung…' : 'Garis singgung (hijau) dan garis normal (emas, tegak lurus).'),
      read: L.locked && u >= 1 ? 'Koordinat titik singgung terbuka setelah jawabanmu benar.' : `x = ${fmt(x, 3)} · gradien garis singgung = <b style="color:${hit ? '#2f9e63' : 'inherit'}">${fmt(m, 4)}</b>` };
  } });
}

// ---------------- Menelusuri turunan dari kemiringan ----------------
function traceAnim(el, A) {
  const f = F1(A.f), order = A.order || 1;
  const [xmin, xmax, vy0, vy1] = Array.isArray(A.view) ? A.view : [-3, 3];
  const ders = [f, (x) => d1(f, x), (x) => d2(f, x)].slice(0, order + 1);
  const ranges = ders.map((g, i) => (Array.isArray(A.view) && i === 0 ? [vy0, vy1] : autoY(g, xmin, xmax)));
  const names = ['f', "f′", "f″"];
  return frame(el, { dur: 6, draw(u) {
    const x = xmin + (xmax - xmin) * (0.02 + 0.96 * u);
    const svgs = ders.map((g, i) => {
      const p = new Plot({ xmin, xmax, ymin: ranges[i][0], ymax: ranges[i][1], height: i ? 200 : 260 });
      p.grid();
      if (i === 0) { p.fn(g, { n: 600 }); p.ray(x, g(x), d1(g, x), { color: C.right, width: 2 }); }
      else { p.fn(g, { to: x, n: 500, color: i === 1 ? C.left : C.gold }); }
      p.point(x, g(x), { color: i ? (i === 1 ? C.left : C.gold) : C.right, r: 5 });
      p.text(xmin + (xmax - xmin) * 0.02, ranges[i][1] - (ranges[i][1] - ranges[i][0]) * 0.08, names[i], { color: C.ink, size: 15 });
      return p.svg();
    });
    return { svg: svgs.join(''), cap: 'Garis singgung menyusuri f. Ketinggian titik hijau di bawahnya = kemiringan garis itu, sehingga grafik f′ tergambar sendiri.' + (order > 1 ? ' Proses yang sama pada f′ menghasilkan f″ (emas).' : ''),
      read: `x = ${fmt(x, 3)} · f(x) = ${fmt(f(x), 4)} · f′(x) ≈ <b>${fmt(d1(f, x), 4)}</b>${order > 1 ? ` · f″(x) ≈ <b>${fmt(d2(f, x), 4)}</b>` : ''}` };
  } });
}

// ---------------- Kurva implisit ----------------
function contour(G, [x0, x1, y0, y1], nx = 150, ny = 110) {
  const segs = [], dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, V = [];
  for (let j = 0; j <= ny; j++) { V[j] = []; for (let i = 0; i <= nx; i++) V[j][i] = G(x0 + i * dx, y0 + j * dy); }
  const lerp = (a, b, va, vb) => a + ((b - a) * va) / (va - vb);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const xa = x0 + i * dx, ya = y0 + j * dy, v = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]];
    if (v.some((t) => !isFinite(t))) continue;
    const P = [];
    const E = [[0, 1, [xa, ya], [xa + dx, ya]], [1, 2, [xa + dx, ya], [xa + dx, ya + dy]], [2, 3, [xa + dx, ya + dy], [xa, ya + dy]], [3, 0, [xa, ya + dy], [xa, ya]]];
    for (const [a, b, pa, pb] of E) if ((v[a] > 0) !== (v[b] > 0)) P.push([lerp(pa[0], pb[0], v[a], v[b]), lerp(pa[1], pb[1], v[a], v[b])]);
    if (P.length >= 2) segs.push([P[0], P[1]]);
    if (P.length === 4) segs.push([P[2], P[3]]);
  }
  return segs;
}
function implicitAnim(el, A, L) {
  const G = F2(A.F), [px, py] = A.pt, view = A.view || [-5, 5, -5, 5], h = 1e-6;
  const m = -((G(px + h, py) - G(px - h, py)) / (2 * h)) / ((G(px, py + h) - G(px, py - h)) / (2 * h));
  const segs = contour(G, view);
  segs.sort((a, b) => Math.atan2(a[0][1] - py, a[0][0] - px) - Math.atan2(b[0][1] - py, b[0][0] - px));
  return frame(el, { dur: 4.5, draw(u) {
    const p = new Plot({ xmin: view[0], xmax: view[1], ymin: view[2], ymax: view[3], height: 380 });
    p.grid();
    const k = Math.floor(segs.length * Math.min(1, u * 1.25));
    p.add(`<path d="${segs.slice(0, k).map(([a, b]) => `M${p.sx(a[0]).toFixed(1)} ${p.sy(a[1]).toFixed(1)}L${p.sx(b[0]).toFixed(1)} ${p.sy(b[1]).toFixed(1)}`).join('')}" stroke="${C.sea}" stroke-width="3" stroke-linecap="round" fill="none" clip-path="url(#${p.cid})"/>`);
    if (u > 0.8) { p.ray(px, py, m, { color: C.right, width: 2.5 }); p.point(px, py, { color: C.right, label: `(${fmt(px, 3)}, ${fmt(py, 3)})` }); }
    return { svg: p.svg(), cap: u < 0.8 ? 'Kurva ini bukan grafik y = f(x) biasa: di beberapa x ada lebih dari satu y. Garisnya digambar dari titik-titik yang memenuhi persamaan.' : L.locked ? 'Berapa kemiringan garis singgung ini? Hitung dy/dx secara implisit di panel langkah.' : `🔓 Garis singgung di titik itu memiliki gradien dy/dx ≈ <b>${fmt(m, 4)}</b>.`,
      read: `dy/dx = −F<sub>x</sub>/F<sub>y</sub> ≈ <b>${L.locked ? MASK : fmt(m, 5)}</b>` };
  } });
}

// ---------------- Analisis grafik ----------------
function analysisAnim(el, A, L) {
  const f = F1(A.f), [xmin, xmax, ymin, ymax] = A.view;
  const crit = [], infl = [];
  const N = 4000;
  for (let i = 1; i < N; i++) {
    const a = xmin + ((xmax - xmin) * (i - 1)) / N, b = xmin + ((xmax - xmin) * i) / N;
    const fa = d1(f, a), fb = d1(f, b);
    if (fa * fb < 0 || Math.abs(fb) < 1e-12) { const x = Math.round(((a + b) / 2) * 1000) / 1000; if (!crit.some((c) => Math.abs(c - x) < 0.01)) crit.push(x); }
    const sa = d2(f, a), sb = d2(f, b);
    if (sa * sb < 0) { const x = Math.round(((a + b) / 2) * 1000) / 1000; if (!infl.some((c) => Math.abs(c - x) < 0.01)) infl.push(x); }
  }
  return frame(el, { dur: 6, draw(u) {
    const xe = xmin + (xmax - xmin) * u;
    const p = new Plot({ xmin, xmax, ymin, ymax, height: 340 }); p.grid();
    const segs = 160;
    for (let i = 0; i < segs; i++) {
      const a = xmin + ((xmax - xmin) * i) / segs, b = xmin + ((xmax - xmin) * (i + 1)) / segs;
      if (a > xe) break;
      p.fn(f, { from: a, to: Math.min(b, xe), n: 6, color: d1(f, (a + b) / 2) >= 0 ? C.left : C.right, width: 3.5 });
    }
    for (const c of crit) if (c <= xe) {
      const kind = d1(f, c - 0.05) > 0 && d1(f, c + 0.05) < 0 ? 'maks' : d1(f, c - 0.05) < 0 && d1(f, c + 0.05) > 0 ? 'min' : 'datar';
      p.point(c, f(c), { color: kind === 'maks' ? C.left : kind === 'min' ? C.right : C.mute, label: kind === 'datar' ? 'bukan ekstrem' : L.locked ? kind : `${kind} (${fmt(c, 2)}, ${fmt(f(c), 2)})` });
    }
    for (const c of infl) if (c <= xe) p.point(c, f(c), { color: C.gold, r: 5, hollow: true, label: 'belok' });
    const sign = (g) => `<span style="color:${g >= 0 ? '#2f9e63' : '#ef7b62'}">${g >= 0 ? '+' : '−'}</span>`;
    return { svg: p.svg(), cap: 'Hijau = naik (f′ > 0), oranye = turun (f′ < 0). Lingkaran emas menandai titik belok, tempat kecekungan berganti.',
      read: `titik kritis: ${L.locked ? MASK : crit.map((c) => fmt(c, 3)).join(', ') || '—'} · titik belok: ${L.locked ? MASK : infl.map((c) => fmt(c, 3)).join(', ') || '—'} · tanda f′ di x = ${fmt(xe, 2)}: ${sign(d1(f, xe))}` };
  } });
}

// ---------------- Keluarga antiturunan F + C ----------------
function familyAnim(el, A, L) {
  const v = A.v || 'x', Fb = F1(A.F, v);
  const [xmin, xmax] = A.view ? A.view.slice(0, 2) : A.pt ? [A.pt[0] - 2.5, A.pt[0] + 2.5] : [-2.5, 2.5];
  const Ct = A.C, Cs = A.demo ? [-3, 3] : [Ct - 6, Ct];
  const [ylo, yhi] = A.view ? A.view.slice(2) : autoY((x) => Fb(x) + Ct, xmin, xmax, A.pt ? [A.pt[1]] : []);
  const pad = (yhi - ylo) * 0.6;
  return frame(el, { dur: 5, draw(u) {
    const c = A.demo ? Cs[0] + (Cs[1] - Cs[0]) * (0.5 - 0.5 * Math.cos(Math.PI * 2 * u)) : L.locked ? Ct - 3 + 6 * (0.5 - 0.5 * Math.cos(Math.PI * 2 * u)) : Cs[0] + (Cs[1] - Cs[0]) * ease(u);
    const p = new Plot({ xmin, xmax, ymin: ylo - (A.demo ? pad : 0), ymax: yhi + (A.demo ? pad : 0), height: 360 }); p.grid();
    const step = (yhi - ylo) / 6;
    for (let k = -4; k <= 4; k++) p.fn((x) => Fb(x) + Ct + k * step, { color: '#b9c9d6', width: 1.5, n: 300 });
    p.fn((x) => Fb(x) + c, { color: C.sea, width: 3.5, n: 500 });
    if (A.pt) p.point(A.pt[0], A.pt[1], { color: C.right, label: `(${fmt(A.pt[0], 3)}, ${fmt(A.pt[1], 3)})` });
    const hit = A.pt && Math.abs(Fb(A.pt[0]) + c - A.pt[1]) < 0.02;
    return { svg: p.svg(), cap: L.locked && !A.demo ? 'Keluarga F(x) + C: turunannya sama, posisinya bergeser. Nilai C mana yang membuat kurva melewati titik syarat awal?' : A.demo ? 'Semua kurva abu-abu punya turunan yang SAMA di setiap x. Bedanya hanya geseran tegak, yaitu konstanta +C.' : hit ? `✅ C = ${fmt(Ct, 3)}: kurvanya tepat melewati titik syarat awal.` : 'Keluarga F(x) + C: turunannya sama, posisinya bergeser. Syarat awal memilih satu anggota keluarga.',
      read: `C = <b>${L.locked && !A.demo ? MASK : fmt(c, 3)}</b>` };
  } });
}

// ---------------- Laju terkait ----------------
function scene(el, dur, draw) { return frame(el, { dur, draw }); }
const svgBox = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" fill="#fffdf7"/>${body}</svg>`;
function coneAnim(el, A, L) {
  const { R, H, rate, at } = A, Vmax = (Math.PI * R * R * H) / 3, rateAt = (h) => (4 * rate) / (Math.PI * h * h);
  return scene(el, 6, (u) => {
    const h = 0.3 + (at - 0.3) * ease(u), r = (R * h) / H, sc = 34, cx = 320, top = 30, base = top + H * sc;
    const yW = base - h * sc;
    const body = `<polygon points="${cx - R * sc},${top} ${cx + R * sc},${top} ${cx},${base}" fill="none" stroke="${C.ink}" stroke-width="3"/>
      <polygon points="${cx - r * sc},${yW} ${cx + r * sc},${yW} ${cx},${base}" fill="${C.water}"/>
      <ellipse cx="${cx}" cy="${yW}" rx="${r * sc}" ry="${Math.max(2, r * sc * 0.18)}" fill="rgba(46,150,196,.8)"/>
      <line x1="${cx + R * sc + 26}" y1="${base}" x2="${cx + R * sc + 26}" y2="${yW}" stroke="${C.right}" stroke-width="3"/><text x="${cx + R * sc + 34}" y="${(base + yW) / 2}" font-size="15" fill="${C.right}" font-weight="700">h = ${fmt(h, 2)}</text>
      <text x="${cx - r * sc - 92}" y="${yW + 5}" font-size="14" fill="${C.sea}" font-weight="700">r = ${fmt(r, 2)}</text>
      <text x="16" y="24" font-size="15" fill="${C.ink}">💧 masuk ${rate} m³/menit</text>`;
    return { svg: svgBox(640, base + 20, body), cap: u < 1 ? 'Air masuk dengan laju tetap, tetapi permukaannya naik makin lambat karena kerucut makin lebar di atas.' : L.locked ? `Berhenti tepat di momen yang ditanyakan: <b>h = ${at}</b> m. Seberapa cepat permukaannya naik di sini?` : `🔓 Pada <b>h = ${at}</b> m, dh/dt ≈ <b>${fmt(rateAt(at), 4)}</b> m/menit.`,
      read: `V = ${fmt((Math.PI * h ** 3) / 12, 3)} m³ (${fmt((100 * (Math.PI * h ** 3) / 12) / Vmax, 1)}% penuh) · dh/dt ≈ <b>${L.locked ? MASK : fmt(rateAt(h), 4)}</b> m/menit` };
  });
}
function balloonAnim(el, A, L) {
  return scene(el, 5, (u) => {
    const r = 2 + (A.at - 2) * ease(u), sc = 13, dr = A.rate / (4 * Math.PI * r * r);
    const body = `<circle cx="320" cy="170" r="${r * sc}" fill="rgba(239,123,98,.35)" stroke="${C.right}" stroke-width="3"/><line x1="320" y1="170" x2="${320 + r * sc}" y2="170" stroke="${C.ink}" stroke-width="2"/><text x="${320 + (r * sc) / 2 - 20}" y="162" font-size="15" font-weight="700" fill="${C.ink}">r = ${fmt(r, 2)}</text>
      <path d="M320 ${170 + r * sc} q -6 30 0 60" stroke="${C.mute}" stroke-width="2" fill="none"/>`;
    return { svg: svgBox(640, 340, body), cap: u < 1 ? 'Volume bertambah tetap 10 cm³/detik, tetapi jari-jarinya tumbuh makin lambat karena permukaan bola makin luas.' : L.locked ? `Berhenti saat diameter 20 cm (<b>r = ${A.at}</b> cm). Seberapa cepat jari-jarinya bertambah di sini?` : `🔓 Saat r = ${A.at} cm: dr/dt ≈ <b>${fmt(dr, 5)}</b> cm/detik.`, read: `r = ${fmt(r, 3)} cm · dr/dt ≈ <b>${L.locked ? MASK : fmt(dr, 5)}</b> cm/detik` };
  });
}
function ladderAnim(el, A, Lk) {
  const Lg = A.L, sc = 56;
  return scene(el, 5, (u) => {
    const x = 0.8 + (A.at - 0.8) * ease(u), y = Math.sqrt(Lg * Lg - x * x), dy = (-x * A.rate) / y;
    const ox = 120, oy = 320;
    const body = `<line x1="${ox}" y1="20" x2="${ox}" y2="${oy}" stroke="${C.ink}" stroke-width="6"/><line x1="${ox}" y1="${oy}" x2="620" y2="${oy}" stroke="${C.ink}" stroke-width="6"/>
      <line x1="${ox + x * sc}" y1="${oy}" x2="${ox}" y2="${oy - y * sc}" stroke="${C.gold}" stroke-width="9" stroke-linecap="round"/>
      <text x="${ox + (x * sc) / 2 - 16}" y="${oy + 24}" font-size="15" font-weight="700" fill="${C.right}">x = ${fmt(x, 2)}</text>
      <text x="${ox + 10}" y="${oy - (y * sc) / 2}" font-size="15" font-weight="700" fill="${C.sea}">y = ${Lk.locked && u >= 1 ? '?' : fmt(y, 2)}</text>
      <text x="${ox + x * sc + 10}" y="${oy - 10}" font-size="15" fill="${C.ink}">→ ${A.rate} m/s</text>`;
    return { svg: svgBox(640, 350, body), cap: u < 1 ? 'Ujung bawah ditarik dengan laju tetap, tetapi ujung atas turun makin cepat saat tangganya makin rebah.' : Lk.locked ? `Berhenti tepat saat <b>x = ${A.at}</b> m. Seberapa cepat ujung atas turun di momen ini?` : `🔓 Saat x = ${A.at} m (y = ${fmt(y, 3)} m): dy/dt ≈ <b>${fmt(dy, 3)}</b> m/s, artinya turun ${fmt(-dy, 3)} m/s.`, read: `dy/dt ≈ <b>${Lk.locked ? MASK : fmt(dy, 4)}</b> m/s (negatif = turun)` };
  });
}
function rippleAnim(el, A, L) {
  return scene(el, 5, (u) => {
    const r = 0.5 + (A.at - 0.5) * ease(u), sc = 22, dA = 2 * Math.PI * r * A.rate;
    const rings = [0.25, 0.5, 0.75, 1].map((k) => `<circle cx="320" cy="170" r="${r * sc * k}" fill="none" stroke="${C.sea}" stroke-opacity="${k}" stroke-width="${k * 3}"/>`).join('');
    return { svg: svgBox(640, 340, `<rect width="640" height="340" fill="#e7f3f8"/>${rings}<text x="20" y="30" font-size="15" font-weight="700" fill="${C.ink}">r = ${fmt(r, 2)} cm · K = ${fmt(2 * Math.PI * r, 2)} cm</text>`),
      cap: u < 1 ? 'Jari-jarinya bertambah tetap, tetapi luasnya bertambah makin cepat karena kelilingnya makin panjang.' : L.locked ? `Berhenti saat keliling 12π cm (<b>r = ${A.at}</b> cm). Seberapa cepat luasnya bertambah di sini?` : `🔓 Saat r = ${A.at} cm: dA/dt ≈ <b>${fmt(dA, 4)}</b> cm²/detik.`, read: `dA/dt ≈ <b>${L.locked ? MASK : fmt(dA, 4)}</b> cm²/detik` };
  });
}
function cylinderAnim(el, A, L) {
  return scene(el, 5, (u) => {
    const h0 = 6, h = h0 - 4 * u, sc = 42, dh = A.rate / (Math.PI * A.R * A.R);
    const x0 = 220, w = A.R * 2 * 50, top = 30, base = top + h0 * sc;
    const body = `<rect x="${x0}" y="${top}" width="${w}" height="${h0 * sc}" fill="none" stroke="${C.ink}" stroke-width="3"/><rect x="${x0}" y="${base - h * sc}" width="${w}" height="${h * sc}" fill="${C.water}"/>
      <text x="${x0 + w + 12}" y="${base - (h * sc) / 2}" font-size="15" font-weight="700" fill="${C.right}">h = ${fmt(h, 2)} m</text><text x="${x0 + w / 2 - 30}" y="${base + 22}" font-size="14" fill="${C.ink}">🚰 ${A.rate} m³/menit</text>`;
    return { svg: svgBox(640, base + 34, body), cap: 'Tabung tegak lebarnya sama di setiap ketinggian, jadi permukaannya turun dengan laju yang konstan.', read: `dh/dt ≈ <b>${L.locked ? MASK : '−' + fmt(dh, 4)}</b> m/menit` };
  });
}

// ---------------- Optimasi: model + grafik fungsi tujuan ----------------
function optim(el, { dur = 7, model, objective, range, best, xLabel, yLabel, cap, goal = 'max', L = {} }) {
  const [a, b] = range, f = objective;
  const [ylo, yhi] = autoY(f, a, b, [f(best)]);
  return frame(el, { dur, draw(u) {
    const x = L.locked ? a + (b - a) * (0.02 + 0.96 * (0.5 - 0.5 * Math.cos(Math.PI * 2 * u))) : u < 0.7 ? a + (b - a) * (0.02 + 0.96 * (u / 0.7)) : b - (b - a) * 0.02 + (best - (b - (b - a) * 0.02)) * ease((u - 0.7) / 0.3);
    const xx = u >= 1 && !L.locked ? best : x;
    const p = new Plot({ xmin: a, xmax: b, ymin: goal === 'max' ? Math.min(0, ylo) : ylo, ymax: yhi, height: 230, width: 360 });
    p.grid().fn(f, { n: 400 }).point(xx, f(xx), { color: C.right });
    if (u >= 1 && !L.locked) p.vline(best, { color: C.left });
    return { svg: `<div class="bd-split">${model(xx)}${p.svg()}</div>`, cap: L.locked ? `${cap} Di mana ${goal === 'max' ? 'puncaknya' : 'titik terendahnya'}? Temukan dengan turunan; titik tepatnya terbuka setelah jawabanmu benar.` : u < 1 ? cap : `${goal === 'max' ? 'Puncak' : 'Titik terendah'} grafik tercapai di ${xLabel} = <b>${fmt(best, 3)}</b>, dengan ${yLabel} = <b>${fmt(f(best), 4)}</b>.`,
      read: L.locked ? `${xLabel} = ${fmt(xx, 3)}` : `${xLabel} = ${fmt(xx, 3)} · ${yLabel} = <b>${fmt(f(xx), 4)}</b>` };
  } });
}
function boxAnim(el, A, L) {
  const s = A.s, sc = 16;
  return optim(el, { L, range: [0, s / 2], best: A.best, xLabel: 'x', yLabel: 'V', objective: (x) => x * (s - 2 * x) ** 2, cap: 'Potongan sudut x makin besar: kotaknya makin tinggi tetapi alasnya makin sempit.',
    model: (x) => svgBox(300, 300, `<rect x="6" y="6" width="${s * sc}" height="${s * sc}" fill="#f3e3c3" stroke="${C.ink}" stroke-width="2"/>${[[0, 0], [s - x, 0], [0, s - x], [s - x, s - x]].map(([i, j]) => `<rect x="${6 + i * sc}" y="${6 + j * sc}" width="${x * sc}" height="${x * sc}" fill="#fffdf7" stroke="${C.bad}" stroke-dasharray="4 3"/>`).join('')}<rect x="${6 + x * sc}" y="${6 + x * sc}" width="${(s - 2 * x) * sc}" height="${(s - 2 * x) * sc}" fill="rgba(46,150,196,.18)" stroke="${C.sea}"/><text x="${12 + x * sc}" y="${22 + x * sc}" font-size="13" fill="${C.sea}" font-weight="700">alas ${fmt(s - 2 * x, 2)}</text>`) });
}
function fenceAnim(el, A, L) {
  const P = A.P;
  return optim(el, { L, range: [0, P / 2], best: A.best, xLabel: 'x', yLabel: 'Luas', objective: (x) => x * (P - 2 * x), cap: 'Sisi x (tegak lurus sungai) diubah; sisa pagar menjadi sisi sejajar sungai.',
    model: (x) => { const y = P - 2 * x, k = 250 / P; return svgBox(300, 300, `<rect width="300" height="34" fill="#cfe8f3"/><text x="8" y="22" font-size="13" fill="${C.sea}" font-weight="700">〰 sungai</text><rect x="${150 - (y * k) / 2}" y="34" width="${y * k}" height="${x * k * 1.6}" fill="rgba(47,158,99,.18)"/><path d="M${150 - (y * k) / 2} 34 v${x * k * 1.6} h${y * k} v${-x * k * 1.6}" fill="none" stroke="${C.ink}" stroke-width="3"/><text x="${150 - 30}" y="${50 + x * k * 1.6}" font-size="13" font-weight="700" fill="${C.ink}">y = ${fmt(y, 1)}</text>`); } });
}
function canAnim(el, A, L) {
  const V = A.V, h = (r) => V / (Math.PI * r * r);
  return optim(el, { L, goal: 'min', range: [1.5, 9], best: A.best, xLabel: 'r', yLabel: 'S', objective: (r) => 2 * Math.PI * r * r + (2 * V) / r, cap: 'Jari-jari kecil membuat kaleng tinggi; jari-jari besar membuat kaleng pendek tetapi alas dan tutupnya lebar. Grafik di kanan = luas bahan S(r).',
    model: (r) => { const H = h(r), k = Math.min(10, 220 / Math.max(H, 2 * r)); return svgBox(300, 300, `<rect x="${150 - r * k}" y="${150 - (H * k) / 2}" width="${2 * r * k}" height="${H * k}" fill="rgba(217,163,58,.25)" stroke="${C.ink}" stroke-width="2.5"/><ellipse cx="150" cy="${150 - (H * k) / 2}" rx="${r * k}" ry="${r * k * 0.25}" fill="#f3e3c3" stroke="${C.ink}" stroke-width="2.5"/><text x="10" y="290" font-size="13" font-weight="700" fill="${C.ink}">r = ${fmt(r, 2)}, h = ${fmt(H, 2)}</text>`); } });
}
function rectParabAnim(el, A, L) {
  return optim(el, { L, range: [0, Math.sqrt(12)], best: 2, xLabel: 'x', yLabel: 'Luas', objective: (x) => 2 * x * (12 - x * x), cap: 'Titik sudut atas bergeser di sepanjang parabola: makin lebar berarti makin pendek.',
    model: (x) => { const p = new Plot({ xmin: -4, xmax: 4, ymin: -1, ymax: 13, width: 300, height: 300 }); p.grid({ labels: false }).fn((t) => 12 - t * t, { n: 200 }); p.add(`<rect x="${p.sx(-x)}" y="${p.sy(12 - x * x)}" width="${p.sx(x) - p.sx(-x)}" height="${p.sy(0) - p.sy(12 - x * x)}" fill="rgba(239,123,98,.25)" stroke="${C.right}" stroke-width="2.5"/>`); return p.svg(); } });
}

const KINDS = { limit: limitAnim, limitInf: limitInfAnim, pieces: piecesAnim, secant: secantAnim, corner: cornerAnim, tangentHunt: tangentHuntAnim, trace: traceAnim, implicit: implicitAnim, analysis: analysisAnim, family: familyAnim,
  cone: coneAnim, balloon: balloonAnim, ladder: ladderAnim, ripple: rippleAnim, cylinder: cylinderAnim, box: boxAnim, fence: fenceAnim, can: canAnim, rectParab: rectParabAnim };
export const ANIM_KINDS = Object.keys(KINDS);

/** Pasang animasi untuk satu soal. locked: sembunyikan angka yang merupakan jawaban sampai soal terjawab.
 * Mengembalikan { stop, unlock }. */
export function mountAnim(el, anim, { locked = false } = {}) {
  const fn = KINDS[anim.kind];
  if (!fn) { el.innerHTML = '<p class="small muted">Animasi tidak tersedia.</p>'; return { stop() {}, unlock() {} }; }
  const L = { locked };
  let api = fn(el, anim, L);
  return {
    stop: () => api?.stop?.(),
    unlock: () => { if (!L.locked) return; L.locked = false; api?.stop?.(); api = fn(el, anim, L); el.classList.add('bd-unlocked'); },
  };
}
