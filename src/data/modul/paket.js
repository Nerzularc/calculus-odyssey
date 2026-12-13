// Modul EAS bersama Miu · Bab 7 (Paket Simulasi EAS), pembahasan, jadwal belajar, dan lembar rumus.
// Diadaptasi dari modul persiapan EAS karya Athallah Wira Satya; penjelasan ditulis ulang dengan suara Kapiten Miu.
const T = String.raw;
const M = (rows) => T`\begin{bmatrix}${rows}\end{bmatrix}`;

export const PAKET_INFO = {
  miu: 'Tiga simulasi pelayaran badai. Setiap paket berisi 5 soal beranak untuk 100 menit, tanpa catatan dan tanpa kalkulator. Bentuknya meniru pola quiz dan ETS ITS, tetapi format EAS aslinya tidak ada di bahan, jadi anggap ini perkiraan.',
  strategi: T`Baca semua soal selama 3 menit, lalu kerjakan dari yang paling yakin. Batasi 18 menit per nomor. Nomor matriks dan TFK II biasanya paling cepat selesai karena langkahnya tetap. Sisakan 5 menit untuk mengecek tanda minus dan $+C$.`,
  menit: 100,
};

export const PAKET = [
  {
    id: 'A', level: 'dasar sampai quiz', when: 'setelah selesai Bab 6',
    soal: [
      { n: 1, parts: [
        { q: T`Dapatkan $\dfrac{dy}{dx}$ dari $y=x^2\sin(3x)$.`, g: { fmt: 'expr', ans: '2x sin(3x)+3x^2cos(3x)' }, chk: { d: 'x^2 sin(3x)' },
          bahas: [[T`Aturan perkalian, dengan $(\sin3x)'=3\cos3x$.`, ''], [T`y'=2x\sin(3x)+x^2\cdot3\cos(3x)=2x\sin(3x)+3x^2\cos(3x)`, '']] },
        { q: T`Dapatkan $\dfrac{dy}{dx}$ dari $y=\dfrac{x^2-1}{x^2+1}$.`, g: { fmt: 'expr', ans: '4x/(x^2+1)^2' }, chk: { d: '(x^2-1)/(x^2+1)' },
          bahas: [[T`y'=\frac{2x(x^2+1)-(x^2-1)(2x)}{(x^2+1)^2}`, 'aturan pembagian'], [T`=\frac{2x^3+2x-2x^3+2x}{(x^2+1)^2}=\frac{4x}{(x^2+1)^2}`, '']] },
        { q: T`Dapatkan persamaan garis singgung kurva $x^2+xy+y^2=7$ di titik $(1,2)$. Tulis $y=\dots$`, g: { fmt: 'expr', ans: '-4/5x+14/5' },
          bahas: [[T`2x+(y+xy')+2yy'=0`, 'turunan implisit'], [T`(x+2y)y'=-2x-y\;\Rightarrow\;y'=\frac{-2x-y}{x+2y}`, ''], [T`m=\frac{-2-2}{1+4}=-\frac45`, T`masukkan $(1,2)$`], [T`y-2=-\tfrac45(x-1)\;\Rightarrow\;y=-\tfrac45x+\tfrac{14}{5}`, '']] },
      ] },
      { n: 2, q: T`Diberikan $f(x)=x^3-3x^2-9x+5$.`, parts: [
        { q: T`Dapatkan interval naik/turun dan ekstrem relatifnya. (Isi nilai maksimum relatifnya.)`, g: { fmt: 'num', ans: 10 },
          bahas: [[T`f'(x)=3x^2-6x-9=3(x-3)(x+1)`, ''], [{ t: 'tanda', f: "f'", pts: ['-1', '3'], s: ['+', '-', '+'], lab: ['naik', 'turun', 'naik'] }, ''], [T`Naik pada $(-\infty,-1)\cup(3,\infty)$, turun pada $(-1,3)$. Maksimum relatif $f(-1)=-1-3+9+5=10$. Minimum relatif $f(3)=27-27-27+5=-22$.`, '']] },
        { q: T`Dapatkan interval cekung dan titik beloknya. (Isi koordinat $y$ titik belok.)`, g: { fmt: 'num', ans: -6 },
          bahas: [[T`$f''(x)=6x-6=6(x-1)$. Cekung ke bawah pada $(-\infty,1)$, cekung ke atas pada $(1,\infty)$. $f(1)=1-3-9+5=-6$, jadi titik beloknya $(1,-6)$.`, '']] },
        { q: T`Dapatkan nilai maksimum dan minimum $f$ pada $[-2,2]$. (Isi nilai minimumnya.)`, g: { fmt: 'num', ans: -17 },
          bahas: [[T`Titik kritis di dalam $[-2,2]$ hanya $x=-1$ ($x=3$ di luar).`, ''], [T`f(-2)=3,\qquad f(-1)=10,\qquad f(2)=8-12-18+5=-17`, ''], [T`Maksimum $10$ di $x=-1$, minimum $-17$ di $x=2$.`, '']] },
      ] },
      { n: 3, q: 'Hitung:', parts: [
        { q: T`$\displaystyle\int\frac{(x^2+1)^2}{x^2}\,dx$`, g: { fmt: 'expr', ans: 'x^3/3+2x-1/x', constant: true, dom: [0.5, 3] }, chk: { int: '(x^2+1)^2/x^2', dom: [0.5, 3] },
          bahas: [[T`\int\frac{x^4+2x^2+1}{x^2}\,dx=\int(x^2+2+x^{-2})\,dx=\frac{x^3}{3}+2x-\frac1x+C`, 'jabarkan, lalu pecah']] },
        { q: T`$\displaystyle\int x^2(x^3+1)^4\,dx$`, g: { fmt: 'expr', ans: '(x^3+1)^5/15', constant: true, dom: [-1, 1] }, chk: { int: 'x^2(x^3+1)^4', dom: [-1, 1] },
          bahas: [[T`u=x^3+1,\;du=3x^2\,dx,\;\tfrac13\,du=x^2\,dx`, ''], [T`\int u^4\cdot\tfrac13\,du=\frac{u^5}{15}+C=\frac{(x^3+1)^5}{15}+C`, '']] },
        { q: T`$\displaystyle\int_0^2x\sqrt{4-x^2}\,dx$`, g: { fmt: 'num', ans: '8/3' }, chk: { def: 'x sqrt(4-x^2)', a: 0, b: 2 },
          bahas: [[T`$u=4-x^2$, $du=-2x\,dx$, jadi $-\tfrac12\,du=x\,dx$. Batas: $x=0\Rightarrow u=4$ dan $x=2\Rightarrow u=0$.`, ''], [T`\int_4^0\sqrt u\left(-\tfrac12\right)du=\tfrac12\int_0^4u^{\frac12}\,du`, 'minus menukar batas'], [T`=\tfrac12\left[\tfrac23u^{\frac32}\right]_0^4=\tfrac13\cdot8=\frac83`, '']] },
      ] },
      { n: 4, parts: [
        { q: T`Misal $F(x)=\int_1^x\sqrt{t^2+3}\,dt$. Dapatkan $F(1)$, $F'(1)$, dan $F''(1)$. (Isi $F''(1)$.)`, g: { fmt: 'num', ans: 0.5 },
          bahas: [[T`F(1)=0,\qquad F'(x)=\sqrt{x^2+3}\Rightarrow F'(1)=2`, ''], [T`F''(x)=\frac{x}{\sqrt{x^2+3}}\Rightarrow F''(1)=\frac12`, '']] },
        { q: T`Dapatkan luas daerah yang dibatasi $y=x^2$ dan $y=2x$.`, g: { fmt: 'num', ans: '4/3' }, chk: { def: '2x-x^2', a: 0, b: 2 },
          bahas: [[T`$x^2=2x\Rightarrow x=0,2$. Di $x=1$: garis 2, parabola 1, jadi garis di atas.`, ''], [T`L=\int_0^2(2x-x^2)\,dx=\left[x^2-\frac{x^3}{3}\right]_0^2=4-\frac83=\frac43`, '']] },
        { q: T`Dapatkan volume benda jika daerah pada (b) diputar terhadap sumbu-$x$.`, g: { fmt: 'num', ans: '64pi/15' }, chk: { def: 'pi(4x^2-x^4)', a: 0, b: 2 },
          bahas: [[T`Cincin dengan $R=2x$ dan $r=x^2$.`, ''], [T`V=\pi\int_0^2(4x^2-x^4)\,dx=\pi\left[\frac{4x^3}{3}-\frac{x^5}{5}\right]_0^2=\pi\left(\frac{32}{3}-\frac{32}{5}\right)=\frac{64}{15}\pi`, '']] },
      ] },
      { n: 5, q: T`Diberikan SPL $x+y+z=6$, $x+2y+3z=14$, $x+4y+9z=36$.`, parts: [
        { q: T`Dapatkan determinan matriks koefisiennya, $A$.`, g: { fmt: 'num', ans: 2 },
          bahas: [[T`Sarrus pada $A=${M(T`1&1&1\\1&2&3\\1&4&9`)}$: $\det A=(18+3+4)-(2+12+9)=25-23=2$`, '']] },
        { q: T`Selesaikan SPL tersebut dengan eliminasi Gauss. (Isi nilai $z$.)`, g: { fmt: 'num', ans: 3 },
          bahas: [[T`${M(T`1&1&1&\vert&6\\1&2&3&\vert&14\\1&4&9&\vert&36`)}\xrightarrow{B_2-B_1,\;B_3-B_1}${M(T`1&1&1&\vert&6\\0&1&2&\vert&8\\0&3&8&\vert&30`)}\xrightarrow{B_3-3B_2}${M(T`1&1&1&\vert&6\\0&1&2&\vert&8\\0&0&2&\vert&6`)}`, ''], [T`2z=6\Rightarrow z=3,\quad y+2z=8\Rightarrow y=2,\quad x+y+z=6\Rightarrow x=1`, '']] },
        { q: T`Hitung $\det(2A)$ dan $\det(A^{-1})$. (Isi $\det(2A)$.)`, g: { fmt: 'num', ans: 16 },
          bahas: [[T`\det(2A)=2^3\cdot2=16,\qquad \det(A^{-1})=\tfrac12`, '']] },
      ] },
    ],
  },
  {
    id: 'B', level: 'setara ETS', when: 'hari ke-5, pagi',
    soal: [
      { n: 1, parts: [
        { q: T`Dapatkan $\dfrac{d}{dx}\left[\cos^2(x^2+1)\right]$.`, g: { fmt: 'expr', ans: '-4x sin(x^2+1)cos(x^2+1)' }, chk: { d: 'cos(x^2+1)^2' },
          bahas: [[T`Tiga lapis: pangkat 2, cos, lalu $x^2+1$.`, ''], [T`y'=2\cos(x^2+1)\cdot\big(-\sin(x^2+1)\big)\cdot2x=-4x\sin(x^2+1)\cos(x^2+1)`, T`boleh juga ditulis $-2x\sin(2x^2+2)$`]] },
        { q: T`Tunjukkan bahwa $f(x)=\begin{cases}x^2+1, & x\le1\\ x+1, & x>1\end{cases}$ kontinu tetapi tidak dapat diturunkan di $x=1$.`,
          bahas: [[T`Limit kiri $=1+1=2$, limit kanan $=1+1=2$, dan $f(1)=2$: kontinu. Turunan kiri $2x=2$ di $x=1$; turunan kanan $1$. Karena $2\ne1$, $f$ tidak dapat diturunkan di $x=1$.`, '']] },
        { q: T`Dapatkan semua garis singgung kurva $y=\dfrac{2x}{x+1}$ yang sejajar garis $y=2x+3$.`,
          bahas: [[T`y'=\frac{2(x+1)-2x(1)}{(x+1)^2}=\frac{2}{(x+1)^2}=2`, 'sejajar berarti gradiennya 2'], [T`(x+1)^2=1\Rightarrow x=0\text{ atau }x=-2`, ''], [T`$x=0$: $y=0$, garisnya $y=2x$. $x=-2$: $y=\tfrac{-4}{-1}=4$, garisnya $y-4=2(x+2)$, yaitu $y=2x+8$.`, '']] },
      ] },
      { n: 2, q: T`Diberikan $f(x)=\dfrac{x^2+3}{x-1}$.`, parts: [
        { q: T`Dapatkan semua asimtotnya. (Isi asimtot miringnya, $y=\dots$)`, g: { fmt: 'expr', ans: 'x+1' },
          bahas: [[T`Asimtot tegak $x=1$. Asimtot miring: $x^2+3=(x-1)(x+1)+4$, jadi $f(x)=x+1+\dfrac{4}{x-1}$ dan asimtotnya $y=x+1$.`, '']] },
        { q: T`Dapatkan interval naik/turun dan ekstrem relatifnya. (Isi nilai minimum relatifnya.)`, g: { fmt: 'num', ans: 6 },
          bahas: [[T`f'(x)=\frac{2x(x-1)-(x^2+3)}{(x-1)^2}=\frac{x^2-2x-3}{(x-1)^2}=\frac{(x-3)(x+1)}{(x-1)^2}`, ''], [{ t: 'tanda', f: "f'", pts: ['-1', '1', '3'], s: ['+', '-', '-', '+'], lab: ['naik', 'turun', 'turun', 'naik'] }, ''], [T`Maksimum relatif $f(-1)=\tfrac{4}{-2}=-2$. Minimum relatif $f(3)=\tfrac{12}{2}=6$.`, '']] },
        { q: T`Dapatkan interval cekungnya, lalu gambarkan grafiknya.`, plot: { f: '(x^2+3)/(x-1)', x: [-6, 8], y: [-10, 14], asym: { v: [1], line: 'x+1' }, pts: [[-1, -2, 'maks'], [3, 6, 'min']] },
          bahas: [[T`Dari $f(x)=x+1+4(x-1)^{-1}$: $f'(x)=1-4(x-1)^{-2}$ dan $f''(x)=\dfrac{8}{(x-1)^3}$. Cekung ke bawah untuk $x<1$, cekung ke atas untuk $x>1$, tidak ada titik belok.`, ''], [{ t: 'plot' }, '']] },
      ] },
      { n: 3, q: 'Hitung:', parts: [
        { q: T`$\displaystyle\int\sin x\cos^3x\,dx$`, g: { fmt: 'expr', ans: '-cos(x)^4/4', constant: true }, chk: { int: 'sin(x)cos(x)^3' },
          bahas: [[T`u=\cos x,\;du=-\sin x\,dx`, ''], [T`\int u^3(-du)=-\frac{u^4}{4}+C=-\frac{\cos^4x}{4}+C`, '']] },
        { q: T`$\displaystyle\int x\sqrt{x+2}\,dx$`, g: { fmt: 'expr', ans: '2/5(x+2)^(5/2)-4/3(x+2)^(3/2)', constant: true, dom: [-1.5, 3] }, chk: { int: 'x sqrt(x+2)', dom: [-1.5, 3] },
          bahas: [[T`u=x+2,\;x=u-2,\;dx=du`, ''], [T`\int(u-2)\sqrt u\,du=\int\left(u^{\frac32}-2u^{\frac12}\right)du=\tfrac25u^{\frac52}-\tfrac43u^{\frac32}+C`, ''], [T`=\tfrac25(x+2)^{\frac52}-\tfrac43(x+2)^{\frac32}+C`, '']] },
        { q: T`$\displaystyle\int_{-1}^2|x^2-1|\,dx$`, g: { fmt: 'num', ans: '8/3' }, chk: { def: 'abs(x^2-1)', a: -1, b: 2 },
          bahas: [[T`$x^2-1$ negatif pada $(-1,1)$ dan positif pada $(1,2)$.`, ''], [T`=\int_{-1}^1(1-x^2)\,dx+\int_1^2(x^2-1)\,dx=\left(\frac23+\frac23\right)+\left(\frac23+\frac23\right)=\frac83`, '']] },
      ] },
      { n: 4, parts: [
        { q: T`Jika $\int_1^9f(x)\,dx=10$, hitung $\int_1^3xf(x^2)\,dx$.`, g: { fmt: 'num', ans: 5 },
          bahas: [[T`$u=x^2$, $\tfrac12\,du=x\,dx$, batasnya $1\to1$ dan $3\to9$.`, ''], [T`\tfrac12\int_1^9f(u)\,du=\tfrac12\cdot10=5`, '']] },
        { q: T`Daerah di kuadran I yang dibatasi $y=4-x^2$, sumbu-$x$, dan sumbu-$y$ diputar terhadap sumbu-$y$. Dapatkan volumenya.`, g: { fmt: 'num', ans: '8pi' }, chk: { def: '2pi x(4-x^2)', a: 0, b: 2 },
          bahas: [[T`Kulit silinder: jari-jari $x$, tinggi $4-x^2$, $x$ dari 0 ke 2.`, ''], [T`V=2\pi\int_0^2(4x-x^3)\,dx=2\pi\left[2x^2-\frac{x^4}{4}\right]_0^2=2\pi(8-4)=8\pi`, '']] },
        { q: T`Dapatkan volumenya jika daerah pada (b) diputar terhadap garis $x=-1$.`, g: { fmt: 'num', ans: '56pi/3' }, chk: { def: '2pi(x+1)(4-x^2)', a: 0, b: 2 },
          bahas: [[T`Sumbunya di kiri daerah, jadi jari-jarinya $x-(-1)=x+1$.`, ''], [T`V=2\pi\int_0^2(x+1)(4-x^2)\,dx=2\pi\int_0^2(4+4x-x^2-x^3)\,dx`, ''], [T`=2\pi\left[4x+2x^2-\frac{x^3}{3}-\frac{x^4}{4}\right]_0^2=2\pi\left(8+8-\frac83-4\right)=\frac{56}{3}\pi`, '']] },
      ] },
      { n: 5, q: T`Diberikan $A=${M(T`1&2&1\\2&5&3\\1&3&3`)}$.`, parts: [
        { q: T`Apakah $A$ simetris? Berikan alasannya.`,
          bahas: [[T`Ya. $a_{12}=a_{21}=2$, $a_{13}=a_{31}=1$, $a_{23}=a_{32}=3$, jadi $A^T=A$.`, '']] },
        { q: T`Dapatkan $A^{-1}$ dengan operasi baris elementer.`,
          bahas: [[T`${M(T`1&2&1&\vert&1&0&0\\2&5&3&\vert&0&1&0\\1&3&3&\vert&0&0&1`)}\xrightarrow{B_2-2B_1,\;B_3-B_1}${M(T`1&2&1&\vert&1&0&0\\0&1&1&\vert&-2&1&0\\0&1&2&\vert&-1&0&1`)}`, ''], [T`\xrightarrow{B_3-B_2}${M(T`1&2&1&\vert&1&0&0\\0&1&1&\vert&-2&1&0\\0&0&1&\vert&1&-1&1`)}\xrightarrow{B_1-B_3,\;B_2-B_3}${M(T`1&2&0&\vert&0&1&-1\\0&1&0&\vert&-3&2&-1\\0&0&1&\vert&1&-1&1`)}`, ''], [T`\xrightarrow{B_1-2B_2}${M(T`1&0&0&\vert&6&-3&1\\0&1&0&\vert&-3&2&-1\\0&0&1&\vert&1&-1&1`)}`, '']] },
        { q: T`Gunakan (b) untuk menyelesaikan $x+2y+z=8$, $2x+5y+3z=21$, $x+3y+3z=16$. (Isi nilai $y$.)`, g: { fmt: 'num', ans: 2 },
          bahas: [[T`${M(T`x\\y\\z`)}=${M(T`6&-3&1\\-3&2&-1\\1&-1&1`)}${M(T`8\\21\\16`)}=${M(T`48-63+16\\-24+42-16\\8-21+16`)}=${M(T`1\\2\\3`)}`, '']] },
      ] },
    ],
  },
  {
    id: 'C', level: 'setara EAS', when: 'hari ke-5, sore',
    soal: [
      { n: 1, q: T`Diberikan kurva $x^2-xy+y^2=3$.`, parts: [
        { q: T`Dapatkan $\dfrac{dy}{dx}$ (dalam $x$ dan $y$).`, g: { fmt: 'expr', ans: '(y-2x)/(2y-x)', vars: ['x', 'y'], dom: [0.5, 3] }, chk: { imp: 'x^2-x*y+y^2-3' },
          bahas: [[T`2x-(y+xy')+2yy'=0`, 'minus mengenai kedua suku'], [T`(2y-x)y'=y-2x\;\Rightarrow\;y'=\frac{y-2x}{2y-x}`, '']] },
        { q: T`Dapatkan titik-titik pada kurva yang garis singgungnya mendatar.`,
          bahas: [[T`Mendatar berarti $y'=0$, jadi pembilangnya nol: $y=2x$. Masukkan ke kurva.`, ''], [T`x^2-x(2x)+(2x)^2=3\;\Rightarrow\;3x^2=3\;\Rightarrow\;x=\pm1`, ''], [T`Titiknya $(1,2)$ dan $(-1,-2)$. Penyebut $2y-x$ di kedua titik tidak nol, jadi sah.`, '']] },
        { q: T`Soal terpisah: diketahui $f'(x)=\sqrt{x^2+5}$ dan $F(x)=f(x^3)$. Dapatkan $F'(1)$.`, g: { fmt: 'num', ans: '3sqrt(6)' },
          bahas: [[T`F'(x)=f'(x^3)\cdot3x^2=3x^2\sqrt{x^6+5},\qquad F'(1)=3\sqrt6`, '']] },
      ] },
      { n: 2, parts: [
        { q: T`Dapatkan ekstrem relatif dan titik belok $f(x)=\dfrac{x}{x^2+1}$. (Isi nilai maksimum relatifnya.)`, g: { fmt: 'num', ans: 0.5 },
          bahas: [[T`f'(x)=\frac{(x^2+1)-x(2x)}{(x^2+1)^2}=\frac{1-x^2}{(x^2+1)^2}`, ''], [{ t: 'tanda', f: "f'", pts: ['-1', '1'], s: ['-', '+', '-'], lab: ['turun', 'naik', 'turun'] }, ''], [T`Minimum relatif $\left(-1,-\tfrac12\right)$, maksimum relatif $\left(1,\tfrac12\right)$.`, ''], [T`f''(x)=\frac{-2x(x^2+1)-4x(1-x^2)}{(x^2+1)^3}=\frac{2x(x^2-3)}{(x^2+1)^3}`, T`coret satu $(x^2+1)$`], [{ t: 'tanda', f: "f''", pts: ['-√3', '0', '√3'], s: ['-', '+', '-', '+'], lab: ['cekung bawah', 'cekung atas', 'cekung bawah', 'cekung atas'] }, ''], [T`Titik belok: $\left(-\sqrt3,-\tfrac{\sqrt3}{4}\right)$, $(0,0)$, $\left(\sqrt3,\tfrac{\sqrt3}{4}\right)$.`, '']] },
        { q: T`Kotak tertutup beralas persegi mempunyai volume $2000\text{ cm}^3$. Biaya bahan alas dan tutup per $\text{cm}^2$ dua kali biaya bahan sisi tegaknya. Dapatkan ukuran kotak dengan biaya paling sedikit. (Isi tingginya, cm.)`, src: 'buku 5.6', g: { fmt: 'num', ans: 20 },
          bahas: [[T`Misal sisi alas $x$, tinggi $h$, biaya sisi tegak 1 satuan per $\text{cm}^2$, jadi alas dan tutup 2 satuan.`, ''], [T`x^2h=2000\;\Rightarrow\;h=\frac{2000}{x^2}`, ''], [T`C=2\cdot(2x^2)+1\cdot(4xh)=4x^2+\frac{8000}{x}`, 'alas + tutup, lalu 4 sisi'], [T`C'=8x-\frac{8000}{x^2}=0\;\Rightarrow\;x^3=1000\;\Rightarrow\;x=10,\quad h=20`, ''], [T`$C''=8+\tfrac{16000}{x^3}>0$, jadi minimum. Ukurannya $10\times10\times20$ cm.`, '']] },
      ] },
      { n: 3, q: 'Hitung:', parts: [
        { q: T`$\displaystyle\int x^3\sqrt{x^2+1}\,dx$`, g: { fmt: 'expr', ans: '1/5(x^2+1)^(5/2)-1/3(x^2+1)^(3/2)', constant: true }, chk: { int: 'x^3 sqrt(x^2+1)' },
          bahas: [[T`$u=x^2+1$, $\tfrac12\,du=x\,dx$, dan $x^2=u-1$. Pecah $x^3\,dx=x^2\cdot x\,dx$.`, ''], [T`\int(u-1)\sqrt u\cdot\tfrac12\,du=\tfrac12\int\left(u^{\frac32}-u^{\frac12}\right)du=\tfrac12\left(\tfrac25u^{\frac52}-\tfrac23u^{\frac32}\right)+C`, ''], [T`=\tfrac15(x^2+1)^{\frac52}-\tfrac13(x^2+1)^{\frac32}+C`, '']] },
        { q: T`$\displaystyle\int_0^{\pi/4}\tan^2x\sec^2x\,dx$`, g: { fmt: 'num', ans: '1/3' }, chk: { def: 'tan(x)^2 sec(x)^2', a: 0, b: 'pi/4' },
          bahas: [[T`$u=\tan x$, $du=\sec^2x\,dx$, batasnya $0\to0$ dan $\tfrac\pi4\to1$.`, ''], [T`\int_0^1u^2\,du=\frac13`, '']] },
        { q: T`$\displaystyle\int_0^3|x^2-2x|\,dx$`, g: { fmt: 'num', ans: '8/3' }, chk: { def: 'abs(x^2-2x)', a: 0, b: 3 },
          bahas: [[T`$x^2-2x=x(x-2)$ negatif pada $(0,2)$ dan positif pada $(2,3)$.`, ''], [T`=\int_0^2(2x-x^2)\,dx+\int_2^3(x^2-2x)\,dx=\frac43+\left(0-\left(-\frac43\right)\right)=\frac83`, '']] },
      ] },
      { n: 4, parts: [
        { q: T`Misal $F(x)=\displaystyle\int_0^x\frac{t^2-1}{t^3+1}\,dt$. Dapatkan $F(0)$, $F'(0)$, dan $F''(0)$. (Isi $F'(0)$.)`, src: 'EAS 2022/2023', g: { fmt: 'num', ans: -1 },
          bahas: [[T`F(0)=0,\qquad F'(x)=\frac{x^2-1}{x^3+1}\Rightarrow F'(0)=-1`, ''], [T`F''(x)=\frac{2x(x^3+1)-(x^2-1)(3x^2)}{(x^3+1)^2}\Rightarrow F''(0)=\frac{0-0}{1}=0`, '']] },
        { q: T`Dapatkan luas daerah di kuadran I yang dibatasi $y=x^2$, $y=2-x$, dan sumbu-$y$.`, g: { fmt: 'num', ans: '7/6' }, chk: { def: '2-x-x^2', a: 0, b: 1 },
          bahas: [[T`$x^2=2-x\Rightarrow(x+2)(x-1)=0$. Di kuadran I dipakai $x=1$. Garis ada di atas.`, ''], [T`L=\int_0^1(2-x-x^2)\,dx=2-\frac12-\frac13=\frac76`, '']] },
        { q: T`Dapatkan volumenya jika daerah pada (b) diputar terhadap (i) sumbu-$y$, (ii) garis $y=3$. (Isi volume (ii).)`, g: { fmt: 'num', ans: '73pi/15' }, chk: { def: 'pi((3-x^2)^2-(1+x)^2)', a: 0, b: 1 },
          bahas: [[T`\text{(i) Kulit: }V=2\pi\int_0^1(2x-x^2-x^3)\,dx=2\pi\left(1-\frac13-\frac14\right)=\frac56\pi`, T`jari-jari $x$, tinggi $2-x-x^2$`], [T`(ii) Cincin terhadap $y=3$. Yang jauh parabola: $R=3-x^2$. Yang dekat garis: $r=3-(2-x)=1+x$.`, ''], [T`V=\pi\int_0^1\left[(3-x^2)^2-(1+x)^2\right]dx=\pi\int_0^1(8-2x-7x^2+x^4)\,dx`, ''], [T`=\pi\left(8-1-\frac73+\frac15\right)=\frac{73}{15}\pi`, '']] },
      ] },
      { n: 5, q: T`Diberikan SPL $x+y-z=2$, $x+2y+z=3$, $x+y+(a^2-5)z=a$.`, parts: [
        { q: T`Tentukan $a$ agar SPL punya satu, banyak, atau tidak ada penyelesaian. (Isi nilai $a$ untuk **tidak ada** penyelesaian.)`, g: { fmt: 'num', ans: -2 },
          bahas: [[T`${M(T`1&1&-1&\vert&2\\1&2&1&\vert&3\\1&1&a^2-5&\vert&a`)}\xrightarrow{B_2-B_1,\;B_3-B_1}${M(T`1&1&-1&\vert&2\\0&1&2&\vert&1\\0&0&a^2-4&\vert&a-2`)}`, ''], [T`Baris terakhir: $(a-2)(a+2)z=a-2$.
- $a\ne\pm2$: satu penyelesaian.
- $a=2$: $0=0$, banyak penyelesaian.
- $a=-2$: $0=-4$, tidak ada penyelesaian.`, '']] },
        { q: T`Selesaikan SPL untuk $a=1$. (Isi nilai $x$.)`, g: { fmt: 'num', ans: 2 },
          bahas: [[T`$a=1$: $-3z=-1$, jadi $z=\tfrac13$, $y=1-2z=\tfrac13$, $x=2-y+z=2$.`, '']] },
        { q: T`Periksa nilai $z$ pada (b) dengan aturan Cramer.`, g: { fmt: 'num', ans: '1/3' },
          bahas: [[T`Untuk $a=1$, $A=${M(T`1&1&-1\\1&2&1\\1&1&-4`)}$, $\det A=(-8+1-1)-(-2+1-4)=-3$.`, ''], [T`\det A_3=\begin{vmatrix}1&1&2\\1&2&3\\1&1&1\end{vmatrix}=(2+3+2)-(4+3+1)=-1,\qquad z=\frac{-1}{-3}=\frac13`, 'cocok']] },
      ] },
    ],
  },
];

