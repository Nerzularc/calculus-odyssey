// Modul EAS bersama Miu · Bab 0 (Bekal Aljabar) dan Bab 1 (Turunan).
// Diadaptasi dari "Modul Persiapan EAS Matematika 1" karya Athallah Wira Satya (SI ITS, Des 2026).
// Penjelasan ditulis ulang dengan suara Kapiten Miu; soal, rumus, dan langkah hitung dipertahankan.
// Blok: p (paragraf), inti (kotak hijau), cepat (kotak biru), awas (kotak cokelat), tanda (garis tanda), contoh.
// Baris contoh: [isi, catatan]. Isi tanpa "$" dirender sebagai rumus blok; dengan "$" sebagai teks kaya.
const T = String.raw;

export const BAB0 = {
  no: 0, id: 'b0', icon: '🧰', title: 'Bekal Aljabar', island: 'fondasi',
  miu: 'Sebelum berlayar, cek perbekalan dulu. Banyak jawaban kalkulus karam bukan karena kalkulusnya, melainkan karena pangkat, faktor, dan tanda minus yang meleset. Dua halaman ini menutup kebocoran itu.',
  sections: [
    {
      no: '0.1', title: 'Ubah akar dan pecahan menjadi pangkat',
      body: [
        { t: 'p', x: T`Aturan turunan dan integral cuma kenal satu bentuk: $x^n$. Jadi setiap akar dan pecahan harus diterjemahkan dulu ke bahasa pangkat.` },
        { t: 'inti', h: 'Kamus pangkat', x: T`$$\sqrt{x}=x^{\frac12}\qquad \sqrt[3]{x^2}=x^{\frac23}\qquad \frac{1}{x^3}=x^{-3}\qquad \frac{1}{\sqrt{x}}=x^{-\frac12}\qquad x\sqrt{x}=x^{\frac32}$$` },
        { t: 'cepat', h: 'Penyebut satu suku: pecah per suku', x: T`$$\frac{x^3+2x-1}{x^2}=\frac{x^3}{x^2}+\frac{2x}{x^2}-\frac{1}{x^2}=x+2x^{-1}-x^{-2}$$` },
        { t: 'cepat', h: 'Membagi dengan pecahan', x: T`Membagi dengan pecahan sama dengan mengalikan kebalikannya: $\dfrac{x^{3/2}}{3/2}=\dfrac23x^{\frac32}$.` },
      ],
    },
    {
      no: '0.2', title: 'Memfaktorkan',
      body: [
        { t: 'inti', h: 'Urutan yang selalu sama', x: T`- **Keluarkan faktor bersama** dulu, baik angka maupun $x$.
- Kalau tersisa $x^2+bx+c$, cari dua bilangan yang **dikali** $=c$ dan **dijumlah** $=b$.
- Kalau bentuknya $a^2-b^2$, jadikan $(a-b)(a+b)$.` },
        {
          t: 'contoh', no: '0.1', title: 'Tiga pola faktor', q: T`Faktorkan $6x^2-18x+12$, $4x^3-12x^2$, dan $3x^2-12$.`,
          lines: [
            [T`6x^2-18x+12=6(x^2-3x+2)`, '6 membagi semua suku'],
            [T`=6(x-1)(x-2)`, T`$(-1)(-2)=2$ dan $(-1)+(-2)=-3$`],
            [T`4x^3-12x^2=4x^2(x-3)`, T`faktor bersamanya $4x^2$`],
            [T`3x^2-12=3(x^2-4)=3(x-2)(x+2)`, 'selisih dua kuadrat'],
          ],
        },
        { t: 'cepat', h: 'Kalau buntu memfaktorkan', x: T`Pakai rumus $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$. Hasilnya sama saja, karena yang kita cari memang nilai $x$ yang membuat bentuk itu nol.` },
      ],
    },
    {
      no: '0.3', title: 'Tanda minus',
      body: [
        { t: 'awas', h: 'Empat jebakan tanda', x: T`- Minus di depan kurung membalik **semua** tanda di dalamnya: $-(3x-5)=-3x+5$.
- Mengurangi bilangan negatif berarti menambah: $8-(-2)=10$.
- Pangkat genap menghapus minus, pangkat ganjil menyimpannya: $(-2)^4=16$, $(-2)^3=-8$.
- $-2^2=-4$, tetapi $(-2)^2=4$. Selalu beri kurung saat memasukkan bilangan negatif.` },
      ],
    },
    {
      no: '0.4', title: 'Trigonometri yang dipakai',
      body: [
        { t: 'inti', h: 'Tabel sudut istimewa', x: T`$$\begin{array}{c|ccccccc} x & 0 & \frac{\pi}{6} & \frac{\pi}{4} & \frac{\pi}{3} & \frac{\pi}{2} & \pi & 2\pi \\ \hline \sin x & 0 & \frac12 & \frac{\sqrt2}{2} & \frac{\sqrt3}{2} & 1 & 0 & 0 \\ \cos x & 1 & \frac{\sqrt3}{2} & \frac{\sqrt2}{2} & \frac12 & 0 & -1 & 1\end{array}$$` },
        { t: 'inti', h: 'Identitas yang sering muncul', x: T`$\tan x=\dfrac{\sin x}{\cos x}$, $\sec x=\dfrac{1}{\cos x}$, $\csc x=\dfrac{1}{\sin x}$, $\sin^2x+\cos^2x=1$, $\sin 2x=2\sin x\cos x$.` },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, q: 'Cek cepat. Faktorkan:', parts: [
      { q: T`$3x^2-6x-9$`, key: T`$3(x-3)(x+1)$`, g: { fmt: 'expr', ans: '3(x-3)(x+1)' } },
      { q: T`$x^4-4x^2$`, key: T`$x^2(x-2)(x+2)$`, g: { fmt: 'expr', ans: 'x^2(x-2)(x+2)' } },
      { q: T`$12x^2-24x$`, key: T`$12x(x-2)$`, g: { fmt: 'expr', ans: '12x(x-2)' } },
    ] },
  ],
};

export const BAB1 = {
  no: 1, id: 'b1', icon: '📈', title: 'Turunan', island: 'turunan',
  miu: 'Turunan itu kemiringan kurva di satu titik, persis seperti kemiringan tali tambat di satu simpul. Di bab ini kita kumpulkan aturan, lalu latih tiga senjata utama: aturan rantai, garis singgung, dan turunan implisit.',
  sections: [
    {
      no: '1.1', title: 'Arti turunan',
      body: [
        { t: 'p', x: T`Ambil dua titik $P$ dan $Q$ di kurva, hitung gradien garis $PQ$, lalu dorong $Q$ makin dekat ke $P$. Gradien yang tersisa di ujung perjalanan itulah turunan: **kemiringan kurva tepat di satu titik**.` },
        { t: 'inti', h: 'Definisi turunan', x: T`$$f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}$$ Penulisan lain yang artinya sama: $f'(x)$, $y'$, $\dfrac{dy}{dx}$, $\dfrac{d}{dx}[f(x)]$.` },
        {
          t: 'contoh', no: '1.1', title: 'Turunan memakai definisi', src: 'Slide 11', q: T`Gunakan definisi untuk mencari turunan $f(x)=x^2$.`,
          lines: [
            [T`f'(x)=\lim_{h\to0}\frac{(x+h)^2-x^2}{h}`, 'masukkan ke definisi'],
            [T`=\lim_{h\to0}\frac{x^2+2xh+h^2-x^2}{h}`, T`jabarkan $(x+h)^2$`],
            [T`=\lim_{h\to0}\frac{2xh+h^2}{h}=\lim_{h\to0}\frac{h(2x+h)}{h}`, T`$x^2$ saling menghapus, keluarkan $h$`],
            [T`=\lim_{h\to0}(2x+h)`, T`coret $h$`],
            [T`=2x`, T`baru sekarang masukkan $h=0$`],
          ],
          ans: T`$f'(x)=2x$`,
        },
        { t: 'p', x: T`Untuk fungsi konstan $f(x)=5$, pembilangnya $5-5=0$, jadi $f'(x)=0$. Masuk akal: garis datar tidak punya kemiringan.` },
        { t: 'awas', h: 'Kapan memakai definisi', x: T`Pakai definisi **hanya** kalau soal menulis "gunakan definisi". Selain itu, pakai aturan di subbab berikutnya.` },
      ],
    },
    {
      no: '1.2', title: 'Aturan turunan',
      body: [
        { t: 'inti', h: 'Aturan yang wajib hafal', x: T`$$\frac{d}{dx}[c]=0\qquad \frac{d}{dx}[x^n]=nx^{n-1}\qquad (uv)'=u'v+uv'\qquad \left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$$ $$(\sin x)'=\cos x\quad (\cos x)'=-\sin x\quad (\tan x)'=\sec^2x\quad (\cot x)'=-\csc^2x\quad (\sec x)'=\sec x\tan x\quad (\csc x)'=-\csc x\cot x$$` },
        { t: 'cepat', h: 'Hafalan trigonometri cukup setengah', x: T`Semua yang berawalan **co** (cos, cot, csc) turunannya bertanda **minus**, dan bentuknya cermin pasangannya: $\tan\to\sec^2$ jadi $\cot\to-\csc^2$.` },
        {
          t: 'contoh', no: '1.2', title: 'Tipe 1: pangkat, akar, pecahan', q: T`Turunkan $f(x)=4x^3-6\sqrt{x}+\dfrac{2}{x^2}+7$.`,
          lines: [
            [T`f(x)=4x^3-6x^{\frac12}+2x^{-2}+7`, 'ubah ke bentuk pangkat'],
            [T`f'(x)=12x^2-6\cdot\tfrac12x^{-\frac12}+2(-2)x^{-3}+0`, 'pangkat turun ke depan, lalu dikurangi 1'],
            [T`=12x^2-3x^{-\frac12}-4x^{-3}`, 'sederhanakan'],
            [T`=12x^2-\frac{3}{\sqrt x}-\frac{4}{x^3}`, 'kembalikan ke bentuk awal'],
          ],
        },
        {
          t: 'contoh', no: '1.3', title: 'Tipe 2: perkalian', q: T`Turunkan $f(x)=x^2\sin x$.`,
          lines: [
            [T`u=x^2,\; u'=2x\qquad v=\sin x,\; v'=\cos x`, T`tulis $u$, $v$, dan turunannya dulu supaya tidak tertukar`],
            [T`f'(x)=u'v+uv'`, ''],
            [T`=2x\sin x+x^2\cos x`, ''],
          ],
        },
        {
          t: 'contoh', no: '1.4', title: 'Tipe 3: pembagian', q: T`Turunkan $f(x)=\dfrac{x+3}{x+2}$.`,
          lines: [
            [T`f'(x)=\frac{(1)(x+2)-(x+3)(1)}{(x+2)^2}`, T`$u'v-uv'$ dibagi $v^2$`],
            [T`=\frac{x+2-x-3}{(x+2)^2}`, 'minus membalik semua tanda di kurung'],
            [T`=\frac{-1}{(x+2)^2}`, ''],
          ],
        },
        { t: 'cepat', h: 'Pecahan linear dan penyebut satu suku', x: T`**1.** Untuk $\dfrac{ax+b}{cx+d}$, turunannya langsung $\dfrac{ad-bc}{(cx+d)^2}$. Contoh tadi: $(1)(2)-(3)(1)=-1$. Rumus ini hanyalah aturan pembagian yang sudah disederhanakan.
**2.** Kalau penyebutnya satu suku, **jangan** pakai aturan pembagian. Pecah dulu: $\dfrac{x^3-3x}{4}=\tfrac14x^3-\tfrac34x$, jadi turunannya $\tfrac34x^2-\tfrac34$.` },
      ],
    },
    {
      no: '1.3', title: 'Aturan rantai',
      body: [
        { t: 'p', x: T`Dipakai saat ada fungsi di dalam fungsi. Bayangkan peti harta berlapis: buka bungkus luar dulu tanpa menyentuh isinya, lalu kalikan dengan turunan isinya.` },
        { t: 'inti', h: 'Aturan rantai', x: T`$$\frac{d}{dx}\big[f(g(x))\big]=\underbrace{f'(g(x))}_{\text{turunan kulit, isi tetap}}\cdot\underbrace{g'(x)}_{\text{turunan isi}}$$` },
        {
          t: 'contoh', no: '1.5', title: 'Tipe 4: kurung berpangkat', q: T`Turunkan $y=(x^3+2x^2-x)^7$.`,
          lines: [
            [T`Kulit: $(\ )^7$. Isi: $x^3+2x^2-x$.`, ''],
            [T`y'=7(x^3+2x^2-x)^6\cdot(x^3+2x^2-x)'`, 'turunkan kulit, isi tetap'],
            [T`=7(x^3+2x^2-x)^6(3x^2+4x-1)`, 'kalikan turunan isi'],
          ],
        },
        {
          t: 'contoh', no: '1.6', title: 'Tipe 5: akar', src: 'EAS 2021', q: T`Dapatkan $\dfrac{d}{dx}\left[\sqrt{x^3+\csc x}\right]$.`,
          lines: [
            [T`y=(x^3+\csc x)^{\frac12}`, T`akar menjadi pangkat $\tfrac12$`],
            [T`y'=\tfrac12(x^3+\csc x)^{-\frac12}\cdot(3x^2-\csc x\cot x)`, 'kulit, lalu isi'],
            [T`=\frac{3x^2-\csc x\cot x}{2\sqrt{x^3+\csc x}}`, 'pangkat negatif turun ke penyebut'],
          ],
        },
        { t: 'cepat', h: 'Turunan akar', x: T`$\left(\sqrt u\right)'=\dfrac{u'}{2\sqrt u}$. Turunan isi di atas, dua kali akarnya di bawah.` },
        {
          t: 'contoh', no: '1.7', title: 'Tipe 6: tiga lapis', q: T`Turunkan $y=\sin^3(2x)$.`,
          lines: [
            [T`Artinya $y=\big(\sin(2x)\big)^3$. Lapisannya: pangkat 3, lalu sin, lalu $2x$.`, ''],
            [T`y'=3\sin^2(2x)\cdot\big(\sin(2x)\big)'`, 'lapis pangkat'],
            [T`=3\sin^2(2x)\cdot\cos(2x)\cdot(2x)'`, 'lapis sinus'],
            [T`=6\sin^2(2x)\cos(2x)`, T`lapis $2x$`],
          ],
        },
        {
          t: 'contoh', no: '1.8', title: T`Tipe 7: yang diketahui hanya $f'$`, src: 'EAS 2021', q: T`Diketahui $f'(x)=\sqrt{3x+4}$ dan $g(x)=x^2-1$. Jika $F(x)=f(g(x))$, dapatkan $F'(x)$.`,
          lines: [
            [T`Kamu tidak perlu mencari $f$. Aturan rantai hanya butuh $f'$.`, ''],
            [T`F'(x)=f'(g(x))\cdot g'(x)`, 'aturan rantai'],
            [T`=\sqrt{3(x^2-1)+4}\cdot 2x`, T`ganti $x$ di $f'$ dengan $x^2-1$`],
            [T`=2x\sqrt{3x^2+1}`, ''],
          ],
        },
      ],
    },
    {
      no: '1.4', title: 'Garis singgung dan garis normal',
      body: [
        { t: 'inti', h: 'Tiga langkah garis singgung', x: T`- Cari titiknya $(x_0,y_0)$. Kalau hanya $x_0$ yang diketahui, $y_0=f(x_0)$.
- Cari gradien $m=f'(x_0)$.
- Garis singgung: $y-y_0=m(x-x_0)$.

Garis normal tegak lurus garis singgung di titik yang sama, gradiennya $-\dfrac1m$: balik pecahannya, ganti tandanya. Sejajar berarti $m_1=m_2$; tegak lurus berarti $m_1m_2=-1$.` },
        {
          t: 'contoh', no: '1.9', title: 'Tipe 8: garis singgung dan normal', q: T`Dapatkan garis singgung dan garis normal kurva $y=x^3-2x+1$ di $x=2$.`,
          lines: [
            [T`y_0=2^3-2(2)+1=5`, T`titiknya $(2,5)$`],
            [T`y'=3x^2-2,\qquad m=3(2)^2-2=10`, 'gradien garis singgung'],
            [T`y-5=10(x-2)\;\Rightarrow\; y=10x-15`, 'garis singgung'],
            [T`y-5=-\tfrac{1}{10}(x-2)\;\Rightarrow\; y=-\tfrac{1}{10}x+\tfrac{26}{5}`, T`garis normal, $m=-\tfrac1{10}$`],
            [T`Cek: $10(2)-15=5$. Titiknya memang di garis.`, 'selalu cek dengan memasukkan titiknya'],
          ],
        },
        {
          t: 'contoh', no: '1.10', title: 'Tipe 9: titiknya yang dicari', src: 'EAS 2021', q: T`Garis singgung kurva $f(x)=\dfrac{x+3}{x+2}$ di $(x_0,y_0)$ tegak lurus garis $y=x$. Dapatkan titik dan persamaan garisnya.`,
          lines: [
            [T`Gradien $y=x$ adalah $1$, jadi gradien garis singgung harus $-1$.`, 'tegak lurus'],
            [T`f'(x_0)=\frac{-1}{(x_0+2)^2}=-1`, 'dari Contoh 1.4'],
            [T`(x_0+2)^2=1\;\Rightarrow\; x_0+2=\pm1`, 'akar punya dua tanda'],
            [T`x_0=-1\ \text{atau}\ x_0=-3`, ''],
            [T`$x_0=-1$: $y_0=\tfrac21=2$, garisnya $y=-x+1$.`, ''],
            [T`$x_0=-3$: $y_0=\tfrac{0}{-1}=0$, garisnya $y=-x-3$.`, ''],
          ],
        },
      ],
    },
    {
      no: '1.5', title: 'Turunan tingkat tinggi',
      body: [
        { t: 'p', x: T`Turunkan sekali lagi hasilnya. Notasinya $f''(x)=\dfrac{d^2y}{dx^2}$, lalu $f'''(x)$, $f^{(4)}(x)$, dan seterusnya.` },
        {
          t: 'contoh', no: '1.11', title: 'Tipe 10: turunan kedua', q: T`Dapatkan $\dfrac{d^2y}{dx^2}$ dari $y=\dfrac{x+1}{x}$.`,
          lines: [
            [T`y=1+x^{-1}`, 'pecah dulu'],
            [T`y'=-x^{-2}`, ''],
            [T`y''=2x^{-3}=\frac{2}{x^3}`, ''],
          ],
        },
      ],
    },
    {
      no: '1.6', title: 'Kontinu dan dapat diturunkan',
      body: [
        { t: 'inti', h: 'Hubungan keduanya', x: T`Dapat diturunkan $\Rightarrow$ pasti kontinu. Kebalikannya belum tentu: grafik yang patah tetap kontinu, tetapi tidak punya turunan di titik patahnya.

Menguji fungsi sepotong-sepotong di $x=a$:
- **Kontinu**: limit kiri $=$ limit kanan $=f(a)$.
- **Dapat diturunkan**: sudah kontinu **dan** turunan kiri $=$ turunan kanan.` },
        {
          t: 'contoh', no: '1.12', title: 'Tipe 11: fungsi sepotong-sepotong', src: 'EAS 2018', q: T`Tunjukkan $f(x)=\begin{cases}2x+1, & x\le1\\ x+2, & x>1\end{cases}$ kontinu tetapi tidak dapat diturunkan di $x=1$.`,
          lines: [
            [T`\text{limit kiri}=2(1)+1=3,\quad \text{limit kanan}=1+2=3,\quad f(1)=3`, 'ketiganya sama, jadi kontinu'],
            [T`\text{turunan kiri}=(2x+1)'=2,\quad \text{turunan kanan}=(x+2)'=1`, T`$2\ne1$`],
            [T`Jadi $f$ kontinu tetapi tidak dapat diturunkan di $x=1$: grafiknya patah di sana. Contoh terkenal lain: $|x|$ di $x=0$.`, ''],
          ],
        },
      ],
    },
    {
      no: '1.7', title: 'Turunan implisit',
      body: [
        { t: 'p', x: T`Dipakai kalau $y$ bercampur dengan $x$, misalnya $x^2+y^2=25$. Ingat bahwa $y$ tetap fungsi dari $x$: anggap $y$ peti tertutup yang isinya belum terlihat. Setiap kali kamu menurunkan $y$, aturan rantai memunculkan $y'$.` },
        { t: 'inti', h: 'Langkah turunan implisit', x: T`- Turunkan kedua ruas. Suku $x$ seperti biasa; suku $y$ dikali $y'$, misalnya $(y^2)'=2yy'$.
- Suku campuran memakai aturan perkalian: $(xy)'=y+xy'$.
- Kumpulkan suku ber-$y'$ di kiri, sisanya di kanan.
- Keluarkan $y'$, lalu bagi.` },
        {
          t: 'contoh', no: '1.13', title: 'Tipe 12: implisit dasar', src: 'Slide 11', q: T`Dapatkan $\dfrac{dy}{dx}$ dari $4x^2-2y^2=9$.`,
          lines: [
            [T`8x-4yy'=0`, T`turunkan, $9$ menjadi $0$`],
            [T`-4yy'=-8x`, T`pindahkan $8x$`],
            [T`y'=\frac{-8x}{-4y}=\frac{2x}{y}`, ''],
          ],
        },
        {
          t: 'contoh', no: '1.14', title: 'Tipe 13: implisit dengan perkalian dan garis singgung', src: 'EAS 2018', q: T`Dapatkan garis singgung kurva $x^2y+5x-2y=4$ di titik $(1,1)$.`,
          lines: [
            [T`(2xy+x^2y')+5-2y'=0`, T`$x^2y$ memakai aturan perkalian`],
            [T`x^2y'-2y'=-2xy-5`, T`kumpulkan suku $y'$`],
            [T`(x^2-2)y'=-2xy-5\;\Rightarrow\; y'=\frac{-2xy-5}{x^2-2}`, T`keluarkan $y'$`],
            [T`m=\frac{-2(1)(1)-5}{1-2}=\frac{-7}{-1}=7`, T`masukkan $(1,1)$`],
            [T`y-1=7(x-1)\;\Rightarrow\; y=7x-6`, ''],
          ],
        },
        {
          t: 'contoh', no: '1.15', title: 'Tipe 14: implisit trigonometri', src: 'Slide 11', q: T`Dapatkan $\dfrac{dy}{dx}$ dari $\sin(x^2y^2)=x$.`,
          lines: [
            [T`\cos(x^2y^2)\cdot(x^2y^2)'=1`, 'kulit sin'],
            [T`\cos(x^2y^2)\cdot(2xy^2+2x^2yy')=1`, 'isi: aturan perkalian'],
            [T`2xy^2\cos(x^2y^2)+2x^2y\cos(x^2y^2)\,y'=1`, 'jabarkan'],
            [T`y'=\frac{1-2xy^2\cos(x^2y^2)}{2x^2y\cos(x^2y^2)}`, T`pindahkan, lalu bagi`],
          ],
        },
        { t: 'cepat', h: 'Cara cepat mengecek turunan implisit', x: T`Pindahkan semuanya ke kiri sehingga $F(x,y)=0$, lalu $$y'=-\frac{F_x}{F_y}$$ $F_x$: turunkan terhadap $x$, anggap $y$ angka biasa. $F_y$: turunkan terhadap $y$, anggap $x$ angka biasa.
Cek Contoh 1.14: $F=x^2y+5x-2y-4$, $F_x=2xy+5$, $F_y=x^2-2$, jadi $y'=-\dfrac{2xy+5}{x^2-2}$. Sama persis.
**Kenapa bisa?** Cara biasa selalu berujung pada (suku tanpa $y'$) $+$ (pengali $y'$)$\cdot y'=0$. Suku tanpa $y'$ itu $F_x$, pengalinya $F_y$. Saat ujian, tulis cara biasa sebagai jawaban dan pakai cara ini untuk mengecek.` },
        {
          t: 'contoh', no: '1.16', title: 'Tipe 15: turunan kedua implisit', q: T`Dapatkan $\dfrac{d^2y}{dx^2}$ dari $x^2+y^2=25$.`,
          lines: [
            [T`2x+2yy'=0\;\Rightarrow\; y'=-\frac xy`, 'turunan pertama'],
            [T`y''=-\frac{(1)(y)-x\,y'}{y^2}`, 'aturan pembagian'],
            [T`=-\frac{y-x\left(-\frac xy\right)}{y^2}`, T`ganti $y'$ dengan $-\tfrac xy$`],
            [T`=-\frac{y^2+x^2}{y^3}`, T`kalikan atas dan bawah dengan $y$`],
            [T`=-\frac{25}{y^3}`, T`ingat soalnya: $x^2+y^2=25$`],
          ],
        },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, q: 'Turunkan:', parts: [
      { q: T`$y=3x^7+3x-5$`, key: T`$21x^6+3$`, g: { fmt: 'expr', ans: '21x^6+3' }, chk: { d: '3x^7+3x-5' } },
      { q: T`$y=\dfrac{4}{x^3}-2\sqrt x$`, key: T`$-\dfrac{12}{x^4}-\dfrac{1}{\sqrt x}$`, g: { fmt: 'expr', ans: '-12/x^4-1/sqrt(x)', dom: [0.2, 4] }, chk: { d: '4/x^3-2*sqrt(x)', dom: [0.2, 4] } },
      { q: T`$y=\dfrac{x^3-3x}{4}$`, key: T`$\tfrac34x^2-\tfrac34$`, g: { fmt: 'expr', ans: '3/4x^2-3/4' }, chk: { d: '(x^3-3x)/4' } },
      { q: T`$y=(2x-3)(3x^2-2x)$`, key: T`jabarkan dulu: $6x^3-13x^2+6x$, jadi $18x^2-26x+6$`, g: { fmt: 'expr', ans: '18x^2-26x+6' }, chk: { d: '(2x-3)(3x^2-2x)' } },
    ] },
    { n: 2, star: 0, q: 'Turunkan:', parts: [
      { q: T`$y=x^3\cos x$`, key: T`$3x^2\cos x-x^3\sin x$`, g: { fmt: 'expr', ans: '3x^2cos(x)-x^3sin(x)' }, chk: { d: 'x^3cos(x)' } },
      { q: T`$y=\dfrac{2x-1}{x+4}$`, key: T`$\dfrac{(2)(4)-(-1)(1)}{(x+4)^2}=\dfrac{9}{(x+4)^2}$`, g: { fmt: 'expr', ans: '9/(x+4)^2' }, chk: { d: '(2x-1)/(x+4)' } },
      { q: T`$y=\dfrac{\sin x}{x}$`, key: T`$\dfrac{x\cos x-\sin x}{x^2}$`, g: { fmt: 'expr', ans: '(x cos(x)-sin(x))/x^2', dom: [0.3, 4] }, chk: { d: 'sin(x)/x', dom: [0.3, 4] } },
    ] },
    { n: 3, star: 0, q: 'Turunkan:', parts: [
      { q: T`$y=(2x^4-3x^2+x)^5$`, key: T`$5(2x^4-3x^2+x)^4(8x^3-6x+1)$`, g: { fmt: 'expr', ans: '5(2x^4-3x^2+x)^4(8x^3-6x+1)', dom: [-1.2, 1.2] }, chk: { d: '(2x^4-3x^2+x)^5', dom: [-1.2, 1.2] } },
      { q: T`$y=\sqrt{4x^2+1}$`, key: T`$\dfrac{4x}{\sqrt{4x^2+1}}$`, g: { fmt: 'expr', ans: '4x/sqrt(4x^2+1)' }, chk: { d: 'sqrt(4x^2+1)' } },
      { q: T`$y=\cos(x^2+1)$`, key: T`$-2x\sin(x^2+1)$`, g: { fmt: 'expr', ans: '-2x sin(x^2+1)' }, chk: { d: 'cos(x^2+1)' } },
      { q: T`$y=\tan^2(3x)$`, key: T`$6\tan(3x)\sec^2(3x)$`, g: { fmt: 'expr', ans: '6tan(3x)sec(3x)^2', dom: [-0.4, 0.4] }, chk: { d: 'tan(3x)^2', dom: [-0.4, 0.4] } },
    ] },
    { n: 4, star: 0, q: T`Gunakan definisi untuk mencari turunan $f(x)=2x^2-x$.`, key: T`$\dfrac{2(x+h)^2-(x+h)-2x^2+x}{h}=\dfrac{4xh+2h^2-h}{h}=4x+2h-1$, jadi $f'(x)=4x-1$.`, g: { fmt: 'expr', ans: '4x-1' }, chk: { d: '2x^2-x' } },
    { n: 5, star: 0, q: T`Dapatkan garis singgung $y=\sqrt{x+1}$ di $x=3$. Tulis dalam bentuk $y=\dots$`, key: T`Titik $(3,2)$, $y'=\dfrac{1}{2\sqrt{x+1}}$, $m=\tfrac14$. Garisnya $y=\tfrac14x+\tfrac54$.`, g: { fmt: 'expr', ans: 'x/4+5/4' } },
    { n: 6, star: 0, q: T`Dapatkan $\dfrac{dy}{dx}$ (jawab dalam $x$ dan $y$):`, parts: [
      { q: T`$x^2+y^2=25$`, key: T`$-\dfrac xy$`, g: { fmt: 'expr', ans: '-x/y', vars: ['x', 'y'], dom: [0.5, 3] }, chk: { imp: 'x^2+y^2-25' } },
      { q: T`$x^3+y^3=6xy$`, key: T`$3x^2+3y^2y'=6y+6xy'$, jadi $y'=\dfrac{2y-x^2}{y^2-2x}$`, g: { fmt: 'expr', ans: '(2y-x^2)/(y^2-2x)', vars: ['x', 'y'], dom: [0.5, 3] }, chk: { imp: 'x^3+y^3-6x*y' } },
      { q: T`$x^2y^2+x=y$`, key: T`$2xy^2+2x^2yy'+1=y'$, jadi $y'=\dfrac{2xy^2+1}{1-2x^2y}$`, g: { fmt: 'expr', ans: '(2x*y^2+1)/(1-2x^2*y)', vars: ['x', 'y'], dom: [0.5, 3] }, chk: { imp: 'x^2*y^2+x-y' } },
    ] },
    { n: 7, star: 1, q: T`Diketahui $f'(3)=2$, $g(-3)=3$, dan $g'(-3)=5$. Dapatkan $(f\circ g)'(-3)$.`, key: T`$f'(g(-3))\cdot g'(-3)=f'(3)\cdot5=2\cdot5=10$`, g: { fmt: 'num', ans: 10 } },
    { n: 8, star: 1, q: T`Dapatkan garis singgung dan garis normal kurva $x^2+y^2-2x+4y=20$ di titik $(4,2)$.`, parts: [
      { q: 'Garis singgung, bentuk $y=\\dots$', key: T`$2x+2yy'-2+4y'=0$, jadi $y'=\dfrac{1-x}{y+2}=-\tfrac34$. Garis singgung $y=-\tfrac34x+5$.`, g: { fmt: 'expr', ans: '-3/4x+5' } },
      { q: 'Garis normal, bentuk $y=\\dots$', key: T`$m=\tfrac43$, jadi $y=\tfrac43x-\tfrac{10}{3}$.`, g: { fmt: 'expr', ans: '4/3x-10/3' } },
    ] },
    { n: 9, star: 1, q: T`Dapatkan semua nilai $x_0$ agar garis singgung $y=\dfrac{x-3}{x+1}$ di $x=x_0$ sejajar garis $y=x$. (Pisahkan dengan koma.)`, key: T`$y'=\dfrac{4}{(x+1)^2}=1$, jadi $x+1=\pm2$: $x_0=1$ atau $x_0=-3$.`, g: { fmt: 'list', ans: [1, -3] } },
    { n: 10, star: 1, q: T`Tunjukkan $f(x)=\begin{cases}x^2+1, & x\le1\\ 2x, & x>1\end{cases}$ kontinu dan dapat diturunkan di $x=1$.`, key: T`Limit kiri $2$, limit kanan $2$, $f(1)=2$: kontinu. Turunan kiri $2x=2$, turunan kanan $2$: sama, jadi dapat diturunkan.` },
    { n: 11, star: 1, q: T`Dapatkan $\dfrac{d^2y}{dx^2}$ dari $y=x\sin x$.`, key: T`$y'=\sin x+x\cos x$, $y''=2\cos x-x\sin x$`, g: { fmt: 'expr', ans: '2cos(x)-x sin(x)' }, chk: { d2: 'x sin(x)' } },
    { n: 12, star: 2, src: 'adaptasi EAS 2018', q: T`Diberikan $3x^2+y^2-2xy+5y-x=-6$. Dapatkan $\dfrac{dy}{dx}$ di titik $(0,-3)$.`, key: T`$6x+2yy'-2y-2xy'+5y'-1=0$, jadi $y'=\dfrac{1+2y-6x}{2y-2x+5}$. Di $(0,-3)$: $\dfrac{1-6}{-6+5}=5$.
(Di buku konstantanya $10$, tetapi titik $(0,-3)$ tidak memenuhi persamaan itu. Nilai turunannya tetap $5$.)`, g: { fmt: 'num', ans: 5 } },
    { n: 13, star: 2, q: T`Dapatkan nilai $a$ dan $b$ pada kurva $x^2+ay^2=b$ jika titik $(1,1)$ ada pada kurva dan garis singgung di titik itu adalah $4x+3y=7$.`, parts: [
      { q: '$a=$', key: T`Titik $(1,1)$: $1+a=b$. Gradien garis $-\tfrac43$. Implisit: $y'=-\dfrac{x}{ay}=-\dfrac1a=-\dfrac43$, jadi $a=\tfrac34$.`, g: { fmt: 'num', ans: 0.75 } },
      { q: '$b=$', key: T`$b=1+a=\tfrac74$.`, g: { fmt: 'num', ans: 1.75 } },
    ] },
    { n: 14, star: 2, q: T`Dapatkan $\dfrac{d^2y}{dx^2}$ dari $x^3+y^3=4$ (jawab dalam $x$ dan $y$).`, key: T`$y'=-\dfrac{x^2}{y^2}$. Lalu $y''=-\dfrac{2xy^2-x^2\cdot2yy'}{y^4}=-\dfrac{2x(y^3+x^3)}{y^5}=-\dfrac{8x}{y^5}$.`, g: { fmt: 'expr', ans: '-8x/y^5', vars: ['x', 'y'], dom: [0.5, 1.5] } },
  ],
};
