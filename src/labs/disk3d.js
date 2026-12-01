// Laboratorium unggulan: Metode Cakram & Cincin dalam 3D (Canvas 2D + proyeksi perspektif buatan sendiri).
// Mahasiswa memilih daerah, sumbu putar, menyapu rotasi, mengiris cakram, dan melihat jumlahnya menuju integral.
import { compile, exprToTex } from '../math/expr.js';
import { simpson, fmt } from '../math/numeric.js';
import { texToMathML, esc } from '../math/tex.js';

const M = (t, d = false) => texToMathML(t, d);
const F = (s) => { const c = compile(s); return (x) => c({ x }); };

// Daerah dinyatakan dalam parameter s sepanjang sumbu: tepi "jauh" top(s) dan "dekat" bot(s), sumbu di garis c.
export const DISK_PRESETS = [
  { name: 'y = √x, 0 ≤ x ≤ 4, sumbu-x (paraboloid)', axis: 'x', c: 0, top: 'sqrt(x)', bot: '0', a: 0, b: 4, exactTex: '8\\pi', R: '\\sqrt{x}', r: null },
  { name: 'y = x, 0 ≤ x ≤ 2, sumbu-x (kerucut)', axis: 'x', c: 0, top: 'x', bot: '0', a: 0, b: 2, exactTex: '\\frac{8\\pi}{3}', R: 'x', r: null },
  { name: 'y = x² + 1, 0 ≤ x ≤ 1, sumbu-x', axis: 'x', c: 0, top: 'x^2+1', bot: '0', a: 0, b: 1, exactTex: '\\frac{28\\pi}{15}', R: 'x^2+1', r: null },
  { name: 'Bola: y = √(4 − x²), sumbu-x', axis: 'x', c: 0, top: 'sqrt(4-x^2)', bot: '0', a: -2, b: 2, exactTex: '\\frac{32\\pi}{3}', R: '\\sqrt{4-x^2}', r: null },
  { name: 'Cincin: antara y = x dan y = x², sumbu-x', axis: 'x', c: 0, top: 'x', bot: 'x^2', a: 0, b: 1, exactTex: '\\frac{2\\pi}{15}', R: 'x', r: 'x^2' },
  { name: 'Cincin: y = √x dan y = 1 pada [1, 4], sumbu y = −1', axis: 'x', c: -1, top: 'sqrt(x)', bot: '1', a: 1, b: 4, exactTex: '\\frac{47\\pi}{6}', R: '\\sqrt{x}+1', r: '2' },
  { name: 'Mangkuk: y = x², 0 ≤ y ≤ 4, sumbu-y', axis: 'y', c: 0, top: 'sqrt(x)', bot: '0', a: 0, b: 4, exactTex: '8\\pi', R: '\\sqrt{y}', r: null },
  { name: 'Cincin sumbu-y: y = √x, y = 0, x = 4', axis: 'y', c: 0, top: '4', bot: 'x^2', a: 0, b: 2, exactTex: '\\frac{128\\pi}{5}', R: '4', r: 'y^2' },
];

const STEPS = ['Pilih daerah yang dibatasi kurva', 'Tentukan sumbu putar', 'Ukur jari-jari: jarak kurva ke sumbu', 'Bentuk satu cakram representatif (irisan tegak lurus sumbu)', 'Luas penampang: A = π(R² − r²)', 'Jumlahkan volume semua cakram tipis', 'Ambil limit: integral = volume'];

