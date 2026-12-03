// Simulasi Badai, Bagian I–II: limit aljabar, limit sepihak, limit di tak hingga, limit trigonometri, kekontinuan.
import { T, S, NUM, LIST, formZero, tech } from './kit.js';

const L = (n, topic, statement, f, a, steps, ans, extra = {}) => ({
  n, part: n <= 20 ? 1 : 2, topic, tex: statement, anim: { kind: 'limit', f, a, ...(extra.anim || {}) },
  steps, finals: [NUM('Nilai limit', ans)], ...extra.more,
});
const simp = (ok, bad, work) => S('Setelah disederhanakan, bentuknya menjadi…', ok, bad, 'Faktor penyebab 0/0 sudah hilang, jadi sekarang boleh substitusi.', work, 'algebra-simplify');

const sided = (side, ok, bad, why) => S(T`Untuk $x$ yang mendekati dari ${side}, nilai mutlaknya sama dengan…`, ok, bad, why, null, 'sign');
const verdict = S('Kesimpulannya…', 'Limitnya tidak ada, karena limit kiri dan limit kanan berbeda',
  ['Limitnya ada dan bernilai 0', 'Limitnya ada, yaitu rata-rata limit kiri dan kanan'],
  'Limit dua sisi hanya ada jika kedua limit sepihak sama.', null, 'continuity-def');

const inf = (n, statement, f, dir, Lval, steps, ans) => ({
  n, part: 1, topic: 'liminf', tex: statement, anim: { kind: 'limitInf', f, dir, L: Lval }, steps, finals: [NUM('Nilai limit', ans)],
});
const formInf = (kind) => S('Saat $x$ menuju tak hingga, bentuk awalnya adalah…', kind === 'ratio' ? T`$\frac{\infty}{\infty}$` : T`$\infty-\infty$`,
  kind === 'ratio' ? [T`$\infty-\infty$`, T`$\frac{0}{0}$`] : [T`$\frac{\infty}{\infty}$`, T`$0\cdot\infty$`],
  kind === 'ratio' ? 'Pembilang dan penyebut sama-sama membesar tanpa batas.' : 'Dua akar sama-sama membesar, dan selisihnya belum jelas.');

const trigForm = (a = 0) => formZero(a);

