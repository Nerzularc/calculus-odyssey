// Modul EAS bersama Miu · Bab 4 (Integral Tertentu dan TFK).
// Diadaptasi dari modul persiapan EAS karya Athallah Wira Satya; penjelasan ditulis ulang dengan suara Kapiten Miu.
const T = String.raw;

export const BAB4 = {
  no: 4, id: 'b4', icon: '⚓', title: 'Integral Tertentu dan TFK', island: 'integral',
  miu: 'Integral tak tentu menghasilkan fungsi plus C. Integral tertentu menghasilkan satu angka: luas bertanda antara kurva dan sumbu-x. Penamaan TFK I dan TFK II di sini mengikuti slide dosenmu, jadi jangan kaget kalau buku lain menukarnya.',
  sections: [
    {
      no: '4.0', title: 'Dua jenis integral',
      body: [
        { t: 'inti', h: 'Bedanya', x: T`$$\begin{array}{lll} & \text{Tak tentu (Bab 3)} & \text{Tertentu (bab ini)}\\ \text{Bentuk} & \int f(x)\,dx & \int_a^b f(x)\,dx\\ \text{Hasil} & \text{fungsi }+C & \text{sebuah angka, tanpa }C\\ \text{Arti} & \text{kebalikan turunan} & \text{luas bertanda}\end{array}$$` },
      ],
    },
    {
      no: '4.1', title: 'Luas sebagai limit jumlahan',
      body: [
        { t: 'p', x: T`Untuk menghitung luas di bawah kurva, potong daerahnya menjadi persegi panjang tipis, lalu jumlahkan. Makin tipis potongannya, makin tepat luasnya, seperti papan geladak yang makin rapat menutup lambung kapal.` },
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`$$\int_a^b f(x)\,dx=\lim_{\max\Delta x_k\to0}\sum_{k=1}^{n}\underbrace{f(x_k^*)}_{\text{tinggi}}\,\underbrace{\Delta x_k}_{\text{lebar}}$$ Membacanya mudah: $\sum$ menjadi $\int$, $x_k^*$ menjadi $x$, dan $\Delta x_k$ menjadi $dx$.
Kalau $f$ **kontinu** pada $[a,b]$, integralnya pasti ada (terintegral). Kalau $f$ tidak terbatas pada $[a,b]$, tidak terintegral.` },
        {
          t: 'contoh', no: '4.1', title: 'Tipe 1: limit jumlahan menjadi integral', src: 'Slide 17a', q: T`(a) Nyatakan $\displaystyle\lim_{\max\Delta x_k\to0}\sum_{k=1}^n(\sin^2x_k^*)\Delta x_k$ pada $\left[0,\tfrac\pi2\right]$ sebagai integral. (b) Tulis $\int_1^2 2x\,dx$ sebagai limit. (c) Hitung $\displaystyle\lim_{n\to\infty}\frac{1^4+2^4+\dots+n^4}{n^5}$.`,
          lines: [
            [T`(a) $\displaystyle\int_0^{\pi/2}\sin^2x\,dx$. (b) $\displaystyle\lim_{\max\Delta x_k\to0}\sum_{k=1}^n2x_k^*\,\Delta x_k$ dengan $a=1$, $b=2$.`, ''],
            [T`(c) Ubah ke bentuk tinggi $\times$ lebar, dengan lebar $\tfrac1n$:`, ''],
            [T`\frac{1^4+\dots+n^4}{n^5}=\sum_{k=1}^n\frac{k^4}{n^4}\cdot\frac1n=\sum_{k=1}^n\left(\frac kn\right)^4\frac1n`, T`$n^5=n^4\cdot n$`],
            [T`\lim_{n\to\infty}\sum_{k=1}^n\left(\frac kn\right)^4\frac1n=\int_0^1x^4\,dx=\frac15`, T`$\tfrac kn$ menjadi $x$, berjalan dari 0 ke 1`],
          ],
        },
      ],
    },
    {
      no: '4.2', title: 'Sifat integral tertentu',
      body: [
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`$$\int_a^a f\,dx=0\qquad \int_b^a f\,dx=-\int_a^b f\,dx\qquad \int_a^b cf\,dx=c\int_a^b f\,dx$$ $$\int_a^b[f\pm g]\,dx=\int_a^b f\,dx\pm\int_a^b g\,dx\qquad \int_a^b f\,dx=\int_a^c f\,dx+\int_c^b f\,dx$$ Sifat terakhir seperti menyambung pelayaran $a\to c\to b$.` },
        {
          t: 'contoh', no: '4.2', title: 'Tipe 2: memakai sifat', q: T`(a) Jika $\int_{-1}^2f\,dx=5$ dan $\int_{-1}^2g\,dx=-3$, hitung $\int_{-1}^2[f(x)+2g(x)]\,dx$. (b) Jika $\int_0^1f\,dx=-2$ dan $\int_0^5f\,dx=1$, hitung $\int_1^5f(x)\,dx$.`,
          lines: [
            [T`\text{(a)}\quad 5+2(-3)=-1`, ''],
            [T`\text{(b)}\quad \int_0^5f\,dx=\int_0^1f\,dx+\int_1^5f\,dx`, 'sambung pelayaran'],
            [T`1=-2+\int_1^5f\,dx\;\Rightarrow\;\int_1^5f\,dx=3`, ''],
          ],
        },
      ],
    },
    {
      no: '4.3', title: 'Menghitung dengan rumus luas bangun datar',
      body: [
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`Integral tertentu adalah luas **bertanda**: daerah di atas sumbu-$x$ bernilai $+$, di bawah sumbu-$x$ bernilai $-$. Kalau grafiknya garis lurus atau lingkaran, pakai rumus segitiga, trapesium, persegi panjang, atau lingkaran.
**Pengenal lingkaran:** $y=\sqrt{r^2-x^2}$ adalah setengah lingkaran atas berjari-jari $r$.` },
        {
          t: 'contoh', no: '4.3', title: 'Tipe 3: nilai mutlak sebagai segitiga', src: 'Slide 17a', q: T`Hitung $\int_0^3|x-2|\,dx$ dengan rumus luas.`,
          plot: { f: 'abs(x-2)', x: [-0.5, 3.8], y: [-0.5, 2.5], fill: [0, 3] },
          lines: [
            [{ t: 'plot' }, T`grafik $|x-2|$ berbentuk V dengan puncak di $x=2$`],
            [T`\text{segitiga kiri}=\tfrac12\cdot2\cdot2=2,\qquad \text{segitiga kanan}=\tfrac12\cdot1\cdot1=\tfrac12`, ''],
            [T`\int_0^3|x-2|\,dx=2+\tfrac12=\frac52`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.4', title: 'Tipe 4: setengah lingkaran', src: 'EAS 2019/2020', q: T`Hitung $\int_{-2}^2\left(3+\sqrt{4-x^2}\right)dx$.`,
          lines: [
            [T`=\int_{-2}^2 3\,dx+\int_{-2}^2\sqrt{4-x^2}\,dx`, 'pisahkan'],
            [T`=(3)(4)+\tfrac12\pi(2)^2`, T`persegi panjang + setengah lingkaran $r=2$`],
            [T`=12+2\pi`, ''],
          ],
        },
      ],
    },
    {
      no: '4.4', title: 'Teorema Fundamental Kalkulus I',
      body: [
        { t: 'inti', h: 'TFK I', x: T`$$\int_a^b f(x)\,dx=\Big[F(x)\Big]_a^b=F(b)-F(a)\qquad\text{dengan }F'=f$$ Integralkan seperti Bab 3, lalu nilai di batas **atas** dikurangi nilai di batas **bawah**. $C$ tidak perlu ditulis karena saling menghapus.` },
        { t: 'awas', h: 'Kurung wajib', x: T`Tulis $F(b)-\big(F(a)\big)$ dengan kurung. Kesalahan paling sering adalah lupa membalik semua tanda di $F(a)$.` },
        {
          t: 'contoh', no: '4.5', title: 'Tipe 5: TFK I', src: 'EAS 2018/2019 dan Slide 17a', q: T`Hitung (a) $\int_0^1x(x+\sqrt x)\,dx$ (b) $\int_4^9 2y\sqrt y\,dy$.`,
          lines: [
            [T`\text{(a)}\;=\int_0^1\left(x^2+x^{\frac32}\right)dx=\left[\frac{x^3}{3}+\frac25x^{\frac52}\right]_0^1`, 'jabarkan dulu'],
            [T`=\left(\frac13+\frac25\right)-(0)=\frac{11}{15}`, ''],
            [T`\text{(b)}\;=\int_4^9 2y^{\frac32}\,dy=\left[\frac45y^{\frac52}\right]_4^9`, ''],
            [T`=\frac45\left(9^{\frac52}-4^{\frac52}\right)=\frac45(243-32)=\frac{844}{5}`, T`$9^{5/2}=3^5$, $4^{5/2}=2^5$`],
          ],
        },
        { t: 'inti', h: 'Nilai rata-rata', x: T`$$f_r=\frac{1}{b-a}\int_a^b f(x)\,dx$$ Teorema Nilai Rata-rata: kalau $f$ kontinu, pasti ada $c$ di $[a,b]$ dengan $f(c)=f_r$. Artinya luas di bawah kurva sama dengan luas persegi panjang setinggi $f(c)$.` },
        {
          t: 'contoh', no: '4.6', title: T`Tipe 6: nilai rata-rata dan nilai $c$`, src: 'Slide 17a', q: T`Dapatkan nilai rata-rata $f(x)=x^2$ pada $[-1,2]$ dan nilai $c$ yang sesuai.`,
          lines: [
            [T`f_r=\frac{1}{2-(-1)}\int_{-1}^2x^2\,dx=\frac13\left[\frac{x^3}{3}\right]_{-1}^2`, ''],
            [T`=\frac13\left(\frac83-\left(-\frac13\right)\right)=\frac13\cdot3=1`, ''],
            [T`c^2=1\;\Rightarrow\;c=\pm1`, T`keduanya ada di $[-1,2]$`],
          ],
        },
      ],
    },
    {
      no: '4.5', title: 'Nilai mutlak dan fungsi sepotong-sepotong',
      body: [
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`Cari titik tempat isi mutlak berubah tanda, lalu **potong integralnya di sana**. Di bagian yang isinya negatif, balik tandanya.` },
        {
          t: 'contoh', no: '4.7', title: 'Tipe 7: mutlak', src: 'EAS 2022/2023', q: T`Hitung $\int_{-1}^1|2x-1|\,dx$.`,
          lines: [
            [T`$2x-1=0$ di $x=\tfrac12$. Di kiri $\tfrac12$ isinya negatif, di kanannya positif.`, ''],
            [T`=\int_{-1}^{1/2}(1-2x)\,dx+\int_{1/2}^1(2x-1)\,dx`, ''],
            [T`=\Big[x-x^2\Big]_{-1}^{1/2}+\Big[x^2-x\Big]_{1/2}^1`, ''],
            [T`=\left(\tfrac14-(-2)\right)+\left(0-\left(-\tfrac14\right)\right)=\frac94+\frac14=\frac52`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.8', title: 'Tipe 8: mutlak trigonometri', src: 'EAS 2021/2022', q: T`Hitung $\int_0^{2\pi}|\cos x|\,dx$.`,
          lines: [
            [T`$\cos x$ positif di $\left[0,\tfrac\pi2\right]$, negatif di $\left[\tfrac\pi2,\tfrac{3\pi}2\right]$, positif lagi di $\left[\tfrac{3\pi}2,2\pi\right]$.`, ''],
            [T`=\int_0^{\pi/2}\cos x\,dx-\int_{\pi/2}^{3\pi/2}\cos x\,dx+\int_{3\pi/2}^{2\pi}\cos x\,dx`, ''],
            [T`=(1-0)-(-1-1)+(0-(-1))=1+2+1=4`, 'sin di tiap batas'],
          ],
        },
        {
          t: 'contoh', no: '4.9', title: 'Tipe 9: sepotong-sepotong', src: 'ETS 2019/2020', q: T`Hitung $\int_{-2}^2 2f(x)\,dx$ dengan $f(x)=\begin{cases}3, & x\le0\\ x+3, & x>0\end{cases}$.`,
          lines: [
            [T`=2\left(\int_{-2}^0 3\,dx+\int_0^2(x+3)\,dx\right)`, T`potong di $x=0$`],
            [T`=2\left(6+\left[\frac{x^2}{2}+3x\right]_0^2\right)=2(6+8)=28`, ''],
          ],
        },
        { t: 'cepat', h: T`Batas simetris $-a$ sampai $a$`, x: T`- Fungsi **ganjil** ($x$, $x^3$, $\sin x$): $\int_{-a}^a f\,dx=0$, karena luas kiri dan kanan berlawanan tanda.
- Fungsi **genap** ($x^2$, $\cos x$, $|x|$): $\int_{-a}^a f\,dx=2\int_0^a f\,dx$, karena kiri dan kanan kembar.` },
      ],
    },
    {
      no: '4.6', title: 'TFK II bagian 1: substitusi pada integral tertentu',
      body: [
        { t: 'inti', h: 'Teorema 8.4.1', x: T`$$\int_a^b f(g(x))\,g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$$ Saat variabel diganti ke $u$, **batasnya ikut diganti**: masukkan batas lama ke rumus $u$. Setelah itu tidak perlu kembali ke $x$.` },
        {
          t: 'contoh', no: '4.10', title: 'Tipe 10: dasar', src: 'Slide 18', q: T`Tentukan $\int_0^{\pi/2}2\sin x\cos x\,dx$.`,
          lines: [
            [T`u=\sin x,\quad du=\cos x\,dx`, ''],
            [T`x=0\Rightarrow u=0,\qquad x=\tfrac\pi2\Rightarrow u=1`, 'batas baru'],
            [T`\int_0^1 2u\,du=\Big[u^2\Big]_0^1=1`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.11', title: 'Tipe 11: batasnya menjadi sama', src: 'EAS 2021/2022', q: T`Hitung $\displaystyle\int_0^4\frac{x-2}{\sqrt{x^2-4x+7}}\,dx$.`,
          lines: [
            [T`u=x^2-4x+7,\quad du=2(x-2)\,dx\;\Rightarrow\;\tfrac12\,du=(x-2)\,dx`, ''],
            [T`x=0\Rightarrow u=7,\qquad x=4\Rightarrow u=16-16+7=7`, ''],
            [T`\int_7^7\frac{1}{\sqrt u}\cdot\tfrac12\,du=0`, 'batas atas = batas bawah'],
          ],
        },
        {
          t: 'contoh', no: '4.12', title: T`Tipe 12: ada $x$ tersisa dan batas terbalik`, src: 'EAS 2022/2023', q: T`Hitung $\int_1^2x^2\sqrt{2-x}\,dx$.`,
          lines: [
            [T`u=2-x\;\Rightarrow\;x=2-u,\quad dx=-du`, ''],
            [T`x=1\Rightarrow u=1,\qquad x=2\Rightarrow u=0`, ''],
            [T`\int_1^0(2-u)^2\sqrt u\,(-du)=\int_0^1(2-u)^2\sqrt u\,du`, 'minus dipakai untuk menukar batas'],
            [T`=\int_0^1\left(4u^{\frac12}-4u^{\frac32}+u^{\frac52}\right)du`, 'jabarkan'],
            [T`=\left[\frac83u^{\frac32}-\frac85u^{\frac52}+\frac27u^{\frac72}\right]_0^1=\frac83-\frac85+\frac27=\frac{142}{105}`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.13', title: T`Tipe 13: $f$ tidak diketahui`, src: 'EAS 2022/2023', q: T`Jika $\int_{-7}^1f(x)\,dx=6$, hitung $\int_{-2}^0x^2f(x^3+1)\,dx$.`,
          lines: [
            [T`u=x^3+1,\quad du=3x^2\,dx\;\Rightarrow\;\tfrac13\,du=x^2\,dx`, ''],
            [T`x=-2\Rightarrow u=-7,\qquad x=0\Rightarrow u=1`, ''],
            [T`\int_{-7}^1 f(u)\cdot\tfrac13\,du=\tfrac13\cdot6=2`, T`huruf $u$ atau $x$ tidak mengubah nilainya`],
          ],
        },
      ],
    },
    {
      no: '4.7', title: 'TFK II bagian 2: turunan dari fungsi integral',
      body: [
        { t: 'p', x: T`Misalkan $F(x)=\int_a^x f(t)\,dt$, yaitu luas dari $a$ sampai $x$. Bayangkan **mengecat lambung kapal** dari kiri ke kanan. Saat kamu maju sedikit, luas cat bertambah sebesar tinggi lambung di tempatmu berdiri. Jadi laju pertambahan luas $=$ tinggi di ujung $=f(x)$.` },
        { t: 'inti', h: 'TFK II', x: T`$$F(x)=\int_a^x f(t)\,dt\quad\Rightarrow\quad F'(x)=f(x)$$ Cukup **ganti $t$ dengan $x$**, tidak perlu menghitung integralnya. Selain itu, $F(a)=\int_a^a=0$.
**Kalau batas atasnya fungsi $g(x)$**, aturan rantai ikut bekerja: $$\frac{d}{dx}\int_a^{g(x)}f(t)\,dt=f(g(x))\cdot g'(x)$$` },
        {
          t: 'contoh', no: '4.14', title: T`Tipe 14: $F$, $F'$, dan $F''$`, src: 'Slide 18', q: T`Misalkan $F(x)=\int_2^x\sqrt{t^2+12}\,dt$. Dapatkan $F(2)$, $F'(2)$, dan $F''(2)$.`,
          lines: [
            [T`F(2)=\int_2^2\sqrt{t^2+12}\,dt=0`, 'batasnya sama'],
            [T`F'(x)=\sqrt{x^2+12},\qquad F'(2)=\sqrt{16}=4`, T`ganti $t$ dengan $x$`],
            [T`F''(x)=\frac{2x}{2\sqrt{x^2+12}}=\frac{x}{\sqrt{x^2+12}},\qquad F''(2)=\frac24=\frac12`, T`turunkan $F'$ seperti biasa`],
            [T`Pola $F(a)$, $F'(a)$, $F''(a)$ ini muncul di EAS 2018/2019 dan **tiga kali** di EAS 2022/2023. Pastikan kamu lancar.`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.15', title: 'Tipe 15: pola yang sama dengan pecahan', src: 'EAS 2022/2023', q: T`Misal $F(x)=\displaystyle\int_0^x\frac{\sin t}{t^2+4}\,dt$. Dapatkan $F(0)$, $F'(0)$, dan $F''(0)$.`,
          lines: [
            [T`F(0)=0`, ''],
            [T`F'(x)=\frac{\sin x}{x^2+4}\;\Rightarrow\;F'(0)=\frac04=0`, ''],
            [T`F''(x)=\frac{\cos x\,(x^2+4)-\sin x\,(2x)}{(x^2+4)^2}`, 'aturan pembagian'],
            [T`F''(0)=\frac{(1)(4)-0}{16}=\frac14`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.16', title: 'Tipe 16: batas atas berupa fungsi', q: T`Dapatkan $\displaystyle\frac{d}{dx}\int_1^{x^3}\frac1t\,dt$.`,
          lines: [
            [T`=\frac{1}{x^3}\cdot(x^3)'`, T`ganti $t$ dengan $x^3$, lalu kalikan turunannya`],
            [T`=\frac{3x^2}{x^3}=\frac3x`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.17', title: 'Tipe 17: digabung naik/turun dan cekung', src: 'EAS 2021/2022', q: T`Misal $F(x)=\displaystyle\int_0^x\frac{2t-3}{4t^2+7}\,dt$. Dapatkan interval $F$ naik/turun dan cekung ke atas/bawah.`,
          lines: [
            [T`Jangan hitung integralnya. Untuk naik/turun cukup $F'$, dan itu langsung dari TFK II: $F'(x)=\dfrac{2x-3}{4x^2+7}$.`, ''],
            [{ t: 'tanda', f: "F'", pts: ['3/2'], s: ['-', '+'], lab: ['turun', 'naik'] }, T`penyebut selalu positif, tanda ikut $2x-3$`],
            [T`F''(x)=\frac{2(4x^2+7)-(2x-3)(8x)}{(4x^2+7)^2}=\frac{-8x^2+24x+14}{(4x^2+7)^2}`, ''],
            [T`=\frac{-2(2x-7)(2x+1)}{(4x^2+7)^2}`, ''],
            [{ t: 'tanda', f: "F''", pts: ['-1/2', '7/2'], s: ['-', '+', '-'], lab: ['cekung bawah', 'cekung atas', 'cekung bawah'] }, ''],
            [T`$F$ turun pada $\left(-\infty,\tfrac32\right)$ dan naik pada $\left(\tfrac32,\infty\right)$. Cekung ke atas pada $\left(-\tfrac12,\tfrac72\right)$, cekung ke bawah di luar interval itu.`, ''],
          ],
        },
        {
          t: 'contoh', no: '4.18', title: 'Tipe 18: ditulis tanpa integral', src: 'EAS 2019/2020', q: T`Nyatakan $F(x)=\int_{-2}^x|t|\,dt$ dalam bentuk sepotong-sepotong tanpa integral.`,
          lines: [
            [T`**Kalau $x\le0$**, semua $t$ negatif, jadi $|t|=-t$: $\;F(x)=\displaystyle\int_{-2}^x-t\,dt=\left[-\frac{t^2}{2}\right]_{-2}^x=-\frac{x^2}{2}+2$.`, ''],
            [T`**Kalau $x>0$**, potong di 0: $\;F(x)=\displaystyle\int_{-2}^0-t\,dt+\int_0^x t\,dt=2+\frac{x^2}{2}$.`, ''],
          ],
          ans: T`$F(x)=\begin{cases}2-\dfrac{x^2}{2}, & x\le0\\ 2+\dfrac{x^2}{2}, & x>0\end{cases}$`,
        },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, q: 'Hitung dengan TFK I:', parts: [
      { q: T`$\int_{-1}^1x^4\,dx$`, key: T`$\tfrac25$`, g: { fmt: 'num', ans: '2/5' }, chk: { def: 'x^4', a: -1, b: 1 } },
      { q: T`$\int_1^2\dfrac{1}{x^6}\,dx$`, key: T`$\left[-\tfrac15x^{-5}\right]_1^2=\tfrac15\left(1-\tfrac1{32}\right)=\tfrac{31}{160}$`, g: { fmt: 'num', ans: '31/160' }, chk: { def: 'x^(-6)', a: 1, b: 2 } },
      { q: T`$\int_{-3}^0(x^2-4x+7)\,dx$`, key: T`$\left[\tfrac{x^3}3-2x^2+7x\right]_{-3}^0=0-(-9-18-21)=48$`, g: { fmt: 'num', ans: 48 }, chk: { def: 'x^2-4x+7', a: -3, b: 0 } },
      { q: T`$\int_0^{\pi/4}\sec^2\theta\,d\theta$`, key: T`$\tan\tfrac\pi4-\tan0=1$`, g: { fmt: 'num', ans: 1 }, chk: { def: 'sec(x)^2', a: 0, b: 'pi/4' } },
    ] },
    { n: 2, star: 0, src: 'Slide 17a', q: 'Hitung dengan rumus luas bangun datar:', parts: [
      { q: T`$\int_{-2}^{-1}x\,dx$`, key: T`Trapesium di bawah sumbu: $-\dfrac{(2+1)\cdot1}{2}=-\tfrac32$`, g: { fmt: 'num', ans: -1.5 }, chk: { def: 'x', a: -2, b: -1 } },
      { q: T`$\int_{-1}^1\left(1-\tfrac12x\right)dx$`, key: T`Trapesium dengan sisi $\tfrac32$ dan $\tfrac12$, lebar 2: luasnya $2$`, g: { fmt: 'num', ans: 2 }, chk: { def: '1-x/2', a: -1, b: 1 } },
      { q: T`$\int_0^3(2-4x)\,dx$`, key: T`Potong di $x=\tfrac12$: $\tfrac12-\tfrac{25}{2}=-12$`, g: { fmt: 'num', ans: -12 }, chk: { def: '2-4x', a: 0, b: 3 } },
      { q: T`$\int_{-3}^0\left(2+\sqrt{9-x^2}\right)dx$`, key: T`$6+\tfrac14\pi(9)=6+\tfrac{9\pi}{4}$`, g: { fmt: 'num', ans: '6+9pi/4' }, chk: { def: '2+sqrt(9-x^2)', a: -3, b: 0 } },
    ] },
    { n: 3, star: 0, q: T`Diketahui $\int_1^4f\,dx=2$, $\int_1^4g\,dx=10$, $\int_{-2}^1h\,dx=2$, dan $\int_1^3h\,dx=-6$. Hitung:`, parts: [
      { q: T`$\int_1^4[3f(x)-g(x)]\,dx$`, key: T`$3(2)-10=-4$`, g: { fmt: 'num', ans: -4 } },
      { q: T`$\int_3^{-2}h(x)\,dx$`, key: T`$\int_{-2}^3h=2-6=-4$, dibalik menjadi $4$`, g: { fmt: 'num', ans: 4 } },
    ] },
    { n: 4, star: 0, src: 'Slide 17a', q: 'Dapatkan nilai rata-rata dan nilai $c$ yang sesuai:', parts: [
      { q: T`$f(x)=\sqrt x$ pada $[0,4]$. Nilai $c$?`, key: T`$f_r=\tfrac14\cdot\tfrac{16}{3}=\tfrac43$, $\sqrt c=\tfrac43$, $c=\tfrac{16}{9}$`, g: { fmt: 'num', ans: '16/9' } },
      { q: T`$f(x)=2\sin x$ pada $[-\pi,\pi]$. Semua nilai $c$ (pisahkan dengan koma)?`, key: T`$f_r=0$ (fungsi ganjil), $\sin c=0$, $c=-\pi,0,\pi$`, g: { fmt: 'list', ans: ['-pi', 0, 'pi'] } },
    ] },
    { n: 5, star: 1, q: 'Hitung:', parts: [
      { q: T`$\int_1^5|x-2|\,dx$`, key: T`$\tfrac12+\tfrac92=5$`, g: { fmt: 'num', ans: 5 }, chk: { def: 'abs(x-2)', a: 1, b: 5 } },
      { q: T`$\int_0^{3\pi/4}|\cos x|\,dx$`, key: T`$\int_0^{\pi/2}\cos x-\int_{\pi/2}^{3\pi/4}\cos x=1+\left(1-\tfrac{\sqrt2}2\right)=2-\tfrac{\sqrt2}{2}$`, g: { fmt: 'num', ans: '2-sqrt(2)/2' }, chk: { def: 'abs(cos(x))', a: 0, b: '3pi/4' } },
      { q: T`$\int_{-2}^3f(x)\,dx$, $f(x)=\begin{cases}x^2, & x<0\\ -x, & x\ge0\end{cases}$`, key: T`$\tfrac83-\tfrac92=-\tfrac{11}{6}$`, g: { fmt: 'num', ans: '-11/6' } },
      { q: T`$\int_0^{\pi/2}4\sin\left(\tfrac x2\right)dx$`, key: T`$\left[-8\cos\tfrac x2\right]_0^{\pi/2}=8-4\sqrt2$`, g: { fmt: 'num', ans: '8-4sqrt(2)' }, chk: { def: '4sin(x/2)', a: 0, b: 'pi/2' } },
    ] },
    { n: 6, star: 1, q: 'Hitung:', parts: [
      { q: T`$\int_0^1 3x\sqrt[3]{1+x^2}\,dx$ (EAS 2022/2023)`, key: T`$u=1+x^2$: $\tfrac32\int_1^2u^{1/3}\,du=\tfrac98\left(2^{4/3}-1\right)$`, g: { fmt: 'num', ans: '9/8(2^(4/3)-1)' }, chk: { def: '3x cbrt(1+x^2)', a: 0, b: 1 } },
      { q: T`$\int_{1/9}^1\dfrac{(2+3\sqrt x)^2}{\sqrt x}\,dx$ (EAS 2018/2019)`, key: T`$u=2+3\sqrt x$, $\tfrac23\,du=\tfrac{dx}{\sqrt x}$: $\tfrac23\int_3^5u^2\,du=\tfrac29(125-27)=\tfrac{196}{9}$`, g: { fmt: 'num', ans: '196/9' }, chk: { def: '(2+3sqrt(x))^2/sqrt(x)', a: '1/9', b: 1 } },
    ] },
    { n: 7, star: 1, src: 'EAS 2018/2019', q: T`Misal $F(x)=\int_2^x\sqrt{2t^2+1}\,dt$. Dapatkan $F(2)$, $F'(2)$, dan $F''(2)$.`, parts: [
      { q: '$F(2)=$', key: T`$F(2)=0$ (batas sama)`, g: { fmt: 'num', ans: 0 } },
      { q: "$F'(2)=$", key: T`$F'(2)=\sqrt9=3$`, g: { fmt: 'num', ans: 3 } },
      { q: "$F''(2)=$", key: T`$F''(x)=\dfrac{2x}{\sqrt{2x^2+1}}$, $F''(2)=\tfrac43$`, g: { fmt: 'num', ans: '4/3' } },
    ] },
    { n: 8, star: 1, src: 'EAS 2022/2023', q: T`Misal $F(x)=\int_1^x\dfrac{t+\sin\pi t}{t^2+1}\,dt$. Dapatkan $F(1)$, $F'(1)$, dan $F''(1)$.`, parts: [
      { q: '$F(1)=$', key: T`$F(1)=0$`, g: { fmt: 'num', ans: 0 } },
      { q: "$F'(1)=$", key: T`$F'(1)=\dfrac{1+0}{2}=\tfrac12$`, g: { fmt: 'num', ans: 0.5 } },
      { q: "$F''(1)=$", key: T`$F''(1)=\dfrac{(1+\pi\cos\pi)(2)-(1)(2)}{4}=-\dfrac\pi2$`, g: { fmt: 'num', ans: '-pi/2' } },
    ] },
    { n: 9, star: 1, q: T`Dapatkan $\dfrac{d}{dx}\displaystyle\int_3^{\sin x}\frac{1}{1+t^2}\,dt$.`, key: T`$\dfrac{\cos x}{1+\sin^2x}$`, g: { fmt: 'expr', ans: 'cos(x)/(1+sin(x)^2)' } },
    { n: 10, star: 2, src: 'EAS 2022/2023', q: T`Hitung $\displaystyle\int_0^1\frac{y^2}{\sqrt{3-y}}\,dy$.`, key: T`$u=3-y$: $\displaystyle\int_2^3\frac{(3-u)^2}{\sqrt u}\,du=\Big[18u^{1/2}-4u^{3/2}+\tfrac25u^{5/2}\Big]_2^3=\frac{48\sqrt3-58\sqrt2}{5}$`, g: { fmt: 'num', ans: '(48sqrt(3)-58sqrt(2))/5' }, chk: { def: 'x^2/sqrt(3-x)', a: 0, b: 1 } },
    { n: 11, star: 2, q: T`Hitung $\displaystyle\lim_{n\to\infty}\frac{\sqrt1+\sqrt2+\dots+\sqrt n}{n^{3/2}}$.`, key: T`$\displaystyle\sum\sqrt{\tfrac kn}\cdot\tfrac1n\to\int_0^1\sqrt x\,dx=\tfrac23$`, g: { fmt: 'num', ans: '2/3' } },
    { n: 12, star: 2, q: T`Misal $F(x)=\displaystyle\int_0^x\frac{t-3}{t^2+7}\,dt$. Dapatkan $x$ tempat $F$ minimum, interval naik/turun, dan interval cekungnya.`, key: T`$F'=\dfrac{x-3}{x^2+7}$: minimum di $x=3$, turun $(-\infty,3)$, naik $(3,\infty)$. $F''=\dfrac{-(x-7)(x+1)}{(x^2+7)^2}$: cekung atas $(-1,7)$, cekung bawah $(-\infty,-1)\cup(7,\infty)$.`, g: { fmt: 'num', ans: 3 } },
    { n: 13, star: 2, q: T`Hitung $\int_0^{10}\left(2+\sqrt{10x-x^2}\right)dx$. (Petunjuk: lengkapkan kuadrat.)`, key: T`$10x-x^2=25-(x-5)^2$: setengah lingkaran berpusat $(5,0)$, $r=5$. Hasilnya $20+\tfrac12\pi(25)=20+\tfrac{25\pi}{2}$.`, g: { fmt: 'num', ans: '20+25pi/2' }, chk: { def: '2+sqrt(10x-x^2)', a: 0, b: 10 } },
  ],
};
