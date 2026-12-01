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