export const JADWAL = [
  { hari: 1, pelajari: 'Bab 0 dan Bab 1 (cepat), Bab 2.1–2.3', kerjakan: 'Latihan 1 nomor ⋆, Latihan 2 nomor 1–6', bab: [0, 1, 2] },
  { hari: 2, pelajari: 'Bab 2.4–2.7 dan Bab 3', kerjakan: 'Sisa Latihan 2, Latihan 3', bab: [2, 3] },
  { hari: 3, pelajari: 'Bab 4', kerjakan: 'Latihan 4, lalu Paket A nomor 1–4', bab: [4] },
  { hari: 4, pelajari: 'Bab 5 dan Bab 6', kerjakan: 'Latihan 5 dan 6, lalu Paket A nomor 5', bab: [5, 6] },
  { hari: 5, pelajari: 'Lembar rumus, ulangi yang salah', kerjakan: 'Paket B dan Paket C, masing-masing 100 menit', bab: [] },
];

export const CARA_BACA = 'Tutup penyelesaiannya. Tulis dulu langkah pertamamu sendiri di kertas, baru buka satu baris dan bandingkan. Kalau beda, cari tahu kenapa sebelum lanjut. Membaca jawaban saja terasa paham, tetapi biasanya macet saat kertasnya kosong.';

