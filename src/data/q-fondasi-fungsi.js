// Bank soal Pulau 1 (Fondasi) & Pulau 2 (Fungsi). Semua soal ditulis baru.
// Skema: lihat src/data/bank.js. cat = kategori A–J (taksonomi pola soal).
import { randInt, pick } from '../math/numeric.js';
const r = String.raw;

export const Q_FONDASI_FUNGSI = [
  // ---------------- real ----------------
  {
    id: 'real-1', topic: 'real', level: 1, cat: 'C', fmt: 'mc',
    obj: 'Menyelesaikan pertidaksamaan linear dan membalik tanda saat membagi dengan bilangan negatif.',
    q: r`Himpunan penyelesaian $3-2x\le7$ adalah…`,
    choices: [r`$x\ge-2$`, r`$x\le-2$`, r`$x\ge2$`, r`$x\le5$`], ans: 0,
    wrong: [[1, 'Saat kedua ruas dibagi −2, arah tanda ketidaksamaan harus dibalik.'], [2, 'Periksa tanda: −2x ≤ 4, jadi x ≥ −2 (bukan 2).']],
    hints: ['Isolasi suku x di satu ruas.', 'Membagi dengan bilangan negatif membalik arah ≤ menjadi ≥.', r`$-2x\le4 \Rightarrow x\ \square\ -2$.`],
    sol: [[r`$-2x\le7-3=4$`, 'Kurangi 3 dari kedua ruas.'], [r`$x\ge-2$`, 'Bagi −2 dan balik tanda.']],
    interp: 'Semua bilangan mulai dari −2 ke kanan memenuhi.',
    gen: (rnd) => {
      const a = randInt(rnd, 2, 5), b = randInt(rnd, 1, 9), c = b + a * randInt(rnd, 1, 4);
      const t = (c - b) / -a;
      return {
        q: r`Himpunan penyelesaian $${b}-${a}x\le${c}$ adalah…`,
        choices: [r`$x\ge${t}$`, r`$x\le${t}$`, r`$x\ge${-t}$`, r`$x\le${c - b}$`], ans: 0,
        sol: [[r`$-${a}x\le${c - b}$`, `Kurangi ${b}.`], [r`$x\ge${t}$`, `Bagi −${a}, balik tanda.`]],
      };
    },
  },
  {
    id: 'real-2', topic: 'real', level: 2, cat: 'D', fmt: 'mc',
    obj: 'Menyelesaikan pertidaksamaan rasional dengan uji tanda.',
    q: r`Himpunan penyelesaian $\dfrac{x-1}{x+2}\ge0$ adalah…`,
    choices: [r`$(-\infty,-2)\cup[1,\infty)$`, r`$(-\infty,-2]\cup[1,\infty)$`, r`$[-2,1]$`, r`$[1,\infty)$`], ans: 0,
    wrong: [[1, 'x = −2 membuat penyebut nol, jadi tidak boleh ikut (gunakan kurung buka).'], [2, 'Itu selang di mana pecahan negatif. Uji satu titik, misalnya x = 0.'], [3, 'Kamu mengalikan dengan (x + 2) tanpa memperhatikan tandanya; selang x < −2 juga memenuhi.']],
    hints: ['Tanda pecahan hanya bisa berubah di pembuat nol pembilang dan penyebut.', 'Titik kritis: x = 1 dan x = −2. Uji tanda di tiga selang.', r`Di $x=-3$: $\frac{-4}{-1}>0$; di $x=0$: negatif; di $x=2$: positif.`],
    sol: [[r`Titik kritis $x=1$, $x=-2$`, 'Batas selang uji.'], [r`Tanda: $+,\,-,\,+$`, 'Uji satu titik per selang.'], [r`$(-\infty,-2)\cup[1,\infty)$`, 'Sertakan x = 1 (nilai 0), tolak x = −2.']],
    interp: 'Pecahan nonnegatif di luar selang (−2, 1).',
  },
  {
    id: 'real-3', topic: 'real', level: 2, cat: 'C', fmt: 'mc',
    obj: 'Menyelesaikan pertidaksamaan kuadrat.',
    q: r`Penyelesaian $x^2-x-6<0$ adalah…`,
    choices: [r`$-2<x<3$`, r`$x<-2$ atau $x>3$`, r`$-3<x<2$`, r`$x<3$`], ans: 0,
    wrong: [[1, 'Itu daerah di mana ekspresi positif. Parabola terbuka ke atas bernilai negatif di antara akar.'], [2, 'Periksa faktorisasi: (x − 3)(x + 2), jadi akarnya 3 dan −2.']],
    hints: ['Faktorkan.', '(x − 3)(x + 2) < 0.', 'Hasil kali negatif berarti kedua faktor berbeda tanda.'],
    sol: [[r`$(x-3)(x+2)<0$`, 'Faktorkan.'], [r`$-2<x<3$`, 'Di antara akar, parabola di bawah sumbu.']],
    verify: { k: 'roots', f: 'x^2-x-6', expect: [-2, 3] },
  },
  {
    id: 'real-4', topic: 'real', level: 3, cat: 'G', fmt: 'mc',
    obj: 'Memodelkan syarat keuntungan positif dengan pertidaksamaan kuadrat.',
    q: r`Keuntungan sebuah usaha kecil (juta rupiah) saat memproduksi $x$ ratus unit adalah $P(x)=-x^2+12x-20$. Untuk nilai $x$ berapa usaha itu **untung** ($P>0$)?`,
    choices: [r`$2<x<10$`, r`$x<2$ atau $x>10$`, r`$x>2$`, r`$0<x<12$`], ans: 0,
    wrong: [[1, 'Kalikan −1 membalik tanda: x² − 12x + 20 < 0, sehingga solusinya di antara akar.'], [2, 'Produksi terlalu banyak juga merugi: ada batas atas.']],
    hints: ['Tulis −x² + 12x − 20 > 0.', 'Kalikan −1 dan balik tanda: x² − 12x + 20 < 0.', '(x − 2)(x − 10) < 0.'],
    sol: [[r`$x^2-12x+20<0$`, 'Kalikan −1, balik tanda.'], [r`$(x-2)(x-10)<0$`, 'Faktorkan.'], [r`$2<x<10$`, 'Di antara akar.']],
    interp: 'Antara 200 dan 1.000 unit usaha untung; di luar itu merugi.',
    verify: { k: 'roots', f: '-x^2+12x-20', expect: [2, 10] },
  },
  // ---------------- abs ----------------
  {
    id: 'abs-1', topic: 'abs', level: 1, cat: 'C', fmt: 'list',
    obj: 'Menyelesaikan persamaan nilai mutlak dengan dua kasus.',
    q: r`Tentukan semua $x$ yang memenuhi $|2x-3|=5$. (Pisahkan dengan koma.)`,
    ans: [4, -1],
    wrong: [[[4], 'Kasus negatif terlupa: 2x − 3 = −5 juga memenuhi.']],
    hints: ['|u| = 5 berarti u = 5 atau u = −5.', 'Selesaikan 2x − 3 = 5 dan 2x − 3 = −5.', 'Kasus kedua: 2x = −2.'],
    sol: [[r`$2x-3=5 \Rightarrow x=4$`, 'Kasus positif.'], [r`$2x-3=-5 \Rightarrow x=-1$`, 'Kasus negatif.']],
    interp: 'Dua titik yang berjarak 5/2 dari 3/2.',
    verify: { k: 'roots', f: 'abs(2x-3)-5', expect: [-1, 4] },
    gen: (rnd) => {
      const a = pick(rnd, [2, 3]), b = randInt(rnd, 1, 7), lo = Math.ceil((b + 1) / a), x1 = randInt(rnd, lo, lo + 4);
      const c = a * x1 - b; const x2 = (b - c) / a;
      return { q: r`Tentukan semua $x$ yang memenuhi $|${a}x-${b}|=${c}$.`, ans: [x1, x2], wrong: [[[x1], 'Kasus negatif terlupa.']],
        sol: [[r`$${a}x-${b}=${c} \Rightarrow x=${x1}$`, 'Kasus positif.'], [r`$${a}x-${b}=-${c} \Rightarrow x=${+x2.toFixed(4)}$`, 'Kasus negatif.']],
        verify: { k: 'roots', f: `abs(${a}x-${b})-${c}`, expect: [x1, x2] } };
    },
  },
  {
    id: 'abs-2', topic: 'abs', level: 2, cat: 'C', fmt: 'mc',
    obj: 'Membaca |x − c| < k sebagai jarak.',
    q: r`Penyelesaian $|x-2|<3$ adalah…`,
    choices: [r`$-1<x<5$`, r`$x<5$`, r`$x<-1$ atau $x>5$`, r`$-5<x<1$`], ans: 0,
    wrong: [[1, 'Ada batas bawah juga: jarak ke 2 kurang dari 3 dari kedua arah.'], [2, 'Itu untuk |x − 2| > 3.']],
    hints: ['|x − 2| adalah jarak x ke 2.', '−3 < x − 2 < 3.', 'Tambahkan 2 ke semua ruas.'],
    sol: [[r`$-3<x-2<3$`, 'Definisi.'], [r`$-1<x<5$`, 'Tambah 2.']],
  },
  {
    id: 'abs-3', topic: 'abs', level: 2, cat: 'D', fmt: 'mc',
    obj: 'Menyelesaikan |ax + b| ≥ k.',
    q: r`Penyelesaian $|3x+1|\ge4$ adalah…`,
    choices: [r`$x\le-\frac53$ atau $x\ge1$`, r`$-\frac53\le x\le1$`, r`$x\ge1$`, r`$x\le-1$ atau $x\ge\frac53$`], ans: 0,
    wrong: [[1, 'Itu penyelesaian |3x + 1| ≤ 4. "≥" berarti di luar selang.'], [2, 'Kasus 3x + 1 ≤ −4 terlupa.'], [3, 'Periksa tanda: 3x + 1 ≤ −4 ⇒ x ≤ −5/3.']],
    hints: ['|u| ≥ k ⇔ u ≥ k atau u ≤ −k.', '3x + 1 ≥ 4 atau 3x + 1 ≤ −4.', 'x ≥ 1 atau x ≤ −5/3.'],
    sol: [[r`$3x+1\ge4 \Rightarrow x\ge1$`, 'Kasus 1.'], [r`$3x+1\le-4 \Rightarrow x\le-\frac53$`, 'Kasus 2.']],
  },
  {
    id: 'abs-4', topic: 'abs', level: 1, cat: 'A', fmt: 'mc',
    obj: 'Memahami √(x²) = |x|.',
    q: r`Untuk setiap bilangan real $x$, $\sqrt{x^2}$ sama dengan…`,
    choices: [r`$|x|$`, r`$x$`, r`$\pm x$`, r`$x^2$`], ans: 0,
    wrong: [[1, 'Hanya benar untuk x ≥ 0. Coba x = −3: √9 = 3 ≠ −3.'], [2, 'Simbol √ selalu menghasilkan satu nilai nonnegatif.']],
    hints: ['Coba x = −3.', '√ selalu nonnegatif.', '√9 = 3 = |−3|.'],
    sol: [[r`$\sqrt{(-3)^2}=3=|-3|$`, 'Akar kuadrat utama nonnegatif.']],
  },
  // ---------------- line ----------------
  {
    id: 'line-1', topic: 'line', level: 1, cat: 'C', fmt: 'num',
    obj: 'Menghitung gradien dari dua titik.',
    q: r`Gradien garis melalui $(1,2)$ dan $(4,11)$ adalah…`, ans: 3,
    wrong: [['1/3', 'Terbalik: gradien = Δy/Δx, bukan Δx/Δy.']],
    hints: ['m = Δy / Δx.', 'Δy = 11 − 2, Δx = 4 − 1.', '9/3.'],
    sol: [[r`$m=\frac{11-2}{4-1}=\frac93=3$`, 'Naik 3 setiap maju 1.']],
    gen: (rnd) => {
      const x1 = randInt(rnd, -3, 3), y1 = randInt(rnd, -4, 4), dx = randInt(rnd, 1, 4), m = pick(rnd, [-4, -3, -2, 2, 3, 4, 5]);
      const x2 = x1 + dx, y2 = y1 + m * dx;
      return { q: r`Gradien garis melalui $(${x1},${y1})$ dan $(${x2},${y2})$ adalah…`, ans: m, wrong: [[1 / m, 'Terbalik: Δy/Δx.']],
        sol: [[r`$m=\frac{${y2}-(${y1})}{${x2}-(${x1})}=${m}$`, 'Δy/Δx.']] };
    },
  },
  {
    id: 'line-2', topic: 'line', level: 1, cat: 'C', fmt: 'expr',
    obj: 'Menulis persamaan garis dari titik dan gradien.',
    q: r`Persamaan garis melalui $(2,-1)$ dengan gradien $4$: $y=\dots$`, ans: '4x-9',
    wrong: [['4x-7', 'Hati-hati: y − (−1) = y + 1.'], ['4x+9', 'Periksa tanda konstanta: y + 1 = 4x − 8.']],
    hints: ['Gunakan y − y₁ = m(x − x₁).', 'y + 1 = 4(x − 2).', 'y = 4x − 8 − 1.'],
    sol: [[r`$y+1=4(x-2)$`, 'Bentuk titik-gradien.'], [r`$y=4x-9$`, 'Sederhanakan.']],
  },
  {
    id: 'line-3', topic: 'line', level: 2, cat: 'C', fmt: 'num',
    obj: 'Menghitung jarak dua titik.',
    q: r`Jarak antara $(-1,2)$ dan $(3,5)$ adalah…`, ans: 5,
    wrong: [[7, 'Jarak bukan |Δx| + |Δy|. Gunakan Pythagoras.'], [25, 'Itu kuadrat jaraknya. Jangan lupa akar.']],
    hints: ['d = √(Δx² + Δy²).', 'Δx = 4, Δy = 3.', '√(16 + 9).'],
    sol: [[r`$d=\sqrt{4^2+3^2}=5$`, 'Pythagoras.']],
    gen: (rnd) => {
      const [a, b, c] = pick(rnd, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
      const x1 = randInt(rnd, -4, 4), y1 = randInt(rnd, -4, 4);
      return { q: r`Jarak antara $(${x1},${y1})$ dan $(${x1 + a},${y1 + b})$ adalah…`, ans: c, wrong: [[a + b, 'Gunakan Pythagoras.'], [c * c, 'Jangan lupa akar.']],
        sol: [[r`$\sqrt{${a}^2+${b}^2}=${c}$`, 'Pythagoras.']] };
    },
  },
  {
    id: 'line-4', topic: 'line', level: 2, cat: 'D', fmt: 'expr',
    obj: 'Menentukan garis tegak lurus.',
    q: r`Garis yang tegak lurus $2x+3y=6$ dan melalui $(2,1)$: $y=\dots$`, ans: '3/2 x - 2',
    wrong: [['-2/3 x + 7/3', 'Itu garis sejajar. Tegak lurus: m₁·m₂ = −1.'], ['-3/2 x + 4', 'Kebalikan negatif dari −2/3 adalah +3/2.']],
    hints: ['Ubah ke y = mx + c untuk membaca gradien.', 'm₁ = −2/3, maka m₂ = 3/2.', 'y − 1 = 3/2 (x − 2).'],
    sol: [[r`$m_1=-\frac23$`, 'y = −2/3 x + 2.'], [r`$m_2=\frac32$`, 'Kebalikan negatif.'], [r`$y=\frac32x-2$`, 'Titik-gradien.']],
  },
  {
    id: 'line-5', topic: 'line', level: 3, cat: 'C', fmt: 'num',
    obj: 'Menghitung jarak titik ke garis.',
    q: r`Jarak titik $(1,2)$ ke garis $3x+4y-1=0$ adalah…`, ans: 2,
    wrong: [[10, 'Jangan lupa membagi dengan √(a² + b²) = 5.']],
    hints: ['d = |ax₀ + by₀ + c| / √(a² + b²).', '|3 + 8 − 1| / √25.', '10/5.'],
    sol: [[r`$d=\frac{|3(1)+4(2)-1|}{\sqrt{9+16}}=\frac{10}{5}=2$`, 'Rumus jarak titik-garis.']],
  },
  // ---------------- conic ----------------
  {
    id: 'conic-1', topic: 'conic', level: 1, cat: 'B', fmt: 'mc',
    obj: 'Membaca pusat dan jari-jari dengan melengkapkan kuadrat.',
    q: r`Pusat dan jari-jari lingkaran $x^2+y^2-6x+4y-12=0$:`,
    choices: [r`$(3,-2)$, $r=5$`, r`$(-3,2)$, $r=5$`, r`$(3,-2)$, $r=25$`, r`$(6,-4)$, $r=12$`], ans: 0,
    wrong: [[1, 'Tanda pusat: (x − 3)² berarti pusat x = 3.'], [2, 'r² = 25, jadi r = 5.'], [3, 'Pusat adalah setengah koefisien dengan tanda berlawanan.']],
    hints: ['Lengkapkan kuadrat untuk x dan y.', '(x − 3)² + (y + 2)² = 12 + 9 + 4.', 'r² = 25.'],
    sol: [[r`$(x-3)^2+(y+2)^2=25$`, 'Melengkapkan kuadrat.'], [r`Pusat $(3,-2)$, $r=5$`, 'Bentuk baku.']],
  },
  {
    id: 'conic-2', topic: 'conic', level: 2, cat: 'D', fmt: 'multi',
    obj: 'Menentukan titik puncak parabola.',
    q: r`Tentukan titik puncak parabola $y=x^2-4x+1$.`,
    parts: [{ label: 'Absis puncak', fmt: 'num', ans: 2 }, { label: 'Ordinat puncak', fmt: 'num', ans: -3, wrong: [[1, 'Substitusi x = 2: 4 − 8 + 1 = −3.']] }],
    hints: ['x_p = −b / (2a).', 'a = 1, b = −4 ⇒ x_p = 2.', 'y_p = f(2).'],
    sol: [[r`$x_p=-\frac{-4}{2}=2$`, 'Sumbu simetri.'], [r`$y_p=4-8+1=-3$`, 'Substitusi.']],
  },
  {
    id: 'conic-3', topic: 'conic', level: 2, cat: 'D', fmt: 'mc',
    obj: 'Membentuk persamaan lingkaran dari pusat dan satu titik.',
    q: r`Lingkaran berpusat $(2,1)$ melalui $(5,5)$ memiliki persamaan…`,
    choices: [r`$x^2+y^2-4x-2y-20=0$`, r`$x^2+y^2+4x+2y-20=0$`, r`$x^2+y^2-4x-2y-25=0$`, r`$x^2+y^2-4x-2y+20=0$`], ans: 0,
    wrong: [[1, 'Pusat (2, 1) memberi −4x dan −2y.'], [2, 'Konstanta: 4 + 1 − 25 = −20.']],
    hints: ['r = jarak pusat ke titik.', 'r = √(9 + 16) = 5.', '(x − 2)² + (y − 1)² = 25, lalu jabarkan.'],
    sol: [[r`$r=5$`, 'Jarak.'], [r`$(x-2)^2+(y-1)^2=25$`, 'Bentuk baku.'], [r`$x^2+y^2-4x-2y-20=0$`, 'Jabarkan.']],
  },
  {
    id: 'conic-4', topic: 'conic', level: 3, cat: 'G', fmt: 'num',
    obj: 'Memodelkan lengkung parabola.',
    q: r`Sebuah lengkung jembatan berbentuk parabola dengan tinggi puncak $8$ m dan lebar dasar $16$ m. Berapa tinggi lengkung (m) pada jarak $4$ m dari tengah?`, ans: 6,
    wrong: [[4, 'Lengkung parabola tidak turun secara linear. Gunakan y = 8 − x²/8.']],
    hints: ['Letakkan puncak di (0, 8); dasar di x = ±8.', 'y = 8 − kx², dengan y(8) = 0 ⇒ k = 1/8.', 'y(4) = 8 − 16/8.'],
    sol: [[r`$y=8-\frac{x^2}{8}$`, 'Model.'], [r`$y(4)=8-2=6$`, 'Substitusi.']],
    interp: 'Tinggi 6 m: masih tiga per empat tinggi puncak meski sudah setengah jalan.',
  },
  {
    id: 'boss-fondasi', topic: 'conic', level: 3, cat: 'J', fmt: 'multi', boss: true,
    obj: 'Menggabungkan gradien, garis tegak lurus, dan lingkaran.',
    q: r`**Penjaga Mercusuar**: Tentukan garis singgung lingkaran $x^2+y^2=25$ di titik $(3,4)$.`,
    parts: [
      { label: 'Gradien jari-jari OP', fmt: 'num', ans: '4/3' },
      { label: 'Gradien garis singgung', fmt: 'num', ans: '-3/4', wrong: [['4/3', 'Garis singgung tegak lurus jari-jari.']] },
      { label: 'Persamaan garis singgung y =', fmt: 'expr', ans: '-3/4 x + 25/4' },
    ],
    hints: ['Garis singgung lingkaran tegak lurus jari-jari di titik singgung.', 'm_OP = 4/3 ⇒ m = −3/4.', 'y − 4 = −3/4 (x − 3).'],
    sol: [[r`$m_{OP}=\frac43$`, 'Dari (0,0) ke (3,4).'], [r`$m=-\frac34$`, 'Tegak lurus.'], [r`$y=-\frac34x+\frac{25}4$`, 'Titik-gradien.']],
  },
  // ---------------- func ----------------
  {
    id: 'func-1', topic: 'func', level: 1, cat: 'C', fmt: 'num',
    obj: 'Menghitung nilai fungsi dengan teliti terhadap tanda.',
    q: r`Jika $f(x)=2x^2-3x+1$, maka $f(-2)=$`, ans: 15,
    wrong: [[3, 'Hati-hati: −3·(−2) = +6.'], [-1, '(−2)² = 4, bukan −4.']],
    hints: ['Ganti setiap x dengan (−2), lengkap dengan kurung.', '2(4) − 3(−2) + 1.', '8 + 6 + 1.'],
    sol: [[r`$2(-2)^2-3(-2)+1=8+6+1=15$`, 'Substitusi dengan kurung.']],
    gen: (rnd) => {
      const a = randInt(rnd, 1, 3), b = randInt(rnd, 1, 5), c = randInt(rnd, -4, 4), x = randInt(rnd, -3, -1);
      const v = a * x * x - b * x + c;
      return { q: r`Jika $f(x)=${a}x^2-${b}x${c < 0 ? c : '+' + c}$, maka $f(${x})=$`, ans: v, wrong: [[a * x * x + b * x + c, 'Hati-hati tanda −b·x.']],
        sol: [[r`$${a}(${x})^2-${b}(${x})${c < 0 ? c : '+' + c}=${v}$`, 'Substitusi.']], verify: { k: 'eval', e: `${a}*(${x})^2-${b}*(${x})+(${c})` } };
    },
    verify: { k: 'eval', e: '2*(-2)^2-3*(-2)+1' },
  },
  {
    id: 'func-2', topic: 'func', level: 1, cat: 'A', fmt: 'mc',
    obj: 'Menentukan domain fungsi akar.',
    q: r`Domain $f(x)=\sqrt{4-x}$ adalah…`,
    choices: [r`$x\le4$`, r`$x\ge4$`, r`$x<4$`, r`semua bilangan real`], ans: 0,
    wrong: [[1, 'Isi akar 4 − x ≥ 0 berarti x ≤ 4.'], [2, 'x = 4 boleh: √0 = 0.']],
    hints: ['Isi akar harus ≥ 0.', '4 − x ≥ 0.', 'x ≤ 4.'],
    sol: [[r`$4-x\ge0 \Rightarrow x\le4$`, 'Syarat akar.']],
  },
  {
    id: 'func-3', topic: 'func', level: 2, cat: 'D', fmt: 'expr',
    obj: 'Membentuk komposisi f∘g.',
    q: r`$f(x)=x^2+1$ dan $g(x)=2x-3$. Tentukan $(f\circ g)(x)$.`, ans: '4x^2-12x+10',
    wrong: [['2x^2-1', 'Itu (g∘f)(x). Pada f∘g, g dikerjakan dulu.'], ['4x^2+10', '(2x − 3)² ≠ 4x² + 9: suku tengah −12x terlupa.']],
    hints: ['(f∘g)(x) = f(g(x)).', 'f(2x − 3) = (2x − 3)² + 1.', '(2x − 3)² = 4x² − 12x + 9.'],
    sol: [[r`$f(2x-3)=(2x-3)^2+1$`, 'Substitusi.'], [r`$=4x^2-12x+10$`, 'Jabarkan.']],
  },
  {
    id: 'func-4', topic: 'func', level: 2, cat: 'A', fmt: 'mc',
    obj: 'Domain fungsi rasional.',
    q: r`Domain $f(x)=\dfrac{1}{x^2-9}$ adalah…`,
    choices: [r`$\mathbb{R}\setminus\{-3,3\}$`, r`$\mathbb{R}\setminus\{3\}$`, r`$x>3$`, r`$-3<x<3$`], ans: 0,
    wrong: [[1, 'x² = 9 memiliki dua akar: ±3.']],
    hints: ['Penyebut tidak boleh nol.', 'x² − 9 = 0.', 'x = ±3.'],
    sol: [[r`$x^2-9\ne0 \Rightarrow x\ne\pm3$`, 'Syarat penyebut.']],
  },
  {
    id: 'func-5', topic: 'func', level: 2, cat: 'E', fmt: 'graph',
    obj: 'Mengenali fungsi ganjil dari grafik (simetri titik asal).',
    q: r`Grafik manakah yang merupakan fungsi **ganjil** ($f(-x)=-f(x)$)?`,
    plots: ['x^3-x', 'x^2-1', 'abs(x)', 'x^2-x'], view: [-2, 2, -2, 2], ans: 0,
    wrong: [[1, 'Simetris terhadap sumbu-y: itu fungsi genap.'], [2, '|x| simetris terhadap sumbu-y (genap).']],
    hints: ['Fungsi ganjil simetris terhadap titik asal.', 'Putar grafik 180° terhadap (0,0): harus sama.', 'Cek f(−x) = −f(x) untuk x³ − x.'],
    sol: [[r`$(-x)^3-(-x)=-(x^3-x)$`, 'Memenuhi definisi ganjil.']],
  },
  {
    id: 'func-6', topic: 'func', level: 3, cat: 'D', fmt: 'mc',
    obj: 'Domain fungsi komposisi.',
    q: r`$f(x)=\sqrt{x}$ dan $g(x)=x-4$. Domain $f\circ g$ adalah…`,
    choices: [r`$x\ge4$`, r`$x\ge0$`, r`$x\le4$`, r`$\mathbb{R}$`], ans: 0,
    wrong: [[1, 'Itu domain f. Untuk f∘g, isi akarnya adalah x − 4.']],
    hints: ['(f∘g)(x) = √(x − 4).', 'Isi akar ≥ 0.', 'x − 4 ≥ 0.'],
    sol: [[r`$\sqrt{x-4}$, syarat $x\ge4$`, 'Domain komposisi.']],
  },
  // ---------------- inverse ----------------
  {
    id: 'inv-1', topic: 'inverse', level: 1, cat: 'C', fmt: 'expr',
    obj: 'Mencari invers fungsi linear.',
    q: r`Invers $f(x)=3x-6$ adalah $f^{-1}(x)=$`, ans: '(x+6)/3',
    wrong: [['1/(3x-6)', 'f⁻¹ adalah fungsi invers, bukan kebalikan 1/f.'], ['3x+6', 'Balik urutan dan jenis operasi: tambah 6 lalu bagi 3.']],
    hints: ['Tulis y = 3x − 6 lalu nyatakan x dalam y.', 'x = (y + 6)/3.', 'Ganti y dengan x.'],
    sol: [[r`$y=3x-6 \Rightarrow x=\frac{y+6}{3}$`, 'Selesaikan untuk x.'], [r`$f^{-1}(x)=\frac{x+6}{3}$`, 'Tukar variabel.']],
    gen: (rnd) => {
      const a = randInt(rnd, 2, 6), b = randInt(rnd, 1, 9);
      return { q: r`Invers $f(x)=${a}x-${b}$ adalah $f^{-1}(x)=$`, ans: `(x+${b})/${a}`, wrong: [[`1/(${a}x-${b})`, 'f⁻¹ bukan 1/f.']],
        sol: [[r`$f^{-1}(x)=\frac{x+${b}}{${a}}$`, 'Balik operasi.']] };
    },
  },
  {
    id: 'inv-2', topic: 'inverse', level: 2, cat: 'D', fmt: 'expr',
    obj: 'Mencari invers fungsi pecahan linear.',
    q: r`Invers $f(x)=\dfrac{2x+1}{x-3}$ adalah $f^{-1}(x)=$`, ans: '(3x+1)/(x-2)', dom: [-5, 1.5],
    wrong: [['(x-3)/(2x+1)', 'Itu 1/f, bukan f⁻¹.']],
    hints: ['y(x − 3) = 2x + 1.', 'Kumpulkan suku x: x(y − 2) = 3y + 1.', 'x = (3y + 1)/(y − 2).'],
    sol: [[r`$xy-3y=2x+1$`, 'Kali silang.'], [r`$x(y-2)=3y+1$`, 'Kumpulkan x.'], [r`$f^{-1}(x)=\frac{3x+1}{x-2}$`, 'Tukar variabel.']],
  },
  {
    id: 'inv-3', topic: 'inverse', level: 2, cat: 'A', fmt: 'mc',
    obj: 'Syarat fungsi punya invers: satu-satu.',
    q: r`Fungsi mana yang memiliki invers pada seluruh $\mathbb{R}$?`,
    choices: [r`$x^3$`, r`$x^2$`, r`$|x|$`, r`$\cos x$`], ans: 0,
    wrong: [[1, 'x² tidak satu-satu: f(2) = f(−2).'], [2, '|x| tidak satu-satu.'], [3, 'cos x periodik, banyak x memberi nilai sama.']],
    hints: ['Invers butuh fungsi satu-satu.', 'Uji garis mendatar: memotong grafik paling banyak sekali?', 'x³ selalu naik.'],
    sol: [[r`$x^3$ naik monoton`, 'Lolos uji garis mendatar.']],
  },
  {
    id: 'inv-4', topic: 'inverse', level: 3, cat: 'H', fmt: 'num',
    obj: 'Menghitung nilai invers tanpa rumus eksplisit.',
    q: r`$f(x)=x^3+x+1$. Tentukan $f^{-1}(3)$.`, ans: 1,
    wrong: [[31, 'Itu f(3). f⁻¹(3) adalah x yang membuat f(x) = 3.']],
    hints: ['f⁻¹(3) = a berarti f(a) = 3.', 'Selesaikan x³ + x + 1 = 3.', 'Coba x = 1.'],
    sol: [[r`$x^3+x+1=3$`, 'Definisi invers.'], [r`$x=1$`, 'f(1) = 3.']],
    verify: { k: 'roots', f: 'x^3+x-2', expect: [1] },
  },
  // ---------------- explog ----------------
  {
    id: 'exp-1', topic: 'explog', level: 1, cat: 'C', fmt: 'num',
    obj: 'Menyamakan basis eksponen.',
    q: r`Selesaikan $2^{x+1}=32$. $x=$`, ans: 4,
    wrong: [[5, 'x + 1 = 5, jadi x = 4.'], [15, '32 = 2⁵, bukan 32/2.']],
    hints: ['Tulis 32 sebagai pangkat 2.', '32 = 2⁵.', 'x + 1 = 5.'],
    sol: [[r`$2^{x+1}=2^5$`, 'Samakan basis.'], [r`$x=4$`, 'Pangkat sama.']],
    gen: (rnd) => {
      const b = pick(rnd, [2, 3]), n = randInt(rnd, 3, b === 2 ? 6 : 4), k = randInt(rnd, 1, 3);
      return { q: r`Selesaikan $${b}^{x+${k}}=${b ** n}$. $x=$`, ans: n - k, wrong: [[n, `x + ${k} = ${n}.`]],
        sol: [[r`$${b}^{x+${k}}=${b}^{${n}}$`, 'Samakan basis.'], [r`$x=${n - k}$`, 'Pangkat sama.']] };
    },
  },
  {
    id: 'exp-2', topic: 'explog', level: 1, cat: 'B', fmt: 'num',
    obj: 'Menghitung logaritma dari definisi.',
    q: r`Nilai $\log_2 8+\log_3\frac19$ adalah…`, ans: 1,
    wrong: [[5, 'log₃(1/9) = −2, bukan 2.']],
    hints: ['log_a x = y ⇔ aʸ = x.', 'log₂ 8 = 3.', '3⁻² = 1/9.'],
    sol: [[r`$3+(-2)=1$`, 'Definisi logaritma.']],
    verify: { k: 'eval', e: 'log_2(8)+log_3(1/9)' },
  },
  {
    id: 'exp-3', topic: 'explog', level: 2, cat: 'D', fmt: 'num',
    obj: 'Menyelesaikan persamaan logaritma dan memeriksa domain.',
    q: r`Selesaikan $\log x+\log(x-3)=1$ (basis 10). $x=$`, ans: 5,
    wrong: [[-2, 'x = −2 membuat log x tak terdefinisi. Selalu cek domain.']],
    hints: ['log a + log b = log(ab).', 'x(x − 3) = 10.', '(x − 5)(x + 2) = 0; periksa domain.'],
    sol: [[r`$x^2-3x-10=0$`, 'Sifat log.'], [r`$x=5$`, 'x = −2 ditolak (domain).']],
    verify: { k: 'roots', f: 'log(x)+log(x-3)-1', lo: 3.01, hi: 20, expect: [5] },
  },
  {
    id: 'exp-4', topic: 'explog', level: 2, cat: 'D', fmt: 'list',
    obj: 'Substitusi u = eˣ pada persamaan eksponen.',
    q: r`Selesaikan $e^{2x}-5e^x+6=0$. (Tulis dalam bentuk ln, pisahkan koma.)`, ans: ['ln(2)', 'ln(3)'],
    wrong: [[[2, 3], 'Itu nilai eˣ. Ambil ln: x = ln 2, ln 3.']],
    hints: ['Misalkan u = eˣ.', 'u² − 5u + 6 = 0 ⇒ u = 2 atau 3.', 'eˣ = 2 ⇒ x = ln 2.'],
    sol: [[r`$u^2-5u+6=0$`, 'u = eˣ.'], [r`$e^x=2,3 \Rightarrow x=\ln2,\ln3$`, 'Kembali ke x.']],
    verify: { k: 'roots', f: 'exp(2x)-5exp(x)+6', lo: -2, hi: 3, expect: [Math.log(2), Math.log(3)] },
  },
  {
    id: 'exp-5', topic: 'explog', level: 3, cat: 'G', fmt: 'num',
    obj: 'Memodelkan peluruhan.',
    q: r`Massa zat radioaktif $m(t)=80\left(\tfrac12\right)^{t/5}$ gram ($t$ tahun). Kapan massanya tinggal $10$ gram? $t=$`, ans: 15,
    wrong: [[3, 'Itu nilai t/5. Kalikan 5.']],
    hints: ['80 · (1/2)^(t/5) = 10.', '(1/2)^(t/5) = 1/8 = (1/2)³.', 't/5 = 3.'],
    sol: [[r`$\left(\tfrac12\right)^{t/5}=\tfrac18$`, 'Bagi 80.'], [r`$t=15$`, 'Tiga kali waktu paruh.']],
    interp: 'Waktu paruh 5 tahun; setelah 3 waktu paruh tersisa 1/8.',
  },
  // ---------------- trig ----------------
  {
    id: 'trig-1', topic: 'trig', level: 1, cat: 'C', fmt: 'num',
    obj: 'Nilai sudut istimewa.',
    q: r`$\sin\frac{\pi}{6}+\cos\frac{\pi}{3}=$`, ans: 1,
    hints: ['π/6 = 30°, π/3 = 60°.', 'sin 30° = 1/2.', 'cos 60° = 1/2.'],
    sol: [[r`$\frac12+\frac12=1$`, 'Sudut istimewa.']],
    verify: { k: 'eval', e: 'sin(pi/6)+cos(pi/3)' },
  },
  {
    id: 'trig-2', topic: 'trig', level: 1, cat: 'B', fmt: 'mc',
    obj: 'Konversi derajat ke radian.',
    q: r`$135^\circ$ dalam radian adalah…`, choices: [r`$\frac{3\pi}{4}$`, r`$\frac{2\pi}{3}$`, r`$\frac{4\pi}{3}$`, r`$\frac{3\pi}{2}$`], ans: 0,
    hints: ['180° = π.', '135/180 = 3/4.', '3π/4.'],
    sol: [[r`$135\cdot\frac{\pi}{180}=\frac{3\pi}{4}$`, 'Kalikan π/180.']],
  },
  {
    id: 'trig-3', topic: 'trig', level: 2, cat: 'D', fmt: 'list',
    obj: 'Menyelesaikan persamaan trigonometri dalam satu putaran.',
    q: r`Selesaikan $2\sin x=1$ untuk $0\le x\le2\pi$ (tulis dengan pi, pisahkan koma).`, ans: ['pi/6', '5pi/6'],
    wrong: [[['pi/6'], 'Sinus juga positif di kuadran II: π − π/6.']],
    hints: ['sin x = 1/2.', 'Sudut acuan π/6.', 'Kuadran I dan II.'],
    sol: [[r`$\sin x=\frac12$`, 'Isolasi.'], [r`$x=\frac\pi6,\ \frac{5\pi}6$`, 'Dua kuadran.']],
    verify: { k: 'roots', f: '2sin(x)-1', lo: 0, hi: 6.2832, expect: [Math.PI / 6, (5 * Math.PI) / 6] },
  },
  {
    id: 'trig-4', topic: 'trig', level: 2, cat: 'A', fmt: 'expr',
    obj: 'Menyederhanakan dengan identitas Pythagoras.',
    q: r`Sederhanakan $\dfrac{1-\cos^2x}{\sin x}$.`, ans: 'sin(x)', dom: [0.2, 2.9],
    wrong: [['cos(x)', '1 − cos²x = sin²x, bukan cos x.']],
    hints: ['sin²x + cos²x = 1.', '1 − cos²x = sin²x.', 'sin²x / sin x.'],
    sol: [[r`$\frac{\sin^2x}{\sin x}=\sin x$`, 'Identitas Pythagoras.']],
  },
  {
    id: 'trig-5', topic: 'trig', level: 3, cat: 'D', fmt: 'num',
    obj: 'Menentukan tanda fungsi trigonometri berdasarkan kuadran.',
    q: r`Jika $\tan\theta=\frac34$ dan $\theta$ di kuadran III, maka $\cos\theta=$`, ans: -0.8,
    wrong: [[0.8, 'Di kuadran III, cos negatif.'], [-0.6, 'Itu sin θ. cos = samping/miring = 4/5.']],
    hints: ['Segitiga acuan: sisi 3, 4, 5.', 'cos = samping/miring = 4/5.', 'Kuadran III: sin dan cos negatif.'],
    sol: [[r`$|\cos\theta|=\frac45$`, 'Segitiga 3-4-5.'], [r`$\cos\theta=-\frac45$`, 'Tanda kuadran III.']],
  },
  {
    id: 'boss-fungsi', topic: 'explog', level: 3, cat: 'J', fmt: 'multi', boss: true,
    obj: 'Menggabungkan eksponen, invers, dan logaritma.',
    q: r`**Penjaga Menara Gelombang**: $f(x)=2^x-3$.`,
    parts: [
      { label: r`$f(3)=$`, fmt: 'num', ans: 5 },
      { label: r`$f^{-1}(x)=$ (gunakan log_2)`, fmt: 'expr', ans: 'log_2(x+3)', dom: [-2, 6], wrong: [['log_2(x)+3', 'Balik urutan: tambah 3 dulu, baru log.']] },
      { label: r`$f^{-1}(13)=$`, fmt: 'num', ans: 4 },
    ],
    hints: ['Invers eksponen adalah logaritma.', 'y = 2ˣ − 3 ⇒ 2ˣ = y + 3.', 'x = log₂(y + 3).'],
    sol: [[r`$f(3)=8-3=5$`, 'Substitusi.'], [r`$f^{-1}(x)=\log_2(x+3)$`, 'Balik.'], [r`$\log_2 16=4$`, 'Evaluasi.']],
  },
];
