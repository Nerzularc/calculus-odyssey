// Modul EAS bersama Miu · Bab 2 (Aplikasi Turunan) dan Bab 3 (Anti Turunan dan Integral Substitusi).
// Diadaptasi dari modul persiapan EAS karya Athallah Wira Satya; penjelasan ditulis ulang dengan suara Kapiten Miu.
const T = String.raw;

export const BAB2 = {
  no: 2, id: 'b2', icon: '🗺️', title: 'Aplikasi Turunan', island: 'turunan',
  miu: 'Seluruh bab ini cuma memakai satu alat navigasi: garis tanda. Faktorkan turunannya, taruh pembuat nolnya di garis bilangan, lalu baca tandanya. Alat yang sama dengan pertidaksamaan sebelum ETS, jadi kamu sebenarnya sudah punya kompasnya.',
  sections: [
    {
      no: '2.1', title: 'Kurva naik dan turun',
      body: [
        { t: 'p', x: T`Bayangkan berjalan di punggung kurva dari kiri ke kanan. Menanjak berarti gradiennya positif, menurun berarti gradiennya negatif.` },
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`- $f'(x)>0$ pada suatu interval $\Rightarrow f$ **naik**.
- $f'(x)<0$ pada suatu interval $\Rightarrow f$ **turun**.
- **Titik kritis**: nilai $x$ dengan $f'(x)=0$ atau $f'(x)$ tidak ada (asalkan $f(x)$ ada).` },
        { t: 'inti', h: 'Empat langkah yang selalu sama', x: T`- Cari $f'(x)$ dan **faktorkan**.
- Cari $x$ yang membuat $f'$ nol atau tidak ada.
- Taruh di garis bilangan, uji satu angka di tiap interval.
- Baca tandanya: $+$ naik, $-$ turun.` },
        {
          t: 'contoh', no: '2.1', title: 'Tipe 1: naik/turun dan ekstrem relatif', src: 'Slide 12', q: T`Dapatkan interval naik/turun dan ekstrem relatif $f(x)=x^3-3x^2-9x-1$.`,
          lines: [
            [T`f'(x)=3x^2-6x-9=3(x^2-2x-3)=3(x-3)(x+1)`, T`keluarkan 3, lalu dikali $-3$ dijumlah $-2$`],
            [T`Titik kritis: $x=-1$ dan $x=3$.`, ''],
            [T`f'(-2)=15>0,\quad f'(0)=-9<0,\quad f'(4)=15>0`, 'uji satu angka per interval'],
            [{ t: 'tanda', f: "f'", pts: ['-1', '3'], s: ['+', '-', '+'], lab: ['naik', 'turun', 'naik'] }, ''],
            [T`Naik pada $(-\infty,-1)\cup(3,\infty)$, turun pada $(-1,3)$.`, ''],
            [T`Di $x=-1$ tanda $+\to-$: maksimum relatif $f(-1)=-1-3+9-1=4$.`, 'puncak'],
            [T`Di $x=3$ tanda $-\to+$: minimum relatif $f(3)=27-27-27-1=-28$.`, 'lembah'],
          ],
        },
        { t: 'cepat', h: 'Mengisi garis tanda tanpa menghitung', x: T`Kalau $f'$ sudah difaktorkan dan koefisien pangkat tertingginya positif:
- Mulai dari interval **paling kanan** dengan tanda $+$.
- Bergerak ke kiri. Tanda **berganti** setiap melewati faktor berpangkat ganjil, dan **tetap** kalau pangkatnya genap.

**Kenapa?** Untuk $x$ sangat besar semua faktor $(x-a)$ positif. Saat melewati $x=a$, hanya faktor itu yang berubah tanda. Kalau faktornya dikuadratkan, hasilnya tetap positif, jadi tidak ada pergantian.` },
      ],
    },
    {
      no: '2.2', title: 'Maksimum dan minimum relatif',
      body: [
        { t: 'inti', h: 'Uji turunan pertama', x: T`Di titik kritis $x=c$, perhatikan perubahan tanda $f'$:
- $+\to-$: **maksimum** relatif (naik lalu turun, puncak).
- $-\to+$: **minimum** relatif (turun lalu naik, lembah).
- Tidak berubah: **bukan** keduanya.` },
        {
          t: 'contoh', no: '2.2', title: 'Tipe 2: pangkat pecahan', src: 'Slide 12', q: T`Dapatkan ekstrem relatif $f(x)=5x^{\frac13}-x^{\frac53}$.`,
          lines: [
            [T`f'(x)=\tfrac53x^{-\frac23}-\tfrac53x^{\frac23}=\frac{5}{3x^{2/3}}-\frac{5x^{2/3}}{3}`, 'pangkat negatif turun ke penyebut'],
            [T`=\frac{5-5x^{4/3}}{3x^{2/3}}=\frac{5(1-x^{4/3})}{3x^{2/3}}`, 'samakan penyebut'],
            [T`$f'=0$ kalau $x^{4/3}=1$, jadi $x=\pm1$. $f'$ tidak ada di $x=0$, tetapi $f(0)=0$ ada, jadi $x=0$ tetap titik kritis.`, ''],
            [T`Penyebut $3x^{2/3}$ selalu positif, jadi tanda $f'$ hanya ditentukan oleh $1-x^{4/3}$.`, ''],
            [{ t: 'tanda', f: "f'", pts: ['-1', '0', '1'], s: ['-', '+', '+', '-'], lab: ['turun', 'naik', 'naik', 'turun'] }, ''],
            [T`$x=-1$ ($-\to+$): minimum relatif $f(-1)=-5+1=-4$. $x=0$: tanda tetap, bukan ekstrem. $x=1$ ($+\to-$): maksimum relatif $f(1)=5-1=4$.`, ''],
          ],
        },
        { t: 'awas', h: 'Salah label di Slide 12', x: T`Pada Gambar 4.3.2, bagian paling kanan (setelah titik $d$) tertulis $f'>0$, padahal kurvanya turun. Yang benar $f'<0$.` },
      ],
    },
    {
      no: '2.3', title: 'Kecekungan dan titik belok',
      body: [
        { t: 'p', x: T`$f''$ mengukur apakah gradien makin besar atau makin kecil. $f''>0$: cekung ke atas, seperti **mangkuk**. $f''<0$: cekung ke bawah, seperti **payung**. Titik tempat payung berubah jadi mangkuk (atau sebaliknya) disebut titik belok.` },
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`**Titik belok** adalah titik tempat tanda $f''$ **berganti**. Langkahnya sama persis dengan naik/turun; bedanya, yang difaktorkan sekarang $f''$.` },
        {
          t: 'contoh', no: '2.3', title: 'Tipe 3: kecekungan', src: 'Slide 12', q: T`Dapatkan interval cekung dan titik belok $f(x)=x^3-6x^2+9x+30$.`,
          lines: [
            [T`f'(x)=3x^2-12x+9,\qquad f''(x)=6x-12=6(x-2)`, T`nol di $x=2$`],
            [{ t: 'tanda', f: "f''", pts: ['2'], s: ['-', '+'], lab: ['cekung bawah', 'cekung atas'] }, ''],
            [T`f(2)=8-24+18+30=32`, T`nilai $y$ dari fungsi asli`],
            [T`Cekung ke bawah pada $(-\infty,2)$, cekung ke atas pada $(2,\infty)$, titik belok $(2,32)$.`, ''],
          ],
        },
        { t: 'inti', h: 'Uji turunan kedua', x: T`Kalau $f'(c)=0$, masukkan $c$ ke $f''$:
- $f''(c)>0$: bentuk mangkuk, jadi **minimum** relatif.
- $f''(c)<0$: bentuk payung, jadi **maksimum** relatif.
- $f''(c)=0$: uji gagal. Kembali ke uji turunan pertama.` },
        {
          t: 'contoh', no: '2.4', title: 'Tipe 4: uji turunan kedua, termasuk yang gagal', src: 'Slide 12', q: T`Dapatkan ekstrem relatif $f(x)=x^5-5x^3$.`,
          lines: [
            [T`f'(x)=5x^4-15x^2=5x^2(x^2-3)`, T`nol di $x=0,\ \pm\sqrt3$`],
            [T`f''(x)=20x^3-30x=10x(2x^2-3)`, ''],
            [T`f''(-\sqrt3)=-30\sqrt3<0`, 'maksimum relatif'],
            [T`f''(\sqrt3)=30\sqrt3>0`, 'minimum relatif'],
            [T`f''(0)=0`, 'gagal, pakai uji pertama'],
            [T`Untuk $x=0$: $f'(-1)=-10$ dan $f'(1)=-10$. Tandanya tidak berubah, jadi $x=0$ bukan ekstrem.`, ''],
            [T`f(-\sqrt3)=-9\sqrt3+15\sqrt3=6\sqrt3,\qquad f(\sqrt3)=-6\sqrt3`, T`$(\sqrt3)^5=9\sqrt3$, $(\sqrt3)^3=3\sqrt3$`],
          ],
        },
        { t: 'awas', h: 'Jangan tertukar', x: T`- Faktor dari $f'$ memberi puncak dan lembah. Faktor dari $f''$ memberi titik belok.
- Nilai $y$ selalu dihitung dari fungsi asli $f$, bukan dari $f'$ atau $f''$.
- $f''(c)=0$ belum tentu titik belok. Tandanya harus benar-benar berganti.` },
      ],
    },
    {
      no: '2.4', title: 'Asimtot',
      body: [
        { t: 'p', x: T`Asimtot adalah garis yang terus didekati kurva, seperti cakrawala yang dikejar kapal. Untuk fungsi pecahan $y=\dfrac{P(x)}{Q(x)}$:` },
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`**Langkah 0: faktorkan dan coret dulu** faktor yang sama.
- **Asimtot tegak** $x=a$: penyebut $=0$ setelah dicoret.
- **Asimtot datar**: bandingkan pangkat tertinggi. Atas $<$ bawah: $y=0$. Atas $=$ bawah: $y=\dfrac{\text{koef. atas}}{\text{koef. bawah}}$. Atas $>$ bawah: tidak ada.
- **Asimtot miring**: ada kalau pangkat atas tepat satu lebih besar. Bagi $P$ dengan $Q$; hasil baginya adalah asimtot.

**Kenapa cukup pangkat tertinggi?** Untuk $x$ sejuta, $2x+1$ hampir sama dengan $2x$. Suku kecil tak lagi berpengaruh.` },
        {
          t: 'contoh', no: '2.5', title: 'Tipe 5: ada faktor yang tercoret', src: 'ETS 2018/2019', q: T`Diberikan $y=\dfrac{x^2+2x-3}{x^2+5x+6}$. Tentukan asimtot dan titik maksimum/minimum lokalnya.`,
          lines: [
            [T`y=\frac{(x+3)(x-1)}{(x+3)(x+2)}=\frac{x-1}{x+2},\quad x\ne-3`, T`faktorkan, coret $(x+3)$`],
            [T`Asimtot tegak $x=-2$. Asimtot datar $y=\tfrac11=1$. $x=-3$ **bukan** asimtot, hanya lubang di kurva.`, ''],
            [T`y'=\frac{(1)(2)-(-1)(1)}{(x+2)^2}=\frac{3}{(x+2)^2}>0`, 'rumus pecahan linear'],
            [T`Asimtotnya $x=-2$ dan $y=1$. Tidak ada maksimum atau minimum lokal karena $y'$ selalu positif.`, ''],
          ],
        },
        {
          t: 'contoh', no: '2.6', title: 'Tipe 6: asimtot miring', q: T`Dapatkan asimtot $y=\dfrac{x^2+1}{x-1}$.`,
          lines: [
            [T`Asimtot tegak $x=1$ (pembilangnya 2, tidak ikut nol). Pangkat atas 2, bawah 1, jadi ada asimtot miring.`, ''],
            [T`x^2+1=(x^2-1)+2=(x-1)(x+1)+2`, T`munculkan bentuk yang habis dibagi $x-1$`],
            [T`y=x+1+\frac{2}{x-1}`, T`bagi semua dengan $x-1$`],
            [T`Saat $x$ sangat besar, $\tfrac{2}{x-1}\to0$. Jadi asimtot tegak $x=1$ dan asimtot miring $y=x+1$.`, ''],
          ],
        },
      ],
    },
    {
      no: '2.5', title: 'Menggambar grafik',
      body: [
        { t: 'inti', h: 'Urutan kerja', x: T`- Titik potong: sumbu-$y$ dari $x=0$, sumbu-$x$ dari $y=0$.
- Asimtot (kalau fungsinya pecahan).
- $f'$: naik/turun, maksimum, minimum.
- $f''$: cekung, titik belok.
- Taruh semua titik dan garis bantu, lalu hubungkan sesuai tabel tanda.` },
        {
          t: 'contoh', no: '2.7', title: 'Tipe 7: grafik polinomial', q: T`Gambarkan grafik $f(x)=x^3-3x+2$ lengkap dengan analisisnya.`,
          plot: { f: 'x^3-3x+2', x: [-2.6, 2.4], y: [-2, 5.5], pts: [[-1, 4, 'maks'], [1, 0, 'min'], [0, 2, 'belok'], [-2, 0, '']] },
          lines: [
            [T`$f(0)=2$, jadi $(0,2)$. Coba $x=1$: $1-3+2=0$, jadi $(x-1)$ faktor dan $f(x)=(x-1)^2(x+2)$. Titik potong $(1,0)$ dan $(-2,0)$.`, 'langkah 1: titik potong'],
            [T`f'(x)=3x^2-3=3(x-1)(x+1)`, 'langkah 2: turunan pertama'],
            [{ t: 'tanda', f: "f'", pts: ['-1', '1'], s: ['+', '-', '+'], lab: ['naik', 'turun', 'naik'] }, ''],
            [T`Maksimum relatif $(-1,4)$, minimum relatif $(1,0)$.`, ''],
            [T`$f''(x)=6x$: cekung ke bawah untuk $x<0$, cekung ke atas untuk $x>0$, titik belok $(0,2)$.`, 'langkah 3: turunan kedua'],
            [{ t: 'plot' }, 'langkah 4: gambar'],
          ],
        },
        {
          t: 'contoh', no: '2.8', title: 'Tipe 8: grafik fungsi pecahan', q: T`Gambarkan grafik $f(x)=\dfrac{x^2}{x^2-4}$ lengkap dengan analisisnya.`,
          plot: { f: 'x^2/(x^2-4)', x: [-6, 6], y: [-4, 5], asym: { v: [-2, 2], h: [1] }, pts: [[0, 0, 'maks']] },
          lines: [
            [T`Hanya lewat $(0,0)$. Asimtot tegak $x=\pm2$, asimtot datar $y=1$.`, 'langkah 1: titik potong dan asimtot'],
            [T`f'(x)=\frac{2x(x^2-4)-x^2(2x)}{(x^2-4)^2}=\frac{-8x}{(x^2-4)^2}`, 'langkah 2: turunan pertama'],
            [T`Penyebutnya selalu positif, jadi tandanya ditentukan $-8x$. Titik $x=\pm2$ tetap ditaruh di garis karena fungsinya putus di sana.`, ''],
            [{ t: 'tanda', f: "f'", pts: ['-2', '0', '2'], s: ['+', '+', '-', '-'], lab: ['naik', 'naik', 'turun', 'turun'] }, T`maksimum relatif di $(0,0)$`],
            [T`f''(x)=\frac{-8(x^2-4)+32x^2}{(x^2-4)^3}=\frac{8(3x^2+4)}{(x^2-4)^3}`, T`langkah 3: coret satu $(x^2-4)$`],
            [{ t: 'tanda', f: "f''", pts: ['-2', '2'], s: ['+', '-', '+'], lab: ['cekung atas', 'cekung bawah', 'cekung atas'] }, T`tidak ada titik belok: $f$ tidak terdefinisi di $\pm2$`],
            [{ t: 'plot' }, 'langkah 4: gambar'],
          ],
        },
      ],
    },
    {
      no: '2.6', title: 'Maksimum dan minimum pada interval tertutup',
      body: [
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`Untuk $f$ kontinu pada $[a,b]$, nilai terbesar dan terkecil pasti ada di **titik kritis** atau **ujung interval**. Jadi:
- Cari titik kritis, buang yang di luar $[a,b]$.
- Hitung $f$ di titik kritis **dan** di $a$ serta $b$.
- Bandingkan. Tidak perlu garis tanda.` },
        {
          t: 'contoh', no: '2.9', title: T`Tipe 9: maksimum dan minimum pada $[a,b]$`, q: T`Dapatkan nilai maksimum dan minimum $f(x)=2x^3-3x^2-12x$ pada $[-2,3]$.`,
          lines: [
            [T`f'(x)=6x^2-6x-12=6(x-2)(x+1)`, T`kritis $x=-1$ dan $x=2$, keduanya di dalam`],
            [T`\begin{array}{c|cccc} x & -2 & -1 & 2 & 3\\ \hline f(x) & -4 & 7 & -20 & -9\end{array}`, 'tabel nilai'],
            [T`Maksimum $7$ di $x=-1$, minimum $-20$ di $x=2$.`, ''],
          ],
        },
      ],
    },
    {
      no: '2.7', title: 'Soal cerita maksimum-minimum',
      body: [
        { t: 'inti', h: 'Lima langkah', x: T`- Gambar dan beri nama ukurannya ($x$, $y$, ...).
- Tulis yang mau dioptimalkan (luas, volume, biaya).
- Pakai syarat di soal untuk menghapus satu variabel, sampai tinggal $x$.
- Turunkan, samakan nol, cari $x$.
- Pastikan maksimum/minimum, lalu **jawab yang ditanya** (ukurannya atau nilainya).` },
        {
          t: 'contoh', no: '2.10', title: 'Tipe 10: pagar', q: T`Tanah persegi panjang di tepi sungai dipagari di 3 sisi (sisi sungai tidak dipagari). Pagar yang tersedia 1000 m. Tentukan ukuran agar luasnya maksimum.`,
          lines: [
            [T`Dua sisi tegak sepanjang $x$, sisi sejajar sungai $y$.`, 'gambar dan beri nama'],
            [T`2x+y=1000\;\Rightarrow\; y=1000-2x`, 'syarat: total pagar'],
            [T`L=xy=x(1000-2x)=1000x-2x^2`, 'yang dioptimalkan'],
            [T`L'=1000-4x=0\;\Rightarrow\; x=250,\quad y=500`, ''],
            [T`$L''=-4<0$, jadi maksimum. Ukurannya $250\text{ m}\times500\text{ m}$, luas $125.000\text{ m}^2$.`, ''],
          ],
        },
        {
          t: 'contoh', no: '2.11', title: 'Tipe 11: kotak dari karton', q: T`Karton persegi $12\text{ cm}\times12\text{ cm}$ dipotong persegi sisi $x$ di keempat pojoknya, lalu dilipat menjadi kotak tanpa tutup. Dapatkan $x$ agar volumenya maksimum.`,
          lines: [
            [T`Panjang dan lebar alas berkurang $2x$, tingginya $x$. Batasnya $0<x<6$.`, ''],
            [T`V=x(12-2x)^2`, ''],
            [T`V'=(12-2x)^2+x\cdot2(12-2x)(-2)`, 'perkalian dan rantai'],
            [T`=(12-2x)\big[(12-2x)-4x\big]=(12-2x)(12-6x)=0`, T`keluarkan $(12-2x)$`],
            [T`$x=6$ dibuang karena alasnya menjadi nol. Jadi $x=2$ dan $V=2(8)^2=128$: potong $2$ cm, volume maksimum $128\text{ cm}^3$.`, ''],
          ],
        },
        {
          t: 'contoh', no: '2.12', title: 'Tipe 12: bahan paling sedikit', q: T`Kotak beralas persegi tanpa tutup dibuat dari lembaran logam dengan volume $500\text{ m}^3$. Dapatkan ukuran agar luas permukaannya minimum.`,
          lines: [
            [T`Misal sisi alas $x$ dan tinggi $h$.`, ''],
            [T`x^2h=500\;\Rightarrow\; h=\frac{500}{x^2}`, 'syarat volume'],
            [T`S=x^2+4xh=x^2+\frac{2000}{x}`, 'alas + 4 sisi, tanpa tutup'],
            [T`S'=2x-\frac{2000}{x^2}=0\;\Rightarrow\; 2x^3=2000\;\Rightarrow\; x=10,\ h=5`, ''],
            [T`$S''=2+\tfrac{4000}{x^3}>0$, jadi minimum. Alas $10\times10$ m, tinggi $5$ m, luas permukaan $300\text{ m}^2$.`, ''],
          ],
        },
        {
          t: 'contoh', no: '2.13', title: 'Tipe 13: segiempat di dalam segitiga', src: 'ETS 2019/2020', q: T`Tentukan ukuran segiempat dengan luas maksimum yang terletak di dalam segitiga sama kaki dengan alas $a$ dan tinggi $t$.`,
          lines: [
            [T`Misal lebar segiempat $w$ dan tingginya $h$. Segitiga kecil di atas segiempat **sebangun** dengan segitiga besar: tingginya $t-h$, alasnya $w$.`, ''],
            [T`\frac wa=\frac{t-h}{t}\;\Rightarrow\; w=a-\frac at h`, 'perbandingan sebangun'],
            [T`L=wh=ah-\frac at h^2`, ''],
            [T`L'=a-\frac{2a}{t}h=0\;\Rightarrow\; h=\frac t2,\quad w=\frac a2`, T`$a$ dan $t$ angka tetap`],
            [T`Lebar $\tfrac a2$, tinggi $\tfrac t2$, luas maksimum $\tfrac{at}{4}$ (setengah luas segitiga).`, ''],
          ],
        },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, q: 'Dapatkan interval naik dan turun:', parts: [
      { q: T`$f(x)=x^3-12x+1$`, key: T`$f'=3(x-2)(x+2)$: naik $(-\infty,-2)\cup(2,\infty)$, turun $(-2,2)$.` },
      { q: T`$f(x)=x^4-8x^2$`, key: T`$f'=4x(x-2)(x+2)$: naik $(-2,0)\cup(2,\infty)$, turun $(-\infty,-2)\cup(0,2)$.` },
      { q: T`$f(x)=x+\dfrac4x$`, key: T`$f'=\dfrac{(x-2)(x+2)}{x^2}$: naik $(-\infty,-2)\cup(2,\infty)$, turun $(-2,0)\cup(0,2)$.` },
    ] },
    { n: 2, star: 0, q: 'Dapatkan maksimum dan minimum relatif dengan uji turunan pertama:', parts: [
      { q: T`$f(x)=2x^3-9x^2+12x$. Nilai maksimum relatifnya?`, key: T`$f'=6(x-1)(x-2)$: maksimum $f(1)=5$, minimum $f(2)=4$.`, g: { fmt: 'num', ans: 5 } },
      { q: T`$f(x)=2x^3-9x^2+12x$. Nilai minimum relatifnya?`, key: T`minimum $f(2)=4$.`, g: { fmt: 'num', ans: 4 } },
      { q: T`$f(x)=3x^4-4x^3$. Nilai minimum relatifnya?`, key: T`$f'=12x^2(x-1)$: minimum $f(1)=-1$. $x=0$ bukan ekstrem karena tandanya tidak berganti.`, g: { fmt: 'num', ans: -1 } },
    ] },
    { n: 3, star: 0, q: 'Dapatkan interval cekung dan titik belok:', parts: [
      { q: T`$f(x)=x^3-3x^2+2$`, key: T`$f''=6(x-1)$: cekung bawah $(-\infty,1)$, cekung atas $(1,\infty)$, belok $(1,0)$.` },
      { q: T`$f(x)=x^4-6x^2$`, key: T`$f''=12(x-1)(x+1)$: cekung atas $(-\infty,-1)\cup(1,\infty)$, cekung bawah $(-1,1)$, belok $(\pm1,-5)$.` },
    ] },
    { n: 4, star: 0, q: T`Gunakan uji turunan kedua untuk mencari ekstrem relatif $f(x)=x^4-2x^2+3$.`, key: T`$f'=4x(x-1)(x+1)$, $f''=12x^2-4$. $f''(0)=-4$: maksimum $f(0)=3$. $f''(\pm1)=8$: minimum $f(\pm1)=2$.` },
    { n: 5, star: 0, q: 'Dapatkan semua asimtot:', parts: [
      { q: T`$y=\dfrac{3x-1}{x+2}$`, key: T`$x=-2$, $y=3$` },
      { q: T`$y=\dfrac{x+1}{x^2-9}$`, key: T`$x=3$, $x=-3$, $y=0$` },
      { q: T`$y=\dfrac{x^2+3}{x-1}$. Asimtot miringnya $y=\dots$`, key: T`$x=1$, miring $y=x+1$`, g: { fmt: 'expr', ans: 'x+1' } },
    ] },
    { n: 6, star: 0, q: 'Dapatkan nilai maksimum dan minimum:', parts: [
      { q: T`$f(x)=x^3-3x^2+1$ pada $[-1,4]$. Maksimumnya?`, key: T`Kritis $x=0,2$. Nilai: $f(-1)=-3$, $f(0)=1$, $f(2)=-3$, $f(4)=17$. Maksimum $17$.`, g: { fmt: 'num', ans: 17 } },
      { q: 'Minimumnya?', key: T`Minimum $-3$ (di $x=-1$ dan $x=2$).`, g: { fmt: 'num', ans: -3 } },
      { q: T`$f(x)=x+\dfrac4x$ pada $[1,4]$. Maksimumnya?`, key: T`Kritis $x=2$. Nilai: $5,4,5$. Maksimum $5$ (di $x=1$ dan $x=4$).`, g: { fmt: 'num', ans: 5 } },
      { q: 'Minimumnya?', key: T`Minimum $4$ di $x=2$.`, g: { fmt: 'num', ans: 4 } },
    ] },
    { n: 7, star: 1, q: T`Analisis lengkap (naik/turun, ekstrem, cekung, titik belok) dan gambarkan $f(x)=x^3-6x^2+9x$.`, key: T`$f'=3(x-1)(x-3)$, $f''=6(x-2)$. Naik $(-\infty,1)\cup(3,\infty)$, turun $(1,3)$. Maksimum $(1,4)$, minimum $(3,0)$, belok $(2,2)$, cekung bawah untuk $x<2$. Memotong sumbu di $(0,0)$ dan menyinggung sumbu-$x$ di $(3,0)$.`, plot: { f: 'x^3-6x^2+9x', x: [-0.6, 4.4], y: [-1.5, 5.5], pts: [[1, 4, 'maks'], [3, 0, 'min'], [2, 2, 'belok']] } },
    { n: 8, star: 1, q: T`Analisis lengkap dan gambarkan $f(x)=\dfrac{x+1}{x-2}$.`, key: T`Asimtot $x=2$ dan $y=1$. Memotong sumbu di $(-1,0)$ dan $(0,-\tfrac12)$. $f'=\dfrac{-3}{(x-2)^2}<0$: selalu turun, tanpa ekstrem. $f''=\dfrac{6}{(x-2)^3}$: cekung bawah untuk $x<2$, cekung atas untuk $x>2$.`, plot: { f: '(x+1)/(x-2)', x: [-5, 8], y: [-5, 6], asym: { v: [2], h: [1] }, pts: [[-1, 0, ''], [0, -0.5, '']] } },
    { n: 9, star: 1, q: T`Segiempat mempunyai dua sudut bawah pada sumbu-$x$ dan dua sudut atas pada kurva $y=12-x^2$. Dapatkan luas terbesarnya.`, key: T`$L=2x(12-x^2)$, $L'=24-6x^2=0$, $x=2$. Lebar $4$, tinggi $8$, luas $32$.`, g: { fmt: 'num', ans: 32 } },
    { n: 10, star: 1, q: T`Fungsi $f(x)=x^3+ax^2+bx$ mempunyai maksimum relatif di $x=-1$ dan minimum relatif di $x=3$. Dapatkan $a$ dan $b$.`, parts: [
      { q: '$a=$', key: T`$f'=3(x+1)(x-3)=3x^2-6x-9$. Bandingkan dengan $3x^2+2ax+b$: $a=-3$.`, g: { fmt: 'num', ans: -3 } },
      { q: '$b=$', key: T`$b=-9$.`, g: { fmt: 'num', ans: -9 } },
    ] },
    { n: 11, star: 2, src: 'ETS 2019/2020', q: T`Diberikan $f(x)=(x-2)^{\frac13}$. Dapatkan asimtot (jika ada), interval naik/turun, ekstrem dan titik belok, interval cekung, lalu sketsa grafiknya.`, key: T`Tidak ada asimtot. $f'=\dfrac{1}{3(x-2)^{2/3}}>0$: naik di mana-mana, tanpa ekstrem. $f''=-\dfrac{2}{9(x-2)^{5/3}}$: cekung atas untuk $x<2$, cekung bawah untuk $x>2$, titik belok $(2,0)$ dengan garis singgung tegak. Grafiknya simetris terhadap titik $(2,0)$.`, plot: { f: 'cbrt(x-2)', x: [-6, 10], y: [-2.5, 2.5], pts: [[2, 0, 'belok']] } },
    { n: 12, star: 2, q: T`Sebidang tanah persegi panjang dipagari. Dua sisi yang berhadapan memakai pagar seharga Rp30.000 per meter, dan dua sisi lainnya Rp20.000 per meter. Dengan biaya Rp60.000.000, berapa luas tanah terbesar (dalam $\text{m}^2$)?`, key: T`Biaya (dalam ribuan): $60x+40y=60000$, jadi $y=1500-1{,}5x$. $L=1500x-1{,}5x^2$, $L'=1500-3x=0$. $x=500$ m (pagar mahal), $y=750$ m, luas $375.000\text{ m}^2$.`, g: { fmt: 'num', ans: 375000 } },
    { n: 13, star: 2, q: T`Kaleng silinder tanpa tutup atas berisi $500\text{ cm}^3$. Tentukan jari-jari (cm, dua desimal) yang meminimumkan bahannya.`, key: T`$\pi r^2h=500$, $S=\pi r^2+2\pi rh=\pi r^2+\dfrac{1000}{r}$. $S'=2\pi r-\dfrac{1000}{r^2}=0$, jadi $r^3=\dfrac{500}{\pi}$, $r=\sqrt[3]{500/\pi}\approx5{,}42$ cm, dan $h=\dfrac{500}{\pi r^2}=r$. Tinggi sama dengan jari-jari.`, g: { fmt: 'num', ans: 5.4193, tol: 0.01 } },
  ],
};

