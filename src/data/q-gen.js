// Soal pendek bergenerator untuk topik yang sebelumnya belum punya variasi angka.
// Tujuannya agar setiap topik bisa dilatih ulang tanpa menghafal angka; semua kunci diverifikasi
// secara numerik di tests/bank.test.mjs untuk 30 benih acak.
import { randInt, pick } from '../math/numeric.js';
import { frac, poly } from './q-uraian.js';

const r = String.raw;
const sg = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);

export const Q_GEN = [
  {
    id: 'gen-conic', topic: 'conic', level: 2, cat: 'C', fmt: 'list',
    obj: 'Puncak parabola dengan melengkapkan kuadrat.',
    q: r`Koordinat puncak parabola $y=x^2-4x+7$ (tulis x, y):`,
    ans: [2, 3], ansText: '(2, 3)',
    hints: ['Lengkapkan kuadrat.', 'x² − 4x = (x − 2)² − 4.', 'y = (x − 2)² + 3.'],
    sol: [[r`$y=(x-2)^2+3$`, 'Puncak (2, 3).']],
    verify: { k: 'vertex', f: 'x^2-4x+7' },
    gen: (rnd) => {
      const h = randInt(rnd, -4, 4), k = randInt(rnd, -5, 6);
      const b = -2 * h, c = h * h + k;
      return {
        q: `Koordinat puncak parabola $y=${poly([[1, 'x^2'], [b, 'x'], [c, '']])}$ (tulis x, y):`,
        ans: [h, k], ansText: `(${h}, ${k})`,
        sol: [[`$y=(x${sg(-h)})^2${k ? sg(k) : ''}$`, `Puncak (${h}, ${k}).`]],
        verify: { k: 'vertex', f: `x^2+(${b})x+(${c})` },
      };
    },
  },
  {
    id: 'gen-trig', topic: 'trig', level: 1, cat: 'C', fmt: 'num',
    obj: 'Periode fungsi sinus/kosinus yang diregangkan.',
    q: r`Periode $f(x)=3\sin(2x)$ adalah…`, ans: 'pi', wrong: [['2pi', 'Koefisien di dalam sinus memampatkan grafik: periode 2π/2.'], ['4pi', 'Bagi 2π dengan koefisien, jangan kalikan.']],
    hints: ['Periode sin(kx) = 2π/|k|.', 'Amplitudo 3 tidak memengaruhi periode.', '2π/2 = π.'],
    sol: [[r`$T=\frac{2\pi}{2}=\pi$`, 'Amplitudo tidak berpengaruh.']],
    gen: (rnd) => {
      const [num, den] = pick(rnd, [[2, 1], [3, 1], [4, 1], [6, 1], [1, 2], [1, 3], [3, 2]]);
      const A = randInt(rnd, 2, 5), fn = pick(rnd, ['sin', 'cos']);
      const kv = num / den, T = frac(2 * den, num);
      const kt = den === 1 ? `${num}` : `\\tfrac{${num}}{${den}}`;
      return {
        q: `Periode $f(x)=${A}\\${fn}(${kt}x)$ adalah…`, ans: `${T.s}*pi`,
        wrong: [[`${2 * kv}*pi`, 'Bagi 2π dengan koefisien, jangan kalikan.'], ...(kv !== 1 ? [['2pi', 'Koefisien di dalam fungsi mengubah periode.']] : [])],
        sol: [[`$T=\\frac{2\\pi}{${kt}}=${T.t}\\pi$`, 'Amplitudo tidak berpengaruh.']],
        verify: { k: 'eval', e: `2*pi/(${kv})` },
      };
    },
  },
  {
    id: 'gen-limconcept', topic: 'limconcept', level: 2, cat: 'B', fmt: 'num',
    obj: 'Limit kiri dari fungsi sepotong-sepotong.',
    q: r`$f(x)=\begin{cases}2x+1,&x<3\\ x^2-4,&x\ge3\end{cases}$. Nilai $\lim_{x\to3^-}f(x)$ adalah…`, ans: 7,
    wrong: [[5, 'Limit kiri memakai rumus untuk x < 3, yaitu 2x + 1.']],
    hints: ['x → 3⁻ berarti mendekat dari kiri.', 'Pakai cabang x < 3.', '2(3) + 1.'],
    sol: [[r`$\lim_{x\to3^-}(2x+1)=7$`, 'Cabang kiri.']],
    gen: (rnd) => {
      const c = randInt(rnd, -2, 4), a = randInt(rnd, -3, 4) || 2, b = randInt(rnd, -5, 5), d = randInt(rnd, -6, 6);
      const L = a * c + b, R = c * c + d;
      const side = rnd() < 0.5 ? '-' : '+';
      const ans = side === '-' ? L : R, other = side === '-' ? R : L;
      return {
        q: `$f(x)=\\begin{cases}${poly([[a, 'x'], [b, '']])},&x<${c}\\\\ ${poly([[1, 'x^2'], [d, '']])},&x\\ge${c}\\end{cases}$. Nilai $\\lim_{x\\to${c}^${side}}f(x)$ adalah…`,
        ans, wrong: other !== ans ? [[other, `Limit ${side === '-' ? 'kiri' : 'kanan'} memakai cabang ${side === '-' ? `x < ${c}` : `x ≥ ${c}`}.`]] : [],
        sol: [[`$\\lim_{x\\to${c}^${side}}f(x)=${ans}$`, `Cabang ${side === '-' ? 'kiri' : 'kanan'}.`]],
        verify: { k: 'eval', e: side === '-' ? `${a}*(${c})+(${b})` : `(${c})^2+(${d})` },
      };
    },
  },
  {
    id: 'gen-tangent', topic: 'tangent', level: 1, cat: 'C', fmt: 'num',
    obj: 'Laju perubahan rata-rata pada selang.',
    q: r`Laju perubahan rata-rata $f(x)=x^2+1$ pada $[1,4]$ adalah…`, ans: 5,
    wrong: [[15, 'Bagi selisih nilai fungsi dengan panjang selang (4 − 1).']],
    hints: ['(f(b) − f(a))/(b − a).', 'f(4) = 17, f(1) = 2.', '15/3.'],
    sol: [[r`$\frac{17-2}{3}=5$`, 'Gradien garis potong.']],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 3), c = randInt(rnd, -4, 4), p = randInt(rnd, -2, 2), q = p + randInt(rnd, 1, 4);
      const f = (x) => a * x * x + c;
      const v = frac(f(q) - f(p), q - p);
      return {
        q: `Laju perubahan rata-rata $f(x)=${poly([[a, 'x^2'], [c, '']])}$ pada $[${p},${q}]$ adalah…`, ans: v.s,
        wrong: q - p !== 1 && f(q) - f(p) !== 0 ? [[f(q) - f(p), `Bagi selisih nilai fungsi dengan panjang selang (${q - p}).`]] : [],
        sol: [[`$\\frac{f(${q})-f(${p})}{${q}-(${p})}=${v.t}$`, 'Gradien garis potong.']],
        verify: { k: 'eval', e: `(${f(q)}-(${f(p)}))/(${q - p})` },
      };
    },
  },
  {
    id: 'gen-implicit', topic: 'implicit', level: 2, cat: 'C', fmt: 'num',
    obj: 'Gradien garis singgung lingkaran lewat turunan implisit.',
    q: r`Gradien garis singgung $x^2+y^2=25$ di titik $(3,4)$ adalah…`, ans: '-3/4',
    wrong: [['3/4', "Dari 2x + 2yy′ = 0 diperoleh y′ = −x/y."], ['-4/3', 'y′ = −x/y, bukan −y/x.']],
    hints: ['Turunkan kedua ruas terhadap x.', "2x + 2y·y′ = 0.", "y′ = −x/y."],
    sol: [[r`$y'=-\frac xy=-\frac34$`, 'Turunan implisit.']],
    gen: (rnd) => {
      const [p, q] = pick(rnd, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [1, 1, null], [2, 1, null], [1, 2, null]]);
      const sx = pick(rnd, [1, -1]), sy = pick(rnd, [1, -1]);
      const x0 = sx * p, y0 = sy * q, rr = p * p + q * q;
      const m = frac(-x0, y0);
      return {
        q: `Gradien garis singgung $x^2+y^2=${rr}$ di titik $(${x0},${y0})$ adalah…`, ans: m.s,
        wrong: [[frac(x0, y0).s, "Dari 2x + 2yy′ = 0 diperoleh y′ = −x/y."], ...(Math.abs(x0) !== Math.abs(y0) ? [[frac(-y0, x0).s, 'y′ = −x/y, bukan −y/x.']] : [])],
        sol: [[`$y'=-\\frac xy=${m.t}$`, 'Turunan implisit.']],
        verify: { k: 'implicit', F: `x^2+y^2-${rr}`, x0, y0 },
      };
    },
  },
  {
    id: 'gen-mono', topic: 'mono', level: 2, cat: 'D', fmt: 'list',
    obj: 'Selang turun fungsi kubik dari tanda turunan.',
    q: r`$f(x)=x^3-6x^2+5$ turun pada selang $(p,q)$. Tuliskan p, q:`, ans: [0, 4],
    hints: ["f′(x) = 3x² − 12x.", "f′ = 3x(x − 4).", 'f′ < 0 di antara akar-akarnya.'],
    sol: [[r`$f'(x)=3x(x-4)<0 \iff 0<x<4$`, 'Uji tanda.']],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 4), c = randInt(rnd, -5, 9), s = pick(rnd, [1, -1]);
      // f = x^3 - 3·a·s... gunakan akar 0 dan 2a·s
      const t = 2 * a * s;
      const B = -1.5 * t; // f' = 3x^2 + 2Bx = 3x(x - t) ⇒ 2B = -3t
      if (!Number.isInteger(B)) return {};
      const lo = Math.min(0, t), hi = Math.max(0, t);
      return {
        q: `$f(x)=${poly([[1, 'x^3'], [B, 'x^2'], [c, '']])}$ turun pada selang $(p,q)$. Tuliskan p, q:`, ans: [lo, hi],
        sol: [[`$f'(x)=3x(x${sg(-t)})<0 \\iff ${lo}<x<${hi}$`, 'Uji tanda.']],
        verify: { k: 'roots', f: `3x^2+${2 * B}x`, lo: -9.7, hi: 9.3, expect: [lo, hi] },
      };
    },
  },
  {
    id: 'gen-surface', topic: 'surface', level: 2, cat: 'C', fmt: 'num',
    obj: 'Luas permukaan kerucut sebagai benda putar garis.',
    q: r`Garis $y=\tfrac34x$, $0\le x\le4$, diputar mengelilingi sumbu-x. Luas permukaannya…`, ans: '15pi',
    wrong: [['12pi', 'Faktor √(1 + (y′)²) = 5/4 tidak boleh dilupakan.']],
    hints: ["S = ∫2πy√(1 + (y′)²)dx.", "y′ = 3/4 ⇒ √(1 + 9/16) = 5/4.", "2π·(5/4)·(3/4)∫₀⁴x dx."],
    sol: [[r`$S=2\pi\cdot\frac54\cdot\frac34\cdot\frac{16}{2}=15\pi$`, 'Sama dengan πrs kerucut (r = 3, s = 5).']],
    verify: { k: 'int', f: '2pi*(3/4)x*sqrt(1+9/16)', a: 0, b: 4 },
    gen: (rnd) => {
      const [m1, m2, h] = pick(rnd, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10]]);
      const k = randInt(rnd, 1, 3), L = m2 * k; // y = (m1/m2) x, 0..L ⇒ r = m1 k, s = h k
      const S = m1 * k * h * k;
      return {
        q: `Garis $y=\\tfrac{${m1}}{${m2}}x$, $0\\le x\\le${L}$, diputar mengelilingi sumbu-x. Luas permukaannya…`, ans: `${S}pi`,
        wrong: [[`${m1 * k * m2 * k}pi`, `Faktor √(1 + (y′)²) = ${h}/${m2} tidak boleh dilupakan.`]],
        sol: [[`$S=\\pi r s=\\pi(${m1 * k})(${h * k})=${S}\\pi$`, 'Kerucut: r = jari-jari alas, s = garis pelukis.']],
        verify: { k: 'int', f: `2pi*(${m1}/${m2})x*sqrt(1+(${m1}/${m2})^2)`, a: 0, b: L },
      };
    },
  },
  {
    id: 'gen-matop', topic: 'matop', level: 1, cat: 'C', fmt: 'num',
    obj: 'Satu entri hasil kali matriks: baris kali kolom.',
    q: r`$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B=\begin{pmatrix}5&6\\7&8\end{pmatrix}$. Entri baris 1 kolom 2 dari $AB$ adalah…`, ans: 22,
    wrong: [[12, 'Bukan perkalian entri per entri: baris 1 A dikali kolom 2 B.'], [19, 'Itu kolom 1. Kolom 2 B adalah (6, 8).']],
    hints: ['(AB)ᵢⱼ = baris i dari A · kolom j dari B.', 'Baris 1 A = (1, 2), kolom 2 B = (6, 8).', '1·6 + 2·8.'],
    sol: [[r`$1\cdot6+2\cdot8=22$`, 'Baris × kolom.']],
    gen: (rnd) => {
      const A = [0, 1].map(() => [0, 1].map(() => randInt(rnd, -3, 5))), B = [0, 1].map(() => [0, 1].map(() => randInt(rnd, -3, 5)));
      const i = randInt(rnd, 0, 1), j = randInt(rnd, 0, 1);
      const v = A[i][0] * B[0][j] + A[i][1] * B[1][j];
      const naive = A[i][j] * B[i][j];
      const m = (M) => `\\begin{pmatrix}${M[0][0]}&${M[0][1]}\\\\${M[1][0]}&${M[1][1]}\\end{pmatrix}`;
      return {
        q: `$A=${m(A)}$, $B=${m(B)}$. Entri baris ${i + 1} kolom ${j + 1} dari $AB$ adalah…`, ans: v,
        wrong: naive !== v ? [[naive, `Bukan perkalian entri per entri: baris ${i + 1} A dikali kolom ${j + 1} B.`]] : [],
        sol: [[`$${A[i][0]}\\cdot${B[0][j] < 0 ? `(${B[0][j]})` : B[0][j]}+${A[i][1]}\\cdot${B[1][j] < 0 ? `(${B[1][j]})` : B[1][j]}=${v}$`, 'Baris × kolom.']],
        verify: { k: 'eval', e: `(${A[i][0]})*(${B[0][j]})+(${A[i][1]})*(${B[1][j]})` },
      };
    },
  },
  {
    id: 'gen-obe', topic: 'obe', level: 1, cat: 'C', fmt: 'num',
    obj: 'Memilih pengali operasi baris elementer untuk membuat nol di bawah pivot.',
    q: r`Pada $\left(\begin{array}{cc|c}2&1&5\\6&4&9\end{array}\right)$, operasi $R_2\leftarrow R_2-kR_1$ membuat entri (2,1) nol jika $k=$`, ans: 3,
    wrong: [['1/3', 'k = entri yang ingin dinolkan dibagi pivot: 6/2.']],
    hints: ['Entri (2,1) baru = 6 − k·2.', 'Atur menjadi 0.', 'k = 6/2.'],
    sol: [[r`$6-2k=0\Rightarrow k=3$`, 'Pengali = entri/pivot.']],
    gen: (rnd) => {
      const p = pick(rnd, [1, 2, 3, 4, -2]), k = pick(rnd, [-3, -2, 2, 3, 4, '1/2', '3/2']);
      const kv = typeof k === 'string' ? Number(k.split('/')[0]) / Number(k.split('/')[1]) : k;
      const e = p * kv;
      if (!Number.isInteger(e)) return {};
      const b = randInt(rnd, -4, 5), c = randInt(rnd, -5, 9), d = randInt(rnd, -4, 6), f = randInt(rnd, -5, 9);
      return {
        q: `Pada $\\left(\\begin{array}{cc|c}${p}&${b}&${c}\\\\${e}&${d}&${f}\\end{array}\\right)$, operasi $R_2\\leftarrow R_2-kR_1$ membuat entri (2,1) nol jika $k=$`,
        ans: k, wrong: Math.abs(kv) !== 1 ? [[frac(p, e).s, `k = entri yang ingin dinolkan dibagi pivot: ${e}/${p}.`]] : [],
        sol: [[`$${e}-(${p})k=0\\Rightarrow k=${frac(e, p).t}$`, 'Pengali = entri/pivot.']],
        verify: { k: 'eval', e: `${e}/(${p})` },
      };
    },
  },
  {
    id: 'gen-spl', topic: 'spl', level: 2, cat: 'C', fmt: 'multi',
    obj: 'Menyelesaikan SPL dua variabel dengan eliminasi.',
    q: r`Selesaikan $\begin{cases}x+2y=7\\3x-y=7\end{cases}$`,
    parts: [{ label: 'x =', fmt: 'num', ans: 3 }, { label: 'y =', fmt: 'num', ans: 2 }],
    hints: ['Eliminasi salah satu variabel.', 'Kalikan persamaan 2 dengan 2 lalu jumlahkan.', '7x = 21.'],
    sol: [[r`$7x=21\Rightarrow x=3$`, 'Eliminasi y.'], [r`$y=2$`, 'Substitusi.']],
    gen: (rnd) => {
      let a, b, c, d;
      do { a = randInt(rnd, -3, 4); b = randInt(rnd, -3, 4); c = randInt(rnd, -3, 4); d = randInt(rnd, -3, 4); } while (a * d - b * c === 0);
      const x = randInt(rnd, -4, 5), y = randInt(rnd, -4, 5);
      const e1 = a * x + b * y, e2 = c * x + d * y;
      return {
        q: `Selesaikan $\\begin{cases}${poly([[a, 'x'], [b, 'y']])}=${e1}\\\\${poly([[c, 'x'], [d, 'y']])}=${e2}\\end{cases}$`,
        parts: [{ label: 'x =', fmt: 'num', ans: x }, { label: 'y =', fmt: 'num', ans: y }],
        sol: [[`$\\det=${a * d - b * c}$`, 'Determinan tak nol: solusi tunggal.'], [`$x=${x},\\ y=${y}$`, 'Eliminasi atau Cramer.']],
        verify: { k: 'eval', part: 0, e: `((${e1})*(${d})-(${b})*(${e2}))/(${a * d - b * c})` },
      };
    },
  },
];