export const RUMUS = [
  { h: 'Turunan', x: T`$$(x^n)'=nx^{n-1}\quad (uv)'=u'v+uv'\quad \left(\frac uv\right)'=\frac{u'v-uv'}{v^2}\quad [f(g(x))]'=f'(g(x))\,g'(x)\quad (\sqrt u)'=\frac{u'}{2\sqrt u}$$ $$(\sin)'=\cos\quad(\cos)'=-\sin\quad(\tan)'=\sec^2\quad(\cot)'=-\csc^2\quad(\sec)'=\sec\tan\quad(\csc)'=-\csc\cot$$ Garis singgung $y-y_0=m(x-x_0)$. Normal: $-\tfrac1m$. Implisit: setiap $y$ diturunkan menghasilkan $y'$, cek dengan $-\tfrac{F_x}{F_y}$.` },
  { h: 'Aplikasi turunan', x: T`$f'>0$ naik, $f'<0$ turun. $+\to-$ maksimum, $-\to+$ minimum. $f''>0$ mangkuk, $f''<0$ payung, berganti tanda $=$ belok.
Asimtot: coret faktor sama dulu. Tegak: penyebut nol. Datar: bandingkan pangkat tertinggi. Miring: bagi.
Interval tertutup: bandingkan nilai di titik kritis dan kedua ujung.` },
  { h: 'Integral', x: T`$$\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\quad \int\cos=\sin\quad \int\sin=-\cos\quad \int\sec^2=\tan\quad \int\csc^2=-\cot\quad \int f(ax+b)\,dx=\frac1aF(ax+b)+C$$ TFK I: $\int_a^bf\,dx=F(b)-F(a)$. TFK II: $\dfrac{d}{dx}\int_a^{g(x)}f(t)\,dt=f(g(x))\,g'(x)$. $f_r=\dfrac{1}{b-a}\int_a^bf\,dx$.
Substitusi pada integral tertentu: ganti batasnya juga.` },
  { h: 'Luas dan volume', x: T`$L=\int(\text{atas}-\text{bawah})\,dx$ atau $\int(\text{kanan}-\text{kiri})\,dy$. Cincin: $\pi\int(R^2-r^2)$, potongan tegak lurus sumbu. Kulit silinder: $2\pi\int(\text{jari-jari})(\text{tinggi})$, potongan sejajar sumbu. Huruf $dx$/$dy$ menentukan batasnya.` },
  { h: 'Matriks', x: T`$$${M(T`a&b\\c&d`)}^{-1}=\frac{1}{ad-bc}${M(T`d&-b\\-c&a`)}\qquad (A\,|\,I)\to(I\,|\,A^{-1})\qquad A^{-1}=\frac{1}{\det A}\mathrm{adj}A\qquad \bar x=A^{-1}\bar b\qquad x_i=\frac{\det A_i}{\det A}$$ $\det(AB)=\det A\det B$, $\det(kA)=k^n\det A$, $\det A^{-1}=\tfrac{1}{\det A}$. OBE: $B_i+kB_j$ tetap, tukar $\times(-1)$, $kB_i$ $\times k$.
Baris akhir $(0\ 0\ p\,|\,q)$: $p\ne0$ satu; $p=q=0$ banyak; $p=0,\ q\ne0$ tidak ada.` },
  { h: 'Kalau lihat bentuk ini, lakukan ini', x: T`- $x$ dan $y$ bercampur $\to$ turunan implisit.
- "interval naik/turun" $\to$ faktorkan $f'$, garis tanda. "titik belok/cekung" $\to$ faktorkan $f''$.
- "pada $[a,b]$" $\to$ tabel nilai, tanpa garis tanda.
- isi dan turunannya ada $\to$ substitusi $u$; masih ada $x$ tersisa $\to$ tulis $x$ dalam $u$.
- $F(x)=\int_a^x\dots$, ditanya $F'$ $\to$ ganti $t$ dengan $x$.
- $|\dots|$ di integral $\to$ potong di titik nolnya. $\sqrt{r^2-x^2}$ berbatas rapi $\to$ luas lingkaran.
- diputar terhadap garis $\to$ jari-jari $=$ selisih jarak.
- "nilai $a$ agar SPL ..." $\to$ OBE, lihat baris akhir. Hanya ditanya satu variabel SPL $\to$ Cramer.` },
];