export function diskLab(el, opts = {}) {
  el.innerHTML = `<div class="lab card parch">
    <div>
      <div class="lab-stage"><canvas tabindex="0" aria-label="Tampilan 3D benda putar. Seret untuk memutar, gulir untuk memperbesar."></canvas>
        <div style="position:absolute;top:8px;left:8px" class="row"><button class="btn sm" data-z="1.15">＋</button><button class="btn sm" data-z="0.87">－</button><button class="btn sm" data-reset>⟲ Sudut pandang</button></div>
        <div style="position:absolute;bottom:8px;left:10px" class="small muted">Seret untuk memutar · gulir/cubit untuk zoom · tombol panah juga bisa</div></div>
      <div class="readout" data-readout style="margin-top:10px"></div>
    </div>
    <div class="lab-ctrl">
      <div class="ctrl"><label for="dk-p">Daerah & sumbu</label><select id="dk-p">${DISK_PRESETS.map((p, i) => `<option value="${i}">${esc(p.name)}</option>`).join('')}</select></div>
      <div class="ctrl"><label>Tampilan</label><div class="seg" id="dk-v"><button data-v="solid">Benda</button><button data-v="disks">Cakram</button><button data-v="both" class="on">Keduanya</button></div></div>
      <div class="ctrl"><label for="dk-sw">Sapuan rotasi <output id="dk-sw-o">360°</output></label><input type="range" id="dk-sw" min="0" max="360" step="1" value="360"></div>
      <button class="btn sm teal" id="dk-play">▶ Putar daerah 0° → 360°</button>
      <div class="ctrl"><label for="dk-n">Banyak cakram n <output id="dk-n-o">8</output></label><input type="range" id="dk-n" min="1" max="40" step="1" value="8"></div>
      <div class="ctrl"><label for="dk-s">Posisi irisan representatif <output id="dk-s-o"></output></label><input type="range" id="dk-s" min="0" max="1" step="0.005" value="0.6"></div>
      <div><b class="small">Penampang irisan (dilihat dari depan)</b><div data-xsec></div></div>
      <ol class="steps7">${STEPS.map((s, i) => `<li data-step="${i}" role="button" tabindex="0">${s}</li>`).join('')}</ol>
    </div></div>`;

  const canvas = el.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const readout = el.querySelector('[data-readout]');
  const xsec = el.querySelector('[data-xsec]');
  const V = { yaw: -0.6, pitch: 0.35, zoom: 1, view: 'both', step: 6, sweep: 360 };
  let P, top, bot, raf = null, anim = null;

  const setPreset = (i) => {
    P = DISK_PRESETS[i];
    top = F(P.top); bot = F(P.bot);
  };
  setPreset(opts.preset || 0);
  el.querySelector('#dk-p').value = opts.preset || 0;

  const radii = (s) => {
    const t = top(s) - P.c, u = bot(s) - P.c;
    const R = Math.max(Math.abs(t), Math.abs(u));
    const crosses = t * u < 0;
    const r = crosses ? 0 : Math.min(Math.abs(t), Math.abs(u));
    return [R, r];
  };
  const world = (s, rho, phi) => (P.axis === 'x'
    ? [s, P.c + rho * Math.cos(phi), rho * Math.sin(phi)]
    : [P.c + rho * Math.cos(phi), s, rho * Math.sin(phi)]);

  function sizeCanvas() {
    const w = canvas.parentElement.clientWidth || 640;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(Math.max(340, Math.min(w * 0.72, 560)) * dpr);
    canvas.style.height = canvas.height / dpr + 'px';
  }

  function project(pt, center, scale) {
    let [x, y, z] = [pt[0] - center[0], pt[1] - center[1], pt[2] - center[2]];
    const cy = Math.cos(V.yaw), sy = Math.sin(V.yaw);
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    const cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
    [y, z] = [y * cp - z * sp, y * sp + z * cp];
    const D = 9;
    const k = (scale * D) / (D - z);
    return [canvas.width / 2 + x * k, canvas.height / 2 - y * k, z];
  }

  function draw() {
    raf = null;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fffdf7'); bg.addColorStop(1, '#efe5cf');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const { a, b } = P;
    let maxR = 0;
    for (let i = 0; i <= 50; i++) maxR = Math.max(maxR, radii(a + ((b - a) * i) / 50)[0]);
    const center = P.axis === 'x' ? [(a + b) / 2, P.c, 0] : [P.c, (a + b) / 2, 0];
    const extent = Math.max(b - a, 2 * maxR, 1);
    const scale = (Math.min(W, H) / extent) * 0.62 * V.zoom;
    const pr = (p) => project(p, center, scale);

    const quads = [];
    const light = [-0.35, 0.55, 0.75];
    const ln = Math.hypot(...light); light.forEach((v, i) => (light[i] = v / ln));
    const push = (pts, rgb, alpha, stroke) => {
      const q = pts.map(pr);
      const ux = q[1][0] - q[0][0], uy = q[1][1] - q[0][1], vx = q[2][0] - q[0][0], vy = q[2][1] - q[0][1];
      // normal dari titik dunia terotasi (pakai z proyeksi untuk shading sederhana)
      const A = pts.map((p) => [p[0] - center[0], p[1] - center[1], p[2] - center[2]]);
      const e1 = A[1].map((v, i) => v - A[0][i]), e2 = A[2].map((v, i) => v - A[0][i]);
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const nl = Math.hypot(...n) || 1; n = n.map((v) => v / nl);
      // rotasikan normal seperti titik
      let [nx, ny, nz] = n;
      const cy = Math.cos(V.yaw), sy = Math.sin(V.yaw);
      [nx, nz] = [nx * cy + nz * sy, -nx * sy + nz * cy];
      const cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
      [ny, nz] = [ny * cp - nz * sp, ny * sp + nz * cp];
      const lam = 0.38 + 0.62 * Math.abs(nx * light[0] + ny * light[1] + nz * light[2]);
      const z = q.reduce((s, p) => s + p[2], 0) / q.length;
      quads.push({ q, z, fill: `rgba(${Math.round(rgb[0] * lam)},${Math.round(rgb[1] * lam)},${Math.round(rgb[2] * lam)},${alpha})`, stroke, area: Math.abs(ux * vy - uy * vx) });
    };

    const step = V.step;
    const sweep = (V.sweep / 360) * 2 * Math.PI;
    const showSolid = step >= 6 && (V.view === 'solid' || V.view === 'both');
    const showDisks = (step >= 5 && (V.view === 'disks' || V.view === 'both')) || (step === 5);
    const n = Number(el.querySelector('#dk-n').value);
    const sPos = a + (b - a) * Number(el.querySelector('#dk-s').value);

    // Benda putar (permukaan luar & dalam), tersapu sampai sudut sweep
    if (showSolid) {
      const NS = 46, NP = Math.max(2, Math.round(40 * (sweep / (2 * Math.PI))));
      const alpha = showDisks ? 0.32 : 0.9;
      for (let i = 0; i < NS; i++) {
        const s0 = a + ((b - a) * i) / NS, s1 = a + ((b - a) * (i + 1)) / NS;
        const [R0, r0] = radii(s0), [R1, r1] = radii(s1);
        for (let j = 0; j < NP; j++) {
          const p0 = (sweep * j) / NP, p1 = (sweep * (j + 1)) / NP;
          push([world(s0, R0, p0), world(s1, R1, p0), world(s1, R1, p1), world(s0, R0, p1)], [46, 170, 170], alpha);
          if (r0 > 1e-6 || r1 > 1e-6) push([world(s0, r0, p0), world(s1, r1, p0), world(s1, r1, p1), world(s0, r0, p1)], [120, 110, 170], alpha);
        }
      }
    }
    // Cakram / cincin
    if (showDisks) {
      const dx = (b - a) / n, NP = 30;
      for (let i = 0; i < n; i++) {
        const s0 = a + i * dx, s1 = s0 + dx;
        const [R, r] = radii(s1);
        const hi = sPos >= s0 && sPos < s1 + 1e-12;
        const col = hi ? [239, 123, 98] : [233, 180, 76];
        for (let j = 0; j < NP; j++) {
          const p0 = (2 * Math.PI * j) / NP, p1 = (2 * Math.PI * (j + 1)) / NP;
          push([world(s0, R, p0), world(s1, R, p0), world(s1, R, p1), world(s0, R, p1)], col, 0.95, n <= 16 ? 'rgba(90,60,10,.25)' : null);
          if (r > 1e-6) push([world(s0, r, p0), world(s1, r, p0), world(s1, r, p1), world(s0, r, p1)], [150, 110, 60], 0.95);
          for (const s of [s0, s1]) push([world(s, r, p0), world(s, R, p0), world(s, R, p1), world(s, r, p1)], col.map((v) => Math.min(255, v + 12)), 0.95);
        }
      }
    }
    // Cakram representatif saja (langkah 4–5)
    if (step === 3 || step === 4) {
      const dx = Math.max((b - a) / 14, 0.08), [R, r] = radii(sPos), NP = 36;
      for (let j = 0; j < NP; j++) {
        const p0 = (2 * Math.PI * j) / NP, p1 = (2 * Math.PI * (j + 1)) / NP;
        push([world(sPos - dx / 2, R, p0), world(sPos + dx / 2, R, p0), world(sPos + dx / 2, R, p1), world(sPos - dx / 2, R, p1)], [239, 123, 98], 0.95);
        if (r > 1e-6) push([world(sPos - dx / 2, r, p0), world(sPos + dx / 2, r, p0), world(sPos + dx / 2, r, p1), world(sPos - dx / 2, r, p1)], [150, 80, 60], 0.95);
        for (const s of [sPos - dx / 2, sPos + dx / 2]) push([world(s, r, p0), world(s, R, p0), world(s, R, p1), world(s, r, p1)], [246, 162, 143], 0.95);
      }
    }
    quads.sort((p, q) => p.z - q.z);

    // Daerah datar (di bidang z = 0) digambar dulu sebagai acuan
    const regionPts = [];
    for (let i = 0; i <= 60; i++) { const s = a + ((b - a) * i) / 60; regionPts.push(world(s, 0, 0).map((v, k) => (k === (P.axis === 'x' ? 1 : 0) ? top(s) : v))); }
    for (let i = 60; i >= 0; i--) { const s = a + ((b - a) * i) / 60; regionPts.push(world(s, 0, 0).map((v, k) => (k === (P.axis === 'x' ? 1 : 0) ? bot(s) : v))); }
    const drawRegion = () => {
      ctx.beginPath();
      regionPts.map(pr).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(155,127,209,.45)'; ctx.fill();
      ctx.strokeStyle = '#6c55a8'; ctx.lineWidth = 2 * (canvas.width / 900 + 0.5); ctx.stroke();
    };
    // Sumbu putar
    const axisLine = () => {
      const s0 = a - 0.25 * (b - a) - 0.3, s1 = b + 0.25 * (b - a) + 0.3;
      const p0 = pr(world(s0, 0, 0)), p1 = pr(world(s1, 0, 0));
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = step === 1 ? '#d3573e' : '#3a2a14'; ctx.lineWidth = step === 1 ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#3a2a14'; ctx.font = `700 ${Math.round(14 * (canvas.width / 800 + 0.4))}px Outfit, sans-serif`;
      ctx.fillText(P.axis === 'x' ? (P.c ? `sumbu y = ${P.c}` : 'sumbu-x') : 'sumbu-y', p1[0] + 6, p1[1]);
    };
    // Gambar dari belakang ke depan; daerah & sumbu digambar sebelum benda bila benda tampil
    axisLine();
    drawRegion();
    for (const t of quads) {
      if (t.area < 0.05) continue;
      ctx.beginPath();
      t.q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = t.fill; ctx.fill();
      if (t.stroke) { ctx.strokeStyle = t.stroke; ctx.lineWidth = 1; ctx.stroke(); }
    }
    // Jari-jari R (langkah 3+)
    if (step >= 2) {
      const [R, r] = radii(sPos);
      const pa = pr(world(sPos, 0, Math.PI / 2 * 0)), pt = pr(world(sPos, R, 0));
      ctx.strokeStyle = '#d3573e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke();
      ctx.fillStyle = '#d3573e'; ctx.font = `800 ${Math.round(16 * (canvas.width / 800 + 0.4))}px Outfit, sans-serif`;
      ctx.fillText('R', (pa[0] + pt[0]) / 2 + 8, (pa[1] + pt[1]) / 2);
      if (r > 1e-6) {
        const pi = pr(world(sPos, r, 0));
        ctx.strokeStyle = '#6c55a8'; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pi[0], pi[1]); ctx.stroke();
        ctx.fillStyle = '#6c55a8'; ctx.fillText('r', (pa[0] + pi[0]) / 2 - 18, (pa[1] + pi[1]) / 2);
      }
    }
    renderReadout(n, sPos);
  }

  function renderReadout(n, sPos) {
    const { a, b } = P;
    const v = P.axis === 'x' ? 'x' : 'y';
    const exact = simpson((s) => { const [R, r] = radii(s); return Math.PI * (R * R - r * r); }, a, b, 4000);
    const dx = (b - a) / n;
    let sum = 0;
    for (let i = 0; i < n; i++) { const [R, r] = radii(a + (i + 1) * dx); sum += Math.PI * (R * R - r * r) * dx; }
    const [R, r] = radii(sPos);
    const A = Math.PI * (R * R - r * r);
    const washer = !!P.r;
    const integrand = washer ? `\\pi\\left[\\left(${P.R}\\right)^2-\\left(${P.r}\\right)^2\\right]` : `\\pi\\left(${P.R}\\right)^2`;
    el.querySelector('#dk-s-o').textContent = `${v} = ${fmt(sPos, 2)}`;
    readout.innerHTML = `${M(`V=\\int_{${fmt(a, 3)}}^{${fmt(b, 3)}} ${integrand}\\,d${v}=${P.exactTex}\\approx ${fmt(exact, 4)}`, true)}
      <table>
        <tr><th>Irisan di ${v} = ${fmt(sPos, 3)}</th><td>R = ${fmt(R, 3)}${washer ? `, r = ${fmt(r, 3)}` : ''}</td></tr>
        <tr><th>Luas penampang A(${v}) = π(R² − r²)</th><td>${fmt(A, 4)}</td></tr>
        <tr><th>Volume satu cakram A·Δ${v} (Δ${v} = ${fmt(dx, 3)})</th><td>${fmt(A * dx, 4)}</td></tr>
        <tr><th>Jumlah ${n} cakram (jari-jari di ujung kanan tiap irisan)</th><td><b>${fmt(sum, 4)}</b> (galat ${fmt(Math.abs(sum - exact), 4)})</td></tr>
      </table>
      <p class="small" style="margin:6px 0 0">${washer ? '🔘 <b>Cincin</b>: daerah tidak menempel sumbu putar, jadi setiap irisan berlubang. Kurangi luas lingkaran dalam: π(R² − r²), <b>bukan</b> π(R − r)².' : '🥏 <b>Cakram</b>: daerah menempel sumbu, irisan pejal berjari-jari R.'} ${P.axis === 'y' ? 'Sumbu putar adalah sumbu-y, jadi irisan mendatar setebal Δy dan jari-jari ditulis sebagai fungsi y.' : ''}</p>`;
    // penampang
    const S = 190, c = S / 2, maxR = Math.max(R, 0.001), k = (S / 2 - 18) / maxR;
    xsec.innerHTML = `<svg viewBox="0 0 ${S} ${S}" style="width:100%;max-width:220px;display:block;margin:6px auto"><rect width="${S}" height="${S}" rx="12" fill="#fffdf7"/>
      <circle cx="${c}" cy="${c}" r="${R * k}" fill="rgba(239,123,98,.55)" stroke="#c95a43" stroke-width="2"/>
      ${r > 1e-6 ? `<circle cx="${c}" cy="${c}" r="${r * k}" fill="#fffdf7" stroke="#6c55a8" stroke-width="2"/>` : ''}
      <line x1="${c}" y1="${c}" x2="${c + R * k}" y2="${c}" stroke="#3a2a14" stroke-width="2"/><text x="${c + (R * k) / 2}" y="${c - 6}" font-weight="800" font-size="13" text-anchor="middle" fill="#3a2a14">R</text>
      ${r > 1e-6 ? `<line x1="${c}" y1="${c}" x2="${c}" y2="${c - r * k}" stroke="#6c55a8" stroke-width="2"/><text x="${c + 8}" y="${c - (r * k) / 2}" font-weight="800" font-size="13" fill="#6c55a8">r</text>` : ''}
      <circle cx="${c}" cy="${c}" r="3" fill="#3a2a14"/><text x="${c}" y="${S - 6}" text-anchor="middle" font-size="11" fill="#7a6a50">A = ${fmt(A, 3)}</text></svg>`;
  }

  const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const setStep = (i) => {
    V.step = i;
    el.querySelectorAll('.steps7 li').forEach((li, k) => li.classList.toggle('on', k <= i));
    if (i < 6) V.sweep = i === 0 ? 0 : V.sweep;
    if (i === 6) V.sweep = 360;
    el.querySelector('#dk-sw').value = V.sweep; el.querySelector('#dk-sw-o').textContent = V.sweep + '°';
    schedule();
  };

  // ---- Interaksi ----
  el.querySelector('#dk-p').addEventListener('change', (e) => { setPreset(Number(e.target.value)); schedule(); });
  el.querySelector('#dk-v').addEventListener('click', (e) => { const btn = e.target.closest('[data-v]'); if (!btn) return; V.view = btn.dataset.v; el.querySelectorAll('#dk-v button').forEach((x) => x.classList.toggle('on', x === btn)); if (V.step < 5) setStep(6); else schedule(); });
  el.querySelector('#dk-sw').addEventListener('input', (e) => { V.sweep = Number(e.target.value); el.querySelector('#dk-sw-o').textContent = V.sweep + '°'; if (V.step < 6) { V.step = 6; setStep(6); V.sweep = Number(e.target.value); } schedule(); });
  el.querySelector('#dk-n').addEventListener('input', (e) => { el.querySelector('#dk-n-o').textContent = e.target.value; if (V.step < 5) setStep(5); schedule(); });
  el.querySelector('#dk-s').addEventListener('input', () => schedule());
  el.querySelector('#dk-play').addEventListener('click', () => {
    cancelAnimationFrame(anim);
    V.view = 'solid'; el.querySelectorAll('#dk-v button').forEach((x) => x.classList.toggle('on', x.dataset.v === 'solid'));
    V.step = 6; el.querySelectorAll('.steps7 li').forEach((li) => li.classList.add('on'));
    let t = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');
    const tick = () => { t += reduce ? 360 : 4; V.sweep = Math.min(360, t); el.querySelector('#dk-sw').value = V.sweep; el.querySelector('#dk-sw-o').textContent = V.sweep + '°'; draw(); if (t < 360) anim = requestAnimationFrame(tick); };
    tick();
  });
  el.querySelectorAll('.steps7 li').forEach((li) => {
    const go = () => setStep(Number(li.dataset.step));
    li.addEventListener('click', go);
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  el.querySelector('[data-reset]').addEventListener('click', () => { Object.assign(V, { yaw: -0.6, pitch: 0.35, zoom: 1 }); schedule(); });
  el.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { V.zoom = Math.min(4, Math.max(0.4, V.zoom * Number(b.dataset.z))); schedule(); }));

  const pts = new Map();
  let lastDist = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [p1, p2] = [...pts.values()];
      const d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
      if (lastDist) V.zoom = Math.min(4, Math.max(0.4, V.zoom * (d / lastDist)));
      lastDist = d;
    } else {
      V.yaw += (e.clientX - prev[0]) * 0.01;
      V.pitch = Math.max(-1.45, Math.min(1.45, V.pitch + (e.clientY - prev[1]) * 0.01));
    }
    schedule();
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) lastDist = null; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); V.zoom = Math.min(4, Math.max(0.4, V.zoom * (e.deltaY < 0 ? 1.08 : 0.93))); schedule(); }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
    if (k) { e.preventDefault(); V.yaw += k[0]; V.pitch = Math.max(-1.45, Math.min(1.45, V.pitch + k[1])); schedule(); }
  });
  const ro = new ResizeObserver(() => { sizeCanvas(); schedule(); });
  ro.observe(canvas.parentElement);
  sizeCanvas();
  setStep(6);
  return () => { ro.disconnect(); cancelAnimationFrame(anim); cancelAnimationFrame(raf); };
}
