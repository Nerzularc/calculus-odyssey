// Soal tambahan: format visual (grafik & penggeser) dan pelengkap Pulau Matriks.
const r = String.raw;

export const Q_EXTRA = [
  {
    id: 'limc-5', topic: 'limconcept', level: 2, cat: 'E', fmt: 'graph',
    obj: 'Mengenali dari grafik kapan limit di x = 0 tidak ada.',
    q: r`Pada grafik manakah $\lim_{x\to0}f(x)$ **tidak ada**?`,
    plots: ['abs(x)/x', 'x^2', 'abs(x)', 'sin(x)'], view: [-2, 2, -2, 2], ans: 0,
    wrong: [[2, '|x| punya sudut lancip di 0, tetapi limitnya ada (= 0).']],
    hints: ['Bandingkan nilai dari kiri dan kanan 0.', 'Cari loncatan.', 'Kiri −1, kanan 1.'],
    sol: [[r`$\frac{|x|}{x}$: kiri $-1$, kanan $1$`, 'Loncatan ⇒ limit tidak ada.']],
  },
  {
    id: 'mono-7', topic: 'mono', level: 2, cat: 'E', fmt: 'graph',
    obj: 'Mencocokkan f dengan grafik f′.',
    q: r`Grafik manakah yang merupakan grafik $f'$ untuk $f(x)=x^2-2x$?`,
    plots: ['2x-2', 'x^2-2x', '2-2x', '2x'], view: [-1, 3, -3, 3], ans: 0,
    wrong: [[1, 'Itu grafik f sendiri.'], [2, 'Tanda terbalik: f turun untuk x < 1, jadi f′ negatif di sana.'], [3, 'f′(1) harus 0 karena puncak parabola di x = 1.']],
    hints: ['f′ bernilai 0 di puncak f.', 'Puncak f di x = 1.', 'f′(x) = 2x − 2.'],
    sol: [[r`$f'(x)=2x-2$, nol di $x=1$`, 'Garis naik melewati (1, 0).']],
  },
  {
    id: 'ext-6', topic: 'extrema', level: 2, cat: 'F', fmt: 'slider',
    obj: 'Menemukan maksimum relatif secara visual dan memverifikasi dengan f′.',
    q: r`Geser titik ke **maksimum relatif** dari $f(x)=x^3-3x$.`,
    fn: 'x^3-3x', range: [-2.5, 2.5], view: [-2.5, 2.5, -4, 4], ans: -1, tol: 0.06,
    wrong: [[1, 'x = 1 adalah minimum relatif.']],
    hints: ['Cari puncak bukit.', "f′(x) = 3x² − 3.", 'f′ berganti + → − di x = −1.'],
    sol: [[r`$f'(x)=3(x-1)(x+1)$`, 'Titik kritis ±1.'], [r`$f''(-1)=-6<0$`, 'Maksimum.']],
  },
  {
    id: 'btw-5', topic: 'between', level: 1, cat: 'F', fmt: 'slider',
    obj: 'Menemukan titik potong (batas integral) secara visual.',
    q: r`Geser titik ke **titik potong kanan** antara $y=x^2$ dan $y=x+2$ (garis $y=x+2$ ditampilkan putus-putus).`,
    fn: 'x^2', fn2: 'x+2', range: [-3, 3], view: [-3, 3, -1, 7], ans: 2, tol: 0.06,
    wrong: [[-1, 'Itu titik potong kiri.']],
    hints: ['Cari tempat kedua grafik bertemu.', 'x² = x + 2.', '(x − 2)(x + 1) = 0.'],
    sol: [[r`$x^2-x-2=0 \Rightarrow x=2$ atau $x=-1$`, 'Titik potong kanan x = 2.']],
  },
  {
    id: 'mat-10', topic: 'matop', level: 1, cat: 'C', fmt: 'num',
    obj: 'Operasi skalar dan penjumlahan matriks.',
    q: r`$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B=\begin{pmatrix}2&0\\1&3\end{pmatrix}$. Entri baris 1 kolom 2 dari $2A-B$ =`, ans: 4,
    hints: ['Operasi entri demi entri.', '2·2 − 0.', '4.'],
    sol: [[r`$2(2)-0=4$`, 'Entri (1,2).']],
  },
  {
    id: 'mat-11', topic: 'obe', level: 1, cat: 'A', fmt: 'mc',
    obj: 'Mengenali operasi baris elementer yang sah.',
    q: r`Manakah yang **bukan** operasi baris elementer?`,
    choices: [r`Mengalikan satu baris dengan $0$`, 'Menukar dua baris', r`Mengalikan satu baris dengan $-3$`, r`Menambahkan $2\times$ baris 1 ke baris 2`], ans: 0,
    wrong: [[2, 'Skalar tak nol (termasuk negatif) diperbolehkan.']],
    hints: ['OBE harus bisa dibalik.', 'Mengalikan dengan 0 menghapus informasi.', 'Skalar harus ≠ 0.'],
    sol: [['Skalar harus tak nol', 'Agar operasi bisa dibalik.']],
  },
];

