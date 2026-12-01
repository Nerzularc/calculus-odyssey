// Mode Uraian: soal multi-langkah berubrik, meniru pola ujian bersama Kalkulus 1 ITS
// (lihat docs/pola-soal-ets-eas.md). Semua soal ditulis baru dan bergenerator, jadi angka
// tidak sama dengan arsip mana pun. Setiap langkah punya bobot poin, umpan balik, dan label
// miskonsepsi (`tag`) untuk pelacakan kesalahan.
import { randInt, pick } from '../math/numeric.js';

const r = String.raw;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** Pecahan tereduksi → { s: string untuk evaluator, t: TeX }. */
export function frac(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(Math.abs(n), d) || 1;
  n /= g; d /= g;
  if (d === 1) return { s: `${n}`, t: `${n}` };
  return { s: `${n}/${d}`, t: `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}` };
}
/** Suku polinom TeX: [[koef, 'x^2'], [koef, 'x'], [koef, '']]. */
export function poly(terms) {
  let out = '';
  for (const [c, v] of terms) {
    if (!c) continue;
    const abs = Math.abs(c);
    const body = v ? `${abs === 1 ? '' : abs}${v}` : `${abs}`;
    out += out ? (c < 0 ? ` - ${body}` : ` + ${body}`) : (c < 0 ? `-${body}` : body);
  }
  return out || '0';
}
const sg = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
/** TeX untuk x − a yang rapi (a = 0 ⇒ x). */
const xs = (a, v = 'x') => (a ? `${v}${sg(-a)}` : v);
const hints3 = (a, b, c) => [a, b, c];

