// Utilitas numerik: turunan, integral (Simpson), akar, pseudo-random berbenih.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randInt = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function deriv(f, x, h = 1e-5) {
  return (f(x + h) - f(x - h)) / (2 * h);
}
export function deriv2(f, x, h = 1e-4) {
  return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
}

/** Composite Simpson integration with even n. */
export function simpson(f, a, b, n = 2000) {
  if (a === b) return 0;
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

/** Find sign-change roots of g on [a,b]. */
export function roots(g, a, b, steps = 800) {
  const out = [];
  let x0 = a, y0 = g(a);
  if (Math.abs(y0) < 1e-12) out.push(a);
  for (let i = 1; i <= steps; i++) {
    const x1 = a + ((b - a) * i) / steps;
    const y1 = g(x1);
    if (!isFinite(y0) || !isFinite(y1)) { x0 = x1; y0 = y1; continue; }
    if (Math.abs(y1) < 1e-12) out.push(x1);
    else if (y0 * y1 < 0) {
      let lo = x0, hi = x1, flo = y0;
      for (let k = 0; k < 60; k++) {
        const m = (lo + hi) / 2, fm = g(m);
        if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; }
      }
      out.push((lo + hi) / 2);
    }
    x0 = x1; y0 = y1;
  }
  const uniq = [];
  for (const r of out) if (!uniq.some((u) => Math.abs(u - r) < 1e-6)) uniq.push(r);
  return uniq;
}

export function close(a, b, rel = 1e-6, abs = 1e-7) {
  return Math.abs(a - b) <= abs + rel * Math.max(Math.abs(a), Math.abs(b));
}

export function fmt(v, d = 4) {
  if (!isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : '—';
  const r = +v.toFixed(d);
  return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−');
}