export const PART1 = [
  L(1, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to 2}\frac{x^3-8}{x^2-x-2}$.`, '(x^3-8)/(x^2-x-2)', 2, [
    formZero(2), tech('factor', 'Pembilang selisih kubik dan penyebut kuadrat bisa difaktorkan; keduanya memuat (x − 2).', ['conj', 'highest']),
    simp(T`$\frac{x^2+2x+4}{x+1}$`, [T`$\frac{x^2-2x+4}{x+1}$`, T`$\frac{x^2+2x+4}{x-1}$`], T`$\frac{(x-2)(x^2+2x+4)}{(x-2)(x+1)}$`),
  ], '4'),
  L(2, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to -3}\frac{x^2+5x+6}{x^2-9}$.`, '(x^2+5x+6)/(x^2-9)', -3, [
    formZero(-3), tech('factor', 'Keduanya kuadrat yang memuat faktor (x + 3).', ['conj', 'frac']),
    simp(T`$\frac{x+2}{x-3}$`, [T`$\frac{x+3}{x-3}$`, T`$\frac{x+2}{x+3}$`], T`$\frac{(x+2)(x+3)}{(x-3)(x+3)}$`),
  ], '1/6'),
  L(3, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to 1}\frac{x^4-1}{x^3-1}$ dengan memfaktorkan.`, '(x^4-1)/(x^3-1)', 1, [
    formZero(1), tech('factor', 'Selisih kuadrat dan selisih kubik sama-sama memuat (x − 1).', ['conj', 'highest']),
    simp(T`$\frac{(x+1)(x^2+1)}{x^2+x+1}$`, [T`$\frac{(x+1)(x^2+1)}{x^2-x+1}$`, T`$\frac{x^2+1}{x^2+x+1}$`], T`$\frac{(x-1)(x+1)(x^2+1)}{(x-1)(x^2+x+1)}$`),
  ], '4/3'),
  L(4, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to 3}\frac{2x^2-5x-3}{x^2-2x-3}$.`, '(2x^2-5x-3)/(x^2-2x-3)', 3, [
    formZero(3), tech('factor', 'Kedua kuadrat memuat faktor (x − 3).', ['conj', 'frac']),
    simp(T`$\frac{2x+1}{x+1}$`, [T`$\frac{2x-1}{x+1}$`, T`$\frac{x+1}{2x+1}$`], T`$\frac{(2x+1)(x-3)}{(x+1)(x-3)}$`),
  ], '7/4'),
  L(5, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to -2}\frac{x^3+8}{x^2+3x+2}$.`, '(x^3+8)/(x^2+3x+2)', -2, [
    formZero(-2), tech('factor', 'Jumlah kubik a³ + b³ = (a + b)(a² − ab + b²) memuat (x + 2).', ['conj', 'highest']),
    simp(T`$\frac{x^2-2x+4}{x+1}$`, [T`$\frac{x^2+2x+4}{x+1}$`, T`$\frac{x^2-2x+4}{x+2}$`], T`$\frac{(x+2)(x^2-2x+4)}{(x+2)(x+1)}$`),
  ], '-12'),
  L(6, 'limcalc', T`Sederhanakan lalu tentukan $\displaystyle\lim_{x\to 0}\frac{\frac{1}{x+3}-\frac{1}{3}}{x}$.`, '(1/(x+3)-1/3)/x', 0, [
    formZero(0), tech('frac', 'Pembilangnya pecahan di dalam pecahan, jadi samakan penyebutnya dulu.', ['factor', 'conj']),
    simp(T`$-\frac{1}{3(x+3)}$`, [T`$\frac{1}{3(x+3)}$`, T`$-\frac{1}{x+3}$`], T`$\frac{3-(x+3)}{3(x+3)\,x}=\frac{-x}{3x(x+3)}$`),
  ], '-1/9'),
  L(7, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to 0}\frac{\sqrt{9+x}-\sqrt{9-x}}{x}$.`, '(sqrt(9+x)-sqrt(9-x))/x', 0, [
    formZero(0), tech('conj', 'Selisih dua akar dihilangkan dengan sekawannya, (√A + √B).', ['factor', 'highest']),
    simp(T`$\frac{2}{\sqrt{9+x}+\sqrt{9-x}}$`, [T`$\frac{2x}{\sqrt{9+x}+\sqrt{9-x}}$`, T`$\frac{1}{\sqrt{9+x}+\sqrt{9-x}}$`], T`$\frac{(9+x)-(9-x)}{x\left(\sqrt{9+x}+\sqrt{9-x}\right)}$`),
  ], '1/3'),
  L(8, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to 4}\frac{\sqrt{x+5}-3}{x-4}$ dengan bentuk sekawan.`, '(sqrt(x+5)-3)/(x-4)', 4, [
    formZero(4), tech('conj', 'Pembilang berbentuk √A − 3, jadi kalikan dengan √A + 3.', ['factor', 'frac']),
    simp(T`$\frac{1}{\sqrt{x+5}+3}$`, [T`$\frac{1}{\sqrt{x+5}-3}$`, T`$\sqrt{x+5}+3$`], T`$\frac{(x+5)-9}{(x-4)\left(\sqrt{x+5}+3\right)}$`),
  ], '1/6'),
  L(9, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to 2}\frac{x-2}{\sqrt{2x+5}-3}$.`, '(x-2)/(sqrt(2x+5)-3)', 2, [
    formZero(2), tech('conj', 'Akar ada di penyebut, jadi kalikan dengan sekawan penyebut.', ['factor', 'highest']),
    simp(T`$\frac{\sqrt{2x+5}+3}{2}$`, [T`$\sqrt{2x+5}+3$`, T`$\frac{\sqrt{2x+5}-3}{2}$`], T`$\frac{(x-2)\left(\sqrt{2x+5}+3\right)}{2x+5-9}=\frac{(x-2)\left(\sqrt{2x+5}+3\right)}{2(x-2)}$`),
  ], '3'),
  L(10, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to 1}\frac{\sqrt{3x+1}-\sqrt{x+3}}{x^2-1}$.`, '(sqrt(3x+1)-sqrt(x+3))/(x^2-1)', 1, [
    formZero(1), tech('conj', 'Pembilang selisih dua akar; setelah dikali sekawan, pembilangnya menjadi 2(x − 1).', ['factor', 'frac']),
    simp(T`$\frac{2}{(x+1)\left(\sqrt{3x+1}+\sqrt{x+3}\right)}$`, [T`$\frac{2}{\sqrt{3x+1}+\sqrt{x+3}}$`, T`$\frac{1}{(x+1)\left(\sqrt{3x+1}+\sqrt{x+3}\right)}$`], T`$\frac{(3x+1)-(x+3)}{(x-1)(x+1)\left(\sqrt{3x+1}+\sqrt{x+3}\right)}$`),
  ], '1/4'),
  L(11, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to 5}\frac{\sqrt{x-1}-2}{\sqrt{x+4}-3}$.`, '(sqrt(x-1)-2)/(sqrt(x+4)-3)', 5, [
    formZero(5), S('Teknik yang paling tepat untuk bentuk ini adalah…', 'Kalikan dengan sekawan pembilang DAN sekawan penyebut', ['Kalikan dengan sekawan pembilang saja', 'Faktorkan, lalu coret faktor yang sama'], 'Akar muncul di atas dan di bawah, jadi keduanya perlu dirasionalkan.'),
    simp(T`$\frac{\sqrt{x+4}+3}{\sqrt{x-1}+2}$`, [T`$\frac{\sqrt{x-1}+2}{\sqrt{x+4}+3}$`, T`$\frac{\sqrt{x+4}-3}{\sqrt{x-1}-2}$`], T`$\frac{(x-5)\left(\sqrt{x+4}+3\right)}{(x-5)\left(\sqrt{x-1}+2\right)}$`),
  ], '3/2'),

  // Limit sepihak dengan nilai mutlak
  { n: 12, part: 1, topic: 'limconcept', tex: T`Diketahui $f(x)=\frac{|x-4|}{x^2-16}$. Tentukan $\lim_{x\to4^+}f(x)$ dan $\lim_{x\to4^-}f(x)$, lalu simpulkan apakah $\lim_{x\to4}f(x)$ ada.`,
    anim: { kind: 'limit', f: 'abs(x-4)/(x^2-16)', a: 4 },
    steps: [sided('kanan ($x>4$)', T`$x-4$`, [T`$-(x-4)$`, T`$4+x$`], 'Untuk x > 4, isi mutlaknya positif, jadi tanda mutlak cukup dibuang.'),
      sided('kiri ($x<4$)', T`$-(x-4)$`, [T`$x-4$`, T`$x+4$`], 'Untuk x < 4, isinya negatif, jadi |x − 4| = −(x − 4).'), verdict],
    finals: [NUM('Limit kanan', '1/8'), NUM('Limit kiri', '-1/8')] },
  { n: 13, part: 1, topic: 'limconcept', tex: T`Diketahui $g(x)=\frac{x^2-2x-3}{|x+1|}$. Hitunglah $\lim_{x\to-1^+}g(x)$ dan $\lim_{x\to-1^-}g(x)$, lalu tentukan apakah $\lim_{x\to-1}g(x)$ ada.`,
    anim: { kind: 'limit', f: '(x^2-2x-3)/abs(x+1)', a: -1 },
    steps: [S('Pembilangnya bisa difaktorkan menjadi…', T`$(x-3)(x+1)$`, [T`$(x+3)(x-1)$`, T`$(x-3)(x-1)$`], 'Cari dua bilangan yang hasil kalinya −3 dan jumlahnya −2.'),
      sided('kanan ($x>-1$)', T`$x+1$`, [T`$-(x+1)$`, T`$x-1$`], 'Untuk x > −1, isi mutlaknya positif.'),
      sided('kiri ($x<-1$)', T`$-(x+1)$`, [T`$x+1$`, T`$1-x$`], 'Untuk x < −1, isinya negatif.'), verdict],
    finals: [NUM('Limit kanan', '-4'), NUM('Limit kiri', '4')] },
  { n: 14, part: 1, topic: 'limconcept', tex: T`Diberikan $h(x)=\frac{|2x-6|}{x^2-4x+3}$. Selidiki apakah $\lim_{x\to3}h(x)$ ada dengan menghitung kedua limit sepihaknya.`,
    anim: { kind: 'limit', f: 'abs(2x-6)/(x^2-4x+3)', a: 3 },
    steps: [S('Bentuk yang setara untuk h(x) adalah…', T`$\frac{2|x-3|}{(x-1)(x-3)}$`, [T`$\frac{2(x-3)}{(x-1)(x-3)}$ untuk semua $x$`, T`$\frac{|x-3|}{(x-1)(x-3)}$`], 'Keluarkan faktor 2 dari nilai mutlak, lalu faktorkan penyebutnya.'),
      sided('kanan', T`$\frac{2}{x-1}$`, [T`$-\frac{2}{x-1}$`, T`$\frac{2}{x+1}$`], 'Untuk x > 3, |x − 3| = x − 3 sehingga faktornya tercoret.'),
      sided('kiri', T`$-\frac{2}{x-1}$`, [T`$\frac{2}{x-1}$`, T`$-\frac{2}{x-3}$`], 'Untuk x < 3, |x − 3| = −(x − 3).'), verdict],
    finals: [NUM('Limit kanan', '1'), NUM('Limit kiri', '-1')] },

  // Limit di tak hingga
  inf(15, T`Hitunglah $\displaystyle\lim_{x\to\infty}\frac{5x^3-3x^2+7}{2x^3+4x-1}$.`, '(5x^3-3x^2+7)/(2x^3+4x-1)', 1, 5 / 2, [
    formInf('ratio'), tech('highest', 'Pangkat tertinggi penyebut adalah x³; semua suku lain mengecil menuju 0.', ['conj', 'factor']),
    S(T`Setelah dibagi $x^3$, limitnya ditentukan oleh…`, 'Perbandingan koefisien pangkat tertinggi, 5 : 2', ['Suku tetapnya, 7 : (−1)', 'Selalu 0, karena x sangat besar'], 'Suku 3/x, 7/x³, 4/x², dan 1/x³ semuanya menuju 0.', T`$\frac{5-\frac{3}{x}+\frac{7}{x^3}}{2+\frac{4}{x^2}-\frac{1}{x^3}}$`),
  ], '5/2'),
  inf(16, T`Hitunglah $\displaystyle\lim_{x\to\infty}\left(\sqrt{x^2+6x}-\sqrt{x^2-2x}\right)$.`, 'sqrt(x^2+6x)-sqrt(x^2-2x)', 1, 4, [
    formInf('diff'), tech('conj', 'Selisih dua akar yang sama-sama tak hingga dirasionalkan dengan sekawannya.', ['highest', 'factor']),
    S('Setelah dikali sekawan, pembilangnya menjadi…', T`$8x$`, [T`$4x$`, T`$2x^2+4x$`], '(x² + 6x) − (x² − 2x) = 8x.', T`$\frac{8x}{\sqrt{x^2+6x}+\sqrt{x^2-2x}}\;\to\;\frac{8}{1+1}$`),
  ], '4'),
  inf(17, T`Tentukan $\displaystyle\lim_{x\to\infty}\left(\sqrt{4x^2+7x+1}-2x\right)$.`, 'sqrt(4x^2+7x+1)-2x', 1, 7 / 4, [
    formInf('diff'), tech('conj', 'Tuliskan 2x sebagai √(4x²), lalu kalikan dengan sekawannya.', ['highest', 'frac']),
    S('Setelah dikali sekawan, pembilangnya menjadi…', T`$7x+1$`, [T`$8x^2+7x+1$`, T`$7x-1$`], '(4x² + 7x + 1) − 4x² = 7x + 1.', T`$\frac{7x+1}{\sqrt{4x^2+7x+1}+2x}\;\to\;\frac{7}{2+2}$`),
  ], '7/4'),
  inf(18, T`Tentukan $\displaystyle\lim_{x\to-\infty}\frac{3x^3+2x-5}{\sqrt{16x^6+3x^2+1}}$ untuk menganalisis asimtot datarnya.`, '(3x^3+2x-5)/sqrt(16x^6+3x^2+1)', -1, -3 / 4, [
    formInf('ratio'), S(T`Untuk $x<0$, $\sqrt{x^6}$ sama dengan…`, T`$-x^3$`, [T`$x^3$`, T`$x^2$`], 'Akar selalu nonnegatif: √(x⁶) = |x³|, dan untuk x < 0 nilainya −x³.', null, 'square-root'),
    S('Akibatnya, limitnya sama dengan…', T`$\frac{3}{-4}$`, [T`$\frac{3}{4}$`, T`$\frac{3}{16}$`], 'Pembilang dibagi x³, penyebut dibagi −x³ (bukan x³).', T`$\frac{3+\frac{2}{x^2}-\frac{5}{x^3}}{-\sqrt{16+\frac{3}{x^4}+\frac{1}{x^6}}}$`),
  ], '-3/4'),
  inf(19, T`Hitunglah $\displaystyle\lim_{x\to-\infty}\frac{5x+2}{\sqrt{4x^2-3x+9}}$ dengan memperhatikan tanda akarnya.`, '(5x+2)/sqrt(4x^2-3x+9)', -1, -5 / 2, [
    formInf('ratio'), S(T`Untuk $x<0$, $\sqrt{x^2}$ sama dengan…`, T`$-x$`, [T`$x$`, T`$x^2$`], '√(x²) = |x| = −x saat x negatif.', null, 'square-root'),
    S('Akibatnya, limitnya sama dengan…', T`$\frac{5}{-2}$`, [T`$\frac{5}{2}$`, T`$\frac{5}{4}$`], 'Penyebut menjadi −x·√(4 − 3/x + 9/x²) → −2x.'),
  ], '-5/2'),
  inf(20, T`Tentukan $\displaystyle\lim_{x\to\infty}\left(\sqrt{9x^2+12x-1}-\sqrt{9x^2-6x+4}\right)$.`, 'sqrt(9x^2+12x-1)-sqrt(9x^2-6x+4)', 1, 3, [
    formInf('diff'), tech('conj', 'Selisih dua akar dirasionalkan dengan sekawannya.', ['highest', 'factor']),
    S('Setelah dikali sekawan, pembilangnya menjadi…', T`$18x-5$`, [T`$6x+3$`, T`$18x+3$`], '(12x − 1) − (−6x + 4) = 18x − 5.', T`$\frac{18x-5}{\sqrt{9x^2+12x-1}+\sqrt{9x^2-6x+4}}\;\to\;\frac{18}{3+3}$`),
  ], '3'),

  // Bagian II: limit trigonometri
  L(21, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to0}\frac{\sin(5x)\tan(2x)}{x^2}$.`, 'sin(5x)*tan(2x)/x^2', 0, [
    trigForm(), S('Pecahan ini dipecah menjadi…', T`$\frac{\sin 5x}{x}\cdot\frac{\tan 2x}{x}$`, [T`$\sin 5x\cdot\frac{\tan 2x}{x^2}$`, T`$\frac{\sin 5x}{x^2}\cdot\tan 2x$`], 'Setiap faktor dibuat berbentuk baku sin(kx)/x atau tan(kx)/x.'),
    S('Limit masing-masing faktor adalah…', '5 dan 2', ['1 dan 1', '1/5 dan 1/2'], T`$\lim_{x\to0}\frac{\sin kx}{x}=k$ dan $\lim_{x\to0}\frac{\tan kx}{x}=k$.`),
  ], '10', { anim: { span: 1.2 } }),
  L(22, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to0}\frac{\sin^2(3x)}{x\tan(6x)}$.`, 'sin(3x)^2/(x*tan(6x))', 0, [
    trigForm(), S('Pecahan ini dipecah menjadi…', T`$\frac{\sin 3x}{x}\cdot\frac{\sin 3x}{\tan 6x}$`, [T`$\frac{\sin 3x}{x}\cdot\frac{\sin 3x}{x}$`, T`$\frac{\sin^2 3x}{x^2}\cdot\tan 6x$`], 'Pasangkan setiap faktor atas dengan satu faktor bawah.'),
    S('Hasil perkaliannya adalah…', T`$3\cdot\frac{3}{6}$`, [T`$3\cdot 3$`, T`$\frac{3}{6}$`], 'sin(3x)/tan(6x) → 3/6.'),
  ], '3/2', { anim: { span: 0.45 } }),
  L(23, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to0}\frac{4x^2}{\sin(2x)\sin(5x)}$.`, '4x^2/(sin(2x)*sin(5x))', 0, [
    trigForm(), S('Pecahan ini dipecah menjadi…', T`$4\cdot\frac{x}{\sin 2x}\cdot\frac{x}{\sin 5x}$`, [T`$4\cdot\frac{\sin 2x}{x}\cdot\frac{\sin 5x}{x}$`, T`$\frac{4x}{\sin 2x}\cdot\sin 5x$`], 'x/sin(kx) → 1/k.'),
    S('Hasil perkaliannya adalah…', T`$4\cdot\frac12\cdot\frac15$`, [T`$4\cdot 2\cdot 5$`, T`$\frac{4}{2+5}$`], 'Kebalikan dari bentuk baku sin(kx)/x.'),
  ], '2/5', { anim: { span: 0.5 } }),
  L(24, 'limcalc', T`Gunakan identitas trigonometri untuk menentukan $\displaystyle\lim_{x\to0}\frac{1-\cos(4x)}{x\sin(3x)}$.`, '(1-cos(4x))/(x*sin(3x))', 0, [
    trigForm(), S(T`$1-\cos 4x$ dapat ditulis sebagai…`, T`$2\sin^2 2x$`, [T`$2\sin^2 4x$`, T`$\sin^2 2x$`], 'Identitas setengah sudut: 1 − cos 2A = 2 sin² A, dengan A = 2x.'),
    S('Hasil limitnya menjadi…', T`$\frac{2\cdot 2\cdot 2}{3}$`, [T`$\frac{2\cdot 2}{3}$`, T`$\frac{4}{3}$`], T`$\frac{2\sin 2x\,\sin 2x}{x\sin 3x}=2\cdot\frac{\sin 2x}{x}\cdot\frac{\sin 2x}{\sin 3x}$`),
  ], '8/3', { anim: { span: 0.9 } }),
  L(25, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to0}\frac{1-\cos(8x)}{x^2}$.`, '(1-cos(8x))/x^2', 0, [
    trigForm(), S(T`$1-\cos 8x$ dapat ditulis sebagai…`, T`$2\sin^2 4x$`, [T`$2\sin^2 8x$`, T`$\sin^2 4x$`], '1 − cos 2A = 2 sin² A, dengan A = 4x.'),
    S('Hasil limitnya menjadi…', T`$2\cdot 4^2$`, [T`$2\cdot 4$`, T`$8^2$`], T`$2\left(\frac{\sin 4x}{x}\right)^2\to 2\cdot 16$`),
  ], '32', { anim: { span: 0.6 } }),
  L(26, 'limcalc', T`Gunakan identitas selisih kosinus untuk menentukan $\displaystyle\lim_{x\to0}\frac{\cos(2x)-\cos(6x)}{x^2}$.`, '(cos(2x)-cos(6x))/x^2', 0, [
    trigForm(), S(T`$\cos 2x-\cos 6x$ sama dengan…`, T`$2\sin 4x\,\sin 2x$`, [T`$-2\sin 4x\,\sin 2x$`, T`$2\cos 4x\,\cos 2x$`], T`$\cos A-\cos B=-2\sin\frac{A+B}{2}\sin\frac{A-B}{2}$, dan $\sin(-2x)=-\sin 2x$.`, null, 'sign'),
    S('Hasil limitnya menjadi…', T`$2\cdot 4\cdot 2$`, [T`$-2\cdot 4\cdot 2$`, T`$4\cdot 2$`], T`$2\cdot\frac{\sin 4x}{x}\cdot\frac{\sin 2x}{x}$`),
  ], '16', { anim: { span: 0.6 } }),
  L(27, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to0}\frac{\tan(3x)-\sin(3x)}{x^3}$.`, '(tan(3x)-sin(3x))/x^3', 0, [
    trigForm(), S('Pembilangnya difaktorkan menjadi…', T`$\tan 3x\,(1-\cos 3x)$`, [T`$\sin 3x\,(1-\tan 3x)$`, T`$\tan 3x\,(1+\cos 3x)$`], T`$\sin 3x=\tan 3x\cos 3x$.`),
    S(T`Dengan $1-\cos 3x=2\sin^2\frac{3x}{2}$, limitnya menjadi…`, T`$3\cdot 2\cdot\left(\tfrac32\right)^2$`, [T`$3\cdot\left(\tfrac32\right)^2$`, T`$3\cdot 2\cdot 3^2$`], T`$\frac{\tan 3x}{x}\cdot\frac{2\sin^2\frac{3x}{2}}{x^2}\to 3\cdot 2\cdot\frac94$`),
  ], '27/2', { anim: { span: 0.4 } }),
  L(28, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to0}\frac{\sin(5x)+\sin(3x)}{\tan(4x)}$.`, '(sin(5x)+sin(3x))/tan(4x)', 0, [
    trigForm(), S('Pecahan ini dipecah menjadi…', T`$\frac{\sin 5x}{\tan 4x}+\frac{\sin 3x}{\tan 4x}$`, [T`$\frac{\sin 5x}{\tan 4x}\cdot\frac{\sin 3x}{\tan 4x}$`, T`$\frac{\sin 8x}{\tan 4x}$ (sinusnya dijumlahkan)`], 'Pembagian bisa didistribusikan ke penjumlahan di pembilang.'),
    S('Hasilnya adalah…', T`$\frac54+\frac34$`, [T`$\frac54\cdot\frac34$`, T`$\frac{5+3}{4+4}$`], 'Setiap suku berbentuk sin(ax)/tan(bx) → a/b.'),
  ], '2', { anim: { span: 0.7 } }),
  L(29, 'limcalc', T`Dengan substitusi yang sesuai, hitunglah $\displaystyle\lim_{x\to\pi/4}\frac{\cos x-\sin x}{x-\frac{\pi}{4}}$.`, '(cos(x)-sin(x))/(x-pi/4)', Math.PI / 4, [
    S(T`Substitusi yang tepat adalah…`, T`$u=x-\frac{\pi}{4}$, sehingga $u\to0$`, [T`$u=\cos x-\sin x$`, T`$u=\frac{\pi}{4}x$`], 'Titik tujuan digeser ke 0 agar bentuk baku bisa dipakai.'),
    S(T`Dengan $x=u+\frac{\pi}{4}$, pembilangnya menjadi…`, T`$-\sqrt2\,\sin u$`, [T`$\sqrt2\,\sin u$`, T`$\sqrt2\,\cos u$`], T`$\cos(u+\frac\pi4)-\sin(u+\frac\pi4)=\frac{\sqrt2}{2}(\cos u-\sin u)-\frac{\sqrt2}{2}(\sin u+\cos u)$`, null, 'sign'),
  ], '-sqrt(2)', { anim: { span: 1.2 } }),
  L(30, 'limcalc', T`Dengan substitusi $u=x-\frac{\pi}{2}$, tentukan $\displaystyle\lim_{x\to\pi/2}\frac{\cos x}{x-\frac{\pi}{2}}$.`, 'cos(x)/(x-pi/2)', Math.PI / 2, [
    S(T`Dengan $x=u+\frac{\pi}{2}$, $\cos x$ menjadi…`, T`$-\sin u$`, [T`$\sin u$`, T`$\cos u$`], T`$\cos(u+\frac\pi2)=-\sin u$.`, null, 'sign'),
    S('Limitnya menjadi…', T`$\lim_{u\to0}\frac{-\sin u}{u}$`, [T`$\lim_{u\to0}\frac{\sin u}{u}$`, T`$\lim_{u\to0}\frac{\cos u}{u}$`], 'Bentuk baku sin u / u → 1.'),
  ], '-1', { anim: { span: 1.2 } }),
  L(31, 'limcalc', T`Hitunglah $\displaystyle\lim_{x\to\pi}\frac{\sin x}{x-\pi}$.`, 'sin(x)/(x-pi)', Math.PI, [
    S('Substitusi yang tepat adalah…', T`$u=x-\pi$`, [T`$u=\sin x$`, T`$u=\pi x$`], 'Geser titik tujuan ke 0.'),
    S(T`Dengan $x=u+\pi$, $\sin x$ menjadi…`, T`$-\sin u$`, [T`$\sin u$`, T`$\cos u$`], T`$\sin(u+\pi)=-\sin u$.`, null, 'sign'),
  ], '-1', { anim: { span: 1.2 } }),
  L(32, 'limcalc', T`Tentukan $\displaystyle\lim_{x\to2}\frac{\sin(x^2-4)}{x-2}$ dengan memfaktorkan argumen sinusnya.`, 'sin(x^2-4)/(x-2)', 2, [
    formZero(2), S('Bentuk yang tepat untuk dipakai adalah…', T`$\frac{\sin(x^2-4)}{x^2-4}\cdot(x+2)$`, [T`$\frac{\sin(x-2)}{x-2}\cdot(x+2)$`, T`$\sin(x+2)$`], T`Kalikan dan bagi dengan $x^2-4=(x-2)(x+2)$, sehingga sudut sinusnya sama dengan penyebutnya.`),
    S('Hasilnya adalah…', T`$1\cdot 4$`, [T`$1\cdot 2$`, T`$0$`], T`$\frac{\sin t}{t}\to1$ untuk $t=x^2-4\to0$, dan $x+2\to4$.`),
  ], '4', { anim: { span: 0.8 } }),

  // Kekontinuan fungsi sepotong-sepotong
  { n: 33, part: 2, topic: 'cont', tex: T`Tentukan $a$ dan $b$ agar $f(x)=\begin{cases}ax+3, & x<1\\ x^2+b, & 1\le x\le 2\\ 3ax-b, & x>2\end{cases}$ kontinu di seluruh $\mathbb{R}$.`,
    anim: { kind: 'pieces', params: { a: 2, b: 4 }, pieces: [{ f: 'a*x+3', to: 1 }, { f: 'x^2+b', from: 1, to: 2 }, { f: '3*a*x-b', from: 2 }], view: [-1, 4, -2, 26] },
    steps: [S('Syarat kontinu di x = 1 adalah…', T`$a+3=1+b$`, [T`$a+3=b$`, T`$3=1+b$`], 'Limit kiri (a·1 + 3) harus sama dengan nilai fungsi (1² + b).', null, 'continuity-def'),
      S('Syarat kontinu di x = 2 adalah…', T`$4+b=6a-b$`, [T`$4+b=3a-b$`, T`$4+b=6a+b$`], 'Nilai fungsi (2² + b) harus sama dengan limit kanan (3a·2 − b).'),
      S('Dari kedua persamaan diperoleh…', T`$b=a+2$ dan $4a=8$`, [T`$b=a-2$ dan $2a=8$`, T`$b=a+2$ dan $6a=4$`], 'Substitusi b = a + 2 ke 4 + 2b = 6a.')],
    finals: [NUM('Nilai a', '2'), NUM('Nilai b', '4')] },
  { n: 34, part: 2, topic: 'cont', tex: T`Carilah $a$ dan $b$ agar $f(x)=\begin{cases}2x+a, & x<-1\\ ax^2+b, & -1\le x\le 2\\ 5x-3, & x>2\end{cases}$ kontinu di setiap $x\in\mathbb{R}$.`,
    anim: { kind: 'pieces', params: { a: 9 / 4, b: -2 }, pieces: [{ f: '2x+a', to: -1 }, { f: 'a*x^2+b', from: -1, to: 2 }, { f: '5x-3', from: 2 }], view: [-3, 4, -6, 14] },
    steps: [S('Syarat kontinu di x = −1 adalah…', T`$-2+a=a+b$`, [T`$2+a=a+b$`, T`$-2+a=-a+b$`], 'Limit kiri 2(−1) + a sama dengan nilai a(−1)² + b.', null, 'continuity-def'),
      S('Syarat kontinu di x = 2 adalah…', T`$4a+b=7$`, [T`$2a+b=7$`, T`$4a+b=10$`], 'Nilai a·2² + b sama dengan limit kanan 5·2 − 3.'),
      S('Dari kedua persamaan diperoleh…', T`$b=-2$, lalu $4a=9$`, [T`$b=2$, lalu $4a=5$`, T`$a=-2$, lalu $b=15$`], 'Persamaan pertama langsung memberi b = −2.')],
    finals: [NUM('Nilai a', '9/4'), NUM('Nilai b', '-2')] },
  { n: 35, part: 2, topic: 'cont', tex: T`Tentukan semua nilai $c$ agar $g(x)=\begin{cases}\frac{\sin 6x}{2x}, & x<0\\ c^2-1, & x=0\\ \frac{1-\cos 2x}{x^2}+1, & x>0\end{cases}$ kontinu di $x=0$.`,
    anim: { kind: 'pieces', params: { c: 2 }, pieces: [{ f: 'sin(6x)/(2x)', to: 0 }, { f: '(1-cos(2x))/x^2+1', from: 0 }], point: { x: 0, f: 'c^2-1' }, view: [-1.6, 1.6, -0.5, 4.5] },
    steps: [S('Limit kiri di x = 0 adalah…', '3', ['6', '1/3'], 'sin(6x)/(2x) = 3·sin(6x)/(6x) → 3.'),
      S('Limit kanan di x = 0 adalah…', '3', ['2', '1'], '(1 − cos 2x)/x² → 2, lalu ditambah 1.'),
      S('Syarat kontinu menjadi…', T`$c^2-1=3$`, [T`$c-1=3$`, T`$c^2=3$`], 'Nilai fungsi harus sama dengan kedua limit sepihak.', null, 'continuity-def')],
    finals: [LIST('Semua nilai c (pisahkan dengan koma)', [2, -2])] },
  { n: 36, part: 2, topic: 'cont', tex: T`Tentukan $a$ dan $b$ agar $h(x)=\begin{cases}\frac{x^2-9}{x-3}, & x<3\\ ax+b, & 3\le x\le 5\\ 2x+4, & x>5\end{cases}$ kontinu di seluruh $\mathbb{R}$.`,
    anim: { kind: 'pieces', params: { a: 4, b: -6 }, pieces: [{ f: '(x^2-9)/(x-3)', to: 3 }, { f: 'a*x+b', from: 3, to: 5 }, { f: '2x+4', from: 5 }], view: [0, 7, 0, 20] },
    steps: [S('Limit kiri di x = 3 sama dengan…', '6', ['0', '3'], '(x² − 9)/(x − 3) = x + 3 untuk x ≠ 3.', null, 'zero-over-zero'),
      S('Dua syarat kontinunya adalah…', T`$3a+b=6$ dan $5a+b=14$`, [T`$3a+b=0$ dan $5a+b=14$`, T`$3a+b=6$ dan $5a+b=10$`], 'Di x = 5, limit kanannya 2·5 + 4 = 14.', null, 'continuity-def'),
      S('Selisih kedua persamaan memberi…', T`$2a=8$`, [T`$8a=20$`, T`$2a=20$`], '(5a + b) − (3a + b) = 14 − 6.')],
    finals: [NUM('Nilai a', '4'), NUM('Nilai b', '-6')] },
];