export const BAB3 = {
  no: 3, id: 'b3', icon: '🔄', title: 'Anti Turunan dan Integral Substitusi', island: 'integral',
  miu: 'Integral itu turunan yang diputar balik: "fungsi apa yang kalau diturunkan menjadi ini?" Kalau kamu lancar menurunkan, kamu sudah memegang setengah peta. Setengah lagi adalah substitusi, yaitu cara membongkar aturan rantai.',
  sections: [
    {
      no: '3.1', title: 'Anti turunan',
      body: [
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`$$\int f(x)\,dx=F(x)+C\qquad\text{artinya}\qquad F'(x)=f(x)$$ **Kenapa ada $+C$?** Turunan $x^2$, $x^2+5$, dan $x^2-\pi$ semuanya $2x$. Konstantanya lenyap saat diturunkan, jadi saat dibalik kita tulis $C$.` },
        { t: 'inti', h: 'Tabel integral dasar', x: T`$$\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\ (n\ne-1)\qquad \int k\,dx=kx+C$$ $$\int\cos x\,dx=\sin x+C\qquad \int\sin x\,dx=-\cos x+C$$ $$\int\sec^2x\,dx=\tan x+C\qquad \int\csc^2x\,dx=-\cot x+C$$ $$\int\sec x\tan x\,dx=\sec x+C\qquad \int\csc x\cot x\,dx=-\csc x+C$$ Penjumlahan dan pengurangan boleh dipisah, dan konstanta boleh keluar dari integral.` },
        { t: 'cepat', h: 'Pangkat naik, lalu dibagi', x: T`Turunan: pangkat turun ke depan, lalu **dikurangi** 1. Integral kebalikannya: pangkat **ditambah** 1, lalu dibagi pangkat yang baru. Jawabanmu selalu bisa dicek dengan menurunkannya kembali.` },
        { t: 'awas', h: 'Hati-hati', x: T`Integral perkalian **bukan** perkalian integral. $\int x(1+x^3)\,dx$ harus dijabarkan dulu menjadi $\int(x+x^4)\,dx$. Pembagian juga begitu.` },
        {
          t: 'contoh', no: '3.1', title: 'Tipe 1: pangkat dan akar', src: 'Slide 17a', q: T`Hitung $\displaystyle\int\left(2x^{-4}+\sqrt x-3\sqrt[3]{x}+x^2\right)dx$.`,
          lines: [
            [T`=\int\left(2x^{-4}+x^{\frac12}-3x^{\frac13}+x^2\right)dx`, 'ubah akar ke pangkat'],
            [T`=2\cdot\frac{x^{-3}}{-3}+\frac{x^{3/2}}{3/2}-3\cdot\frac{x^{4/3}}{4/3}+\frac{x^3}{3}+C`, 'pangkat +1, lalu dibagi'],
            [T`=-\frac{2}{3x^3}+\frac23x^{\frac32}-\frac94x^{\frac43}+\frac{x^3}{3}+C`, 'dibagi pecahan = dikali kebalikan'],
          ],
        },
        {
          t: 'contoh', no: '3.2', title: 'Tipe 2: penyebut satu suku', src: 'Slide 17a', q: T`Hitung $\displaystyle\int\frac{x^5+2x^2-1}{2x^4}\,dx$.`,
          lines: [
            [T`=\int\left(\frac{x^5}{2x^4}+\frac{2x^2}{2x^4}-\frac{1}{2x^4}\right)dx`, 'pecah per suku'],
            [T`=\int\left(\tfrac12x+x^{-2}-\tfrac12x^{-4}\right)dx`, ''],
            [T`=\frac{x^2}{4}+\frac{x^{-1}}{-1}-\frac12\cdot\frac{x^{-3}}{-3}+C`, ''],
            [T`=\frac{x^2}{4}-\frac1x+\frac{1}{6x^3}+C`, ''],
          ],
        },
        {
          t: 'contoh', no: '3.3', title: 'Tipe 3: trigonometri disederhanakan dulu', src: 'Slide 17a', q: T`Hitung $\displaystyle\int2(1+\sin^2\theta\csc\theta)\,d\theta$.`,
          lines: [
            [T`\sin^2\theta\csc\theta=\sin^2\theta\cdot\frac{1}{\sin\theta}=\sin\theta`, 'sederhanakan dulu'],
            [T`\int2(1+\sin\theta)\,d\theta=2\theta-2\cos\theta+C`, ''],
          ],
        },
        {
          t: 'contoh', no: '3.4', title: 'Tipe 4: mencari fungsi dengan syarat', src: 'EAS 2019/2020', q: T`Tentukan fungsi $f$ sehingga $f'(x)+\sin x=0$ dan $f(0)=2$.`,
          lines: [
            [T`f'(x)=-\sin x`, ''],
            [T`f(x)=\int-\sin x\,dx=\cos x+C`, T`$(\cos x)'=-\sin x$`],
            [T`f(0)=\cos0+C=2\;\Rightarrow\; 1+C=2\;\Rightarrow\; C=1`, T`pakai syarat untuk mencari $C$`],
          ],
          ans: T`$f(x)=\cos x+1$`,
        },
        {
          t: 'contoh', no: '3.5', title: 'Tipe 5: hasil integralnya diketahui', src: 'EAS 2019/2020', q: T`Dapatkan $g(t)$ jika $\displaystyle\int g(t)\,dt=\frac{1}{\sqrt{4-t^2}}+C$.`,
          lines: [
            [T`Tidak perlu mengintegralkan. Menurut definisi, $g$ adalah **turunan** ruas kanan.`, ''],
            [T`g(t)=\frac{d}{dt}\left[(4-t^2)^{-\frac12}\right]`, ''],
            [T`=-\tfrac12(4-t^2)^{-\frac32}\cdot(-2t)`, 'aturan rantai'],
            [T`=\frac{t}{(4-t^2)^{3/2}}`, ''],
          ],
        },
      ],
    },
    {
      no: '3.2', title: T`Integral substitusi: dari mana $du$?`,
      body: [
        { t: 'p', x: T`Coba turunkan $(x^2+3)^6$ dengan aturan rantai: $\big[(x^2+3)^6\big]'=6(x^2+3)^5\cdot\underbrace{2x}_{\text{turunan isi}}$. Saat menurunkan, muncul tambahan **turunan isi**. Jadi kalau di dalam integral kamu melihat sebuah isi dan turunannya duduk di luar, soal itu lahir dari aturan rantai. Substitusi adalah cara membongkarnya kembali.` },
        { t: 'p', x: T`**Arti $du=2x\,dx$.** Misalkan $u=x^2+3$, maka $\dfrac{du}{dx}=2x$; kalikan kedua ruas dengan $dx$: $du=2x\,dx$. $dx$ berarti "$x$ bergeser sedikit", $du$ berarti "$u$ ikut bergeser sebanyak ini". Angka $2x$ bekerja seperti **kurs** mata uang: satu langkah di $x$ bernilai $2x$ langkah di $u$. Karena variabelnya ditukar dari $x$ ke $u$, satuan $dx$ juga harus ditukar dengan kursnya.
**Bukti dengan angka.** Di $x=3$, $u=12$. Geser $x$ sebesar $0{,}01$: $u=3{,}01^2+3=12{,}0601$, jadi $u$ bergeser sekitar $0{,}06$. Rumusnya memberi $2(3)(0{,}01)=0{,}06$. Cocok.` },
        { t: 'inti', h: 'Lima langkah substitusi', x: T`- Pilih $u=$ **isi** (dalam kurung, dalam akar, dalam pangkat, atau sudut trigonometri).
- Turunkan: $du=u'\,dx$.
- Pindahkan angka supaya cocok dengan potongan yang ada di soal.
- Ganti semuanya ke $u$. **Tidak boleh ada $x$ tersisa.** Lalu integralkan.
- Kembalikan $u$ ke $x$, tambahkan $+C$.` },
        {
          t: 'contoh', no: '3.6', title: 'Tipe 6: substitusi paling dasar', q: T`Hitung $\displaystyle\int x(x^2+3)^5\,dx$.`,
          lines: [
            [T`u=x^2+3`, 'langkah 1: pilih isi'],
            [T`du=2x\,dx`, 'langkah 2: turunkan'],
            [T`\tfrac12\,du=x\,dx`, T`langkah 3: di soal adanya $x\,dx$, bukan $2x\,dx$`],
            [T`\int\underbrace{(x^2+3)^5}_{u^5}\,\underbrace{x\,dx}_{\frac12du}=\int u^5\cdot\tfrac12\,du=\tfrac12\cdot\frac{u^6}{6}+C`, 'langkah 4: ganti potongan demi potongan'],
            [T`=\frac{(x^2+3)^6}{12}+C`, 'langkah 5: kembalikan'],
            [T`Cek: $\dfrac{6(x^2+3)^5\cdot2x}{12}=x(x^2+3)^5$. Kembali ke soal.`, 'cek dengan menurunkan'],
          ],
        },
        { t: 'cepat', h: T`Memilih $u$`, x: T`$$\begin{array}{lll} \text{Bentuk di soal} & \text{Pilih }u & \text{Alasannya}\\ (\dots)^n\text{ atau }\sqrt{\dots} & \text{yang di dalam} & \text{itulah isinya}\\ \sin(\dots),\ \cos(\dots),\ \sec^2(\dots) & \text{sudutnya} & \text{itulah isinya}\\ \sin^nx\cdot\cos x & \sin x & \cos x\text{ ada di soal}\\ \tan^nx\cdot\sec^2x & \tan x & \sec^2x\text{ ada di soal}\\ \sqrt x\text{ dan }\tfrac{1}{\sqrt x} & \sqrt x & \text{turunannya }\tfrac{1}{2\sqrt x}\end{array}$$ Angka yang tidak cocok tidak masalah karena bisa dipindahkan. **Huruf $x$** yang tidak cocok baru masalah (lihat Tipe 11).` },
        {
          t: 'contoh', no: '3.7', title: 'Tipe 7: isi linear', src: 'EAS 2018/2019', q: T`Selesaikan $\displaystyle\int(3x+4)^5\,dx$.`,
          lines: [
            [T`u=3x+4,\quad du=3\,dx\;\Rightarrow\;\tfrac13\,du=dx`, ''],
            [T`\int u^5\cdot\tfrac13\,du=\tfrac13\cdot\frac{u^6}{6}+C=\frac{(3x+4)^6}{18}+C`, ''],
          ],
        },
        { t: 'cepat', h: T`Isi berbentuk $ax+b$`, x: T`Integralkan seperti biasa, lalu **bagi dengan $a$**: $$\int f(ax+b)\,dx=\frac1aF(ax+b)+C$$ Contoh: $\int\cos8x\,dx=\tfrac18\sin8x+C$. Alasannya $dx=\tfrac1a\,du$, jadi $\tfrac1a$ selalu keluar. Ini **hanya** berlaku untuk isi linear, tidak untuk $x^2+3$.` },
        {
          t: 'contoh', no: '3.8', title: 'Tipe 8: akar', src: 'EAS 2018/2019', q: T`Hitung $\displaystyle\int18x\sqrt{3x^2+4}\,dx$.`,
          lines: [
            [T`u=3x^2+4,\quad du=6x\,dx,\quad 3\,du=18x\,dx`, T`kalikan 3 supaya cocok dengan $18x\,dx$`],
            [T`\int\sqrt u\cdot3\,du=3\int u^{\frac12}\,du=3\cdot\tfrac23u^{\frac32}+C`, ''],
            [T`=2(3x^2+4)^{\frac32}+C`, ''],
          ],
        },
        {
          t: 'contoh', no: '3.9', title: 'Tipe 9: trigonometri', q: T`Hitung (a) $\displaystyle\int x\cos(3x^2)\,dx$ (b) $\displaystyle\int\sin^5(3t)\cos(3t)\,dt$.`,
          lines: [
            [T`(a) Isinya adalah sudutnya: $u=3x^2$, $du=6x\,dx$, $\tfrac16\,du=x\,dx$.`, ''],
            [T`\int\cos u\cdot\tfrac16\,du=\tfrac16\sin u+C=\tfrac16\sin(3x^2)+C`, ''],
            [T`(b) Yang berpangkat adalah $\sin(3t)$: $u=\sin(3t)$, $du=3\cos(3t)\,dt$.`, ''],
            [T`\int u^5\cdot\tfrac13\,du=\frac{u^6}{18}+C=\frac{\sin^6(3t)}{18}+C`, ''],
          ],
        },
        {
          t: 'contoh', no: '3.10', title: 'Tipe 10: berlapis', src: 'EAS 2018/2019', q: T`Hitung $\displaystyle\int x\sqrt{\sin(x^2+9)}\,\cos(x^2+9)\,dx$.`,
          lines: [
            [T`Yang di dalam akar adalah $\sin(x^2+9)$. Coba itu sebagai $u$.`, ''],
            [T`du=\cos(x^2+9)\cdot2x\,dx`, 'aturan rantai'],
            [T`\tfrac12\,du=x\cos(x^2+9)\,dx`, 'persis sisa soalnya'],
            [T`\int\sqrt u\cdot\tfrac12\,du=\tfrac12\cdot\tfrac23u^{\frac32}+C=\tfrac13\sin^{\frac32}(x^2+9)+C`, ''],
          ],
        },
        {
          t: 'contoh', no: '3.11', title: T`Tipe 11: masih ada $x$ tersisa`, src: 'EAS 2018/2019', q: T`Hitung $\displaystyle\int\frac{x}{\sqrt{x+1}}\,dx$.`,
          lines: [
            [T`u=x+1,\quad du=dx`, ''],
            [T`x=u-1`, T`kunci: nyatakan $x$ dalam $u$`],
            [T`\int\frac{u-1}{\sqrt u}\,du=\int\left(u^{\frac12}-u^{-\frac12}\right)du`, 'penyebut satu suku, pecah'],
            [T`=\tfrac23u^{\frac32}-2u^{\frac12}+C=\tfrac23(x+1)^{\frac32}-2\sqrt{x+1}+C`, ''],
          ],
        },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, src: 'Slide 17a', q: T`Hitung (tulis $+C$):`, parts: [
      { q: T`$\int2x^8\,dx$`, key: T`$\tfrac29x^9+C$`, g: { fmt: 'expr', ans: '2/9x^9', constant: true }, chk: { int: '2x^8' } },
      { q: T`$\int2x(1+x^3)\,dx$`, key: T`$x^2+\tfrac25x^5+C$`, g: { fmt: 'expr', ans: 'x^2+2/5x^5', constant: true }, chk: { int: '2x(1+x^3)' } },
      { q: T`$\int\dfrac{8}{\sqrt t}\,dt$`, key: T`$16\sqrt t+C$`, g: { fmt: 'expr', ans: '16sqrt(t)', constant: true, vars: ['t'], dom: [0.2, 4] }, chk: { int: '8/sqrt(t)', v: 't', dom: [0.2, 4] } },
      { q: T`$\int\sec t(\tan t+\sec t)\,dt$`, key: T`$\sec t+\tan t+C$`, g: { fmt: 'expr', ans: 'sec(t)+tan(t)', constant: true, vars: ['t'], dom: [-1.2, 1.2] }, chk: { int: 'sec(t)(tan(t)+sec(t))', v: 't', dom: [-1.2, 1.2] } },
    ] },
    { n: 2, star: 0, q: 'Isi linear. Hitung:', parts: [
      { q: T`$\int(5x-1)^7\,dx$`, key: T`$\dfrac{(5x-1)^8}{40}+C$`, g: { fmt: 'expr', ans: '(5x-1)^8/40', constant: true, dom: [-0.2, 0.6] }, chk: { int: '(5x-1)^7', dom: [-0.2, 0.6] } },
      { q: T`$\int\sin(4x)\,dx$`, key: T`$-\tfrac14\cos4x+C$`, g: { fmt: 'expr', ans: '-1/4cos(4x)', constant: true }, chk: { int: 'sin(4x)' } },
      { q: T`$\int\sec^2(4x+1)\,dx$`, key: T`$\tfrac14\tan(4x+1)+C$`, g: { fmt: 'expr', ans: '1/4tan(4x+1)', constant: true, dom: [-0.5, 0.1] }, chk: { int: 'sec(4x+1)^2', dom: [-0.5, 0.1] } },
      { q: T`$\int\dfrac{1}{(1-3x)^2}\,dx$`, key: T`$\dfrac{1}{3(1-3x)}+C$`, g: { fmt: 'expr', ans: '1/(3(1-3x))', constant: true, dom: [0.5, 2] }, chk: { int: '1/(1-3x)^2', dom: [0.5, 2] } },
    ] },
    { n: 3, star: 0, q: 'Substitusi dasar. Hitung:', parts: [
      { q: T`$\int x(2-x^2)^3\,dx$`, key: T`$u=2-x^2$: $-\tfrac18(2-x^2)^4+C$`, g: { fmt: 'expr', ans: '-1/8(2-x^2)^4', constant: true }, chk: { int: 'x(2-x^2)^3' } },
      { q: T`$\int\dfrac{x^2}{\sqrt{x^3+1}}\,dx$`, key: T`$u=x^3+1$: $\tfrac23\sqrt{x^3+1}+C$`, g: { fmt: 'expr', ans: '2/3sqrt(x^3+1)', constant: true, dom: [0, 2] }, chk: { int: 'x^2/sqrt(x^3+1)', dom: [0, 2] } },
      { q: T`$\int x\sec^2(x^2)\,dx$`, key: T`$u=x^2$: $\tfrac12\tan(x^2)+C$`, g: { fmt: 'expr', ans: '1/2tan(x^2)', constant: true, dom: [-1, 1] }, chk: { int: 'x sec(x^2)^2', dom: [-1, 1] } },
      { q: T`$\int\dfrac{\sin(5/x)}{x^2}\,dx$`, key: T`$u=\tfrac5x$, $du=-\tfrac{5}{x^2}dx$: $\tfrac15\cos\left(\tfrac5x\right)+C$`, g: { fmt: 'expr', ans: '1/5cos(5/x)', constant: true, dom: [1, 4] }, chk: { int: 'sin(5/x)/x^2', dom: [1, 4] } },
    ] },
    { n: 4, star: 1, q: 'Hitung:', parts: [
      { q: T`$\int x\sqrt{x^2-1}\,dx$ (EAS 2018/2019)`, key: T`$\tfrac13(x^2-1)^{3/2}+C$`, g: { fmt: 'expr', ans: '1/3(x^2-1)^(3/2)', constant: true, dom: [1.1, 3] }, chk: { int: 'x sqrt(x^2-1)', dom: [1.1, 3] } },
      { q: T`$\int\dfrac{x}{\sqrt{4-5x^2}}\,dx$`, key: T`$u=4-5x^2$, $du=-10x\,dx$: $-\tfrac15\sqrt{4-5x^2}+C$`, g: { fmt: 'expr', ans: '-1/5sqrt(4-5x^2)', constant: true, dom: [-0.8, 0.8] }, chk: { int: 'x/sqrt(4-5x^2)', dom: [-0.8, 0.8] } },
      { q: T`$\int\cos^3(2t)\sin(2t)\,dt$`, key: T`$u=\cos2t$, $du=-2\sin2t\,dt$: $-\tfrac18\cos^4(2t)+C$`, g: { fmt: 'expr', ans: '-1/8cos(2t)^4', constant: true, vars: ['t'] }, chk: { int: 'cos(2t)^3 sin(2t)', v: 't' } },
      { q: T`$\int\tan^3(5x)\sec^2(5x)\,dx$`, key: T`$u=\tan5x$: $\tfrac1{20}\tan^4(5x)+C$`, g: { fmt: 'expr', ans: '1/20tan(5x)^4', constant: true, dom: [-0.25, 0.25] }, chk: { int: 'tan(5x)^3 sec(5x)^2', dom: [-0.25, 0.25] } },
    ] },
    { n: 5, star: 1, q: T`Dapatkan $f$ jika $f'(x)=\sqrt{3x+1}$ dan $f(1)=5$.`, key: T`$f(x)=\tfrac29(3x+1)^{3/2}+C$. $f(1)=\tfrac{16}{9}+C=5$, jadi $C=\tfrac{29}{9}$.`, g: { fmt: 'expr', ans: '2/9(3x+1)^(3/2)+29/9', dom: [0, 3] } },
    { n: 6, star: 1, src: 'Slide 17a', q: T`Hitung $\int2x^{\frac14}(2-x)^2\,dx$.`, key: T`Jabarkan: $8x^{1/4}-8x^{5/4}+2x^{9/4}$. Hasilnya $\tfrac{32}{5}x^{5/4}-\tfrac{32}{9}x^{9/4}+\tfrac{8}{13}x^{13/4}+C$.`, g: { fmt: 'expr', ans: '32/5x^(5/4)-32/9x^(9/4)+8/13x^(13/4)', constant: true, dom: [0.2, 3] }, chk: { int: '2x^(1/4)(2-x)^2', dom: [0.2, 3] } },
    { n: 7, star: 2, q: T`Hitung $\int x^2\sqrt{x-1}\,dx$.`, key: T`$u=x-1$, $x^2=u^2+2u+1$: $\tfrac27(x-1)^{7/2}+\tfrac45(x-1)^{5/2}+\tfrac23(x-1)^{3/2}+C$`, g: { fmt: 'expr', ans: '2/7(x-1)^(7/2)+4/5(x-1)^(5/2)+2/3(x-1)^(3/2)', constant: true, dom: [1.1, 3] }, chk: { int: 'x^2 sqrt(x-1)', dom: [1.1, 3] } },
    { n: 8, star: 2, q: T`Hitung $\int\cos(4\theta)\sqrt{2-\sin(4\theta)}\,d\theta$. (Ketik $\theta$ sebagai $t$.)`, key: T`$u=2-\sin4\theta$, $du=-4\cos4\theta\,d\theta$: $-\tfrac16(2-\sin4\theta)^{3/2}+C$`, g: { fmt: 'expr', ans: '-1/6(2-sin(4t))^(3/2)', constant: true, vars: ['t'] }, chk: { int: 'cos(4t)sqrt(2-sin(4t))', v: 't' } },
    { n: 9, star: 2, q: T`Hitung $\int\sin^3(2\theta)\,d\theta$. (Petunjuk: $\sin^3=\sin\cdot(1-\cos^2)$. Ketik $\theta$ sebagai $t$.)`, key: T`$u=\cos2\theta$, $du=-2\sin2\theta\,d\theta$: $-\tfrac12\int(1-u^2)\,du=-\tfrac12\cos2\theta+\tfrac16\cos^32\theta+C$`, g: { fmt: 'expr', ans: '-1/2cos(2t)+1/6cos(2t)^3', constant: true, vars: ['t'] }, chk: { int: 'sin(2t)^3', v: 't' } },
    { n: 10, star: 2, q: T`Dapatkan $f$ jika $f''(x)=x+\cos x$, $f(0)=1$, dan $f'(0)=2$.`, key: T`$f'(x)=\tfrac12x^2+\sin x+2$, lalu $f(x)=\tfrac16x^3-\cos x+2x+C$. $f(0)=-1+C=1$, jadi $C=2$: $f(x)=\tfrac16x^3-\cos x+2x+2$.`, g: { fmt: 'expr', ans: 'x^3/6-cos(x)+2x+2' } },
  ],
};