// Minggu 2 · 1.3 Grafik Persamaan: titik potong & simetri (ditambahkan setelah verifikasi RPS).
export const Q_GRAFIK = [
  {
    id: 'graf-1', topic: 'conic', level: 1, cat: 'C', fmt: 'list',
    obj: 'Menentukan titik potong grafik dengan sumbu-x.',
    q: r`Tentukan absis titik potong grafik $y=x^2-x-6$ dengan sumbu-$x$ (pisahkan koma).`, ans: [3, -2],
    wrong: [[[-6], 'Itu titik potong dengan sumbu-y (x = 0). Untuk sumbu-x, isi y = 0.']],
    hints: ['Titik potong sumbu-x: y = 0.', 'Selesaikan x² − x − 6 = 0.', '(x − 3)(x + 2) = 0.'],
    sol: [[r`$x^2-x-6=0 \Rightarrow (x-3)(x+2)=0$`, 'Isi y = 0.'], [r`$x=3$ atau $x=-2$`, 'Dua titik potong.']],
    verify: { k: 'roots', f: 'x^2-x-6', expect: [-2, 3] },
  },
  {
    id: 'graf-2', topic: 'conic', level: 1, cat: 'A', fmt: 'mc',
    obj: 'Menguji simetri grafik terhadap sumbu-y.',
    q: r`Grafik $y=x^4-2x^2$ simetris terhadap…`,
    choices: [r`sumbu-$y$`, r`sumbu-$x$`, 'titik asal', 'tidak simetris'], ans: 0,
    wrong: [[1, 'Simetri sumbu-x berarti mengganti y dengan −y tidak mengubah persamaan; di sini yang tidak berubah adalah penggantian x dengan −x.'], [2, '(−x)⁴ − 2(−x)² = x⁴ − 2x², jadi f(−x) = f(x), bukan −f(x).']],
    hints: ['Ganti x dengan −x.', 'Pangkat genap tidak berubah tandanya.', 'f(−x) = f(x).'],
    sol: [[r`$(-x)^4-2(-x)^2=x^4-2x^2$`, 'Persamaan tidak berubah ⇒ simetris terhadap sumbu-y.']],
  },
  {
    id: 'graf-3', topic: 'conic', level: 2, cat: 'E', fmt: 'mc',
    obj: 'Menguji simetri grafik persamaan yang bukan fungsi.',
    q: r`Grafik $x=y^2-4$ simetris terhadap…`,
    choices: [r`sumbu-$x$`, r`sumbu-$y$`, 'titik asal', r`garis $y=x$`], ans: 0,
    wrong: [[1, 'Ganti x dengan −x: −x = y² − 4, persamaan berubah. Coba ganti y dengan −y.']],
    hints: ['Grafik ini adalah parabola terbuka ke kanan.', 'Ganti y dengan −y.', '(−y)² = y².'],
    sol: [[r`$x=(-y)^2-4=y^2-4$`, 'Tidak berubah ⇒ simetris terhadap sumbu-x.']],
  },
  {
    id: 'graf-4', topic: 'conic', level: 2, cat: 'D', fmt: 'mc',
    obj: 'Mencari titik potong dua grafik.',
    q: r`Titik potong grafik $y=x^2$ dan $y=2x+3$ adalah…`,
    choices: [r`$(-1,1)$ dan $(3,9)$`, r`$(1,1)$ dan $(-3,9)$`, r`$(-1,1)$ saja`, r`$(3,9)$ saja`], ans: 0,
    wrong: [[1, 'Periksa: x² − 2x − 3 = (x − 3)(x + 1), jadi x = 3 dan x = −1.'], [2, 'Persamaan kuadrat ini punya dua akar.']],
    hints: ['Samakan kedua y.', 'x² − 2x − 3 = 0.', 'Substitusi x ke y = x².'],
    sol: [[r`$x^2=2x+3 \Rightarrow (x-3)(x+1)=0$`, 'Samakan.'], [r`$(-1,1)$, $(3,9)$`, 'Hitung y.']],
    verify: { k: 'roots', f: 'x^2-2x-3', expect: [-1, 3] },
  },
];
