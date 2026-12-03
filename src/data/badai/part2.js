// Simulasi Badai, Bagian III–IV: definisi turunan, keterdiferensialan, garis singgung,
// aturan penurunan, aturan rantai, diferensiasi implisit, turunan tingkat tinggi.
import { T, S, NUM, EXPR, CHOICE } from './kit.js';

const dq = (ok, bad) => S('Hasil bagi selisih untuk fungsi ini adalah…', ok, bad, T`Definisi: $f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}$, tanpa aturan pangkat.`, null, 'derivative-def');
const DEF = (n, statement, f, x0, steps, ans, dom) => ({ n, part: 3, topic: 'tangent', tex: statement, anim: { kind: 'secant', f, x0 }, steps, finals: [EXPR(T`$f'(x)=$`, ans, dom)] });
const RULE = (n, topic, statement, f, steps, finals, anim = {}) => ({ n, part: 4, topic, tex: statement, anim: { kind: 'trace', f, ...anim }, steps, finals });
const IMP = (n, statement, F, pt, steps, finals, view) => ({ n, part: 4, topic: 'implicit', tex: statement, anim: { kind: 'implicit', F, pt, view }, steps, finals });
const corner = (n, statement, anim, steps, finals) => ({ n, part: 3, topic: 'tangent', tex: statement, anim: { kind: 'corner', ...anim }, steps, finals });
const contOk = S('Apakah fungsinya kontinu di titik itu?', 'Ya: limit kiri, limit kanan, dan nilai fungsinya sama', ['Tidak, karena ada nilai mutlak', 'Tidak, karena rumusnya berganti'], 'Cek tiga nilai: limit kiri, limit kanan, dan nilai fungsi.', null, 'continuity-def');
const VERDICT_NO = 'Kontinu, tetapi tidak dapat diturunkan di titik itu';
const VERDICT_YES = 'Kontinu dan dapat diturunkan di titik itu';
const VERDICT_BAD = ['Tidak kontinu, sehingga tidak dapat diturunkan', 'Dapat diturunkan, tetapi tidak kontinu'];