export const Q_URAIAN = [
  // ================= Minggu 1–3: Fondasi & Fungsi =================
  {
    id: 'ur-ineq', topic: 'real', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Menyelesaikan pertidaksamaan rasional dengan titik pemecah dan uji tanda, termasuk syarat penyebut.',
    q: r`Selesaikan $\dfrac{2x-7}{x-2}\ge 1$.`,
    parts: [
      { label: r`(a) Setelah dipindah ruas menjadi $\dfrac{x-c}{x-b}\ge0$, titik pemecahnya (pisahkan koma):`, fmt: 'list', ans: [5, 2], pts: 6, tag: 'ineq-critical',
        fb: 'Pindahkan 1 ke ruas kiri lalu samakan penyebut. Jangan mengalikan silang dengan (x − 2) karena tandanya belum diketahui.' },
      { label: '(b) Nilai x yang wajib dikecualikan walau tanda ≥ :', fmt: 'num', ans: 2, pts: 4, tag: 'ineq-denominator',
        fb: 'Penyebut tidak boleh nol, jadi titik pembuat nol penyebut selalu bertitik terbuka.' },
      { label: '(c) Himpunan penyelesaian:', fmt: 'mc', pts: 10, tag: 'ineq-sign', ans: 0,
        choices: [r`$(-\infty,2)\cup[5,\infty)$`, r`$(2,5]$`, r`$(-\infty,2]\cup[5,\infty)$`, r`$(-\infty,2)\cup(5,\infty)$`],
        wrong: [[1, 'Itu daerah tempat pecahan bernilai negatif. Uji satu titik, misalnya x = 0.'], [2, 'x = 2 membuat penyebut nol, jadi tidak boleh ikut.'], [3, 'x = 5 membuat pecahan bernilai 0, dan 0 ≥ 0 benar, jadi ikut.']] },
    ],
    hints: hints3('Jangan kalikan silang dengan penyebut yang tandanya belum diketahui.', 'Kurangi kedua ruas dengan 1 dan samakan penyebut.', 'Buat garis bilangan dengan titik pemecah, lalu uji tanda tiap selang.'),
    sol: [[r`$\frac{2x-7}{x-2}-1=\frac{x-5}{x-2}\ge0$`, 'Pindah ruas, samakan penyebut.'], ['Titik pemecah 2 dan 5', 'Pembuat nol pembilang dan penyebut.'], [r`$(-\infty,2)\cup[5,\infty)$`, 'Uji tanda; 5 ikut, 2 tidak.']],
    verify: [{ k: 'roots', part: 0, f: '(x-5)*(x-2)', expect: [2, 5] }],
    gen: (rnd) => {
      const b = randInt(rnd, 1, 4);
      let c = randInt(rnd, -3, 7); if (c === b) c = b + 3;
      const a = c + b; // (2x - a)/(x - b) - 1 = (x - (a - b))/(x - b)
      const lo = Math.min(b, c), hi = Math.max(b, c);
      const left = `(-\\infty,${lo}${lo === c ? ']' : ')'}`, right = `${hi === c ? '[' : '('}${hi},\\infty)`;
      return {
        q: r`Selesaikan $\dfrac{2x${sg(-a)}}{x${sg(-b)}}\ge 1$.`,
        parts: [
          { label: r`(a) Setelah dipindah ruas menjadi $\dfrac{x-c}{x-b}\ge0$, titik pemecahnya (pisahkan koma):`, fmt: 'list', ans: [c, b], pts: 6, tag: 'ineq-critical',
            fb: `Pindahkan 1 ke ruas kiri lalu samakan penyebut. Jangan mengalikan silang dengan (x − ${b}) karena tandanya belum diketahui.` },
          { label: '(b) Nilai x yang wajib dikecualikan walau tanda ≥ :', fmt: 'num', ans: b, pts: 4, tag: 'ineq-denominator',
            fb: 'Penyebut tidak boleh nol, jadi titik pembuat nol penyebut selalu bertitik terbuka.' },
          { label: '(c) Himpunan penyelesaian:', fmt: 'mc', pts: 10, tag: 'ineq-sign', ans: 0,
            choices: [`$${left}\\cup${right}$`, `$${lo === b ? '(' : '['}${lo},${hi}${hi === b ? ')' : ']'}$`, `$(-\\infty,${lo}]\\cup[${hi},\\infty)$`, `$(-\\infty,${lo})\\cup(${hi},\\infty)$`],
            wrong: [[1, 'Itu daerah tempat pecahan bernilai negatif. Uji satu titik di setiap selang.'], [2, `x = ${b} membuat penyebut nol, jadi tidak boleh ikut.`], [3, `x = ${c} membuat pecahan bernilai 0, dan 0 ≥ 0 benar, jadi ikut.`]] },
        ],
        sol: [[`$\\frac{2x${sg(-a)}}{x${sg(-b)}}-1=\\frac{x${sg(-c)}}{x${sg(-b)}}\\ge0$`, 'Pindah ruas, samakan penyebut.'], [`Titik pemecah ${b} dan ${c}`, 'Pembuat nol pembilang dan penyebut.'], [`$${left}\\cup${right}$`, `Uji tanda; ${c} ikut, ${b} tidak.`]],
        verify: [{ k: 'roots', part: 0, f: `(x-(${c}))*(x-(${b}))`, expect: [b, c] }],
      };
    },
  },
  {
    id: 'ur-abs', topic: 'abs', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Menyelesaikan pertidaksamaan nilai mutlak dua ruas dengan mengkuadratkan.',
    q: r`Selesaikan $|2x-5|\ge|x+1|$.`,
    parts: [
      { label: '(a) Setelah kedua ruas dikuadratkan dan difaktorkan, pembuat nolnya:', fmt: 'list', ans: [6, '4/3'], pts: 10, tag: 'abs-square',
        fb: 'Kedua ruas tak negatif, jadi boleh dikuadratkan: (2x − 5)² − (x + 1)² ≥ 0 lalu faktorkan sebagai selisih kuadrat.' },
      { label: '(b) Himpunan penyelesaian:', fmt: 'mc', pts: 10, tag: 'abs-sign', ans: 0,
        choices: [r`$(-\infty,\tfrac43]\cup[6,\infty)$`, r`$[\tfrac43,6]$`, r`$[6,\infty)$`, r`$(-\infty,\tfrac43)\cup(6,\infty)$`],
        wrong: [[1, 'Selisih kuadrat bernilai ≥ 0 di luar kedua akar, bukan di antaranya.'], [2, 'Kasus 2x − 5 ≥ x + 1 saja belum lengkap; kasus lain ikut menyumbang solusi.'], [3, 'Tanda ≥ membuat kedua akar ikut (kedua ruas sama).']] },
    ],
    hints: hints3('|A| ≥ |B| setara dengan A² ≥ B² karena keduanya tak negatif.', 'A² − B² = (A − B)(A + B).', 'Uji tanda hasil faktor di garis bilangan.'),
    sol: [[r`$(2x-5)^2-(x+1)^2=(x-6)(3x-4)\ge0$`, 'Selisih kuadrat.'], [r`$x\le\tfrac43$ atau $x\ge6$`, 'Di luar kedua akar.']],
    verify: [{ k: 'roots', part: 0, f: '(2x-5)^2-(x+1)^2', expect: [6, 4 / 3] }],
    gen: (rnd) => {
      const b = randInt(rnd, 1, 4), k = randInt(rnd, 0, 3);
      const a = 3 * k + b; // akar: a + b dan (a - b)/3 = k
      const x1 = a + b, x2 = k;
      return {
        q: r`Selesaikan $|2x${sg(-a)}|\ge|x${sg(b)}|$.`,
        parts: [
          { label: '(a) Setelah kedua ruas dikuadratkan dan difaktorkan, pembuat nolnya:', fmt: 'list', ans: [x1, x2], pts: 10, tag: 'abs-square',
            fb: `Kedua ruas tak negatif, jadi boleh dikuadratkan: (2x − ${a})² − (x + ${b})² ≥ 0 lalu faktorkan sebagai selisih kuadrat.` },
          { label: '(b) Himpunan penyelesaian:', fmt: 'mc', pts: 10, tag: 'abs-sign', ans: 0,
            choices: [`$(-\\infty,${x2}]\\cup[${x1},\\infty)$`, `$[${x2},${x1}]$`, `$[${x1},\\infty)$`, `$(-\\infty,${x2})\\cup(${x1},\\infty)$`],
            wrong: [[1, 'Selisih kuadrat bernilai ≥ 0 di luar kedua akar, bukan di antaranya.'], [2, 'Satu kasus saja belum lengkap; kasus lain ikut menyumbang solusi.'], [3, 'Tanda ≥ membuat kedua akar ikut (kedua ruas sama).']] },
        ],
        sol: [[`$(2x${sg(-a)})^2-(x${sg(b)})^2=(x${sg(-x1)})(3x${sg(-3 * x2)})\\ge0$`, 'Selisih kuadrat.'], [`$x\\le${x2}$ atau $x\\ge${x1}$`, 'Di luar kedua akar.']],
        verify: [{ k: 'roots', part: 0, f: `(2x-${a})^2-(x+${b})^2`, lo: -9.77, hi: 30.3, expect: [x1, x2] }],
      };
    },
  },
  {
    id: 'ur-line', topic: 'line', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Menentukan garis tegak lurus melalui satu titik, lalu jarak titik ke garis.',
    q: r`Garis $\ell$ melalui $P(2,1)$ dan tegak lurus garis $3x+4y=12$.`,
    parts: [
      { label: '(a) Gradien garis 3x + 4y = 12:', fmt: 'num', ans: '-3/4', pts: 4, tag: 'line-slope', wrong: [['3/4', 'Ubah ke bentuk y = mx + c; tandanya negatif.'], ['-4/3', 'Gradien = −(koef x)/(koef y), bukan kebalikannya.']] },
      { label: '(b) Gradien ℓ:', fmt: 'num', ans: '4/3', pts: 6, tag: 'line-perp', wrong: [['-3/4', 'Itu gradien garis sejajar. Tegak lurus berarti m₁·m₂ = −1.'], ['3/4', 'Kebalikan negatif dari −3/4 adalah 4/3.']] },
      { label: '(c) Persamaan ℓ: y =', fmt: 'expr', ans: '4/3 (x-2) + 1', pts: 6, tag: 'line-eq', fb: 'Gunakan y − y₁ = m(x − x₁) dengan titik P.' },
      { label: '(d) Jarak titik P ke garis 3x + 4y = 12:', fmt: 'num', ans: '2/5', pts: 4, tag: 'line-distance', wrong: [['-2/5', 'Jarak memakai nilai mutlak, selalu positif.'], ['2', 'Bagi dengan √(3² + 4²) = 5.']] },
    ],
    hints: hints3('Tulis garis dalam bentuk y = mx + c.', 'Tegak lurus: m₁·m₂ = −1. Jarak: |ax₀ + by₀ − c|/√(a² + b²).', 'y − 1 = (4/3)(x − 2).'),
    sol: [[r`$m=-\tfrac34,\ m_\ell=\tfrac43$`, 'Kebalikan negatif.'], [r`$y=\tfrac43(x-2)+1$`, 'Bentuk titik-gradien.'], [r`$d=\frac{|6+4-12|}{5}=\tfrac25$`, 'Rumus jarak.']],
    verify: [{ k: 'pointslope', part: 2, x0: 2, y0: 1, m: 4 / 3 }, { k: 'eval', part: 3, e: 'abs(3*2+4*1-12)/sqrt(25)' }],
    gen: (rnd) => {
      const [a, b] = pick(rnd, [[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3]]);
      const c = randInt(rnd, 1, 12), px = randInt(rnd, -3, 4), py = randInt(rnd, -3, 4);
      const m = frac(-a, b), mp = frac(b, a);
      const n = Math.abs(a * px + b * py - c);
      const den = Math.sqrt(a * a + b * b);
      const isInt = Number.isInteger(den);
      const dist = isInt ? frac(n, den) : { s: `${n}/sqrt(${a * a + b * b})`, t: `\\frac{${n}}{\\sqrt{${a * a + b * b}}}` };
      return {
        q: `Garis $\\ell$ melalui $P(${px},${py})$ dan tegak lurus garis $${poly([[a, 'x'], [b, 'y']])}=${c}$.`,
        parts: [
          { label: `(a) Gradien garis ${a}x + ${b}y = ${c}:`, fmt: 'num', ans: m.s, pts: 4, tag: 'line-slope', wrong: [[frac(a, b).s, 'Ubah ke bentuk y = mx + c; tandanya negatif.'], [frac(-b, a).s, 'Gradien = −(koef x)/(koef y), bukan kebalikannya.']] },
          { label: '(b) Gradien ℓ:', fmt: 'num', ans: mp.s, pts: 6, tag: 'line-perp', wrong: [[m.s, 'Itu gradien garis sejajar. Tegak lurus berarti m₁·m₂ = −1.']] },
          { label: '(c) Persamaan ℓ: y =', fmt: 'expr', ans: `(${mp.s})*(x-(${px}))+(${py})`, ansTex: `${mp.t}(x${sg(-px)})${sg(py)}`, pts: 6, tag: 'line-eq', fb: 'Gunakan y − y₁ = m(x − x₁) dengan titik P.' },
          { label: `(d) Jarak titik P ke garis ${a}x + ${b}y = ${c}:`, fmt: 'num', ans: dist.s, pts: 4, tag: 'line-distance', wrong: n ? [[`${n}`, `Bagi dengan √(${a}² + ${b}²).`]] : [] },
        ],
        sol: [[`$m=${m.t},\\ m_\\ell=${mp.t}$`, 'Kebalikan negatif.'], [`$y=${mp.t}(x${sg(-px)})${sg(py)}$`, 'Bentuk titik-gradien.'], [`$d=\\frac{|${a}\\cdot${px < 0 ? `(${px})` : px}+${b}\\cdot${py < 0 ? `(${py})` : py}-${c}|}{\\sqrt{${a * a + b * b}}}=${dist.t}$`, 'Rumus jarak.']],
        verify: [{ k: 'pointslope', part: 2, x0: px, y0: py, m: b / a }, { k: 'eval', part: 3, e: `abs(${a}*(${px})+${b}*(${py})-${c})/sqrt(${a * a + b * b})` }],
      };
    },
  },
  {
    id: 'ur-circle', topic: 'conic', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Melengkapkan kuadrat untuk pusat dan jari-jari lingkaran, lalu posisi titik.',
    q: r`Lingkaran $x^2+y^2-4x+6y-12=0$ dan titik $Q(5,1)$.`,
    parts: [
      { label: '(a) Absis pusat:', fmt: 'num', ans: 2, pts: 4, tag: 'circle-center', wrong: [[-2, 'Pusat (−D/2, −E/2): tandanya berlawanan dengan koefisien.']] },
      { label: '(b) Ordinat pusat:', fmt: 'num', ans: -3, pts: 4, tag: 'circle-center', wrong: [[3, 'Pusat (−D/2, −E/2): tandanya berlawanan dengan koefisien.']] },
      { label: '(c) Jari-jari:', fmt: 'num', ans: 5, pts: 6, tag: 'circle-radius', wrong: [[25, 'Itu r²; ambil akarnya.'], ['sqrt(1)', 'r² = h² + k² − F, perhatikan tanda F.']] },
      { label: '(d) Posisi Q terhadap lingkaran:', fmt: 'mc', ans: 1, pts: 6, tag: 'circle-position', choices: ['Di dalam', 'Pada lingkaran', 'Di luar'] },
    ],
    hints: hints3('Kelompokkan suku x dan suku y.', 'Lengkapkan kuadrat: (x − h)² + (y − k)² = r².', 'Bandingkan jarak Q ke pusat dengan r.'),
    sol: [[r`$(x-2)^2+(y+3)^2=25$`, 'Lengkapkan kuadrat.'], [r`Pusat $(2,-3)$, $r=5$`, 'Baca bentuk baku.'], [r`$|QC|=\sqrt{9+16}=5$`, 'Sama dengan r, jadi pada lingkaran.']],
    verify: [{ k: 'eval', part: 2, e: 'sqrt(4+9+12)' }],
    gen: (rnd) => {
      const h = randInt(rnd, -4, 4), k = randInt(rnd, -4, 4), rad = randInt(rnd, 2, 6);
      const D = -2 * h, E = -2 * k, F = h * h + k * k - rad * rad;
      let qx = h + randInt(rnd, -rad - 2, rad + 2), qy = k + randInt(rnd, -rad - 2, rad + 2);
      const d2 = (qx - h) ** 2 + (qy - k) ** 2;
      const pos = d2 < rad * rad ? 0 : d2 === rad * rad ? 1 : 2;
      return {
        q: `Lingkaran $x^2+y^2${D ? sg(D).replace(/(\d+)$/, '$1x') : ''}${E ? sg(E).replace(/(\d+)$/, '$1y') : ''}${F ? sg(F) : ''}=0$ dan titik $Q(${qx},${qy})$.`,
        parts: [
          { label: '(a) Absis pusat:', fmt: 'num', ans: h, pts: 4, tag: 'circle-center', wrong: h ? [[-h, 'Pusat (−D/2, −E/2): tandanya berlawanan dengan koefisien.']] : [] },
          { label: '(b) Ordinat pusat:', fmt: 'num', ans: k, pts: 4, tag: 'circle-center', wrong: k ? [[-k, 'Pusat (−D/2, −E/2): tandanya berlawanan dengan koefisien.']] : [] },
          { label: '(c) Jari-jari:', fmt: 'num', ans: rad, pts: 6, tag: 'circle-radius', wrong: [[rad * rad, 'Itu r²; ambil akarnya.']] },
          { label: '(d) Posisi Q terhadap lingkaran:', fmt: 'mc', ans: pos, pts: 6, tag: 'circle-position', choices: ['Di dalam', 'Pada lingkaran', 'Di luar'] },
        ],
        sol: [[`$(x${sg(-h)})^2+(y${sg(-k)})^2=${rad * rad}$`, 'Lengkapkan kuadrat.'], [`Pusat $(${h},${k})$, $r=${rad}$`, 'Baca bentuk baku.'], [`$|QC|^2=${d2}$ dibanding $r^2=${rad * rad}$`, ['Di dalam', 'Pada lingkaran', 'Di luar'][pos] + '.']],
        verify: [{ k: 'eval', part: 2, e: `sqrt(${h * h}+${k * k}-(${F}))` }],
      };
    },
  },
  {
    id: 'ur-comp', topic: 'func', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Komposisi fungsi beserta domainnya (syarat akar).',
    q: r`$f(x)=\sqrt{x-3}$ dan $g(x)=x^2-6$.`,
    parts: [
      { label: r`(a) $(f\circ g)(x)=$`, fmt: 'expr', ans: 'sqrt(x^2-9)', dom: [3.2, 7], pts: 8, tag: 'comp-order', wrong: [['(sqrt(x-3))^2-6', 'Itu g∘f. f∘g berarti g dikerjakan dulu.']] },
      { label: r`(b) Batas domain $f\circ g$ (titik ujung, pisahkan koma):`, fmt: 'list', ans: [-3, 3], pts: 6, tag: 'comp-domain', fb: 'Syarat akar: x² − 9 ≥ 0, jadi |x| ≥ 3. Kedua sisi ikut.' },
      { label: r`(c) $(g\circ f)(7)=$`, fmt: 'num', ans: -2, pts: 6, tag: 'comp-eval', wrong: [[43, 'g∘f berarti f dulu: f(7) = 2, baru g(2).']] },
    ],
    hints: hints3('(f∘g)(x) = f(g(x)).', 'Isi bawah akar harus ≥ 0.', '(g∘f)(7) = g(f(7)).'),
    sol: [[r`$f(g(x))=\sqrt{x^2-9}$`, 'Substitusi.'], [r`$x^2\ge9 \Rightarrow x\le-3$ atau $x\ge3$`, 'Domain.'], [r`$g(f(7))=g(2)=-2$`, 'Urutan dari dalam.']],
    gen: (rnd) => {
      const m = randInt(rnd, 1, 4), a = randInt(rnd, 1, 5), b = a - m * m;
      const c = a + randInt(rnd, 1, 4) ** 2, fc = Math.sqrt(c - a);
      return {
        q: `$f(x)=\\sqrt{x${sg(-a)}}$ dan $g(x)=x^2${b ? sg(b) : ''}$.`,
        parts: [
          { label: r`(a) $(f\circ g)(x)=$`, fmt: 'expr', ans: `sqrt(x^2-${m * m})`, dom: [m + 0.2, m + 5], pts: 8, tag: 'comp-order', wrong: [[`(sqrt(x-${a}))^2+(${b})`, 'Itu g∘f. f∘g berarti g dikerjakan dulu.']] },
          { label: r`(b) Batas domain $f\circ g$ (titik ujung, pisahkan koma):`, fmt: 'list', ans: [-m, m], pts: 6, tag: 'comp-domain', fb: `Syarat akar: x² − ${m * m} ≥ 0, jadi |x| ≥ ${m}. Kedua sisi ikut.` },
          { label: `(c) $(g\\circ f)(${c})=$`, fmt: 'num', ans: fc * fc + b, pts: 6, tag: 'comp-eval', wrong: Math.abs(Math.sqrt(c * c - m * m) - (fc * fc + b)) > 1e-6 ? [[Math.sqrt(c * c - m * m), 'Itu (f∘g)(c). g∘f berarti f dulu, baru g.']] : [] },
        ],
        sol: [[`$f(g(x))=\\sqrt{x^2-${m * m}}$`, 'Substitusi.'], [`$x^2\\ge${m * m} \\Rightarrow x\\le-${m}$ atau $x\\ge${m}$`, 'Domain.'], [`$g(f(${c}))=g(${fc})=${fc * fc + b}$`, 'Urutan dari dalam.']],
        verify: [{ k: 'roots', part: 1, f: `x^2-${m * m}`, expect: [-m, m] }],
      };
    },
  },
  {
    id: 'ur-inverse', topic: 'inverse', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Invers fungsi pecahan linear beserta domainnya.',
    q: r`$f(x)=\dfrac{2x+1}{x-3}$, $x\ne3$.`,
    parts: [
      { label: r`(a) $f^{-1}(x)=$`, fmt: 'expr', ans: '(3x+1)/(x-2)', dom: [3, 8], pts: 10, tag: 'inverse-swap', wrong: [['(x-3)/(2x+1)', 'Itu 1/f(x), bukan invers. Tukar x dan y lalu selesaikan y.']] },
      { label: r`(b) Nilai yang tidak termasuk domain $f^{-1}$:`, fmt: 'num', ans: 2, pts: 5, tag: 'inverse-domain', wrong: [[3, 'Domain f⁻¹ = range f. Asimtot datar f adalah y = 2.']] },
      { label: r`(c) $f^{-1}(5)=$`, fmt: 'num', ans: '16/3', pts: 5, tag: 'inverse-eval', wrong: [['11/2', 'Itu f(5). Cari x dengan f(x) = 5.']] },
    ],
    hints: hints3('Tulis y = f(x), tukar x dan y.', 'x(y − 3) = 2y + 1 ⇒ y(x − 2) = 3x + 1.', 'Domain f⁻¹ adalah range f.'),
    sol: [[r`$f^{-1}(x)=\frac{3x+1}{x-2}$`, 'Tukar, selesaikan.'], [r`$x\ne2$`, 'Penyebut f⁻¹.'], [r`$f^{-1}(5)=\frac{16}{3}$`, 'Substitusi.']],
    verify: [{ k: 'inverse', part: 0, f: '(2x+1)/(x-3)', dom: [2.5, 8] }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 4), b = randInt(rnd, -5, 5) || 1, c = randInt(rnd, 1, 5);
      if (a * c + b === 0) return {};
      let v = randInt(rnd, -4, 6); if (v === a) v = a + 1;
      const inv = frac(c * v + b, v - a);
      return {
        q: `$f(x)=\\dfrac{${a === 1 ? '' : a}x${sg(b)}}{x${sg(-c)}}$, $x\\ne${c}$.`,
        parts: [
          { label: r`(a) $f^{-1}(x)=$`, fmt: 'expr', ans: `(${c}x+(${b}))/(x-${a})`, dom: [a + 1, a + 6], pts: 10, tag: 'inverse-swap', wrong: [[`(x-${c})/(${a}x+(${b}))`, 'Itu 1/f(x), bukan invers. Tukar x dan y lalu selesaikan y.']] },
          { label: r`(b) Nilai yang tidak termasuk domain $f^{-1}$:`, fmt: 'num', ans: a, pts: 5, tag: 'inverse-domain', wrong: a !== c ? [[c, `Domain f⁻¹ = range f. Asimtot datar f adalah y = ${a}.`]] : [] },
          { label: `(c) $f^{-1}(${v})=$`, fmt: 'num', ans: inv.s, pts: 5, tag: 'inverse-eval' },
        ],
        sol: [[`$f^{-1}(x)=\\frac{${c}x${sg(b)}}{x${sg(-a)}}$`, 'Tukar, selesaikan.'], [`$x\\ne${a}$`, 'Penyebut f⁻¹.'], [`$f^{-1}(${v})=${inv.t}$`, 'Substitusi.']],
        verify: [{ k: 'inverse', part: 0, f: `(${a}x+(${b}))/(x-${c})`, dom: [a + 0.5, a + 6] }],
      };
    },
  },
  {
    id: 'ur-explog', topic: 'explog', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Persamaan eksponen bentuk kuadrat dengan substitusi u = 2ˣ dan penolakan akar.',
    q: r`Selesaikan $4^x-6\cdot2^x-16=0$.`,
    parts: [
      { label: r`(a) Dengan $u=2^x$, akar-akar persamaan kuadrat dalam u:`, fmt: 'list', ans: [8, -2], pts: 6, tag: 'explog-subst', fb: '4ˣ = (2ˣ)² = u², sehingga u² − 6u − 16 = 0.' },
      { label: '(b) Akar u yang ditolak:', fmt: 'num', ans: -2, pts: 4, tag: 'explog-reject', fb: '2ˣ selalu positif, jadi u negatif tidak mungkin.' },
      { label: '(c) Nilai x:', fmt: 'num', ans: 3, pts: 10, tag: 'explog-solve', wrong: [[8, 'Itu nilai u = 2ˣ. Masih perlu x = log₂ u.']] },
    ],
    hints: hints3('4ˣ = (2ˣ)².', 'Faktorkan u² − 6u − 16.', '2ˣ = 8 ⇒ x = 3.'),
    sol: [[r`$u^2-6u-16=(u-8)(u+2)=0$`, 'Substitusi.'], [r`$u=-2$ ditolak`, '2ˣ > 0.'], [r`$2^x=8\Rightarrow x=3$`, 'Logaritma.']],
    verify: [{ k: 'roots', part: 2, f: '4^x-6*2^x-16', lo: -6, hi: 8, expect: [3] }],
    gen: (rnd) => {
      const m = randInt(rnd, 1, 4), p = 2 ** m, s = randInt(rnd, 1, 6);
      const B = s - p, C = -p * s; // u^2 + B u + C = (u - p)(u + s)
      return {
        q: `Selesaikan $4^x${B ? `${B < 0 ? '-' : '+'}${Math.abs(B) === 1 ? '' : `${Math.abs(B)}\\cdot`}2^x` : ''}${sg(C)}=0$.`,
        parts: [
          { label: r`(a) Dengan $u=2^x$, akar-akar persamaan kuadrat dalam u:`, fmt: 'list', ans: [p, -s], pts: 6, tag: 'explog-subst', fb: '4ˣ = (2ˣ)² = u².' },
          { label: '(b) Akar u yang ditolak:', fmt: 'num', ans: -s, pts: 4, tag: 'explog-reject', fb: '2ˣ selalu positif, jadi u negatif tidak mungkin.' },
          { label: '(c) Nilai x:', fmt: 'num', ans: m, pts: 10, tag: 'explog-solve', wrong: p !== m ? [[p, 'Itu nilai u = 2ˣ. Masih perlu x = log₂ u.']] : [] },
        ],
        sol: [[`$u^2${B ? sg(B) + 'u' : ''}${sg(C)}=(u-${p})(u+${s})=0$`, 'Substitusi.'], [`$u=-${s}$ ditolak`, '2ˣ > 0.'], [`$2^x=${p}\\Rightarrow x=${m}$`, 'Logaritma.']],
        verify: [{ k: 'roots', part: 2, f: `4^x+(${B})*2^x+(${C})`, lo: -6, hi: 8, expect: [m] }],
      };
    },
  },
  {
    id: 'ur-trig', topic: 'trig', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Persamaan trigonometri bentuk kuadrat pada satu periode.',
    q: r`Selesaikan $2\sin^2x-\sin x=0$ untuk $0<x<2\pi$.`,
    parts: [
      { label: r`(a) Dengan $u=\sin x$, akar-akarnya:`, fmt: 'list', ans: [0, '1/2'], pts: 6, tag: 'trig-subst' },
      { label: '(b) Semua solusi x (radian, pisahkan koma):', fmt: 'list', ans: ['pi/6', '5pi/6', 'pi'], pts: 14, tag: 'trig-quadrant', fb: 'Untuk sin x = c > 0 ada dua solusi per periode: di kuadran I dan II (π − sudut acuan).' },
    ],
    hints: hints3('Faktorkan: u(2u − 1) = 0.', 'sin x = 0 dan sin x = 1/2.', 'Ingat batas 0 < x < 2π (ujung tidak ikut).'),
    sol: [[r`$\sin x(2\sin x-1)=0$`, 'Faktor.'], [r`$x=\pi$; $x=\frac\pi6,\frac{5\pi}6$`, 'Dua kuadran untuk sin positif.']],
    verify: [{ k: 'roots', part: 1, f: '2sin(x)^2-sin(x)', lo: 0.01, hi: 6.27, expect: [Math.PI / 6, 5 * Math.PI / 6, Math.PI] }],
    gen: (rnd) => {
      const F = pick(rnd, [
        { e: r`2\sin^2x-\sin x`, f: '2sin(x)^2-sin(x)', u: [0, '1/2'], x: ['pi/6', '5pi/6', 'pi'], ut: r`\sin x(2\sin x-1)`, v: 'sin' },
        { e: r`4\cos^2x-1`, f: '4cos(x)^2-1', u: ['1/2', '-1/2'], x: ['pi/3', '2pi/3', '4pi/3', '5pi/3'], ut: r`(2\cos x-1)(2\cos x+1)`, v: 'cos' },
        { e: r`4\sin^2x-3`, f: '4sin(x)^2-3', u: ['sqrt(3)/2', '-sqrt(3)/2'], x: ['pi/3', '2pi/3', '4pi/3', '5pi/3'], ut: r`(2\sin x-\sqrt3)(2\sin x+\sqrt3)`, v: 'sin' },
        { e: r`4\cos^2x-3`, f: '4cos(x)^2-3', u: ['sqrt(3)/2', '-sqrt(3)/2'], x: ['pi/6', '5pi/6', '7pi/6', '11pi/6'], ut: r`(2\cos x-\sqrt3)(2\cos x+\sqrt3)`, v: 'cos' },
        { e: r`2\cos^2x-\sqrt3\cos x`, f: '2cos(x)^2-sqrt(3)cos(x)', u: [0, 'sqrt(3)/2'], x: ['pi/6', 'pi/2', '3pi/2', '11pi/6'], ut: r`\cos x(2\cos x-\sqrt3)`, v: 'cos' },
      ]);
      return {
        q: `Selesaikan $${F.e}=0$ untuk $0<x<2\\pi$.`,
        parts: [
          { label: `(a) Dengan $u=\\${F.v} x$, akar-akarnya:`, fmt: 'list', ans: F.u, pts: 6, tag: 'trig-subst' },
          { label: '(b) Semua solusi x (radian, pisahkan koma):', fmt: 'list', ans: F.x, pts: 14, tag: 'trig-quadrant', fb: 'Setiap nilai sin/cos (selain ±1) memberi dua solusi per periode. Cek kuadran yang tandanya cocok.' },
        ],
        sol: [[`$${F.ut}=0$`, 'Faktor.'], [`$x=${F.x.map((s) => s.replace(/(\d*)pi\/(\d+)/, (m, a, b) => `\\frac{${a}\\pi}{${b}}`).replace(/^pi$/, '\\pi')).join(',\\ ')}$`, 'Semua kuadran yang tandanya cocok.']],
        verify: [{ k: 'roots', part: 1, f: F.f, lo: 0.01, hi: 6.27, expect: F.x }],
      };
    },
  },
  // ================= Minggu 5–7: Limit & Kekontinuan =================
  {
    id: 'ur-limroot', topic: 'limcalc', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Limit bentuk 0/0 dengan perkalian sekawan, ditulis lengkap.',
    q: r`Hitung $\displaystyle\lim_{x\to5}\frac{\sqrt{x+4}-3}{x-5}$.`,
    parts: [
      { label: '(a) Substitusi langsung menghasilkan bentuk:', fmt: 'mc', ans: 0, pts: 4, choices: ['0/0 (tak tentu)', '0', 'Tak hingga', '1'], tag: 'lim-indeterminate', wrong: [[1, '0/0 belum berarti 0; bentuknya tak tentu.']] },
      { label: '(b) Setelah dikalikan sekawan, bentuk sederhana untuk x ≠ 5:', fmt: 'expr', ans: '1/(sqrt(x+4)+3)', dom: [4, 6], pts: 8, tag: 'lim-conjugate', fb: 'Kalikan pembilang dan penyebut dengan √(x + 4) + 3, lalu coret (x − 5).' },
      { label: '(c) Nilai limit:', fmt: 'num', ans: '1/6', pts: 8, tag: 'lim-value', wrong: [[0, '0/0 bukan 0.'], ['1/3', 'Penyebut setelah sekawan adalah √9 + 3 = 6.']] },
    ],
    hints: hints3('Coba substitusi dulu.', 'Kalikan dengan sekawan √(x + 4) + 3.', '(x + 4 − 9) = (x − 5) tercoret.'),
    sol: [[r`$\frac{(x+4)-9}{(x-5)(\sqrt{x+4}+3)}=\frac1{\sqrt{x+4}+3}$`, 'Sekawan.'], [r`$\frac1{3+3}=\frac16$`, 'Substitusi.']],
    verify: [{ k: 'lim', part: 2, f: '(sqrt(x+4)-3)/(x-5)', at: 5 }],
    gen: (rnd) => {
      const c = randInt(rnd, 2, 5), a = randInt(rnd, 1, 7), b = c * c - a;
      const v = frac(1, 2 * c);
      return {
        q: `Hitung $\\displaystyle\\lim_{x\\to${a}}\\frac{\\sqrt{x${b ? sg(b) : ''}}-${c}}{x-${a}}$.`,
        parts: [
          { label: '(a) Substitusi langsung menghasilkan bentuk:', fmt: 'mc', ans: 0, pts: 4, choices: ['0/0 (tak tentu)', '0', 'Tak hingga', '1'], tag: 'lim-indeterminate', wrong: [[1, '0/0 belum berarti 0; bentuknya tak tentu.']] },
          { label: `(b) Setelah dikalikan sekawan, bentuk sederhana untuk x ≠ ${a}:`, fmt: 'expr', ans: `1/(sqrt(x+(${b}))+${c})`, dom: [a - 0.9, a + 2], pts: 8, tag: 'lim-conjugate', fb: `Kalikan dengan √(x ${b < 0 ? '−' : '+'} ${Math.abs(b)}) + ${c}, lalu coret (x − ${a}).` },
          { label: '(c) Nilai limit:', fmt: 'num', ans: v.s, pts: 8, tag: 'lim-value', wrong: [[0, '0/0 bukan 0.'], [frac(1, c).s, `Penyebut setelah sekawan adalah ${c} + ${c}.`]] },
        ],
        sol: [[`$\\frac{1}{\\sqrt{x${b ? sg(b) : ''}}+${c}}$`, 'Sekawan, coret faktor.'], [`$\\frac1{${2 * c}}$`, 'Substitusi.']],
        verify: [{ k: 'lim', part: 2, f: `(sqrt(x+(${b}))-${c})/(x-${a})`, at: a }],
      };
    },
  },
  {
    id: 'ur-liminf', topic: 'liminf', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Limit tak hingga bentuk ∞ − ∞ dengan sekawan.',
    q: r`Hitung $\displaystyle\lim_{x\to\infty}\left(\sqrt{x^2+6x}-x\right)$.`,
    parts: [
      { label: '(a) Bentuk awalnya:', fmt: 'mc', ans: 0, pts: 4, choices: ['∞ − ∞ (tak tentu)', '0', '∞', '6'], tag: 'liminf-form', wrong: [[1, '∞ − ∞ tidak otomatis 0.']] },
      { label: '(b) Setelah dikalikan sekawan:', fmt: 'expr', ans: '6x/(sqrt(x^2+6x)+x)', dom: [1, 10], pts: 8, tag: 'liminf-conjugate' },
      { label: '(c) Nilai limit:', fmt: 'num', ans: 3, pts: 8, tag: 'liminf-value', wrong: [[6, 'Bagi dengan x: penyebutnya → 1 + 1 = 2.'], [0, '∞ − ∞ tidak otomatis 0.']] },
    ],
    hints: hints3('Kalikan dengan √(x² + 6x) + x.', 'Pembilang jadi 6x.', 'Bagi pembilang dan penyebut dengan x.'),
    sol: [[r`$\frac{6x}{\sqrt{x^2+6x}+x}$`, 'Sekawan.'], [r`$\frac{6}{\sqrt{1+6/x}+1}\to3$`, 'Bagi x.']],
    verify: [{ k: 'lim', part: 2, f: 'sqrt(x^2+6x)-x', at: 'inf' }],
    gen: (rnd) => {
      const p = 2 * randInt(rnd, 1, 6);
      return {
        q: `Hitung $\\displaystyle\\lim_{x\\to\\infty}\\left(\\sqrt{x^2+${p}x}-x\\right)$.`,
        parts: [
          { label: '(a) Bentuk awalnya:', fmt: 'mc', ans: 0, pts: 4, choices: ['∞ − ∞ (tak tentu)', '0', '∞', `${p}`], tag: 'liminf-form', wrong: [[1, '∞ − ∞ tidak otomatis 0.']] },
          { label: '(b) Setelah dikalikan sekawan:', fmt: 'expr', ans: `${p}x/(sqrt(x^2+${p}x)+x)`, dom: [1, 10], pts: 8, tag: 'liminf-conjugate' },
          { label: '(c) Nilai limit:', fmt: 'num', ans: p / 2, pts: 8, tag: 'liminf-value', wrong: [[p, 'Bagi dengan x: penyebutnya → 1 + 1 = 2.'], [0, '∞ − ∞ tidak otomatis 0.']] },
        ],
        sol: [[`$\\frac{${p}x}{\\sqrt{x^2+${p}x}+x}$`, 'Sekawan.'], [`$\\frac{${p}}{\\sqrt{1+${p}/x}+1}\\to${p / 2}$`, 'Bagi x.']],
        verify: [{ k: 'lim', part: 2, f: `sqrt(x^2+${p}x)-x`, at: 'inf' }],
      };
    },
  },
  {
    id: 'ur-contk', topic: 'cont', level: 3, cat: 'I', fmt: 'uraian',
    obj: 'Menentukan parameter agar fungsi sepotong-sepotong kontinu dan menjelaskan jenis diskontinuitas.',
    q: r`$f(x)=\begin{cases}\dfrac{x^2-x-6}{x-3},&x\ne3\\ k,&x=3\end{cases}$`,
    parts: [
      { label: '(a) Bentuk sederhana f(x) untuk x ≠ 3:', fmt: 'expr', ans: 'x+2', pts: 6, tag: 'cont-factor' },
      { label: r`(b) $\lim_{x\to3}f(x)=$`, fmt: 'num', ans: 5, pts: 6, tag: 'cont-limit', wrong: [[0, '0/0 bukan 0; faktorkan dulu.']] },
      { label: '(c) Nilai k agar f kontinu di x = 3:', fmt: 'num', ans: 5, pts: 4, tag: 'cont-k' },
      { label: '(d) Jika k = 0, diskontinuitas di x = 3 berjenis:', fmt: 'mc', ans: 0, pts: 4, choices: ['Dapat dihapus', 'Loncatan', 'Tak hingga'], tag: 'cont-type', wrong: [[1, 'Loncatan terjadi bila limit kiri ≠ limit kanan. Di sini limitnya ada.']] },
    ],
    hints: hints3('Faktorkan pembilang.', 'Syarat kontinu: f(3) = lim f(x).', 'Limit ada tetapi tidak sama dengan nilai fungsi ⇒ dapat dihapus.'),
    sol: [[r`$\frac{(x-3)(x+2)}{x-3}=x+2$`, 'Faktor.'], [r`$\lim=5=k$`, 'Syarat kontinu.'], ['Dapat dihapus', 'Limit ada, ≠ f(3).']],
    verify: [{ k: 'lim', part: 1, f: '(x^2-x-6)/(x-3)', at: 3 }],
    gen: (rnd) => {
      const a = randInt(rnd, -4, 5), d = randInt(rnd, -5, 5);
      if (a === d) return {};
      const B = -(a + d), C = a * d, L = a - d;
      return {
        q: `$f(x)=\\begin{cases}\\dfrac{${poly([[1, 'x^2'], [B, 'x'], [C, '']])}}{${xs(a)}},&x\\ne${a}\\\\ k,&x=${a}\\end{cases}$`,
        parts: [
          { label: `(a) Bentuk sederhana f(x) untuk x ≠ ${a}:`, fmt: 'expr', ans: `x-(${d})`, pts: 6, tag: 'cont-factor' },
          { label: `(b) $\\lim_{x\\to${a}}f(x)=$`, fmt: 'num', ans: L, pts: 6, tag: 'cont-limit', wrong: L ? [[0, '0/0 bukan 0; faktorkan dulu.']] : [] },
          { label: `(c) Nilai k agar f kontinu di x = ${a}:`, fmt: 'num', ans: L, pts: 4, tag: 'cont-k' },
          { label: `(d) Jika k = ${L + 1}, diskontinuitas di x = ${a} berjenis:`, fmt: 'mc', ans: 0, pts: 4, choices: ['Dapat dihapus', 'Loncatan', 'Tak hingga'], tag: 'cont-type', wrong: [[1, 'Loncatan terjadi bila limit kiri ≠ limit kanan. Di sini limitnya ada.']] },
        ],
        sol: [[`$\\frac{(${xs(a)})(${xs(d)})}{${xs(a)}}=${xs(d)}$`, 'Faktor.'], [`$\\lim=${L}=k$`, 'Syarat kontinu.'], ['Dapat dihapus', 'Limit ada, ≠ f(a).']],
        verify: [{ k: 'lim', part: 1, f: `(x^2+(${B})x+(${C}))/(x-(${a}))`, at: a }],
      };
    },
  },
  // ================= Minggu 9–11: Turunan & Aplikasinya =================
  {
    id: 'ur-defderiv', topic: 'tangent', level: 3, cat: 'I', fmt: 'uraian',
    obj: 'Turunan dengan definisi limit, lalu garis singgung.',
    q: r`Dengan definisi turunan, tentukan $f'(1)$ untuk $f(x)=2x^2-3x$, lalu garis singgungnya.`,
    parts: [
      { label: r`(a) $\dfrac{f(1+h)-f(1)}{h}$ disederhanakan (dalam h):`, fmt: 'expr', vars: ['h'], dom: [0.1, 2], ans: '1+2h', pts: 8, tag: 'def-quotient', fb: 'Jabarkan f(1 + h) dulu, kurangi f(1), lalu bagi h.' },
      { label: r`(b) $f'(1)=$`, fmt: 'num', ans: 1, pts: 6, tag: 'def-limit' },
      { label: '(c) Garis singgung di x = 1: y =', fmt: 'expr', ans: '(x-1)-1', pts: 6, tag: 'tangent-line', fb: 'y − f(1) = f′(1)(x − 1) dengan f(1) = −1.' },
    ],
    hints: hints3('f(1 + h) = 2(1 + h)² − 3(1 + h).', 'Selisihnya h + 2h².', 'Limit h → 0.'),
    sol: [[r`$\frac{2(1+h)^2-3(1+h)+1}{h}=1+2h$`, 'Jabarkan.'], [r`$f'(1)=1$`, 'h → 0.'], [r`$y=x-2$`, 'Titik-gradien.']],
    verify: [{ k: 'dnum', part: 1, f: '2x^2-3x', x0: 1 }, { k: 'pointslope', part: 2, x0: 1, y0: -1, m: 1 }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 4), b = randInt(rnd, -5, 5), x0 = randInt(rnd, -2, 3);
      const m = 2 * a * x0 + b, y0 = a * x0 * x0 + b * x0;
      return {
        q: `Dengan definisi turunan, tentukan $f'(${x0})$ untuk $f(x)=${poly([[a, 'x^2'], [b, 'x']])}$, lalu garis singgungnya.`,
        parts: [
          { label: `(a) $\\dfrac{f(${x0}+h)-f(${x0})}{h}$ disederhanakan (dalam h):`, fmt: 'expr', vars: ['h'], dom: [0.1, 2], ans: `${m}+${a}h`, pts: 8, tag: 'def-quotient', fb: `Jabarkan f(${x0} + h) dulu, kurangi f(${x0}), lalu bagi h.` },
          { label: `(b) $f'(${x0})=$`, fmt: 'num', ans: m, pts: 6, tag: 'def-limit' },
          { label: `(c) Garis singgung di x = ${x0}: y =`, fmt: 'expr', ans: `(${m})*(x-(${x0}))+(${y0})`, ansTex: `${m}(${xs(x0)})${y0 ? sg(y0) : ''}`, pts: 6, tag: 'tangent-line', fb: `y − f(${x0}) = f′(${x0})(x − ${x0}) dengan f(${x0}) = ${y0}.` },
        ],
        sol: [[`$\\frac{f(${x0}+h)-f(${x0})}{h}=${m}${sg(a)}h$`, 'Jabarkan, bagi h.'], [`$f'(${x0})=${m}$`, 'h → 0.'], [`$y=${m}(${xs(x0)})${y0 ? sg(y0) : ''}$`, 'Titik-gradien.']],
        verify: [{ k: 'dnum', part: 1, f: `${a}x^2+(${b})x`, x0 }, { k: 'pointslope', part: 2, x0, y0, m }],
      };
    },
  },
  {
    id: 'ur-diffabs', topic: 'tangent', level: 3, cat: 'I', fmt: 'uraian',
    obj: 'Menunjukkan fungsi nilai mutlak tidak terdiferensial di titik sudut melalui turunan sepihak.',
    q: r`Tunjukkan apakah $f(x)=4+2|x+1|$ terdiferensial di $x=-1$.`,
    parts: [
      { label: r`(a) Turunan kiri $f'_-(-1)=$`, fmt: 'num', ans: -2, pts: 6, tag: 'abs-onesided', fb: 'Untuk x < −1, |x + 1| = −(x + 1), jadi f(x) = 4 − 2(x + 1).' },
      { label: r`(b) Turunan kanan $f'_+(-1)=$`, fmt: 'num', ans: 2, pts: 6, tag: 'abs-onesided' },
      { label: '(c) Kesimpulan:', fmt: 'mc', ans: 0, pts: 8, tag: 'diff-vs-cont',
        choices: ['Tidak terdiferensial, karena turunan kiri ≠ turunan kanan', 'Terdiferensial, karena f kontinu di x = −1', 'Tidak terdiferensial, karena f tidak kontinu di x = −1', 'Terdiferensial dengan f′(−1) = 0'],
        wrong: [[1, 'Kontinu belum tentu terdiferensial: titik sudut adalah contohnya.'], [2, 'f kontinu di x = −1 (limit kiri = limit kanan = f(−1) = 4).'], [3, 'Rata-rata turunan sepihak bukan turunan.']] },
    ],
    hints: hints3('Tulis ulang f tanpa nilai mutlak di kiri dan kanan x = −1.', 'Hitung limit hasil bagi selisih dari kiri dan kanan.', 'Terdiferensial ⇔ kedua turunan sepihak sama.'),
    sol: [[r`$f'_-(-1)=-2$, $f'_+(-1)=2$`, 'Turunan sepihak.'], ['Berbeda ⇒ tidak terdiferensial', 'Titik sudut; f tetap kontinu.']],
    verify: [{ k: 'dside', side: -1, part: 0, f: '4+2abs(x+1)', x0: -1 }, { k: 'dside', side: 1, part: 1, f: '4+2abs(x+1)', x0: -1 }],
    gen: (rnd) => {
      const c = randInt(rnd, 1, 6), p = randInt(rnd, 1, 4), a = randInt(rnd, -3, 3);
      return {
        q: `Tunjukkan apakah $f(x)=${c}+${p === 1 ? '' : p}|x${a ? sg(a) : ''}|$ terdiferensial di $x=${-a}$.`,
        parts: [
          { label: `(a) Turunan kiri $f'_-(${-a})=$`, fmt: 'num', ans: -p, pts: 6, tag: 'abs-onesided', fb: `Untuk x < ${-a}, nilai mutlaknya bernilai negatif dari isinya.` },
          { label: `(b) Turunan kanan $f'_+(${-a})=$`, fmt: 'num', ans: p, pts: 6, tag: 'abs-onesided' },
          { label: '(c) Kesimpulan:', fmt: 'mc', ans: 0, pts: 8, tag: 'diff-vs-cont',
            choices: ['Tidak terdiferensial, karena turunan kiri ≠ turunan kanan', `Terdiferensial, karena f kontinu di x = ${-a}`, `Tidak terdiferensial, karena f tidak kontinu di x = ${-a}`, `Terdiferensial dengan f′(${-a}) = 0`],
            wrong: [[1, 'Kontinu belum tentu terdiferensial: titik sudut adalah contohnya.'], [2, 'f kontinu di titik itu (limit kiri = limit kanan = nilai fungsi).'], [3, 'Rata-rata turunan sepihak bukan turunan.']] },
        ],
        sol: [[`$f'_-(${-a})=${-p}$, $f'_+(${-a})=${p}$`, 'Turunan sepihak.'], ['Berbeda ⇒ tidak terdiferensial', 'Titik sudut; f tetap kontinu.']],
        verify: [{ k: 'dside', side: -1, part: 0, f: `${c}+${p}abs(x+(${a}))`, x0: -a }, { k: 'dside', side: 1, part: 1, f: `${c}+${p}abs(x+(${a}))`, x0: -a }],
      };
    },
  },
  {
    id: 'ur-chain', topic: 'chain', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Aturan rantai untuk akar dari fungsi rasional, ditulis per lapisan.',
    q: r`$y=\sqrt{\dfrac{2x+1}{x+3}}$. Misalkan $u=\dfrac{2x+1}{x+3}$.`,
    parts: [
      { label: r`(a) $u'(x)=$`, fmt: 'expr', ans: '5/(x+3)^2', dom: [0, 4], pts: 8, tag: 'quotient-rule', fb: "Aturan hasil bagi: (u'v − uv')/v²." },
      { label: r`(b) $\dfrac{dy}{dx}=$`, fmt: 'expr', ans: '5/(2 sqrt((2x+1)/(x+3)) (x+3)^2)', dom: [0, 4], pts: 8, tag: 'chain-forgot-inner',
        wrong: [['1/(2 sqrt((2x+1)/(x+3)))', "Lapisan dalam lupa dikalikan: dy/dx = (1/(2√u))·u'."]] },
      { label: r`(c) Nilai $\dfrac{dy}{dx}$ di $x=1$:`, fmt: 'num', ans: '5/(2*sqrt(3/4)*16)', pts: 4, tag: 'chain-eval' },
    ],
    hints: hints3('Lapisan luar √u, lapisan dalam u = hasil bagi.', "d(√u)/du = 1/(2√u).", 'Kalikan dengan u′(x).'),
    sol: [[r`$u'=\frac{2(x+3)-(2x+1)}{(x+3)^2}=\frac5{(x+3)^2}$`, 'Hasil bagi.'], [r`$y'=\frac1{2\sqrt u}\cdot u'$`, 'Rantai.'], [r`$y'(1)=\frac{5}{2\sqrt{3/4}\cdot16}$`, 'Substitusi.']],
    verify: [{ k: 'deriv', part: 0, f: '(2x+1)/(x+3)', dom: [0, 4] }, { k: 'deriv', part: 1, f: 'sqrt((2x+1)/(x+3))', dom: [0, 4] }, { k: 'dnum', part: 2, f: 'sqrt((2x+1)/(x+3))', x0: 1 }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 4), b = randInt(rnd, 1, 5), c = randInt(rnd, 1, 3), d = randInt(rnd, 1, 5);
      const det = a * d - b * c;
      if (det === 0) return {};
      const x0 = randInt(rnd, 0, 3);
      const U = `(${a}x+${b})/(${c}x+${d})`;
      return {
        q: `$y=\\sqrt{\\dfrac{${a === 1 ? '' : a}x+${b}}{${c === 1 ? '' : c}x+${d}}}$. Misalkan $u=\\dfrac{${a === 1 ? '' : a}x+${b}}{${c === 1 ? '' : c}x+${d}}$.`,
        parts: [
          { label: r`(a) $u'(x)=$`, fmt: 'expr', ans: `${det}/(${c}x+${d})^2`, dom: [0, 4], pts: 8, tag: 'quotient-rule', fb: "Aturan hasil bagi: (u'v − uv')/v²." },
          { label: r`(b) $\dfrac{dy}{dx}=$`, fmt: 'expr', ans: `${det}/(2 sqrt(${U}) (${c}x+${d})^2)`, dom: [0, 4], pts: 8, tag: 'chain-forgot-inner',
            wrong: [[`1/(2 sqrt(${U}))`, "Lapisan dalam lupa dikalikan: dy/dx = (1/(2√u))·u'."]] },
          { label: `(c) Nilai $\\dfrac{dy}{dx}$ di $x=${x0}$:`, fmt: 'num', ans: `${det}/(2*sqrt(${a * x0 + b}/${c * x0 + d})*${(c * x0 + d) ** 2})`, pts: 4, tag: 'chain-eval' },
        ],
        sol: [[`$u'=\\frac{${det}}{(${c === 1 ? '' : c}x+${d})^2}$`, 'Hasil bagi: ad − bc.'], [r`$y'=\frac1{2\sqrt u}\cdot u'$`, 'Rantai.'], [`$y'(${x0})=\\frac{${det}}{2\\sqrt{${a * x0 + b}/${c * x0 + d}}\\cdot${(c * x0 + d) ** 2}}$`, 'Substitusi.']],
        verify: [{ k: 'deriv', part: 0, f: U, dom: [0, 4] }, { k: 'deriv', part: 1, f: `sqrt(${U})`, dom: [0, 4] }, { k: 'dnum', part: 2, f: `sqrt(${U})`, x0 }],
      };
    },
  },
  {
    id: 'ur-implicit', topic: 'implicit', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Turunan implisit dan garis singgung kurva di sebuah titik.',
    q: r`Kurva $x^2y+2xy^2=8$ melalui titik $(2,1)$.`,
    parts: [
      { label: r`(a) $\dfrac{dy}{dx}$ dalam x dan y:`, fmt: 'expr', vars: ['x', 'y'], dom: { x: [1, 3], y: [0.5, 2] }, ans: '-(2x y + 2y^2)/(x^2 + 4x y)', pts: 8, tag: 'implicit-product',
        wrong: [['-(2x y + 2y^2)/(x^2)', 'Suku 2xy² juga mengandung y: turunannya 2y² + 4xy·y′.']], fb: 'Turunkan setiap suku terhadap x; suku yang memuat y mendapat faktor y′ (aturan hasil kali + rantai).' },
      { label: '(b) Gradien di (2, 1):', fmt: 'num', ans: '-1/2', pts: 8, tag: 'implicit-eval' },
      { label: '(c) Garis singgung: y =', fmt: 'expr', ans: '-1/2 (x-2) + 1', pts: 4, tag: 'tangent-line' },
    ],
    hints: hints3('d/dx(x²y) = 2xy + x²y′.', "d/dx(2xy²) = 2y² + 4xyy′.", 'Kumpulkan suku y′ di satu ruas.'),
    sol: [[r`$2xy+x^2y'+2y^2+4xyy'=0$`, 'Turunan implisit.'], [r`$y'=-\frac{2xy+2y^2}{x^2+4xy}$`, 'Selesaikan y′.'], [r`$y'(2,1)=-\frac{6}{12}=-\frac12$`, 'Substitusi.']],
    verify: [{ k: 'implicit', part: 1, F: 'x^2 y + 2x y^2 - 8', x0: 2, y0: 1 }],
    gen: (rnd) => {
      const a = pick(rnd, [-3, -2, -1, 1, 2, 3]);
      const p = randInt(rnd, 1, 3), q = pick(rnd, [-2, -1, 1, 2]);
      const den = p * p + 2 * a * p * q;
      if (den === 0) return {};
      const c = p * p * q + a * p * q * q;
      const m = frac(-(2 * p * q + a * q * q), den);
      return {
        q: `Kurva $x^2y${a < 0 ? '-' : '+'}${Math.abs(a) === 1 ? '' : Math.abs(a)}xy^2=${c}$ melalui titik $(${p},${q})$.`,
        parts: [
          { label: r`(a) $\dfrac{dy}{dx}$ dalam x dan y:`, fmt: 'expr', vars: ['x', 'y'], dom: { x: [1, 3], y: [0.5, 2] }, ans: `-(2x y + (${a})y^2)/(x^2 + (${2 * a})x y)`, pts: 8, tag: 'implicit-product',
            wrong: [[`-(2x y + (${a})y^2)/(x^2)`, `Suku dengan y² juga mengandung y: turunannya memuat ${2 * a}xy·y′.`]], fb: 'Turunkan setiap suku terhadap x; suku yang memuat y mendapat faktor y′.' },
          { label: `(b) Gradien di (${p}, ${q}):`, fmt: 'num', ans: m.s, pts: 8, tag: 'implicit-eval' },
          { label: '(c) Garis singgung: y =', fmt: 'expr', ans: `(${m.s})*(x-${p})+(${q})`, ansTex: `${m.t}(x${sg(-p)})${sg(q)}`, pts: 4, tag: 'tangent-line' },
        ],
        sol: [[`$2xy+x^2y'${sg(a)}y^2${sg(2 * a)}xyy'=0$`, 'Turunan implisit.'], [`$y'=-\\frac{2xy${sg(a)}y^2}{x^2${sg(2 * a)}xy}$`, 'Selesaikan y′.'], [`$y'(${p},${q})=${m.t}$`, 'Substitusi.']],
        verify: [{ k: 'implicit', part: 1, F: `x^2 y + (${a})x y^2 - (${c})`, x0: p, y0: q }],
      };
    },
  },
  {
    id: 'ur-related', topic: 'implicit', level: 3, cat: 'G', fmt: 'uraian',
    obj: 'Laju yang berkaitan: balon bola yang dipompa.',
    q: r`Udara dipompa ke balon bola dengan laju $100\ \text{cm}^3/\text{s}$. Saat jari-jari $5$ cm:`,
    parts: [
      { label: '(a) Hubungan laju yang benar:', fmt: 'mc', ans: 0, pts: 6, tag: 'related-chain',
        choices: [r`$\frac{dV}{dt}=4\pi r^2\frac{dr}{dt}$`, r`$\frac{dV}{dt}=\frac43\pi r^3\frac{dr}{dt}$`, r`$\frac{dV}{dt}=4\pi r^2$`, r`$\frac{dr}{dt}=4\pi r^2\frac{dV}{dt}$`],
        wrong: [[2, 'Turunkan terhadap t, bukan r: faktor dr/dt muncul dari aturan rantai.']] },
      { label: r`(b) $\dfrac{dr}{dt}$ (cm/s):`, fmt: 'num', ans: '1/pi', pts: 8, tag: 'related-solve', wrong: [['100/(4/3*pi*125)', 'Gunakan turunan volume, bukan volumenya.']] },
      { label: '(c) Laju pertambahan luas permukaan (cm²/s):', fmt: 'num', ans: 40, pts: 6, tag: 'related-second', fb: 'A = 4πr², jadi dA/dt = 8πr·dr/dt.' },
    ],
    hints: hints3('V = (4/3)πr³; turunkan terhadap t.', '100 = 4π(25)·dr/dt.', 'dA/dt = 8πr·dr/dt.'),
    sol: [[r`$\frac{dV}{dt}=4\pi r^2\frac{dr}{dt}$`, 'Rantai.'], [r`$\frac{dr}{dt}=\frac{100}{100\pi}=\frac1\pi$`, 'Substitusi.'], [r`$\frac{dA}{dt}=8\pi(5)\frac1\pi=40$`, 'Luas permukaan.']],
    verify: [{ k: 'eval', part: 1, e: '100/(4*pi*25)' }, { k: 'eval', part: 2, e: '8*pi*5*100/(4*pi*25)' }],
    gen: (rnd) => {
      const Q = 4 * randInt(rnd, 5, 40), R = randInt(rnd, 2, 8);
      return {
        q: `Udara dipompa ke balon bola dengan laju $${Q}\\ \\text{cm}^3/\\text{s}$. Saat jari-jari $${R}$ cm:`,
        parts: [
          { label: '(a) Hubungan laju yang benar:', fmt: 'mc', ans: 0, pts: 6, tag: 'related-chain',
            choices: [r`$\frac{dV}{dt}=4\pi r^2\frac{dr}{dt}$`, r`$\frac{dV}{dt}=\frac43\pi r^3\frac{dr}{dt}$`, r`$\frac{dV}{dt}=4\pi r^2$`, r`$\frac{dr}{dt}=4\pi r^2\frac{dV}{dt}$`],
            wrong: [[2, 'Turunkan terhadap t, bukan r: faktor dr/dt muncul dari aturan rantai.']] },
          { label: r`(b) $\dfrac{dr}{dt}$ (cm/s):`, fmt: 'num', ans: `${Q}/(4*pi*${R * R})`, pts: 8, tag: 'related-solve' },
          { label: '(c) Laju pertambahan luas permukaan (cm²/s):', fmt: 'num', ans: frac(2 * Q, R).s, pts: 6, tag: 'related-second', fb: 'A = 4πr², jadi dA/dt = 8πr·dr/dt.' },
        ],
        sol: [[r`$\frac{dV}{dt}=4\pi r^2\frac{dr}{dt}$`, 'Rantai.'], [`$\\frac{dr}{dt}=\\frac{${Q}}{4\\pi\\cdot${R * R}}$`, 'Substitusi.'], [`$\\frac{dA}{dt}=8\\pi(${R})\\frac{dr}{dt}=${frac(2 * Q, R).t}$`, 'Luas permukaan.']],
        verify: [{ k: 'eval', part: 1, e: `${Q}/(4*pi*${R * R})` }, { k: 'eval', part: 2, e: `8*pi*${R}*${Q}/(4*pi*${R * R})` }],
      };
    },
  },
  {
    id: 'ur-analysis', topic: 'mono', level: 3, cat: 'J', fmt: 'uraian',
    obj: 'Analisis fungsi lengkap: turunan, titik stasioner, selang naik, maksimum, titik belok.',
    q: r`Diberikan $f(x)=3+8x^3-x^4$.`,
    parts: [
      { label: r`(a) $f'(x)=$`, fmt: 'expr', ans: '24x^2-4x^3', pts: 4, tag: 'deriv-power' },
      { label: '(b) Absis titik stasioner (pisahkan koma):', fmt: 'list', ans: [0, 6], pts: 4, tag: 'stationary', fb: "f′(x) = 4x²(6 − x) = 0." },
      { label: '(c) f naik pada selang:', fmt: 'mc', ans: 0, pts: 4, tag: 'mono-sign', choices: [r`$(-\infty,6)$`, r`$(0,6)$`, r`$(6,\infty)$`, r`$(-\infty,0)\cup(6,\infty)$`],
        wrong: [[1, 'Di x < 0, f′ = 4x²(6 − x) tetap positif; x = 0 bukan titik balik.']] },
      { label: '(d) Nilai maksimum f:', fmt: 'num', ans: 435, pts: 4, tag: 'extrema-value' },
      { label: '(e) Absis titik belok (pisahkan koma):', fmt: 'list', ans: [0, 4], pts: 4, tag: 'inflection', fb: "f″(x) = 48x − 12x² berganti tanda di kedua akarnya." },
    ],
    hints: hints3("f′ = 24x² − 4x³ = 4x²(6 − x).", 'Faktor x² tidak berganti tanda, jadi x = 0 bukan ekstrem.', "f″ = 12x(4 − x)."),
    sol: [[r`$f'(x)=4x^2(6-x)$`, 'Faktor.'], ['Naik pada (−∞, 6), turun pada (6, ∞)', 'Tanda f′.'], [r`$f(6)=3+1728-1296=435$`, 'Maksimum.'], [r`$f''=12x(4-x)$: belok di $x=0,4$`, 'Tanda f″ berganti.']],
    verify: [{ k: 'deriv', part: 0, f: '3+8x^3-x^4' }, { k: 'zeros', part: 1, f: '24x^2-4x^3' }, { k: 'max', part: 3, f: '3+8x^3-x^4', lo: -5, hi: 12, expect: 435 }, { k: 'infl', part: 4, f: '3+8x^3-x^4', lo: -5, hi: 12 }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 3), c = randInt(rnd, -5, 9);
      if (a === 1 && c === 5) return {}; // hindari angka yang sama dengan arsip ujian
      const fmax = c + 27 * a ** 4;
      const F = `${c}+${4 * a}x^3-x^4`;
      return {
        q: `Diberikan $f(x)=${poly([[c, ''], [4 * a, 'x^3'], [-1, 'x^4']])}$.`,
        parts: [
          { label: r`(a) $f'(x)=$`, fmt: 'expr', ans: `${12 * a}x^2-4x^3`, pts: 4, tag: 'deriv-power' },
          { label: '(b) Absis titik stasioner (pisahkan koma):', fmt: 'list', ans: [0, 3 * a], pts: 4, tag: 'stationary', fb: `f′(x) = 4x²(${3 * a} − x) = 0.` },
          { label: '(c) f naik pada selang:', fmt: 'mc', ans: 0, pts: 4, tag: 'mono-sign', choices: [`$(-\\infty,${3 * a})$`, `$(0,${3 * a})$`, `$(${3 * a},\\infty)$`, `$(-\\infty,0)\\cup(${3 * a},\\infty)$`],
            wrong: [[1, `Di x < 0, f′ = 4x²(${3 * a} − x) tetap positif; x = 0 bukan titik balik.`]] },
          { label: '(d) Nilai maksimum f:', fmt: 'num', ans: fmax, pts: 4, tag: 'extrema-value' },
          { label: '(e) Absis titik belok (pisahkan koma):', fmt: 'list', ans: [0, 2 * a], pts: 4, tag: 'inflection', fb: `f″(x) = ${24 * a}x − 12x² berganti tanda di kedua akarnya.` },
        ],
        sol: [[`$f'(x)=4x^2(${3 * a}-x)$`, 'Faktor.'], [`Naik pada $(-\\infty,${3 * a})$, turun pada $(${3 * a},\\infty)$`, 'Tanda f′.'], [`$f(${3 * a})=${fmax}$`, 'Maksimum.'], [`$f''=12x(${2 * a}-x)$: belok di $x=0,${2 * a}$`, 'Tanda f″ berganti.']],
        verify: [{ k: 'deriv', part: 0, f: F }, { k: 'zeros', part: 1, f: `${12 * a}x^2-4x^3` }, { k: 'max', part: 3, f: F, lo: -5, hi: 6 * a + 4, expect: fmax }, { k: 'infl', part: 4, f: F, lo: -5, hi: 6 * a + 4 }],
      };
    },
  },
  {
    id: 'ur-asym', topic: 'extrema', level: 3, cat: 'J', fmt: 'uraian',
    obj: 'Sketsa fungsi rasional: asimtot miring, titik stasioner yang bukan ekstrem, titik belok.',
    q: r`Diberikan $f(x)=\dfrac{x^3}{x^2+4}$.`,
    parts: [
      { label: '(a) Asimtot miring: y =', fmt: 'expr', ans: 'x', pts: 4, tag: 'asymptote-oblique', fb: 'Bagi x³ dengan x² + 4: hasilnya x dengan sisa −4x.' },
      { label: r`(b) $f'(x)=$`, fmt: 'expr', ans: 'x^2 (x^2+12)/(x^2+4)^2', pts: 5, tag: 'quotient-rule' },
      { label: '(c) Absis titik stasioner:', fmt: 'list', ans: [0], pts: 3, tag: 'stationary' },
      { label: '(d) Titik stasioner itu adalah:', fmt: 'mc', ans: 0, pts: 4, tag: 'stationary-type', choices: ['Bukan ekstrem (f′ tidak berganti tanda)', 'Minimum lokal', 'Maksimum lokal'],
        wrong: [[1, 'f′ ≥ 0 di kedua sisi x = 0, jadi tidak ada pergantian dari turun ke naik.']] },
      { label: '(e) Absis titik belok (pisahkan koma):', fmt: 'list', ans: [0, '2sqrt(3)', '-2sqrt(3)'], pts: 4, tag: 'inflection' },
    ],
    hints: hints3('Pembagian polinom memberi asimtot miring.', "Aturan hasil bagi, lalu faktorkan pembilang.", "f″ = 8x(12 − x²)/(x² + 4)³."),
    sol: [[r`$f(x)=x-\frac{4x}{x^2+4}$ ⇒ $y=x$`, 'Bagi polinom.'], [r`$f'=\frac{x^2(x^2+12)}{(x^2+4)^2}\ge0$`, 'Selalu naik.'], [r`$f''=\frac{8x(12-x^2)}{(x^2+4)^3}$`, 'Belok di 0 dan ±2√3.']],
    verify: [{ k: 'deriv', part: 1, f: 'x^3/(x^2+4)' }, { k: 'infl', part: 4, f: 'x^3/(x^2+4)', lo: -8, hi: 8 }, { k: 'lim', part: 0, f: 'x^3/(x^2+4)-x', at: 'inf', zero: true }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 3), A = a * a;
      const F = `x^3/(x^2+${A})`;
      return {
        q: `Diberikan $f(x)=\\dfrac{x^3}{x^2+${A}}$.`,
        parts: [
          { label: '(a) Asimtot miring: y =', fmt: 'expr', ans: 'x', pts: 4, tag: 'asymptote-oblique', fb: `Bagi x³ dengan x² + ${A}: hasilnya x dengan sisa −${A}x.` },
          { label: r`(b) $f'(x)=$`, fmt: 'expr', ans: `x^2 (x^2+${3 * A})/(x^2+${A})^2`, pts: 5, tag: 'quotient-rule' },
          { label: '(c) Absis titik stasioner:', fmt: 'list', ans: [0], pts: 3, tag: 'stationary' },
          { label: '(d) Titik stasioner itu adalah:', fmt: 'mc', ans: 0, pts: 4, tag: 'stationary-type', choices: ['Bukan ekstrem (f′ tidak berganti tanda)', 'Minimum lokal', 'Maksimum lokal'],
            wrong: [[1, 'f′ ≥ 0 di kedua sisi x = 0, jadi tidak ada pergantian dari turun ke naik.']] },
          { label: '(e) Absis titik belok (pisahkan koma):', fmt: 'list', ans: [0, `${a}sqrt(3)`, `-${a}sqrt(3)`], pts: 4, tag: 'inflection' },
        ],
        sol: [[`$f(x)=x-\\frac{${A}x}{x^2+${A}}$ ⇒ $y=x$`, 'Bagi polinom.'], [`$f'=\\frac{x^2(x^2+${3 * A})}{(x^2+${A})^2}\\ge0$`, 'Selalu naik.'], [`Belok di $0$ dan $\\pm${a === 1 ? '' : a}\\sqrt3$`, 'Tanda f″ berganti.']],
        verify: [{ k: 'deriv', part: 1, f: F }, { k: 'infl', part: 4, f: F, lo: -4 * a - 2, hi: 4 * a + 2 }, { k: 'lim', part: 0, f: `${F}-x`, at: 'inf', zero: true }],
      };
    },
  },
  {
    id: 'ur-cylinder', topic: 'optim', level: 3, cat: 'G', fmt: 'uraian',
    obj: 'Optimasi: tabung tertutup dengan luas permukaan tetap dan volume maksimum.',
    q: r`Tabung tertutup dibuat dari $54\pi$ m² pelat. Tentukan ukuran dengan volume terbesar.`,
    parts: [
      { label: '(a) Tinggi sebagai fungsi jari-jari: h(r) =', fmt: 'expr', vars: ['r'], dom: [0.5, 5], ans: '(54pi - 2pi r^2)/(2pi r)', pts: 5, tag: 'optim-constraint', fb: 'Luas tabung tertutup: 2πr² + 2πrh.' },
      { label: '(b) Volume sebagai fungsi r: V(r) =', fmt: 'expr', vars: ['r'], dom: [0.5, 5], ans: '27pi r - pi r^3', pts: 5, tag: 'optim-model' },
      { label: '(c) Jari-jari optimum r =', fmt: 'num', ans: 3, pts: 5, tag: 'optim-critical' },
      { label: '(d) Volume maksimum (m³):', fmt: 'num', ans: '54pi', pts: 5, tag: 'optim-value', wrong: [['54', 'Jangan lupa faktor π.']] },
    ],
    hints: hints3('Kendala: 2πr² + 2πrh = 54π.', 'V = πr²h, substitusi h.', "V′(r) = 27π − 3πr² = 0."),
    sol: [[r`$h=\frac{27-r^2}{r}$`, 'Kendala.'], [r`$V=\pi r(27-r^2)$`, 'Model.'], [r`$V'=0\Rightarrow r=3,\ h=6$`, 'Titik kritis; V″ < 0.'], [r`$V=54\pi$`, 'Nilai maksimum.']],
    verify: [{ k: 'argmax', part: 2, f: '27pi x - pi x^3', lo: 0.01, hi: 5.19 }, { k: 'max', part: 3, f: '27pi x - pi x^3', lo: 0.01, hi: 5.19, expect: 54 * Math.PI }],
    gen: (rnd) => {
      const m = randInt(rnd, 1, 6), S = 6 * m * m; // luas = S·π
      return {
        q: `Tabung tertutup dibuat dari $${S}\\pi$ m² pelat. Tentukan ukuran dengan volume terbesar.`,
        parts: [
          { label: '(a) Tinggi sebagai fungsi jari-jari: h(r) =', fmt: 'expr', vars: ['r'], dom: [0.3 * m, 1.5 * m], ans: `(${S}pi - 2pi r^2)/(2pi r)`, pts: 5, tag: 'optim-constraint', fb: 'Luas tabung tertutup: 2πr² + 2πrh.' },
          { label: '(b) Volume sebagai fungsi r: V(r) =', fmt: 'expr', vars: ['r'], dom: [0.3 * m, 1.5 * m], ans: `${S / 2}pi r - pi r^3`, pts: 5, tag: 'optim-model' },
          { label: '(c) Jari-jari optimum r =', fmt: 'num', ans: m, pts: 5, tag: 'optim-critical' },
          { label: '(d) Volume maksimum (m³):', fmt: 'num', ans: `${2 * m ** 3}pi`, pts: 5, tag: 'optim-value', wrong: [[`${2 * m ** 3}`, 'Jangan lupa faktor π.']] },
        ],
        sol: [[`$h=\\frac{${S / 2}-r^2}{r}$`, 'Kendala.'], [`$V=\\pi r(${S / 2}-r^2)$`, 'Model.'], [`$V'=0\\Rightarrow r=${m},\\ h=${2 * m}$`, 'Titik kritis; V″ < 0.'], [`$V=${2 * m ** 3}\\pi$`, 'Nilai maksimum.']],
        verify: [{ k: 'argmax', part: 2, f: `${S / 2}pi x - pi x^3`, lo: 0.01, hi: Math.sqrt(S / 2) - 0.01 }, { k: 'max', part: 3, f: `${S / 2}pi x - pi x^3`, lo: 0.01, hi: Math.sqrt(S / 2) - 0.01, expect: 2 * m ** 3 * Math.PI }],
      };
    },
  },
  {
    id: 'ur-cone', topic: 'optim', level: 3, cat: 'G', fmt: 'uraian',
    obj: 'Optimasi: kerucut bervolume maksimum di dalam bola.',
    q: r`Kerucut lingkaran tegak dimasukkan ke dalam bola berjari-jari $R=6$. Misalkan tinggi kerucut $h$.`,
    parts: [
      { label: '(a) Kuadrat jari-jari alas kerucut: r² =', fmt: 'expr', vars: ['h'], dom: [1, 11], ans: '12h - h^2', pts: 5, tag: 'optim-geometry', fb: 'Pusat bola berjarak h − R dari alas: r² = R² − (h − R)².' },
      { label: '(b) V(h) =', fmt: 'expr', vars: ['h'], dom: [1, 11], ans: 'pi/3 (12h^2 - h^3)', pts: 5, tag: 'optim-model' },
      { label: '(c) h optimum:', fmt: 'num', ans: 8, pts: 5, tag: 'optim-critical', wrong: [[6, 'h = R belum optimum; turunkan V(h).']] },
      { label: '(d) Volume maksimum:', fmt: 'num', ans: '256pi/3', pts: 5, tag: 'optim-value' },
    ],
    hints: hints3('Gambar penampang: segitiga di dalam lingkaran.', 'r² = 2Rh − h².', "V′(h) = (π/3)(4Rh − 3h²) = 0."),
    sol: [[r`$r^2=12h-h^2$`, 'Pythagoras.'], [r`$V=\frac\pi3(12h^2-h^3)$`, 'Model.'], [r`$h=\frac{4R}{3}=8$`, 'V′ = 0.'], [r`$V=\frac{256\pi}{3}$`, 'Substitusi.']],
    verify: [{ k: 'argmax', part: 2, f: 'pi/3 (12x^2 - x^3)', lo: 0.01, hi: 11.99 }, { k: 'max', part: 3, f: 'pi/3 (12x^2 - x^3)', lo: 0.01, hi: 11.99, expect: 256 * Math.PI / 3 }],
    gen: (rnd) => {
      const k = randInt(rnd, 1, 3), R = 3 * k, h = 4 * k;
      const Vt = frac(32 * R ** 3, 81);
      return {
        q: `Kerucut lingkaran tegak dimasukkan ke dalam bola berjari-jari $R=${R}$. Misalkan tinggi kerucut $h$.`,
        parts: [
          { label: '(a) Kuadrat jari-jari alas kerucut: r² =', fmt: 'expr', vars: ['h'], dom: [0.2 * R, 1.8 * R], ans: `${2 * R}h - h^2`, pts: 5, tag: 'optim-geometry', fb: 'Pusat bola berjarak h − R dari alas: r² = R² − (h − R)².' },
          { label: '(b) V(h) =', fmt: 'expr', vars: ['h'], dom: [0.2 * R, 1.8 * R], ans: `pi/3 (${2 * R}h^2 - h^3)`, pts: 5, tag: 'optim-model' },
          { label: '(c) h optimum:', fmt: 'num', ans: h, pts: 5, tag: 'optim-critical', wrong: [[R, 'h = R belum optimum; turunkan V(h).']] },
          { label: '(d) Volume maksimum:', fmt: 'num', ans: `${Vt.s}*pi`, pts: 5, tag: 'optim-value' },
        ],
        sol: [[`$r^2=${2 * R}h-h^2$`, 'Pythagoras.'], [`$V=\\frac\\pi3(${2 * R}h^2-h^3)$`, 'Model.'], [`$h=\\frac{4R}{3}=${h}$`, 'V′ = 0.'], [`$V=${Vt.t}\\pi$`, 'Substitusi.']],
        verify: [{ k: 'argmax', part: 2, f: `pi/3 (${2 * R}x^2 - x^3)`, lo: 0.01, hi: 2 * R - 0.01 }, { k: 'max', part: 3, f: `pi/3 (${2 * R}x^2 - x^3)`, lo: 0.01, hi: 2 * R - 0.01, expect: (32 * R ** 3 * Math.PI) / 81 }],
      };
    },
  },
  {
    id: 'ur-triangle', topic: 'optim', level: 3, cat: 'G', fmt: 'uraian',
    obj: 'Optimasi: segitiga samakaki dengan kaki tetap dan luas maksimum.',
    q: r`Segitiga samakaki memiliki dua kaki sepanjang $10$ cm. Misalkan setengah alasnya $x$.`,
    parts: [
      { label: '(a) Luas sebagai fungsi x: L(x) =', fmt: 'expr', dom: [0.5, 9.5], ans: 'x sqrt(100 - x^2)', pts: 6, tag: 'optim-model', fb: 'Tinggi = √(kaki² − x²), alas = 2x.' },
      { label: '(b) x optimum:', fmt: 'num', ans: '10/sqrt(2)', pts: 7, tag: 'optim-critical' },
      { label: '(c) Luas maksimum (cm²):', fmt: 'num', ans: 50, pts: 7, tag: 'optim-value', wrong: [[100, 'Luas segitiga = ½·alas·tinggi.']] },
    ],
    hints: hints3('Tinggi dari Pythagoras.', "L′(x) = (100 − 2x²)/√(100 − x²).", 'Sudut puncak menjadi siku-siku.'),
    sol: [[r`$L=x\sqrt{100-x^2}$`, 'Model.'], [r`$L'=0\Rightarrow x=\frac{10}{\sqrt2}$`, 'Titik kritis.'], [r`$L=50$`, 'Segitiga siku-siku samakaki.']],
    verify: [{ k: 'argmax', part: 1, f: 'x sqrt(100-x^2)', lo: 0.01, hi: 9.99 }, { k: 'max', part: 2, f: 'x sqrt(100-x^2)', lo: 0.01, hi: 9.99, expect: 50 }],
    gen: (rnd) => {
      const L = 2 * randInt(rnd, 2, 9);
      return {
        q: `Segitiga samakaki memiliki dua kaki sepanjang $${L}$ cm. Misalkan setengah alasnya $x$.`,
        parts: [
          { label: '(a) Luas sebagai fungsi x: L(x) =', fmt: 'expr', dom: [0.05 * L, 0.95 * L], ans: `x sqrt(${L * L} - x^2)`, pts: 6, tag: 'optim-model', fb: 'Tinggi = √(kaki² − x²), alas = 2x.' },
          { label: '(b) x optimum:', fmt: 'num', ans: `${L}/sqrt(2)`, pts: 7, tag: 'optim-critical' },
          { label: '(c) Luas maksimum (cm²):', fmt: 'num', ans: (L * L) / 2, pts: 7, tag: 'optim-value', wrong: [[L * L, 'Luas segitiga = ½·alas·tinggi.']] },
        ],
        sol: [[`$L=x\\sqrt{${L * L}-x^2}$`, 'Model.'], [`$L'=0\\Rightarrow x=\\frac{${L}}{\\sqrt2}$`, 'Titik kritis.'], [`$L=${(L * L) / 2}$`, 'Segitiga siku-siku samakaki.']],
        verify: [{ k: 'argmax', part: 1, f: `x sqrt(${L * L}-x^2)`, lo: 0.01, hi: L - 0.01 }, { k: 'max', part: 2, f: `x sqrt(${L * L}-x^2)`, lo: 0.01, hi: L - 0.01, expect: (L * L) / 2 }],
      };
    },
  },
  // ================= Integral =================
  {
    id: 'ur-ivp', topic: 'antider', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Anti-turunan dua kali dengan syarat awal.',
    q: r`Tentukan $f$ jika $f''(x)=3\sqrt x+2$, $f'(0)=1$, dan $f(0)=4$.`,
    parts: [
      { label: r`(a) $f'(x)=$`, fmt: 'expr', dom: [0.1, 4], ans: '2x^(3/2) + 2x + 1', pts: 8, tag: 'ivp-constant', fb: "Integralkan, lalu tentukan konstanta dari f′(0) = 1." },
      { label: '(b) f(x) =', fmt: 'expr', dom: [0.1, 4], ans: '4/5 x^(5/2) + x^2 + x + 4', pts: 12, tag: 'ivp-constant', wrong: [['4/5 x^(5/2) + x^2 + x', 'Konstanta kedua dari f(0) = 4 belum dimasukkan.']] },
    ],
    hints: hints3('∫3x^(1/2) dx = 2x^(3/2).', 'Pakai syarat awal setelah setiap integrasi.', '∫2x^(3/2) dx = (4/5)x^(5/2).'),
    sol: [[r`$f'(x)=2x^{3/2}+2x+1$`, 'C₁ = 1.'], [r`$f(x)=\frac45x^{5/2}+x^2+x+4$`, 'C₂ = 4.']],
    verify: [{ k: 'anti', part: 0, f: '3sqrt(x)+2', dom: [0.1, 4] }, { k: 'anti', part: 1, f: '2x^(3/2)+2x+1', dom: [0.1, 4] }, { k: 'at', part: 1, x: 0, expect: 4 }, { k: 'at', part: 0, x: 0, expect: 1 }],
    gen: (rnd) => {
      const a = 3 * randInt(rnd, 1, 3), b = randInt(rnd, -3, 4), d = randInt(rnd, -3, 4), c = randInt(rnd, -5, 6);
      const c1 = frac(2 * a, 3), c2 = frac(4 * a, 15), hb = frac(b, 2);
      const fp = `(${c1.s})x^(3/2)+(${b})x+(${d})`;
      return {
        q: `Tentukan $f$ jika $f''(x)=${a}\\sqrt x${b ? sg(b) : ''}$, $f'(0)=${d}$, dan $f(0)=${c}$.`,
        parts: [
          { label: r`(a) $f'(x)=$`, fmt: 'expr', dom: [0.1, 4], ans: fp, ansTex: `${c1.t}x^{3/2}${b ? sg(b) + 'x' : ''}${d ? sg(d) : ''}`, pts: 8, tag: 'ivp-constant', fb: `Integralkan, lalu tentukan konstanta dari f′(0) = ${d}.` },
          { label: '(b) f(x) =', fmt: 'expr', dom: [0.1, 4], ans: `(${c2.s})x^(5/2)+(${hb.s})x^2+(${d})x+(${c})`, ansTex: `${c2.t}x^{5/2}${b ? (b < 0 ? '-' : '+') + frac(Math.abs(b), 2).t + 'x^2' : ''}${d ? sg(d) + 'x' : ''}${c ? sg(c) : ''}`, pts: 12, tag: 'ivp-constant',
            wrong: c ? [[`(${c2.s})x^(5/2)+(${hb.s})x^2+(${d})x`, `Konstanta kedua dari f(0) = ${c} belum dimasukkan.`]] : [] },
        ],
        sol: [[`$f'(x)=${c1.t}x^{3/2}${b ? sg(b) + 'x' : ''}${d ? sg(d) : ''}$`, `C₁ = ${d}.`], [`$f(x)=${c2.t}x^{5/2}+\\dots${c ? sg(c) : ''}$`, `C₂ = ${c}.`]],
        verify: [{ k: 'anti', part: 0, f: `${a}sqrt(x)+(${b})`, dom: [0.1, 4] }, { k: 'anti', part: 1, f: fp, dom: [0.1, 4] }, { k: 'at', part: 1, x: 0, expect: c }, { k: 'at', part: 0, x: 0, expect: d }],
      };
    },
  },
  {
    id: 'ur-subst', topic: 'subst', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Integral tentu dengan substitusi dan penggantian batas.',
    q: r`Hitung $\displaystyle\int_0^{2} x\,(x^2+1)^3\,dx$.`,
    parts: [
      { label: '(a) Substitusi yang tepat: u =', fmt: 'expr', ans: 'x^2+1', pts: 4, tag: 'subst-choice' },
      { label: '(b) Batas baru untuk u (bawah, atas):', fmt: 'list', ans: [1, 5], pts: 6, tag: 'subst-bounds', fb: 'Ganti batas dengan u(0) dan u(2); jangan memakai batas x untuk u.' },
      { label: '(c) Nilai integral:', fmt: 'num', ans: 78, pts: 10, tag: 'subst-factor', wrong: [[156, 'du = 2x dx, jadi x dx = du/2.'], [2, 'Batas belum diganti (masih memakai 0 dan 2 untuk u).']] },
    ],
    hints: hints3('Turunan x² + 1 adalah 2x, ada x di luar.', 'x dx = du/2.', '½·[u⁴/4] dari 1 ke 5.'),
    sol: [[r`$u=x^2+1,\ du=2x\,dx$`, 'Substitusi.'], [r`$\frac12\int_1^5u^3\,du=\frac18(625-1)=78$`, 'Batas baru.']],
    verify: [{ k: 'int', part: 2, f: 'x(x^2+1)^3', a: 0, b: 2 }],
    gen: (rnd) => {
      const m = randInt(rnd, 1, 3), k = randInt(rnd, 1, 3), n = randInt(rnd, 1, 3);
      const U = m * m + k;
      const num = U ** (n + 1) - k ** (n + 1), den = 2 * (n + 1);
      const v = frac(num, den);
      const noBound = frac((m ** (n + 1)) - 0, den);
      return {
        q: `Hitung $\\displaystyle\\int_0^{${m}} x\\,(x^2+${k})^{${n}}\\,dx$.`,
        parts: [
          { label: '(a) Substitusi yang tepat: u =', fmt: 'expr', ans: `x^2+${k}`, pts: 4, tag: 'subst-choice' },
          { label: '(b) Batas baru untuk u (bawah, atas):', fmt: 'list', ans: [k, U], pts: 6, tag: 'subst-bounds', fb: `Ganti batas dengan u(0) dan u(${m}).` },
          { label: '(c) Nilai integral:', fmt: 'num', ans: v.s, pts: 10, tag: 'subst-factor', wrong: [[frac(num, n + 1).s, 'du = 2x dx, jadi x dx = du/2.'], ...(noBound.s !== v.s ? [[noBound.s, 'Batas belum diganti (masih memakai batas x untuk u).']] : [])] },
        ],
        sol: [[`$u=x^2+${k},\\ du=2x\\,dx$`, 'Substitusi.'], [`$\\frac12\\int_{${k}}^{${U}}u^{${n}}\\,du=${v.t}$`, 'Batas baru.']],
        verify: [{ k: 'int', part: 2, f: `x(x^2+${k})^${n}`, a: 0, b: m }],
      };
    },
  },
  {
    id: 'ur-ftc', topic: 'ftc', level: 3, cat: 'I', fmt: 'uraian',
    obj: 'Teorema Fundamental Kalkulus I dengan batas atas fungsi.',
    q: r`$F(x)=\displaystyle\int_1^{x^2}\sqrt{t^3+3}\,dt$.`,
    parts: [
      { label: r`(a) $F'(x)=$`, fmt: 'expr', dom: [0.3, 1.5], ans: '2x sqrt(x^6+3)', pts: 10, tag: 'ftc-chain', wrong: [['sqrt(x^6+3)', 'Batas atas x²: kalikan dengan turunannya, 2x.'], ['sqrt(x^3+3)', 'Substitusikan batas atas x² ke integran, lalu kalikan 2x.']] },
      { label: r`(b) $F'(1)=$`, fmt: 'num', ans: 4, pts: 5, tag: 'ftc-eval' },
      { label: '(c) F(1) =', fmt: 'num', ans: 0, pts: 5, tag: 'ftc-equal-bounds', fb: 'Batas bawah dan atas sama-sama 1.' },
    ],
    hints: hints3('d/dx ∫ₐ^{g(x)} f(t) dt = f(g(x))·g′(x).', 'g(x) = x², g′ = 2x.', 'Integral dengan batas sama bernilai 0.'),
    sol: [[r`$F'(x)=\sqrt{x^6+3}\cdot2x$`, 'TFK + rantai.'], [r`$F'(1)=2\cdot2=4$`, 'Substitusi.'], ['F(1) = 0', 'Batas sama.']],
    verify: [{ k: 'ftc', part: 0, g: 'sqrt(x^3+3)', lo: 1, up: 'x^2', dom: [0.3, 1.5] }],
    gen: (rnd) => {
      const a = pick(rnd, [3, 8, 15, 24]);
      const v = Math.sqrt(1 + a);
      return {
        q: `$F(x)=\\displaystyle\\int_1^{x^2}\\sqrt{t^3+${a}}\\,dt$.`,
        parts: [
          { label: r`(a) $F'(x)=$`, fmt: 'expr', dom: [0.3, 1.5], ans: `2x sqrt(x^6+${a})`, pts: 10, tag: 'ftc-chain', wrong: [[`sqrt(x^6+${a})`, 'Batas atas x²: kalikan dengan turunannya, 2x.'], [`sqrt(x^3+${a})`, 'Substitusikan batas atas x² ke integran, lalu kalikan 2x.']] },
          { label: r`(b) $F'(1)=$`, fmt: 'num', ans: 2 * v, pts: 5, tag: 'ftc-eval' },
          { label: '(c) F(1) =', fmt: 'num', ans: 0, pts: 5, tag: 'ftc-equal-bounds', fb: 'Batas bawah dan atas sama-sama 1.' },
        ],
        sol: [[`$F'(x)=\\sqrt{x^6+${a}}\\cdot2x$`, 'TFK + rantai.'], [`$F'(1)=2\\sqrt{${1 + a}}=${2 * v}$`, 'Substitusi.'], ['F(1) = 0', 'Batas sama.']],
        verify: [{ k: 'ftc', part: 0, g: `sqrt(x^3+${a})`, lo: 1, up: 'x^2', dom: [0.3, 1.5] }],
      };
    },
  },
  {
    id: 'ur-riemann', topic: 'riemann', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Jumlah Riemann titik kanan dan perbandingannya dengan nilai eksak.',
    q: r`Untuk $f(x)=x^2$ pada $[0,3]$ dengan $n=3$ subselang sama lebar:`,
    parts: [
      { label: '(a) Δx =', fmt: 'num', ans: 1, pts: 4, tag: 'riemann-dx' },
      { label: '(b) Jumlah Riemann titik kanan R₃ =', fmt: 'num', ans: 14, pts: 8, tag: 'riemann-endpoint', wrong: [[5, 'Itu titik kiri (0, 1, 2). Titik kanan: 1, 2, 3.']] },
      { label: '(c) Nilai eksak integralnya:', fmt: 'num', ans: 9, pts: 8, tag: 'riemann-exact' },
    ],
    hints: hints3('Δx = (b − a)/n.', 'Titik kanan: xᵢ = a + iΔx, i = 1..n.', '∫₀³ x² dx = 9.'),
    sol: [[r`$\Delta x=1$`, 'Lebar.'], [r`$R_3=(1+4+9)\cdot1=14$`, 'Titik kanan (melebihi karena f naik).'], [r`$\int_0^3x^2dx=9$`, 'TFK.']],
    verify: [{ k: 'int', part: 2, f: 'x^2', a: 0, b: 3 }],
    gen: (rnd) => {
      const b = randInt(rnd, 2, 4), n = pick(rnd, [2, 4]);
      const dx = frac(b, n);
      let R = 0, Lf = 0;
      for (let i = 1; i <= n; i++) R += ((i * b) / n) ** 2 * (b / n);
      for (let i = 0; i < n; i++) Lf += ((i * b) / n) ** 2 * (b / n);
      const Rn = frac(Math.round(R * n ** 3), n ** 3), Ln = frac(Math.round(Lf * n ** 3), n ** 3);
      return {
        q: `Untuk $f(x)=x^2$ pada $[0,${b}]$ dengan $n=${n}$ subselang sama lebar:`,
        parts: [
          { label: '(a) Δx =', fmt: 'num', ans: dx.s, pts: 4, tag: 'riemann-dx' },
          { label: `(b) Jumlah Riemann titik kanan R${n === 2 ? '₂' : '₄'} =`, fmt: 'num', ans: Rn.s, pts: 8, tag: 'riemann-endpoint', wrong: [[Ln.s, `Itu titik kiri. Titik kanan dimulai dari x₁ = ${dx.s}.`]] },
          { label: '(c) Nilai eksak integralnya:', fmt: 'num', ans: frac(b ** 3, 3).s, pts: 8, tag: 'riemann-exact' },
        ],
        sol: [[`$\\Delta x=${dx.t}$`, 'Lebar.'], [`$R_${n}=${Rn.t}$`, 'Titik kanan.'], [`$\\int_0^{${b}}x^2dx=${frac(b ** 3, 3).t}$`, 'TFK.']],
        verify: [{ k: 'int', part: 2, f: 'x^2', a: 0, b }, { k: 'eval', part: 1, e: `(${b}/${n})*(${[...Array(n)].map((_, i) => `((${i + 1})*${b}/${n})^2`).join('+')})` }],
      };
    },
  },
  // ================= Minggu 13–14: Aplikasi Integral =================
  {
    id: 'ur-between', topic: 'between', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Luas daerah antara parabola dan garis.',
    q: r`Hitung luas daerah yang dibatasi $y=x^2$ dan $y=4x$.`,
    parts: [
      { label: '(a) Absis titik potong:', fmt: 'list', ans: [0, 4], pts: 5, tag: 'area-intersect' },
      { label: '(b) Integran yang benar pada [0, 4]:', fmt: 'mc', ans: 0, pts: 5, tag: 'area-topbottom', choices: [r`$4x-x^2$`, r`$x^2-4x$`, r`$x^2+4x$`, r`$(4x-x^2)^2$`], wrong: [[1, 'Atas dikurangi bawah: di antara 0 dan 4, garis berada di atas parabola.']] },
      { label: '(c) Luas:', fmt: 'num', ans: '32/3', pts: 10, tag: 'area-value', wrong: [['-32/3', 'Luas positif: urutan atas − bawah tertukar.']] },
    ],
    hints: hints3('x² = 4x.', 'Uji x = 1: garis 4, parabola 1.', '∫₀⁴(4x − x²)dx.'),
    sol: [[r`$x=0,4$`, 'Titik potong.'], [r`$\int_0^4(4x-x^2)dx=32-\frac{64}{3}=\frac{32}3$`, 'Atas − bawah.']],
    verify: [{ k: 'roots', part: 0, f: 'x^2-4x', lo: -1.5, hi: 9, expect: [0, 4] }, { k: 'int', part: 2, f: '4x-x^2', a: 0, b: 4 }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 6);
      const A = frac(a ** 3, 6);
      return {
        q: `Hitung luas daerah yang dibatasi $y=x^2$ dan $y=${a === 1 ? '' : a}x$.`,
        parts: [
          { label: '(a) Absis titik potong:', fmt: 'list', ans: [0, a], pts: 5, tag: 'area-intersect' },
          { label: `(b) Integran yang benar pada [0, ${a}]:`, fmt: 'mc', ans: 0, pts: 5, tag: 'area-topbottom', choices: [`$${a === 1 ? '' : a}x-x^2$`, `$x^2-${a === 1 ? '' : a}x$`, `$x^2+${a === 1 ? '' : a}x$`, `$(${a === 1 ? '' : a}x-x^2)^2$`], wrong: [[1, 'Atas dikurangi bawah: di antara titik potong, garis berada di atas parabola.']] },
          { label: '(c) Luas:', fmt: 'num', ans: A.s, pts: 10, tag: 'area-value', wrong: [[`-${A.s}`, 'Luas positif: urutan atas − bawah tertukar.']] },
        ],
        sol: [[`$x=0,${a}$`, 'Titik potong.'], [`$\\int_0^{${a}}(${a}x-x^2)dx=${A.t}$`, 'Atas − bawah.']],
        verify: [{ k: 'roots', part: 0, f: `x^2-${a}x`, lo: -1.5, hi: a + 3, expect: [0, a] }, { k: 'int', part: 2, f: `${a}x-x^2`, a: 0, b: a }],
      };
    },
  },
  {
    id: 'ur-washer', topic: 'disk', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Volume benda putar metode cincin: jari-jari luar dan dalam.',
    q: r`Daerah antara $y=2x$ dan $y=x^2$ diputar mengelilingi sumbu-x.`,
    parts: [
      { label: '(a) Jari-jari luar R(x) =', fmt: 'expr', ans: '2x', pts: 4, tag: 'washer-outer' },
      { label: '(b) Jari-jari dalam r(x) =', fmt: 'expr', ans: 'x^2', pts: 4, tag: 'washer-inner' },
      { label: '(c) Volume:', fmt: 'num', ans: '64pi/15', pts: 12, tag: 'washer-square',
        wrong: [['16pi/15', 'Rumus cincin: π(R² − r²), bukan π(R − r)².'], ['64/15', 'Jangan lupa faktor π.']] },
    ],
    hints: hints3('Titik potong x = 0 dan x = 2.', 'Garis di atas parabola: R = 2x, r = x².', 'V = π∫₀²(4x² − x⁴)dx.'),
    sol: [[r`$R=2x,\ r=x^2$`, 'Luar/dalam.'], [r`$V=\pi\int_0^2(4x^2-x^4)dx=\pi\left(\frac{32}3-\frac{32}5\right)=\frac{64\pi}{15}$`, 'Metode cincin.']],
    verify: [{ k: 'int', part: 2, f: 'pi(4x^2-x^4)', a: 0, b: 2 }],
    gen: (rnd) => {
      const k = randInt(rnd, 1, 3);
      const V = frac(2 * k ** 5, 15), Vbad = frac(k ** 5, 30);
      return {
        q: `Daerah antara $y=${k === 1 ? '' : k}x$ dan $y=x^2$ diputar mengelilingi sumbu-x.`,
        parts: [
          { label: '(a) Jari-jari luar R(x) =', fmt: 'expr', ans: `${k}x`, pts: 4, tag: 'washer-outer' },
          { label: '(b) Jari-jari dalam r(x) =', fmt: 'expr', ans: 'x^2', pts: 4, tag: 'washer-inner' },
          { label: '(c) Volume:', fmt: 'num', ans: `${V.s}*pi`, pts: 12, tag: 'washer-square',
            wrong: [[`${Vbad.s}*pi`, 'Rumus cincin: π(R² − r²), bukan π(R − r)².'], [V.s, 'Jangan lupa faktor π.']] },
        ],
        sol: [[`$R=${k === 1 ? '' : k}x,\\ r=x^2$`, 'Luar/dalam.'], [`$V=\\pi\\int_0^{${k}}(${k * k}x^2-x^4)dx=${V.t}\\pi$`, 'Metode cincin.']],
        verify: [{ k: 'int', part: 2, f: `pi(${k * k}x^2-x^4)`, a: 0, b: k }],
      };
    },
  },
  {
    id: 'ur-disk', topic: 'disk', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Volume benda putar metode cakram untuk parabola terbalik.',
    q: r`Daerah di bawah $y=3x-x^2$ dan di atas sumbu-x diputar mengelilingi sumbu-x.`,
    parts: [
      { label: '(a) Batas integrasi (pisahkan koma):', fmt: 'list', ans: [0, 3], pts: 5, tag: 'disk-bounds' },
      { label: '(b) Jari-jari cakram R(x) =', fmt: 'expr', ans: '3x-x^2', pts: 5, tag: 'disk-radius' },
      { label: '(c) Volume:', fmt: 'num', ans: '81pi/10', pts: 10, tag: 'disk-square', wrong: [['9pi/2', 'Volume cakram memakai R², bukan R.']] },
    ],
    hints: hints3('Titik potong dengan sumbu-x.', 'R = tinggi kurva.', 'V = π∫(3x − x²)²dx.'),
    sol: [[r`$[0,3]$`, 'Akar.'], [r`$V=\pi\int_0^3(3x-x^2)^2dx=\frac{81\pi}{10}$`, 'Cakram.']],
    verify: [{ k: 'int', part: 2, f: 'pi(3x-x^2)^2', a: 0, b: 3 }],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 4);
      const V = frac(a ** 5, 30), bad = frac(a ** 3, 6);
      return {
        q: `Daerah di bawah $y=${a === 1 ? '' : a}x-x^2$ dan di atas sumbu-x diputar mengelilingi sumbu-x.`,
        parts: [
          { label: '(a) Batas integrasi (pisahkan koma):', fmt: 'list', ans: [0, a], pts: 5, tag: 'disk-bounds' },
          { label: '(b) Jari-jari cakram R(x) =', fmt: 'expr', ans: `${a}x-x^2`, pts: 5, tag: 'disk-radius' },
          { label: '(c) Volume:', fmt: 'num', ans: `${V.s}*pi`, pts: 10, tag: 'disk-square', wrong: [[`${bad.s}*pi`, 'Volume cakram memakai R², bukan R.']] },
        ],
        sol: [[`$[0,${a}]$`, 'Akar.'], [`$V=\\pi\\int_0^{${a}}(${a}x-x^2)^2dx=${V.t}\\pi$`, 'Cakram.']],
        verify: [{ k: 'int', part: 2, f: `pi(${a}x-x^2)^2`, a: 0, b: a }],
      };
    },
  },
  {
    id: 'ur-arc', topic: 'arc', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Panjang busur kurva berpangkat 3/2.',
    q: r`Panjang busur $y=\tfrac23x^{3/2}$ dari $x=0$ sampai $x=3$.`,
    parts: [
      { label: "(a) y′ =", fmt: 'expr', dom: [0.1, 3], ans: 'sqrt(x)', pts: 5, tag: 'arc-deriv' },
      { label: '(b) Integran panjang busur:', fmt: 'expr', dom: [0.1, 3], ans: 'sqrt(1+x)', pts: 5, tag: 'arc-formula', wrong: [['1+x', 'Integran adalah akar dari 1 + (y′)².'], ['sqrt(1+sqrt(x))', 'Kuadratkan y′ dulu: (√x)² = x.']] },
      { label: '(c) Panjang busur:', fmt: 'num', ans: '14/3', pts: 10, tag: 'arc-value' },
    ],
    hints: hints3('L = ∫√(1 + (y′)²)dx.', 'y′ = √x ⇒ (y′)² = x.', '∫₀³√(1 + x)dx = (2/3)(8 − 1).'),
    sol: [[r`$y'=\sqrt x$`, 'Turunan.'], [r`$L=\int_0^3\sqrt{1+x}\,dx=\frac23(8-1)=\frac{14}3$`, 'Rumus busur.']],
    verify: [{ k: 'deriv', part: 0, f: '2/3 x^(3/2)', dom: [0.1, 3] }, { k: 'int', part: 2, f: 'sqrt(1+(2/3*1.5*sqrt(x))^2)', a: 0, b: 3 }],
    gen: (rnd) => {
      const s = randInt(rnd, 2, 4), b = s * s - 1;
      const L = frac(2 * (s ** 3 - 1), 3);
      return {
        q: `Panjang busur $y=\\tfrac23x^{3/2}$ dari $x=0$ sampai $x=${b}$.`,
        parts: [
          { label: '(a) y′ =', fmt: 'expr', dom: [0.1, b], ans: 'sqrt(x)', pts: 5, tag: 'arc-deriv' },
          { label: '(b) Integran panjang busur:', fmt: 'expr', dom: [0.1, b], ans: 'sqrt(1+x)', pts: 5, tag: 'arc-formula', wrong: [['1+x', 'Integran adalah akar dari 1 + (y′)².'], ['sqrt(1+sqrt(x))', 'Kuadratkan y′ dulu: (√x)² = x.']] },
          { label: '(c) Panjang busur:', fmt: 'num', ans: L.s, pts: 10, tag: 'arc-value' },
        ],
        sol: [[r`$y'=\sqrt x$`, 'Turunan.'], [`$L=\\int_0^{${b}}\\sqrt{1+x}\\,dx=\\frac23(${s ** 3}-1)=${L.t}$`, 'Rumus busur.']],
        verify: [{ k: 'deriv', part: 0, f: '2/3 x^(3/2)', dom: [0.1, b] }, { k: 'int', part: 2, f: 'sqrt(1+x)', a: 0, b }],
      };
    },
  },
  {
    id: 'ur-surface', topic: 'surface', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Luas permukaan benda putar y = √x terhadap sumbu-x.',
    q: r`Kurva $y=\sqrt x$, $0\le x\le2$, diputar mengelilingi sumbu-x.`,
    parts: [
      { label: '(a) y′ =', fmt: 'expr', dom: [0.2, 2], ans: '1/(2sqrt(x))', pts: 4, tag: 'surface-deriv' },
      { label: r`(b) Integran $2\pi y\sqrt{1+(y\prime)^2}$ disederhanakan:`, fmt: 'expr', dom: [0.2, 2], ans: '2pi sqrt(x + 1/4)', pts: 6, tag: 'surface-formula', wrong: [['2pi sqrt(x)', 'Faktor √(1 + (y′)²) tidak boleh dihilangkan.']] },
      { label: '(c) Luas permukaan:', fmt: 'num', ans: '13pi/3', pts: 10, tag: 'surface-value' },
    ],
    hints: hints3('S = ∫2πy√(1 + (y′)²)dx.', '√x·√(1 + 1/(4x)) = √(x + 1/4).', '2π·(2/3)[(9/4)^{3/2} − (1/4)^{3/2}].'),
    sol: [[r`$2\pi\sqrt{x+\tfrac14}$`, 'Sederhanakan.'], [r`$S=\frac\pi6\left(27-1\right)=\frac{13\pi}{3}$`, 'Integral.']],
    verify: [{ k: 'deriv', part: 0, f: 'sqrt(x)', dom: [0.2, 2] }, { k: 'int', part: 2, f: '2pi sqrt(x) sqrt(1+1/(4x))', a: 1e-9, b: 2 }],
    gen: (rnd) => {
      const s = pick(rnd, [3, 5, 7]), b = (s * s - 1) / 4;
      const S = frac(s ** 3 - 1, 6);
      return {
        q: `Kurva $y=\\sqrt x$, $0\\le x\\le${b}$, diputar mengelilingi sumbu-x.`,
        parts: [
          { label: '(a) y′ =', fmt: 'expr', dom: [0.2, b], ans: '1/(2sqrt(x))', pts: 4, tag: 'surface-deriv' },
          { label: r`(b) Integran $2\pi y\sqrt{1+(y\prime)^2}$ disederhanakan:`, fmt: 'expr', dom: [0.2, b], ans: '2pi sqrt(x + 1/4)', pts: 6, tag: 'surface-formula', wrong: [['2pi sqrt(x)', 'Faktor √(1 + (y′)²) tidak boleh dihilangkan.']] },
          { label: '(c) Luas permukaan:', fmt: 'num', ans: `${S.s}*pi`, pts: 10, tag: 'surface-value' },
        ],
        sol: [[r`$2\pi\sqrt{x+\tfrac14}$`, 'Sederhanakan.'], [`$S=\\frac\\pi6\\left(${s ** 3}-1\\right)=${S.t}\\pi$`, 'Integral.']],
        verify: [{ k: 'deriv', part: 0, f: 'sqrt(x)', dom: [0.2, b] }, { k: 'int', part: 2, f: '2pi sqrt(x) sqrt(1+1/(4x))', a: 1e-9, b }],
      };
    },
  },
  // ================= Minggu 15: Matriks =================
  {
    id: 'ur-spl', topic: 'spl', level: 3, cat: 'D', fmt: 'uraian',
    obj: 'Sistem persamaan linear 3 variabel dengan aturan Cramer.',
    q: r`Selesaikan $\begin{cases}x+y+z=6\\2x-y+z=3\\x+2y-z=2\end{cases}$ dengan aturan Cramer.`,
    parts: [
      { label: '(a) det A =', fmt: 'num', ans: 7, pts: 6, tag: 'det-cofactor', wrong: [[-7, 'Periksa tanda kofaktor (+ − +).']] },
      { label: '(b) x =', fmt: 'num', ans: 1, pts: 5, tag: 'cramer' },
      { label: '(c) y =', fmt: 'num', ans: 2, pts: 5, tag: 'cramer' },
      { label: '(d) z =', fmt: 'num', ans: 3, pts: 4, tag: 'cramer' },
    ],
    hints: hints3('Ekspansi kofaktor baris pertama.', 'x = det Aₓ / det A (kolom x diganti ruas kanan).', 'Cek hasil ke ketiga persamaan.'),
    sol: [[r`$\det A=7$`, 'Kofaktor.'], [r`$x=\frac{7}{7},\ y=\frac{14}{7},\ z=\frac{21}{7}$`, 'Cramer.']],
    verify: [{ k: 'linsys', A: [[1, 1, 1], [2, -1, 1], [1, 2, -1]], b: [6, 3, 2] }],
    gen: (rnd) => {
      let A, det;
      for (let t = 0; t < 50; t++) {
        A = [0, 1, 2].map(() => [0, 1, 2].map(() => randInt(rnd, -3, 3)));
        det = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
        if (det !== 0 && Math.abs(det) <= 30) break;
      }
      if (!det) return {};
      const sol = [randInt(rnd, -3, 4), randInt(rnd, -3, 4), randInt(rnd, -3, 4)];
      const b = A.map((row) => row.reduce((s, a, j) => s + a * sol[j], 0));
      const eq = (row, bi) => `${poly([[row[0], 'x'], [row[1], 'y'], [row[2], 'z']])}=${bi}`;
      return {
        q: `Selesaikan $\\begin{cases}${A.map((row, i) => eq(row, b[i])).join('\\\\')}\\end{cases}$ dengan aturan Cramer.`,
        parts: [
          { label: '(a) det A =', fmt: 'num', ans: det, pts: 6, tag: 'det-cofactor', wrong: [[-det, 'Periksa tanda kofaktor (+ − +).']] },
          { label: '(b) x =', fmt: 'num', ans: sol[0], pts: 5, tag: 'cramer' },
          { label: '(c) y =', fmt: 'num', ans: sol[1], pts: 5, tag: 'cramer' },
          { label: '(d) z =', fmt: 'num', ans: sol[2], pts: 4, tag: 'cramer' },
        ],
        sol: [[`$\\det A=${det}$`, 'Kofaktor.'], [`$x=${sol[0]},\\ y=${sol[1]},\\ z=${sol[2]}$`, 'Cramer: det Aᵢ / det A.']],
        verify: [{ k: 'linsys', A, b }],
      };
    },
  },
];
