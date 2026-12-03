// Simulasi Badai, Bagian V: laju terkait, analisis grafik, optimasi, aturan L'Hôpital, jembatan antiturunan.
import { T, S, NUM, EXPR, LIST, CHOICE } from './kit.js';

const RATE = (n, statement, anim, steps, finals) => ({ n, part: 5, topic: 'implicit', tex: statement, anim, steps, finals });
const ANA = (n, statement, f, view, steps, finals, topic = 'extrema') => ({ n, part: 5, topic, tex: statement, anim: { kind: 'analysis', f, view }, steps, finals });
const OPT = (n, statement, anim, steps, finals) => ({ n, part: 5, topic: 'optim', tex: statement, anim, steps, finals });
const LH = (n, statement, anim, steps, ans) => ({ n, part: 5, topic: 'limcalc', tex: statement, anim, steps, finals: [NUM('Nilai limit', ans)] });
const IVP = (n, statement, anim, steps, finals) => ({ n, part: 5, topic: 'antider', tex: statement, anim: { kind: 'family', ...anim }, steps, finals });
const lhForm = (kind = '0/0') => S('Sebelum memakai L\'Hôpital, periksa bentuknya…', kind === '0/0' ? T`$\frac00$, jadi aturan boleh dipakai` : T`$\frac{\infty}{\infty}$, jadi aturan boleh dipakai`,
  [T`$\frac{1}{0}$, jadi aturan boleh dipakai`, 'Bentuknya tidak perlu diperiksa'], 'Aturan L\'Hôpital hanya sah untuk bentuk 0/0 atau ∞/∞. Tanpa pemeriksaan ini, jawabannya bisa salah.', null, 'zero-over-zero');