export const PART2 = [
  DEF(37, T`Dengan definisi limit turunan secara langsung (tanpa aturan pangkat), tentukan $f'(x)$ untuk $f(x)=\frac{1}{\sqrt{x+2}}$, $x>-2$.`, '1/sqrt(x+2)', 1, [
    dq(T`$\dfrac{\frac{1}{\sqrt{x+h+2}}-\frac{1}{\sqrt{x+2}}}{h}$`, [T`$\frac{1}{\sqrt{x+h+2}}-\frac{1}{\sqrt{x+2}}$`, T`$\dfrac{\frac{1}{\sqrt{x+2}}+\frac{1}{\sqrt h}}{h}$`]),
    S('Langkah aljabar kuncinya adalah…', T`Samakan penyebut, lalu kalikan sekawan $\sqrt{x+2}+\sqrt{x+h+2}$`, ['Langsung substitusi h = 0', 'Kuadratkan pembilang dan penyebut'], 'Setelah dikali sekawan, pembilangnya menjadi (x + 2) − (x + h + 2) = −h, sehingga h bisa dicoret.', T`$\frac{-h}{h\sqrt{x+h+2}\sqrt{x+2}\left(\sqrt{x+2}+\sqrt{x+h+2}\right)}$`),
    S('Setelah h dicoret dan h → 0, hasilnya…', T`$-\frac{1}{2(x+2)^{3/2}}$`, [T`$\frac{1}{2(x+2)^{3/2}}$`, T`$-\frac{1}{2\sqrt{x+2}}$`], 'Penyebutnya menjadi √(x+2)·√(x+2)·2√(x+2) = 2(x + 2)^{3/2}.'),
  ], '-1/(2*(x+2)^(3/2))', [-1.5, 3]),
  DEF(38, T`Dengan definisi limit turunan secara langsung, tentukan turunan pertama $f(x)=\sqrt{2x-1}$ untuk $x>\frac12$.`, 'sqrt(2x-1)', 2.5, [
    dq(T`$\dfrac{\sqrt{2x+2h-1}-\sqrt{2x-1}}{h}$`, [T`$\dfrac{\sqrt{2x-1+h}-\sqrt{2x-1}}{h}$`, T`$\dfrac{\sqrt{2h-1}}{h}$`]),
    S('Langkah aljabar kuncinya adalah…', T`Kalikan dengan sekawan $\sqrt{2x+2h-1}+\sqrt{2x-1}$`, ['Langsung substitusi h = 0', 'Bagi pembilang dengan 2'], 'Pembilang menjadi (2x + 2h − 1) − (2x − 1) = 2h.', T`$\frac{2h}{h\left(\sqrt{2x+2h-1}+\sqrt{2x-1}\right)}$`),
    S('Setelah h → 0, hasilnya…', T`$\frac{1}{\sqrt{2x-1}}$`, [T`$\frac{2}{\sqrt{2x-1}}$`, T`$\frac{1}{2\sqrt{2x-1}}$`], 'Faktor 2 di pembilang sama dengan 2 akar di penyebut.'),
  ], '1/sqrt(2x-1)', [0.6, 4]),
  DEF(39, T`Tentukan $f'(x)$ dari $f(x)=\frac{x}{x+3}$ ($x\ne-3$) dengan definisi limit turunan secara langsung.`, 'x/(x+3)', 0, [
    dq(T`$\dfrac{\frac{x+h}{x+h+3}-\frac{x}{x+3}}{h}$`, [T`$\dfrac{\frac{x+h}{x+3}-\frac{x}{x+3}}{h}$`, T`$\frac{x+h}{x+h+3}-\frac{x}{x+3}$`]),
    S('Setelah penyebut disamakan, pembilangnya menjadi…', T`$3h$`, [T`$h$`, T`$3h+h^2$`], '(x + h)(x + 3) − x(x + h + 3) = 3h.', T`$\frac{3h}{h(x+h+3)(x+3)}$`, 'algebra-simplify'),
    S('Setelah h → 0, hasilnya…', T`$\frac{3}{(x+3)^2}$`, [T`$\frac{3}{x+3}$`, T`$\frac{x}{(x+3)^2}$`], 'Kedua faktor penyebut menjadi (x + 3).'),
  ], '3/(x+3)^2', [-2.5, 3]),
  DEF(40, T`Dengan definisi limit turunan secara langsung, buktikan bahwa turunan $f(x)=3x^2-4x+1$ adalah $f'(x)=6x-4$.`, '3x^2-4x+1', 1, [
    S(T`$f(x+h)-f(x)$ sama dengan…`, T`$6xh+3h^2-4h$`, [T`$3h^2-4h$`, T`$6xh+3h^2-4h+1$`], 'Ekspansi 3(x + h)² − 4(x + h) + 1, lalu kurangi f(x).', null, 'derivative-def'),
    S('Dibagi h menjadi…', T`$6x+3h-4$`, [T`$6x+3h^2-4$`, T`$6xh+3h-4$`], 'Setiap suku memuat h, jadi bisa dibagi.'),
    S('Saat h → 0, hasilnya…', T`$6x-4$`, [T`$6x-4+3$`, T`$6x$`], 'Suku 3h menuju 0.'),
  ], '6x-4', [-3, 3]),
  DEF(41, T`Tentukan turunan $f(x)=\frac{1}{x^2}$ ($x\ne0$) dengan definisi limit turunan secara langsung.`, '1/x^2', 1, [
    dq(T`$\dfrac{\frac{1}{(x+h)^2}-\frac{1}{x^2}}{h}$`, [T`$\dfrac{\frac{1}{x^2+h}-\frac{1}{x^2}}{h}$`, T`$\dfrac{\frac{1}{x^2}+\frac{1}{h^2}}{h}$`]),
    S('Setelah penyebut disamakan, pembilangnya menjadi…', T`$-2xh-h^2$`, [T`$-h^2$`, T`$2xh+h^2$`], 'x² − (x + h)² = −2xh − h².', T`$\frac{-h(2x+h)}{h\,x^2(x+h)^2}$`, 'sign'),
    S('Setelah h → 0, hasilnya…', T`$-\frac{2}{x^3}$`, [T`$-\frac{2}{x^4}$`, T`$\frac{2}{x^3}$`], '−2x/(x²·x²) = −2/x³.'),
  ], '-2/x^3', [0.5, 3]),

  corner(42, T`Selidiki apakah $g(x)=|x^2-9|$ kontinu dan dapat diturunkan di $x=3$, dengan uji limit kiri dan kanan turunannya.`, { f: 'abs(x^2-9)', x0: 3 }, [
    contOk,
    S(T`Untuk $x$ sedikit kurang dari 3, $g(x)$ sama dengan…`, T`$9-x^2$, sehingga turunan kirinya $-6$`, [T`$x^2-9$, sehingga turunan kirinya $6$`, T`$9-x^2$, sehingga turunan kirinya $6$`], 'Untuk 0 < x < 3, x² − 9 negatif. Turunan 9 − x² adalah −2x = −6 di x = 3.', null, 'sign'),
    S(T`Untuk $x>3$, turunan kanannya…`, T`$6$`, [T`$-6$`, T`$0$`], 'g(x) = x² − 9 sehingga g′ = 2x = 6.'),
  ], [NUM('Turunan kiri di x = 3', '-6'), NUM('Turunan kanan di x = 3', '6'), CHOICE('Kesimpulan', VERDICT_NO, [VERDICT_YES, ...VERDICT_BAD])]),
  corner(43, T`Selidiki kekontinuan dan keterdiferensialan $f(x)=|2x-2|+x$ di $x=1$.`, { f: 'abs(2x-2)+x', x0: 1 }, [
    contOk,
    S(T`Untuk $x<1$, $f(x)$ sama dengan…`, T`$-x+2$`, [T`$3x-2$`, T`$x-2$`], '|2x − 2| = −(2x − 2) untuk x < 1, lalu ditambah x.', null, 'sign'),
    S(T`Untuk $x>1$, $f(x)$ sama dengan…`, T`$3x-2$`, [T`$-x+2$`, T`$x+2$`], '|2x − 2| = 2x − 2 untuk x > 1.'),
  ], [NUM('Turunan kiri di x = 1', '-1'), NUM('Turunan kanan di x = 1', '3'), CHOICE('Kesimpulan', VERDICT_NO, [VERDICT_YES, ...VERDICT_BAD])]),
  corner(44, T`Diberikan $f(x)=\begin{cases}x^2, & x\le 2\\ 4x-4, & x>2\end{cases}$. Periksa apakah $f$ kontinu dan dapat diturunkan di $x=2$.`, { fl: 'x^2', fr: '4x-4', x0: 2 }, [
    S('Nilai f(2) dan limit kanannya…', 'Sama-sama 4, jadi kontinu', ['4 dan 8, jadi tidak kontinu', '4 dan 0, jadi tidak kontinu'], '2² = 4 dan 4·2 − 4 = 4.', null, 'continuity-def'),
    S('Turunan kiri dan kanan di x = 2…', 'Sama-sama 4', ['4 dan 2', '2 dan 4'], 'Dari kiri (x²)′ = 2x = 4, dari kanan (4x − 4)′ = 4.'),
  ], [NUM('Turunan kiri di x = 2', '4'), NUM('Turunan kanan di x = 2', '4'), CHOICE('Kesimpulan', VERDICT_YES, [VERDICT_NO, ...VERDICT_BAD])]),
  corner(45, T`Tentukan $a$ dan $b$ agar $f(x)=\begin{cases}ax^2+b, & x\le 1\\ 2x+3, & x>1\end{cases}$ dapat diturunkan di $x=1$.`, { fl: 'x^2+4', fr: '2x+3', x0: 1 }, [
    S('Syarat pertama (kontinu di x = 1)…', T`$a+b=5$`, [T`$a+b=2$`, T`$2a=5$`], 'Fungsi harus kontinu dulu: a·1² + b = 2·1 + 3.', null, 'continuity-def'),
    S('Syarat kedua (turunan kiri = turunan kanan)…', T`$2a=2$`, [T`$a=2$`, T`$2a=5$`], 'Turunan kiri 2ax = 2a di x = 1; turunan kanan 2.'),
  ], [NUM('Nilai a', '1'), NUM('Nilai b', '4')]),

  { n: 46, part: 3, topic: 'tangent', tex: T`Tentukan persamaan semua garis singgung pada $y=x^3-3x+2$ yang sejajar dengan garis $9x-y+4=0$.`,
    anim: { kind: 'tangentHunt', f: 'x^3-3x+2', m: 9, xs: [2, -2] },
    steps: [S('Gradien garis 9x − y + 4 = 0 adalah…', '9', ['−9', '4'], 'Ubah ke bentuk y = 9x + 4.', null, 'line-slope'),
      S(T`Syarat sejajar: $y'=9$, sehingga…`, T`$3x^2-3=9$, jadi $x=\pm2$`, [T`$3x^2-3=9$, jadi $x=2$ saja`, T`$x^3-3x+2=9$`], 'Persamaan kuadrat punya dua akar; dua-duanya dipakai.'),
      S('Titik singgungnya adalah…', '(2, 4) dan (−2, 0)', ['(2, 4) saja', '(2, 9) dan (−2, −9)'], 'Substitusi x = ±2 ke kurva.')],
    finals: [EXPR('Garis singgung di x = 2:  y =', '9x-14'), EXPR('Garis singgung di x = −2:  y =', '9x+18')] },
  { n: 47, part: 3, topic: 'tangent', tex: T`Tentukan persamaan garis singgung pada $y=x^2-4x+5$ yang tegak lurus garis $x+2y-6=0$.`,
    anim: { kind: 'tangentHunt', f: 'x^2-4x+5', m: 2, xs: [3] },
    steps: [S('Gradien garis x + 2y − 6 = 0 adalah…', T`$-\frac12$`, [T`$2$`, T`$\frac12$`], 'y = −x/2 + 3.', null, 'line-slope'),
      S('Gradien garis yang tegak lurus adalah…', '2', [T`$-2$`, T`$\frac12$`], 'Hasil kali gradien dua garis tegak lurus adalah −1.', null, 'reciprocal'),
      S(T`Dari $2x-4=2$ diperoleh titik singgung…`, '(3, 2)', ['(3, 5)', '(1, 2)'], 'x = 3, lalu y = 9 − 12 + 5 = 2.')],
    finals: [EXPR('Garis singgung:  y =', '2x-4')] },
  { n: 48, part: 3, topic: 'tangent', tex: T`Tentukan persamaan garis singgung dan garis normal pada $y=\sqrt{x^2+7}$ di titik berabsis $x=3$.`,
    anim: { kind: 'tangentHunt', f: 'sqrt(x^2+7)', x0: 3, normal: true },
    steps: [S('Titik singgungnya adalah…', '(3, 4)', ['(3, 16)', [T`$(3,\sqrt7)$`][0]], '√(9 + 7) = 4.'),
      S(T`$y'$ di $x=3$ sama dengan…`, T`$\frac34$`, [T`$\frac{3}{8}$`, T`$\frac{1}{8}$`], T`$y'=\frac{x}{\sqrt{x^2+7}}$ (aturan rantai).`, null, 'chain-rule'),
      S('Gradien garis normal adalah…', T`$-\frac43$`, [T`$\frac43$`, T`$-\frac34$`], 'Normal tegak lurus garis singgung.', null, 'reciprocal')],
    finals: [EXPR('Garis singgung:  y =', '3/4*x+7/4'), EXPR('Garis normal:  y =', '-4/3*x+8')] },

  // Bagian IV: teknik penurunan
  RULE(49, 'rules', T`Untuk $f(x)=\frac{x^3-4\sqrt{x}}{x}$, $x>0$, tentukan $f'(x)$ (a) dengan menyederhanakan dulu, dan (b) dengan aturan hasil bagi. Tunjukkan hasilnya sama.`, '(x^3-4*sqrt(x))/x', [
    S('(a) Bentuk sederhananya adalah…', T`$x^2-4x^{-1/2}$`, [T`$x^2-4x^{1/2}$`, T`$x^3-4x^{-1/2}$`], '√x / x = x^{1/2 − 1} = x^{−1/2}.', null, 'algebra-simplify'),
    S('Turunannya adalah…', T`$2x+2x^{-3/2}$`, [T`$2x-2x^{-3/2}$`, T`$2x+2x^{-1/2}$`], '(−4)·(−1/2)·x^{−3/2} = 2x^{−3/2}.', null, 'sign'),
    S('(b) Dengan aturan hasil bagi, pembilangnya adalah…', T`$\left(3x^2-\frac{2}{\sqrt x}\right)x-\left(x^3-4\sqrt x\right)$`, [T`$\left(3x^2-\frac{2}{\sqrt x}\right)-\left(x^3-4\sqrt x\right)x$`, T`$\left(3x^2-\frac{4}{\sqrt x}\right)x-\left(x^3-4\sqrt x\right)$`], T`$\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$ dengan $v=x$, $v'=1$. Hasilnya $\frac{2x^3+2\sqrt x}{x^2}$, sama dengan cara (a).`),
  ], [EXPR(T`$f'(x)=$`, '2x+2*x^(-3/2)', [0.3, 3])], { view: [0.15, 3, -11, 8] }),
  RULE(50, 'rules', T`Untuk $g(x)=\frac{2x^2+5x-3\sqrt{x}}{\sqrt{x}}$, $x>0$, tentukan $g'(x)$ dengan penyederhanaan langsung dan dengan aturan hasil bagi.`, '(2x^2+5x-3*sqrt(x))/sqrt(x)', [
    S('Bentuk sederhananya adalah…', T`$2x^{3/2}+5x^{1/2}-3$`, [T`$2x^{3/2}+5x^{1/2}-3\sqrt x$`, T`$2x^{2}+5x-3$`], 'Bagi setiap suku dengan x^{1/2}.', null, 'algebra-simplify'),
    S('Turunannya adalah…', T`$3x^{1/2}+\frac52x^{-1/2}$`, [T`$3x^{1/2}+\frac52x^{-1/2}-3$`, T`$3x^{3/2}+\frac52x^{1/2}$`], 'Konstanta −3 hilang saat diturunkan.', null, 'constant-term'),
  ], [EXPR(T`$g'(x)=$`, '3*sqrt(x)+5/(2*sqrt(x))', [0.3, 3])], { view: [0.05, 3, -3, 17] }),
  RULE(51, 'rules', T`Gunakan aturan perkalian untuk menurunkan $f(x)=(2x^3-5x+1)(x^2+3\sqrt{x})$, $x>0$.`, '(2x^3-5x+1)*(x^2+3*sqrt(x))', [
    S('Aturan yang dipakai…', T`$(uv)'=u'v+uv'$`, [T`$(uv)'=u'v'$`, T`$(uv)'=u'v-uv'$`], 'Turunan hasil kali bukan hasil kali turunan.'),
    S(T`Dengan $v=x^2+3\sqrt x$, maka $v'=$…`, T`$2x+\frac{3}{2\sqrt x}$`, [T`$2x+\frac{3}{\sqrt x}$`, T`$2x+3\sqrt x$`], '(3x^{1/2})′ = (3/2)x^{−1/2}.'),
  ], [EXPR(T`$f'(x)=$`, '(6x^2-5)*(x^2+3*sqrt(x))+(2x^3-5x+1)*(2x+3/(2*sqrt(x)))', [0.3, 2])], { view: [0.05, 2, -12, 60] }),
  RULE(52, 'rules', T`Gunakan aturan hasil bagi untuk menentukan $f'(x)$ paling sederhana dari $f(x)=\frac{x^2-3x+2}{x^2+1}$.`, '(x^2-3x+2)/(x^2+1)', [
    S('Pembilang aturan hasil bagi adalah…', T`$(2x-3)(x^2+1)-(x^2-3x+2)(2x)$`, [T`$(x^2-3x+2)(2x)-(2x-3)(x^2+1)$`, T`$(2x-3)(2x)$`], T`$u'v-uv'$, urutannya penting.`, null, 'sign'),
    S('Setelah disederhanakan, pembilangnya…', T`$3x^2-2x-3$`, [T`$-3x^2+2x+3$`, T`$4x^3-3x^2$`], 'Suku 2x³ saling menghapus.'),
  ], [EXPR(T`$f'(x)=$`, '(3x^2-2x-3)/(x^2+1)^2')]),
  RULE(53, 'chain', T`Gunakan aturan rantai untuk menentukan $\frac{dy}{dx}$ dari $y=(4x^3-2x^2+5)^6$.`, '(4x^3-2x^2+5)^6', [
    S('Fungsi luar dan fungsi dalamnya…', T`luar $u^6$, dalam $u=4x^3-2x^2+5$`, [T`luar $4x^3$, dalam $u^6$`, 'Tidak perlu aturan rantai'], 'Kerjakan dari lapisan terluar ke dalam.', null, 'chain-rule'),
    S('Turunan fungsi dalamnya…', T`$12x^2-4x$`, [T`$12x^2-2x$`, T`$4x^2-4x$`], 'Pangkat turun dan dikalikan koefisien.'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, '6*(4x^3-2x^2+5)^5*(12x^2-4x)', [-1, 1])], { view: [-0.8, 0.8, 0, 40000] }),
  RULE(54, 'chain', T`Tentukan $\frac{dy}{dx}$ untuk $y=\frac{1}{(2x^4-3x+7)^4}$.`, '1/(2x^4-3x+7)^4', [
    S('Tulis ulang sebagai…', T`$(2x^4-3x+7)^{-4}$`, [T`$(2x^4-3x+7)^{4}$`, T`$-4(2x^4-3x+7)$`], 'Pangkat negatif memudahkan aturan rantai.'),
    S('Turunannya…', T`$-4(2x^4-3x+7)^{-5}(8x^3-3)$`, [T`$-4(2x^4-3x+7)^{-3}(8x^3-3)$`, T`$-4(2x^4-3x+7)^{-5}$`], 'Pangkat −4 turun menjadi −5, lalu kali turunan dalam.', null, 'chain-rule'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, '-4*(8x^3-3)/(2x^4-3x+7)^5', [-1, 1.5])]),
  RULE(55, 'chain', T`Tentukan $\frac{dy}{dx}$ dari $y=\sqrt[3]{5x^2-4x+9}$.`, '(5x^2-4x+9)^(1/3)', [
    S('Tulis ulang sebagai…', T`$(5x^2-4x+9)^{1/3}$`, [T`$(5x^2-4x+9)^{3}$`, T`$(5x^2-4x+9)^{-1/3}$`], 'Akar pangkat tiga = pangkat 1/3.'),
    S('Turunannya…', T`$\frac13(5x^2-4x+9)^{-2/3}(10x-4)$`, [T`$\frac13(5x^2-4x+9)^{-2/3}$`, T`$\frac13(5x^2-4x+9)^{2/3}(10x-4)$`], '1/3 − 1 = −2/3.', null, 'chain-rule'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, '(10x-4)/(3*(5x^2-4x+9)^(2/3))')]),
  RULE(56, 'chain', T`Gunakan aturan rantai dan aturan hasil bagi untuk menentukan $\frac{dy}{dx}$ dari $y=\left(\frac{2x-1}{3x+4}\right)^5$.`, '((2x-1)/(3x+4))^5', [
    S('Turunan fungsi dalam (2x − 1)/(3x + 4) adalah…', T`$\frac{11}{(3x+4)^2}$`, [T`$\frac{2}{3}$`, T`$\frac{-11}{(3x+4)^2}$`], '2(3x + 4) − 3(2x − 1) = 11.', null, 'sign'),
    S('Jadi turunannya…', T`$5\left(\frac{2x-1}{3x+4}\right)^4\cdot\frac{11}{(3x+4)^2}$`, [T`$5\left(\frac{2x-1}{3x+4}\right)^4$`, T`$5\left(\frac{2}{3}\right)^4$`], 'Luar dulu, lalu kali turunan dalam.', null, 'chain-rule'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, '55*(2x-1)^4/(3x+4)^6', [0, 2])]),
  RULE(57, 'chain', T`Tentukan $h'(x)$ dari $h(x)=\cos^4(3x^2+2)$.`, 'cos(3x^2+2)^4', [
    S('Lapisan fungsinya, dari luar ke dalam…', T`pangkat 4 → $\cos$ → $3x^2+2$`, [T`$\cos$ → pangkat 4 → $3x^2+2$`, T`$3x^2+2$ → $\cos$ → pangkat 4`], T`$\cos^4 u=(\cos u)^4$.`, null, 'chain-rule'),
    S('Hasil penurunan berlapisnya…', T`$4\cos^3(u)\cdot(-\sin u)\cdot 6x$`, [T`$4\cos^3(u)\cdot\sin u\cdot 6x$`, T`$-4\sin^3(u)\cdot 6x$`], 'Turunan cos adalah −sin.', null, 'sign'),
  ], [EXPR(T`$h'(x)=$`, '-24x*cos(3x^2+2)^3*sin(3x^2+2)', [-1, 1])]),
  RULE(58, 'chain', T`Tentukan $h'(x)$ dari $h(x)=\tan^3(5x-x^2)$.`, 'tan(5x-x^2)^3', [
    S('Turunan tan u adalah…', T`$\sec^2 u$`, [T`$\cot u$`, T`$-\sec^2 u$`], 'Hafalan dasar turunan trigonometri.'),
    S('Hasil penurunan berlapisnya…', T`$3\tan^2(u)\,\sec^2(u)\,(5-2x)$`, [T`$3\tan^2(u)\,(5-2x)$`, T`$3\sec^6(u)\,(5-2x)$`], 'Tiga lapisan: pangkat 3, tan, dan 5x − x².', null, 'chain-rule'),
  ], [EXPR(T`$h'(x)=$`, '3*tan(5x-x^2)^2*sec(5x-x^2)^2*(5-2x)', [-0.25, 0.25])], { view: [-0.35, 0.35, -2, 2] }),
  RULE(59, 'chain', T`Tentukan $f'(x)$ dari $f(x)=\sin\left(\cos(3x^2)\right)$.`, 'sin(cos(3x^2))', [
    S('Lapisan fungsinya, dari luar ke dalam…', T`$\sin$ → $\cos$ → $3x^2$`, [T`$\cos$ → $\sin$ → $3x^2$`, T`$3x^2$ → $\cos$ → $\sin$`], 'Tiga lapisan, tiga faktor.', null, 'chain-rule'),
    S('Hasil penurunannya…', T`$\cos(\cos 3x^2)\cdot(-\sin 3x^2)\cdot 6x$`, [T`$\cos(\cos 3x^2)\cdot\sin 3x^2\cdot 6x$`, T`$-\sin(\sin 3x^2)\cdot 6x$`], 'Setiap lapisan diturunkan sekali dengan isinya tetap.', null, 'sign'),
  ], [EXPR(T`$f'(x)=$`, '-6x*sin(3x^2)*cos(cos(3x^2))', [-1, 1])]),
  RULE(60, 'chain', T`Tentukan $\frac{dy}{dx}$ paling sederhana untuk $y=\sqrt{\frac{1-\sin x}{1+\sin x}}$ (untuk $-\frac\pi2<x<\frac\pi2$).`, 'sqrt((1-sin(x))/(1+sin(x)))', [
    S('Kalikan isi akar dengan (1 − sin x)/(1 − sin x), hasilnya…', T`$\frac{(1-\sin x)^2}{\cos^2 x}$`, [T`$\frac{1-\sin^2 x}{\cos^2 x}$`, T`$\frac{(1-\sin x)^2}{\sin^2 x}$`], T`$(1+\sin x)(1-\sin x)=\cos^2 x$.`),
    S(T`Karena $\cos x>0$ di selang itu, $y$ sama dengan…`, T`$\sec x-\tan x$`, [T`$\tan x-\sec x$`, T`$\csc x-\cot x$`], '√(A²) = |A|, dan (1 − sin x)/cos x positif di selang ini.', null, 'square-root'),
    S('Turunannya, setelah disederhanakan…', T`$-\frac{1}{1+\sin x}$`, [T`$\frac{1}{1+\sin x}$`, T`$\sec x\tan x-\sec^2 x$ tidak bisa disederhanakan`], T`$\sec x\tan x-\sec^2 x=\frac{\sin x-1}{\cos^2 x}=\frac{-(1-\sin x)}{(1-\sin x)(1+\sin x)}$`),
  ], [EXPR(T`$\frac{dy}{dx}=$`, '-1/(1+sin(x))', [-1.3, 1.3])], { view: [-1.3, 1.3, -0.5, 12] }),
  RULE(61, 'chain', T`Tentukan $\frac{dy}{dx}$ paling sederhana untuk $y=\sqrt{\frac{1+\cos 2x}{1-\cos 2x}}$ (untuk $0<x<\frac\pi2$).`, 'sqrt((1+cos(2x))/(1-cos(2x)))', [
    S('Dengan identitas sudut rangkap, isi akarnya menjadi…', T`$\frac{2\cos^2 x}{2\sin^2 x}$`, [T`$\frac{\cos^2 2x}{\sin^2 2x}$`, T`$\frac{2\sin^2 x}{2\cos^2 x}$`], '1 + cos 2x = 2cos² x dan 1 − cos 2x = 2sin² x.'),
    S(T`Untuk $0<x<\frac\pi2$, $y$ sama dengan…`, T`$\cot x$`, [T`$\tan x$`, T`$|\cot x|$ yang tidak bisa diturunkan`], 'cot x positif di kuadran I.'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, '-csc(x)^2', [0.2, 1.4])], { view: [0.1, 1.5, -12, 12] }),
  RULE(62, 'chain', T`Tentukan $f'(x)$ dengan aturan perkalian dan aturan rantai untuk $f(x)=x^3\sin^2(4x-1)$.`, 'x^3*sin(4x-1)^2', [
    S(T`Turunan $\sin^2(4x-1)$ adalah…`, T`$2\sin(4x-1)\cos(4x-1)\cdot 4$`, [T`$2\sin(4x-1)\cdot 4$`, T`$\cos^2(4x-1)\cdot 4$`], 'Pangkat 2 → sin → (4x − 1).', null, 'chain-rule'),
    S('Dengan aturan perkalian, hasilnya…', T`$3x^2\sin^2(4x-1)+8x^3\sin(4x-1)\cos(4x-1)$`, [T`$3x^2\cdot 8\sin(4x-1)\cos(4x-1)$`, T`$3x^2\sin^2(4x-1)$`], T`$u'v+uv'$.`),
  ], [EXPR(T`$f'(x)=$`, '3x^2*sin(4x-1)^2+8x^3*sin(4x-1)*cos(4x-1)', [-1.5, 1.5])]),
  RULE(63, 'chain', T`Hitunglah $f'(x)$ dari $f(x)=e^{-3x}\ln(2x^2+5)$.`, 'e^(-3x)*ln(2x^2+5)', [
    S(T`Turunan $e^{-3x}$ adalah…`, T`$-3e^{-3x}$`, [T`$e^{-3x}$`, T`$-3x\,e^{-3x-1}$`], 'Aturan rantai pada eksponen.', null, 'chain-rule'),
    S(T`Turunan $\ln(2x^2+5)$ adalah…`, T`$\frac{4x}{2x^2+5}$`, [T`$\frac{1}{2x^2+5}$`, T`$\frac{4x}{\ln(2x^2+5)}$`], T`$(\ln u)'=\frac{u'}{u}$.`),
  ], [EXPR(T`$f'(x)=$`, '-3*e^(-3x)*ln(2x^2+5)+4x*e^(-3x)/(2x^2+5)', [-1, 2])]),
  RULE(64, 'rules', T`Tentukan $g'(x)$ paling sederhana untuk $g(x)=\frac{e^{2x}-e^{-2x}}{e^{2x}+e^{-2x}}$.`, '(e^(2x)-e^(-2x))/(e^(2x)+e^(-2x))', [
    S('Pembilang aturan hasil bagi setelah disederhanakan…', T`$2(e^{2x}+e^{-2x})^2-2(e^{2x}-e^{-2x})^2$`, [T`$2(e^{2x}-e^{-2x})^2-2(e^{2x}+e^{-2x})^2$`, T`$2e^{2x}\cdot 2e^{-2x}$`], T`Turunan pembilang $2(e^{2x}+e^{-2x})$, turunan penyebut $2(e^{2x}-e^{-2x})$.`, null, 'sign'),
    S('Selisih kuadrat itu sama dengan…', T`$2\cdot 4=8$`, [T`$2\cdot 2=4$`, T`$0$`], T`$(A+B)^2-(A-B)^2=4AB$ dan $AB=e^{2x}e^{-2x}=1$.`),
  ], [EXPR(T`$g'(x)=$`, '8/(e^(2x)+e^(-2x))^2', [-2, 2])]),
  RULE(65, 'chain', T`Sederhanakan dengan sifat logaritma, lalu tentukan $\frac{dy}{dx}$ untuk $y=\ln\left(\frac{\sqrt{x^2+1}}{2x-3}\right)$, $x>\frac32$.`, 'ln(sqrt(x^2+1)/(2x-3))', [
    S('Bentuk sederhananya…', T`$\frac12\ln(x^2+1)-\ln(2x-3)$`, [T`$\frac12\ln(x^2+1)\cdot\ln(2x-3)$`, T`$\ln\frac12(x^2+1)-\ln(2x-3)$`], T`$\ln\frac AB=\ln A-\ln B$ dan $\ln\sqrt A=\frac12\ln A$.`),
    S('Turunannya…', T`$\frac{x}{x^2+1}-\frac{2}{2x-3}$`, [T`$\frac{2x}{x^2+1}-\frac{2}{2x-3}$`, T`$\frac{x}{x^2+1}-\frac{1}{2x-3}$`], 'Faktor 1/2 menghapus angka 2 dari 2x.', null, 'chain-rule'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, 'x/(x^2+1)-2/(2x-3)', [1.6, 4])], { view: [1.55, 5, -3, 3] }),
  RULE(66, 'chain', T`Tentukan $\frac{dy}{dx}$ dari $y=e^{\sin(2x)}\cos(3x)$.`, 'e^(sin(2x))*cos(3x)', [
    S(T`Turunan $e^{\sin 2x}$ adalah…`, T`$2\cos(2x)\,e^{\sin 2x}$`, [T`$e^{\sin 2x}$`, T`$\cos(2x)\,e^{\sin 2x}$`], 'Eksponen sin(2x) diturunkan: 2cos 2x.', null, 'chain-rule'),
    S('Dengan aturan perkalian, hasilnya…', T`$e^{\sin 2x}\left(2\cos 2x\cos 3x-3\sin 3x\right)$`, [T`$e^{\sin 2x}\left(2\cos 2x\cos 3x+3\sin 3x\right)$`, T`$-6\,e^{\sin 2x}\cos 2x\sin 3x$`], 'Turunan cos 3x adalah −3 sin 3x.', null, 'sign'),
  ], [EXPR(T`$\frac{dy}{dx}=$`, 'e^(sin(2x))*(2*cos(2x)*cos(3x)-3*sin(3x))', [-2, 2])]),
  RULE(67, 'chain', T`Gunakan diferensiasi logaritmik untuk menentukan $\frac{dy}{dx}$ dari $y=x^{\sin x}$, $x>0$.`, 'x^sin(x)', [
    S('Langkah pertama…', T`$\ln y=\sin x\,\ln x$`, [T`$\ln y=\ln(\sin x)\,x$`, T`$y'=\sin x\cdot x^{\sin x-1}$`], 'Pangkatnya memuat x, jadi aturan pangkat biasa tidak berlaku.'),
    S('Turunkan kedua ruas…', T`$\frac{y'}{y}=\cos x\ln x+\frac{\sin x}{x}$`, [T`$\frac{y'}{y}=\cos x\cdot\frac1x$`, T`$y'=\cos x\ln x+\frac{\sin x}{x}$`], T`Ruas kiri: $(\ln y)'=\frac{y'}{y}$; ruas kanan: aturan perkalian.`),
  ], [EXPR(T`$\frac{dy}{dx}=$`, 'x^sin(x)*(cos(x)*ln(x)+sin(x)/x)', [0.3, 3])], { view: [0.05, 4, -1, 3] }),
  RULE(68, 'chain', T`Tentukan $f'(x)$ dari $f(x)=\arctan(3x^2)+\arcsin(2x)$, $|x|<\frac12$.`, 'arctan(3x^2)+arcsin(2x)', [
    S(T`Turunan $\arctan u$ dan $\arcsin u$ adalah…`, T`$\frac{u'}{1+u^2}$ dan $\frac{u'}{\sqrt{1-u^2}}$`, [T`$\frac{u'}{1-u^2}$ dan $\frac{u'}{\sqrt{1+u^2}}$`, T`$\frac{1}{1+u^2}$ dan $\frac{1}{\sqrt{1-u^2}}$`], 'Jangan lupa mengalikan dengan turunan dalam.', null, 'chain-rule'),
    S(T`Dengan $u=3x^2$, suku pertama menjadi…`, T`$\frac{6x}{1+9x^4}$`, [T`$\frac{6x}{1+3x^2}$`, T`$\frac{6x}{1+9x^2}$`], T`$u^2=(3x^2)^2=9x^4$.`),
  ], [EXPR(T`$f'(x)=$`, '6x/(1+9x^4)+2/sqrt(1-4x^2)', [-0.45, 0.45])], { view: [-0.55, 0.55, -2, 2] }),

  IMP(69, T`Tentukan $\frac{dy}{dx}$ secara implisit dari $x^3+y^3-9xy=0$, lalu hitung gradien garis singgung di titik $(4,2)$.`, 'x^3+y^3-9*x*y', [4, 2], [
    S(T`Turunan $y^3$ terhadap $x$ adalah…`, T`$3y^2\,y'$`, [T`$3y^2$`, T`$y^3\,y'$`], 'y adalah fungsi dari x, jadi aturan rantai memberi faktor y′.', null, 'chain-rule'),
    S(T`Turunan $9xy$ terhadap $x$ adalah…`, T`$9y+9x\,y'$`, [T`$9y'$`, T`$9x\,y'$`], 'Aturan perkalian pada x·y.'),
    S(T`Sehingga $y'$ sama dengan…`, T`$\frac{3y-x^2}{y^2-3x}$`, [T`$\frac{x^2-3y}{y^2-3x}$`, T`$\frac{3y-x^2}{3x-y^2}$`], T`Kumpulkan suku $y'$: $(3y^2-9x)y'=9y-3x^2$.`, null, 'sign'),
  ], [NUM('Gradien di (4, 2)', '5/4')], [-6, 6, -6, 6]),
  IMP(70, T`Tentukan $\frac{dy}{dx}$ secara implisit dari $x^2y+xy^2=6$, lalu tentukan garis singgung di $(1,2)$.`, 'x^2*y+x*y^2-6', [1, 2], [
    S(T`Turunan $x^2y$ adalah…`, T`$2xy+x^2y'$`, [T`$2x\,y'$`, T`$2xy$`], 'Aturan perkalian.'),
    S(T`Sehingga $y'$ sama dengan…`, T`$-\frac{2xy+y^2}{x^2+2xy}$`, [T`$\frac{2xy+y^2}{x^2+2xy}$`, T`$-\frac{2xy}{x^2}$`], 'Pindahkan suku tanpa y′ ke ruas kanan.', null, 'sign'),
  ], [NUM('Gradien di (1, 2)', '-8/5'), EXPR('Garis singgung:  y =', '-8/5*x+18/5')], [-4, 5, -4, 6]),
  IMP(71, T`Diberikan $\sin(xy)+y^2=x^2-4$. Tentukan $\frac{dy}{dx}$ secara implisit dan hitung gradien di $(2,0)$.`, 'sin(x*y)+y^2-x^2+4', [2, 0], [
    S(T`Turunan $\sin(xy)$ adalah…`, T`$\cos(xy)\,(y+x\,y')$`, [T`$\cos(xy)$`, T`$\cos(xy)\,y'$`], 'Aturan rantai, lalu aturan perkalian untuk xy.', null, 'chain-rule'),
    S(T`Sehingga $y'$ sama dengan…`, T`$\frac{2x-y\cos(xy)}{x\cos(xy)+2y}$`, [T`$\frac{2x+y\cos(xy)}{x\cos(xy)+2y}$`, T`$\frac{2x}{\cos(xy)+2y}$`], T`Kumpulkan suku $y'$ di kiri.`),
  ], [NUM('Gradien di (2, 0)', '2')], [-4, 4, -4, 4]),
  IMP(72, T`Tentukan $\frac{dy}{dx}$ secara implisit dari $e^{x-y}+x^2=y^2+1$, lalu hitung gradien di $(1,1)$.`, 'e^(x-y)+x^2-y^2-1', [1, 1], [
    S(T`Turunan $e^{x-y}$ adalah…`, T`$e^{x-y}(1-y')$`, [T`$e^{x-y}$`, T`$e^{x-y}(1+y')$`], 'Eksponen x − y diturunkan menjadi 1 − y′.', null, 'chain-rule'),
    S(T`Sehingga $y'$ sama dengan…`, T`$\frac{e^{x-y}+2x}{e^{x-y}+2y}$`, [T`$\frac{e^{x-y}-2x}{e^{x-y}+2y}$`, T`$\frac{2x}{2y}$`], 'Suku y′ dikumpulkan di satu ruas.'),
  ], [NUM('Gradien di (1, 1)', '1')], [-3, 4, -3, 4]),
  RULE(73, 'rules', T`Untuk $y=x\sin(3x)$, tentukan turunan kedua $\frac{d^2y}{dx^2}$ dan sederhanakan.`, 'x*sin(3x)', [
    S(T`$y'$ sama dengan…`, T`$\sin 3x+3x\cos 3x$`, [T`$3x\cos 3x$`, T`$\sin 3x+x\cos 3x$`], 'Aturan perkalian, dengan (sin 3x)′ = 3 cos 3x.', null, 'chain-rule'),
    S(T`$y''$ sama dengan…`, T`$6\cos 3x-9x\sin 3x$`, [T`$3\cos 3x-9x\sin 3x$`, T`$6\cos 3x+9x\sin 3x$`], 'Turunan sin 3x memberi 3 cos 3x, dan turunan 3x cos 3x memberi 3 cos 3x − 9x sin 3x.', null, 'sign'),
  ], [EXPR(T`$y''=$`, '6*cos(3x)-9x*sin(3x)')], { order: 2 }),
  RULE(74, 'rules', T`Tentukan $\frac{d^2y}{dx^2}$ dari $y=e^{2x}\cos x$ dalam bentuk paling sederhana.`, 'e^(2x)*cos(x)', [
    S(T`$y'$ sama dengan…`, T`$e^{2x}(2\cos x-\sin x)$`, [T`$e^{2x}(2\cos x+\sin x)$`, T`$2e^{2x}(-\sin x)$`], 'Aturan perkalian.', null, 'sign'),
    S(T`$y''$ sama dengan…`, T`$e^{2x}(3\cos x-4\sin x)$`, [T`$e^{2x}(4\cos x-3\sin x)$`, T`$e^{2x}(5\cos x)$`], 'Turunkan lagi: 2(2cos x − sin x) + (−2 sin x − cos x).'),
  ], [EXPR(T`$y''=$`, 'e^(2x)*(3*cos(x)-4*sin(x))', [-2, 1.5])], { order: 2 }),
  RULE(75, 'rules', T`Untuk $y=x^2\ln x$, $x>0$, tentukan $\frac{d^2y}{dx^2}$ dan $\frac{d^3y}{dx^3}$.`, 'x^2*ln(x)', [
    S(T`$y'$ sama dengan…`, T`$2x\ln x+x$`, [T`$2x\ln x$`, T`$\frac{2x}{x}$`], 'Aturan perkalian: (x²)′ ln x + x²·(1/x).'),
    S(T`$y''$ sama dengan…`, T`$2\ln x+3$`, [T`$2\ln x+2$`, T`$\frac{2}{x}+1$`], '(2x ln x)′ = 2 ln x + 2, lalu (x)′ = 1.'),
  ], [EXPR(T`$y''=$`, '2*ln(x)+3', [0.3, 3]), EXPR(T`$y'''=$`, '2/x', [0.3, 3])], { order: 2, view: [0.05, 3, -3, 6] }),
  IMP(76, T`Diketahui $x^2+y^2=25$. Dengan diferensiasi implisit, nyatakan $\frac{d^2y}{dx^2}$ dalam bentuk paling sederhana (dalam $x$ dan $y$).`, 'x^2+y^2-25', [3, 4], [
    S(T`$y'$ sama dengan…`, T`$-\frac{x}{y}$`, [T`$\frac{x}{y}$`, T`$-\frac{y}{x}$`], '2x + 2y y′ = 0.', null, 'sign'),
    S(T`$y''$ dengan aturan hasil bagi…`, T`$-\frac{y-x\,y'}{y^2}$`, [T`$-\frac{y+x\,y'}{y^2}$`, T`$-\frac{1}{y'}$`], T`Turunkan $-\frac xy$; ingat $y$ juga fungsi dari $x$.`),
    S(T`Setelah substitusi $y'=-\frac xy$, hasilnya…`, T`$-\frac{x^2+y^2}{y^3}=-\frac{25}{y^3}$`, [T`$-\frac{x^2-y^2}{y^3}$`, T`$-\frac{25}{y^2}$`], 'Gunakan persamaan lingkarannya sendiri: x² + y² = 25.'),
  ], [EXPR(T`$y''=$`, '-25/y^3', [-4, 4], ['x', 'y'], { alts: ['-(x^2+y^2)/y^3'], onCurve: 'circle5' })], [-7, 7, -7, 7]),
];