export const PART3 = [
  RATE(77, T`Tangki kerucut terbalik berjari-jari atas 4 m dan tinggi 8 m diisi air dengan laju tetap $3\ \text{m}^3/\text{menit}$. Berapa laju kenaikan tinggi air saat kedalamannya 5 m?`,
    { kind: 'cone', R: 4, H: 8, rate: 3, at: 5 }, [
      S('Hubungan jari-jari permukaan air r dan kedalaman h…', T`$r=\frac{h}{2}$`, [T`$r=2h$`, T`$r=4$ (tetap)`], 'Segitiga sebangun: r/h = 4/8. Jari-jari air ikut berubah.', null, 'volume-setup'),
      S('Volume air sebagai fungsi h…', T`$V=\frac{\pi h^3}{12}$`, [T`$V=\frac{\pi h^3}{3}$`, T`$V=\frac{\pi h^2}{12}$`], T`$\frac13\pi\left(\frac h2\right)^2h$.`),
      S('Turunkan terhadap waktu…', T`$\frac{dV}{dt}=\frac{\pi h^2}{4}\frac{dh}{dt}$`, [T`$\frac{dV}{dt}=\frac{\pi h^2}{4}$`, T`$\frac{dV}{dt}=\frac{\pi h^3}{12}\frac{dh}{dt}$`], 'Aturan rantai: dh/dt muncul karena h bergantung pada t.', null, 'chain-rule'),
    ], [NUM(T`$\frac{dh}{dt}$ saat $h=5$ (m/menit)`, '12/(25*pi)')]),
  RATE(78, T`Balon bola ditiup sehingga volumenya bertambah $10\ \text{cm}^3/\text{detik}$. Tentukan laju pertambahan jari-jari saat diameternya 20 cm.`,
    { kind: 'balloon', rate: 10, at: 10 }, [
      S('Jari-jari saat itu…', '10 cm', ['20 cm', '5 cm'], 'Diameter = 2r.', null, 'diameter-radius'),
      S('Hubungan lajunya…', T`$\frac{dV}{dt}=4\pi r^2\frac{dr}{dt}$`, [T`$\frac{dV}{dt}=\frac43\pi r^3\frac{dr}{dt}$`, T`$\frac{dV}{dt}=4\pi r\frac{dr}{dt}$`], T`Turunan $\frac43\pi r^3$ terhadap $t$.`, null, 'chain-rule'),
    ], [NUM(T`$\frac{dr}{dt}$ (cm/detik)`, '1/(40*pi)')]),
  RATE(79, T`Tangga 5 m bersandar pada dinding. Ujung bawahnya ditarik menjauhi dinding dengan laju 0,6 m/detik. Berapa laju turunnya ujung atas saat ujung bawah berjarak 3 m dari dinding?`,
    { kind: 'ladder', L: 5, rate: 0.6, at: 3 }, [
      S('Hubungan x (jarak bawah) dan y (tinggi atas)…', T`$x^2+y^2=25$`, [T`$x+y=5$`, T`$x^2-y^2=25$`], 'Teorema Pythagoras; panjang tangga tetap.'),
      S('Turunkan terhadap waktu…', T`$2x\frac{dx}{dt}+2y\frac{dy}{dt}=0$`, [T`$2x+2y=0$`, T`$2x\frac{dx}{dt}=2y\frac{dy}{dt}$`], 'Panjang tangga konstan, jadi turunannya 0.', null, 'chain-rule'),
      S('Saat x = 3, nilai y…', '4', ['5', '2'], '√(25 − 9).'),
    ], [NUM('Laju turunnya ujung atas (m/detik)', '0.45', { wrong: [['-0.45', 'Tanda negatif artinya y berkurang. Yang ditanya besar laju turunnya, jadi tulis 0,45.']] })]),
  RATE(80, T`Riak air berbentuk lingkaran membesar dengan jari-jari bertambah 2 cm/detik. Tentukan laju pertambahan luasnya saat kelilingnya $12\pi$ cm.`,
    { kind: 'ripple', rate: 2, at: 6 }, [
      S('Jari-jari saat keliling 12π…', '6 cm', ['12 cm', '3 cm'], 'K = 2πr.', null, 'diameter-radius'),
      S('Hubungan lajunya…', T`$\frac{dA}{dt}=2\pi r\frac{dr}{dt}$`, [T`$\frac{dA}{dt}=\pi r^2\frac{dr}{dt}$`, T`$\frac{dA}{dt}=2\pi\frac{dr}{dt}$`], T`Turunan $\pi r^2$.`, null, 'chain-rule'),
    ], [NUM(T`$\frac{dA}{dt}$ (cm²/detik)`, '24*pi')]),
  RATE(81, T`Tangki tabung tegak berjari-jari 2 m dikuras dengan laju $4\ \text{m}^3/\text{menit}$. Tentukan laju penurunan tinggi air.`,
    { kind: 'cylinder', R: 2, rate: 4 }, [
      S('Volume air sebagai fungsi tinggi h…', T`$V=4\pi h$`, [T`$V=2\pi h$`, T`$V=\frac{4}{3}\pi h^3$`], 'Jari-jari tabung tetap, π·2²·h.'),
      S('Hubungan lajunya…', T`$\frac{dV}{dt}=4\pi\frac{dh}{dt}$ dengan $\frac{dV}{dt}=-4$`, [T`$\frac{dV}{dt}=4\pi\frac{dh}{dt}$ dengan $\frac{dV}{dt}=4$`, T`$\frac{dV}{dt}=4\pi h\frac{dh}{dt}$`], 'Dikuras berarti volume berkurang: tandanya negatif.', null, 'sign'),
    ], [NUM('Laju penurunan tinggi (m/menit)', '1/pi', { wrong: [['-1/pi', 'Tanda negatif artinya tinggi berkurang. Yang ditanya besar laju penurunannya.']] })]),

  ANA(82, T`Untuk $f(x)=x^3-3x^2-9x+5$, tentukan interval naik/turun, ekstrem lokal, interval kecekungan, dan titik belok.`, 'x^3-3x^2-9x+5', [-3.5, 5.5, -30, 16], [
    S(T`$f'(x)$ difaktorkan menjadi…`, T`$3(x-3)(x+1)$`, [T`$3(x+3)(x-1)$`, T`$(3x-3)(x+1)$`], T`$f'(x)=3x^2-6x-9=3(x^2-2x-3)$.`),
    S(T`Tanda $f'$ menunjukkan $f$…`, T`naik di $(-\infty,-1)$ dan $(3,\infty)$, turun di $(-1,3)$`, [T`turun di $(-\infty,-1)$ dan $(3,\infty)$, naik di $(-1,3)$`, T`naik di $(-1,3)$ saja`], 'Uji satu titik di setiap selang, misalnya x = 0: f′(0) = −9 < 0.', null, 'sign-analysis'),
    S(T`$f''(x)=6x-6$, jadi titik beloknya di…`, T`$x=1$`, [T`$x=-1$ dan $x=3$`, T`$x=6$`], 'f″ berganti tanda di x = 1.'),
  ], [NUM('x titik maksimum lokal', '-1'), NUM('Nilai maksimum lokal', '10'), NUM('x titik minimum lokal', '3'), NUM('Nilai minimum lokal', '-22'), NUM('x titik belok', '1')], 'mono'),
  ANA(83, T`Untuk $f(x)=x^4-4x^3+10$, tentukan interval kemonotonan, ekstrem lokal, interval kecekungan, dan semua titik belok.`, 'x^4-4x^3+10', [-1.5, 4.5, -22, 22], [
    S(T`$f'(x)$ difaktorkan menjadi…`, T`$4x^2(x-3)$`, [T`$4x(x-3)$`, T`$4x^2(x+3)$`], T`$4x^3-12x^2=4x^2(x-3)$.`),
    S(T`Apakah $x=0$ titik ekstrem?`, T`Bukan: $f'$ tidak berganti tanda di $x=0$ (negatif di kedua sisinya)`, ['Ya, titik maksimum lokal', 'Ya, titik minimum lokal'], 'Faktor x² selalu nonnegatif, jadi tanda f′ di sekitar 0 tidak berubah.', null, 'sign-analysis'),
    S(T`$f''(x)=12x(x-2)$, jadi titik beloknya di…`, T`$x=0$ dan $x=2$`, [T`$x=2$ saja`, T`$x=3$`], 'f″ berganti tanda di kedua titik itu.'),
  ], [NUM('x titik minimum lokal', '3'), NUM('Nilai minimum lokal', '-17'), LIST('x semua titik belok', [0, 2])], 'mono'),
  ANA(84, T`Untuk $f(x)=2x^3-9x^2+12x-4$, tentukan interval naik/turun, ekstrem lokal, interval kecekungan, dan titik belok.`, '2x^3-9x^2+12x-4', [-0.5, 3.5, -4, 4], [
    S(T`$f'(x)$ difaktorkan menjadi…`, T`$6(x-1)(x-2)$`, [T`$6(x+1)(x+2)$`, T`$(6x-1)(x-2)$`], T`$6x^2-18x+12=6(x^2-3x+2)$.`),
    S('Jenis titik kritisnya…', T`maksimum lokal di $x=1$, minimum lokal di $x=2$`, [T`minimum lokal di $x=1$, maksimum lokal di $x=2$`, 'keduanya maksimum'], 'f′ berganti tanda dari + ke − di x = 1, dan dari − ke + di x = 2.', null, 'sign-analysis'),
    S(T`$f''(x)=12x-18$, jadi titik beloknya di…`, T`$x=\frac32$`, [T`$x=\frac23$`, T`$x=18$`], '12x − 18 = 0.'),
  ], [NUM('Nilai maksimum lokal', '1'), NUM('Nilai minimum lokal', '0'), NUM('x titik belok', '3/2'), NUM('y titik belok', '1/2')], 'mono'),
  ANA(85, T`Tentukan nilai maksimum dan minimum mutlak $f(x)=x^3-12x+7$ pada selang $[-3,4]$.`, 'x^3-12x+7', [-3.5, 4.5, -12, 26], [
    S('Titik kritis di dalam selang…', T`$x=-2$ dan $x=2$`, [T`$x=2$ saja`, T`$x=\pm\sqrt{12}$`], T`$3x^2-12=0$.`),
    S('Kandidat yang harus dibandingkan…', T`$f(-3),f(-2),f(2),f(4)$`, [T`$f(-2)$ dan $f(2)$ saja`, T`$f(-3)$ dan $f(4)$ saja`], 'Pada selang tertutup, ujung selang juga kandidat.', null, 'sign-analysis'),
  ], [NUM('Nilai maksimum mutlak', '23'), NUM('Nilai minimum mutlak', '-9')]),

  OPT(86, T`Kotak terbuka dibuat dari karton $18\times18$ cm dengan memotong persegi $x\times x$ di keempat sudutnya. Tentukan $x$ agar volumenya maksimum dan hitung volumenya.`,
    { kind: 'box', s: 18, best: 3 }, [
      S('Volume kotak sebagai fungsi x…', T`$V=x(18-2x)^2$`, [T`$V=x(18-x)^2$`, T`$V=x^2(18-2x)$`], 'Setiap sisi alas berkurang 2x (dipotong di dua ujung).', null, 'optim-model'),
      S(T`$V'(x)=0$ memberi…`, T`$(18-2x)(18-6x)=0$, jadi $x=3$`, [T`$x=9$`, T`$x=3$ dan $x=9$ keduanya maksimum`], 'x = 9 membuat alasnya nol (volume 0), jadi bukan maksimum.'),
    ], [NUM('x (cm)', '3'), NUM('Volume maksimum (cm³)', '432')]),
  OPT(87, T`Petani punya 240 m pagar untuk lahan persegi panjang yang satu sisinya berbatasan dengan sungai (tidak dipagar). Tentukan ukuran lahan agar luasnya maksimum, beserta luasnya.`,
    { kind: 'fence', P: 240, best: 60 }, [
      S('Model pagarnya (x = sisi tegak lurus sungai, y = sisi sejajar sungai)…', T`$2x+y=240$`, [T`$2x+2y=240$`, T`$x+y=240$`], 'Sisi sepanjang sungai tidak dipagar.', null, 'optim-model'),
      S('Luas sebagai fungsi x…', T`$A=x(240-2x)$`, [T`$A=x(120-x)$`, T`$A=2x(240-x)$`], 'Substitusi y = 240 − 2x.'),
    ], [NUM('Sisi tegak lurus sungai (m)', '60'), NUM('Sisi sejajar sungai (m)', '120'), NUM('Luas maksimum (m²)', '7200')]),
  OPT(88, T`Kaleng tabung tertutup bervolume $128\pi\ \text{cm}^3$. Tentukan jari-jari $r$ dan tinggi $h$ agar luas bahannya minimum.`,
    { kind: 'can', V: 128 * Math.PI, best: 4 }, [
      S('Luas permukaan sebagai fungsi r…', T`$S=2\pi r^2+\frac{256\pi}{r}$`, [T`$S=\pi r^2+\frac{256\pi}{r}$`, T`$S=2\pi r^2+\frac{128\pi}{r}$`], T`$h=\frac{128}{r^2}$, lalu $2\pi rh=\frac{256\pi}{r}$. Ada alas DAN tutup.`, null, 'optim-model'),
      S(T`$S'(r)=0$ memberi…`, T`$r^3=64$`, [T`$r^2=64$`, T`$r^3=128$`], T`$4\pi r-\frac{256\pi}{r^2}=0$.`),
    ], [NUM('Jari-jari r (cm)', '4'), NUM('Tinggi h (cm)', '8')]),
  OPT(89, T`Persegi panjang beralas di sumbu-x dengan kedua titik sudut atasnya pada parabola $y=12-x^2$. Tentukan ukurannya agar luasnya maksimum, serta luas maksimumnya.`,
    { kind: 'rectParab', best: 2 }, [
      S('Luas sebagai fungsi x (x = absis titik sudut kanan)…', T`$A=2x(12-x^2)$`, [T`$A=x(12-x^2)$`, T`$A=2x\cdot12$`], 'Lebar alasnya 2x karena simetris terhadap sumbu-y.', null, 'optim-model'),
      S(T`$A'(x)=0$ memberi…`, T`$24-6x^2=0$, jadi $x=2$`, [T`$12-3x^2=0$, jadi $x=2$, lebarnya 2`, T`$x=\sqrt{12}$`], 'Lebar alas = 2x = 4, tinggi = 12 − 4 = 8.'),
    ], [NUM('Panjang alas', '4'), NUM('Tinggi', '8'), NUM('Luas maksimum', '32')]),

  LH(90, T`Hitunglah $\displaystyle\lim_{x\to0}\frac{e^{3x}-1-3x}{x^2}$ dengan aturan L'Hôpital, dan periksa syarat bentuk tak tentunya di setiap tahap.`, { kind: 'limit', f: '(e^(3x)-1-3x)/x^2', a: 0, span: 0.6 }, [
    lhForm(), S('Setelah diturunkan sekali…', T`$\frac{3e^{3x}-3}{2x}$, masih $\frac00$`, [T`$\frac{3e^{3x}-3}{2x}$, langsung bernilai 0`, T`$\frac{3e^{3x}}{2x}$`], 'Periksa lagi bentuknya sebelum menurunkan untuk kedua kalinya.'),
    S('Setelah diturunkan kedua kali…', T`$\frac{9e^{3x}}{2}\to\frac92$`, [T`$\frac{9e^{3x}}{2x}\to\infty$`, T`$\frac{3e^{3x}}{2}\to\frac32$`], 'Sekarang bentuknya bukan tak tentu lagi.'),
  ], '9/2'),
  LH(91, T`Gunakan aturan L'Hôpital untuk menentukan $\displaystyle\lim_{x\to0}\frac{x-\sin x}{x^3}$.`, { kind: 'limit', f: '(x-sin(x))/x^3', a: 0, span: 1.5 }, [
    lhForm(), S('Berapa kali aturan dipakai sampai bentuknya bukan 0/0?', 'Tiga kali', ['Sekali', 'Dua kali'], T`$\frac{1-\cos x}{3x^2}\to\frac{\sin x}{6x}\to\frac{\cos x}{6}$.`),
  ], '1/6'),
  LH(92, T`Hitunglah $\displaystyle\lim_{x\to\infty}\frac{\ln(x^2+1)}{x}$ dengan aturan L'Hôpital.`, { kind: 'limitInf', f: 'ln(x^2+1)/x', dir: 1, L: 0 }, [
    lhForm('inf'), S('Setelah diturunkan…', T`$\frac{2x}{x^2+1}\to0$`, [T`$\frac{2x}{x^2+1}\to2$`, T`$\frac{1}{x^2+1}\to0$ karena turunan ln adalah 1/x`], 'Pangkat penyebut lebih tinggi daripada pembilang.', null, 'chain-rule'),
  ], '0'),
  LH(93, T`Ubah bentuk $0\cdot(-\infty)$ berikut menjadi pecahan, lalu hitung dengan aturan L'Hôpital: $\displaystyle\lim_{x\to0^+}x\ln x$.`, { kind: 'limit', f: 'x*ln(x)', a: 0, side: 'right', span: 1 }, [
    S('Bentuk pecahan yang tepat…', T`$\frac{\ln x}{1/x}$ (bentuk $\frac{-\infty}{\infty}$)`, [T`$\frac{x}{1/\ln x}$`, T`$\frac{x}{\ln x}$`], 'Pilih bentuk yang turunannya sederhana.'),
    S('Setelah diturunkan…', T`$\frac{1/x}{-1/x^2}=-x\to0$`, [T`$\frac{1/x}{1/x^2}=x\to0$`, T`$\frac{1}{-1}=-1$`], T`$\left(\frac1x\right)'=-\frac{1}{x^2}$.`, null, 'sign'),
  ], '0'),
  LH(94, T`Gunakan aturan L'Hôpital untuk menghitung $\displaystyle\lim_{x\to1}\frac{x^3-3x+2}{x^3-x^2-x+1}$.`, { kind: 'limit', f: '(x^3-3x+2)/(x^3-x^2-x+1)', a: 1, span: 1.2 }, [
    lhForm(), S('Setelah diturunkan sekali…', T`$\frac{3x^2-3}{3x^2-2x-1}$, masih $\frac00$`, [T`$\frac{3x^2-3}{3x^2-2x-1}=0$`, T`$\frac{3x^2}{3x^2-2x}$`], 'Di x = 1, keduanya masih nol (akar ganda).'),
    S('Setelah diturunkan kedua kali…', T`$\frac{6x}{6x-2}\to\frac64$`, [T`$\frac{6x}{6x}\to1$`, T`$\frac{6}{6}\to1$`], 'Sekarang substitusi langsung.'),
  ], '3/2'),

  IVP(95, T`Gradien garis singgung kurva $y=f(x)$ di setiap titik adalah $\frac{dy}{dx}=9x^2-6x+4$. Jika kurva melalui $(1,5)$, tentukan $f(x)$.`, { F: '3x^3-3x^2+4x', C: 1, pt: [1, 5] }, [
    S('Antiturunan umumnya…', T`$3x^3-3x^2+4x+C$`, [T`$18x-6+C$`, T`$9x^3-6x^2+4x+C$`], 'Naikkan pangkat satu, lalu bagi dengan pangkat baru.', null, 'plus-c'),
    S('Dari f(1) = 5…', T`$4+C=5$, jadi $C=1$`, [T`$C=5$`, T`$4+C=0$`], 'Syarat awal memilih satu kurva dari keluarga kurvanya.'),
  ], [EXPR('f(x) =', '3x^3-3x^2+4x+1')]),
  IVP(96, T`Diketahui $f'(x)=4x^3+3x^2-2x+1$ dan $f(2)=20$. Tentukan $f(x)$.`, { F: 'x^4+x^3-x^2+x', C: -2, pt: [2, 20] }, [
    S('Antiturunan umumnya…', T`$x^4+x^3-x^2+x+C$`, [T`$x^4+x^3-x^2+C$`, T`$12x^2+6x-2+C$`], 'Konstanta 1 menjadi x.', null, 'plus-c'),
    S('Dari f(2) = 20…', T`$22+C=20$, jadi $C=-2$`, [T`$C=20$`, T`$22+C=0$`], '16 + 8 − 4 + 2 = 22.'),
  ], [EXPR('f(x) =', 'x^4+x^3-x^2+x-2')]),
  IVP(97, T`Partikel bergerak dengan percepatan $a(t)=6t-4\ \text{m/s}^2$, kecepatan awal $v(0)=5$, dan posisi awal $s(0)=2$. Tentukan $v(t)$ dan $s(t)$.`, { F: 't^3-2t^2+5t', C: 2, pt: [0, 2], v: 't' }, [
    S('Kecepatan adalah antiturunan percepatan…', T`$v(t)=3t^2-4t+C_1$, dengan $C_1=5$`, [T`$v(t)=6t^2-4t+5$`, T`$v(t)=3t^2-4t$`], 'v′ = a, dan v(0) = 5 menentukan C₁.', null, 'plus-c'),
    S('Posisi adalah antiturunan kecepatan…', T`$s(t)=t^3-2t^2+5t+C_2$, dengan $C_2=2$`, [T`$s(t)=t^3-2t^2+5t$`, T`$s(t)=6t-4+2$`], 's′ = v, dan s(0) = 2.'),
  ], [EXPR('v(t) =', '3t^2-4t+5', [0, 4], ['t']), EXPR('s(t) =', 't^3-2t^2+5t+2', [0, 4], ['t'])]),
  IVP(98, T`Kemiringan garis singgung kurva $y=f(x)$ memenuhi $f'(x)=3\cos x-2\sin x$. Jika kurva melalui $(0,4)$, tentukan $f(x)$.`, { F: '3*sin(x)+2*cos(x)', C: 2, pt: [0, 4] }, [
    S('Antiturunan umumnya…', T`$3\sin x+2\cos x+C$`, [T`$3\sin x-2\cos x+C$`, T`$-3\sin x-2\cos x+C$`], T`Antiturunan $-\sin x$ adalah $\cos x$.`, null, 'sign'),
    S('Dari f(0) = 4…', T`$2+C=4$, jadi $C=2$`, [T`$C=4$`, T`$3+C=4$`], 'sin 0 = 0 dan cos 0 = 1.'),
  ], [EXPR('f(x) =', '3*sin(x)+2*cos(x)+2')]),
  IVP(99, T`Analisis konseptual: "Jika $F'(x)=G'(x)$ di seluruh $\mathbb{R}$, maka grafik $F$ dan $G$ pasti hasil pergeseran vertikal satu sama lain." Benar atau salah? Kaitkan dengan konstanta $+C$.`, { F: 'x^3/3-x', C: 0, demo: true }, [
    S(T`Misalkan $H=F-G$. Maka $H'(x)$ sama dengan…`, '0 untuk semua x', ['F′(x) · G′(x)', 'Tidak bisa ditentukan'], 'Turunan selisih adalah selisih turunan.'),
    S('Teorema yang menjamin H konstan…', 'Teorema Nilai Rata-rata', ['Teorema Nilai Antara', 'Aturan L\'Hôpital'], 'Untuk a < b, H(b) − H(a) = H′(c)(b − a) = 0.'),
    S('Syarat penting yang membuat pernyataannya berlaku…', 'Domainnya selang yang tidak terputus (di sini seluruh ℝ)', ['F dan G harus polinom', 'F dan G harus kontinu di 0 saja'], 'Pada domain berlubang, konstanta di tiap potongan bisa berbeda.'),
  ], [CHOICE('Pernyataan itu…', 'Benar: F − G konstan, jadi G = F + C (pergeseran vertikal)', ['Salah: turunan sama tidak menjamin selisihnya konstan', 'Benar, tetapi pergeserannya horizontal'])]),
  { n: 100, part: 5, topic: 'antider', tex: T`Diketahui $f(x)=(2x^3+5)^4$. (a) Tentukan $f'(x)$ dengan aturan rantai. (b) Jelaskan bagaimana membalik aturan rantai membantu menemukan antiturunan $g(x)=24x^2(2x^3+5)^3$.`,
    anim: { kind: 'family', F: '(2x^3+5)^4', C: 0, demo: true, view: [-1.6, 0.9, -50, 900] },
    steps: [S('(a) Turunannya…', T`$4(2x^3+5)^3\cdot 6x^2$`, [T`$4(2x^3+5)^3$`, T`$4(6x^2)^3$`], 'Luar: pangkat 4. Dalam: 2x³ + 5.', null, 'chain-rule'),
      S('(b) Perhatikan bahwa g(x) adalah…', T`tepat $f'(x)$, karena $4\cdot6=24$`, [T`setengah dari $f'(x)$`, T`$f(x)$ itu sendiri`], 'Antiturunan dari f′ adalah f + C.'),
      S('Pola umum membalik aturan rantai…', T`$\int u^n\,u'\,dx=\frac{u^{n+1}}{n+1}+C$`, [T`$\int u^n\,dx=\frac{u^{n+1}}{n+1}+C$ tanpa syarat`, T`$\int u^n\,u'\,dx=n\,u^{n-1}+C$`], 'Inilah ide integral substitusi.', null, 'plus-c')],
    finals: [EXPR(T`$f'(x)=$`, '24x^2*(2x^3+5)^3', [-1, 1]), EXPR(T`Antiturunan $g(x)$ (boleh dengan $+C$) =`, '(2x^3+5)^4', [-1, 1], ['x'], { constant: true })] },
];
