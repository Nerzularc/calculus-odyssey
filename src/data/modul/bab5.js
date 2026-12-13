// Modul EAS bersama Miu · Bab 5 (Luas Daerah dan Volume Benda Putar).
// Diadaptasi dari modul persiapan EAS karya Athallah Wira Satya; penjelasan ditulis ulang dengan suara Kapiten Miu.
const T = String.raw;

export const BAB5 = {
  no: 5, id: 'b5', icon: '🏺', title: 'Luas Daerah dan Volume Benda Putar', island: 'putar',
  miu: 'Bab ini mengikuti papan dosenmu tanggal 1 Desember. Satu daerah yang sama, yaitu yang dibatasi y = x², y = 4, dan x = 0, dipakai untuk luas dan semua volume. Jadi kalau kamu paham satu daerah ini dari segala arah, kamu paham seluruh babnya.',
  sections: [
    {
      no: '5.1', title: 'Luas daerah antara dua kurva',
      body: [
        { t: 'p', x: T`Daerah bisa diiris dua cara: potongan **tegak** selebar $dx$ (tinggi $=$ atas $-$ bawah), atau potongan **datar** selebar $dy$ (panjang $=$ kanan $-$ kiri). Untuk daerah $y=x^2$, $y=4$, $x=0$, potongan datar memakai $x=\sqrt y$.` },
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`$$\text{Potongan tegak: } L=\int_a^b(y_{\text{atas}}-y_{\text{bawah}})\,dx\quad\text{batasnya nilai }x$$ $$\text{Potongan datar: } L=\int_c^d(x_{\text{kanan}}-x_{\text{kiri}})\,dy\quad\text{batasnya nilai }y$$ Langkahnya: cari titik potong, gambar, tentukan mana yang atas, lalu integralkan.` },
        { t: 'awas', h: 'Huruf di belakang menentukan semuanya', x: T`Kalau memakai $dx$, fungsinya harus dalam $x$ **dan** batasnya nilai $x$. Kalau memakai $dy$, fungsinya dalam $y$ **dan** batasnya nilai $y$.` },
        {
          t: 'contoh', no: '5.1', title: 'Tipe 1: luas, dua cara', src: 'Papan (a)', q: T`Dapatkan luas daerah yang dibatasi $y=x^2$, $y=4$, dan $x=0$ (di kuadran I).`,
          plot: { f: 'x^2', g: '4', x: [-0.8, 2.8], y: [-0.5, 5], fill: [0, 2] },
          lines: [
            [{ t: 'plot' }, T`titik potong: $x^2=4$, jadi $x=2$`],
            [T`\text{Dengan }dx:\;L=\int_0^2(4-x^2)\,dx=\left[4x-\frac{x^3}{3}\right]_0^2=8-\frac83=\frac{16}{3}`, T`batas $x$: 0 ke 2`],
            [T`\text{Dengan }dy:\;L=\int_0^4(\sqrt y-0)\,dy=\left[\frac23y^{\frac32}\right]_0^4=\frac23\cdot8=\frac{16}{3}`, T`batas $y$: 0 ke 4`],
          ],
        },
        {
          t: 'contoh', no: '5.2', title: 'Tipe 2: batasnya harus dicari', q: T`Dapatkan luas daerah antara $y=x^2$ dan $y=x+2$.`,
          plot: { f: 'x^2', g: 'x+2', x: [-2, 3], y: [-0.5, 5.5], fill: [-1, 2] },
          lines: [
            [T`x^2=x+2\;\Rightarrow\;(x-2)(x+1)=0\;\Rightarrow\;x=-1,\ x=2`, 'titik potong'],
            [T`Uji $x=0$: garis bernilai 2, parabola 0. Jadi garis di atas.`, ''],
            [T`L=\int_{-1}^2(x+2-x^2)\,dx=\left[\frac{x^2}{2}+2x-\frac{x^3}{3}\right]_{-1}^2`, ''],
            [T`=\left(2+4-\frac83\right)-\left(\frac12-2+\frac13\right)=\frac{10}{3}+\frac76=\frac92`, ''],
          ],
        },
        { t: 'cepat', h: 'Luas antara parabola dan garis', x: T`Kalau dua kurva berpotongan di tepat dua titik dan selisihnya berbentuk kuadrat $ax^2+bx+c$: $$L=\frac{|a|\,(x_2-x_1)^3}{6}$$ Contoh tadi: $\dfrac{1\cdot3^3}{6}=\dfrac92$. Rumus ini hasil $\int_{x_1}^{x_2}|a|(x-x_1)(x_2-x)\,dx$. Pakai untuk mengecek, karena di ujian langkah integralnya tetap dinilai.` },
        {
          t: 'contoh', no: '5.3', title: 'Tipe 3: kurvanya bersilangan', q: T`Dapatkan luas daerah antara $y=x^3$ dan $y=x$.`,
          plot: { f: 'x^3', g: 'x', x: [-1.5, 1.5], y: [-1.5, 1.5], fill: [-1, 1] },
          lines: [
            [T`$x^3-x=x(x-1)(x+1)=0$, jadi berpotongan di $x=-1,0,1$. Posisi atas-bawah bertukar di $x=0$, jadi **potong di sana**.`, ''],
            [T`L=\int_{-1}^0(x^3-x)\,dx+\int_0^1(x-x^3)\,dx`, ''],
            [T`=\left[\frac{x^4}{4}-\frac{x^2}{2}\right]_{-1}^0+\left[\frac{x^2}{2}-\frac{x^4}{4}\right]_0^1=\frac14+\frac14=\frac12`, ''],
            [T`Kalau tidak dipotong, hasilnya 0, padahal luas tidak mungkin nol.`, ''],
          ],
        },
        {
          t: 'contoh', no: '5.4', title: T`Tipe 4: lebih mudah dengan $dy$`, q: T`Dapatkan luas daerah antara $x=y^2$ dan $x=y+2$.`,
          lines: [
            [T`y^2=y+2\;\Rightarrow\;(y-2)(y+1)=0\;\Rightarrow\;y=-1,\ y=2`, ''],
            [T`L=\int_{-1}^2\big[(y+2)-y^2\big]\,dy=\frac92`, T`di $y=0$, garis ada di kanan`],
            [T`Hitungannya sama dengan Tipe 2 karena $x$ dan $y$ hanya bertukar peran.`, ''],
          ],
        },
      ],
    },
    {
      no: '5.2', title: 'Volume benda putar: memilih metode',
      body: [
        { t: 'p', x: T`Putar satu potongan tipis mengelilingi sumbu, seperti tembikar di roda putar. Bentuk yang terjadi hanya dua macam.` },
        { t: 'inti', h: 'Cakram/cincin atau kulit silinder', x: T`$$\begin{array}{lll} & \text{Cakram / cincin} & \text{Kulit silinder}\\ \text{Potongan} & \text{tegak lurus sumbu putar} & \text{sejajar sumbu putar}\\ \text{Bentuk} & \text{koin, atau koin berlubang} & \text{kaleng tanpa alas dan tutup}\\ \text{Rumus} & V=\pi\int(R^2-r^2) & V=2\pi\int(\text{jari-jari})(\text{tinggi})\\ \text{Asalnya} & \pi R^2-\pi r^2,\text{ dikali tebal} & 2\pi r\times\text{tinggi, dikali tebal}\end{array}$$` },
        { t: 'awas', h: 'Nama di papan mirip', x: T`Dosenmu menulis "metode cincin (silinder)" untuk rumus $2\pi\int$, dan "metode cincin-cakram" untuk rumus $\pi\int$. Buku lain menyebut yang pertama **kulit tabung** (shell). Lihat rumusnya, jangan namanya.` },
        { t: 'inti', h: 'Jari-jari = jarak ke sumbu putar', x: T`- Diputar terhadap sumbu-$x$: jaraknya $y$.
- Diputar terhadap sumbu-$y$: jaraknya $x$.
- Terhadap garis $x=3$ (daerah di kirinya): jaraknya $3-x$.
- Terhadap garis $y=5$ (daerah di bawahnya): jaraknya $5-y$.

Selalu **yang besar dikurangi yang kecil**, supaya jaraknya positif.` },
        {
          t: 'contoh', no: '5.5', title: 'Tipe 5: cakram', q: T`Daerah di bawah $y=\sqrt x$ dari $x=0$ sampai $x=4$ diputar terhadap sumbu-$x$. Dapatkan volumenya.`,
          lines: [
            [T`Potongan tegak, tegak lurus sumbu-$x$. Daerahnya menempel pada sumbu, jadi tidak berlubang ($r=0$).`, ''],
            [T`V=\pi\int_0^4(\sqrt x)^2\,dx=\pi\int_0^4x\,dx=\pi\left[\frac{x^2}{2}\right]_0^4=8\pi`, ''],
          ],
        },
        {
          t: 'contoh', no: '5.6', title: T`Tipe 6: cincin, terhadap sumbu-$x$`, src: 'Papan (b)', q: T`Daerah yang dibatasi $y=x^2$, $y=4$, $x=0$ diputar terhadap sumbu-$x$.`,
          lines: [
            [T`Potongan tegak, tegak lurus sumbu-$x$. Di antara daerah dan sumbu ada celah, jadi berlubang.`, ''],
            [T`R=4\ \text{(terjauh, garis)},\qquad r=x^2\ \text{(terdekat, parabola)}`, ''],
            [T`V=\pi\int_0^2\left(4^2-(x^2)^2\right)dx=\pi\int_0^2(16-x^4)\,dx`, ''],
            [T`=\pi\left[16x-\frac{x^5}{5}\right]_0^2=\pi\left(32-\frac{32}{5}\right)=\frac{128}{5}\pi`, ''],
          ],
        },
        { t: 'awas', h: 'Hati-hati', x: T`$R^2-r^2$ **tidak sama** dengan $(R-r)^2$. Kuadratkan masing-masing dulu, baru dikurangkan.` },
        {
          t: 'contoh', no: '5.7', title: T`Tipe 7: terhadap sumbu-$y$, dua cara`, q: T`Daerah yang sama diputar terhadap sumbu-$y$.`,
          lines: [
            [T`\text{Cakram }(dy):\;V=\pi\int_0^4(\sqrt y)^2\,dy=\pi\left[\frac{y^2}{2}\right]_0^4=8\pi`, 'potongan datar'],
            [T`\text{Kulit }(dx):\;V=2\pi\int_0^2x(4-x^2)\,dx=2\pi\left[2x^2-\frac{x^4}{4}\right]_0^2=2\pi(8-4)=8\pi`, 'potongan tegak'],
            [T`Hasilnya sama. Kalau ragu di ujian, hitung dengan cara kedua sebagai pengecekan.`, ''],
          ],
        },
        {
          t: 'contoh', no: '5.8', title: T`Tipe 8: terhadap garis $x=3$`, src: 'Papan (c)', q: T`Daerah yang sama diputar terhadap garis $x=3$.`,
          lines: [
            [T`Potongan tegak sejajar garis $x=3$, jadi kulit silinder: jari-jari $=3-x$, tinggi $=4-x^2$.`, ''],
            [T`V=2\pi\int_0^2(3-x)(4-x^2)\,dx=2\pi\int_0^2(12-4x-3x^2+x^3)\,dx`, 'jabarkan'],
            [T`=2\pi\left[12x-2x^2-x^3+\frac{x^4}{4}\right]_0^2=2\pi(24-8-8+4)=24\pi`, ''],
          ],
        },
        {
          t: 'contoh', no: '5.9', title: T`Tipe 9: terhadap garis $y=5$`, src: 'Papan (d), dikoreksi', q: T`Daerah yang sama diputar terhadap garis $y=5$.`,
          lines: [
            [T`**Cara dosen: kulit silinder** dengan potongan datar ($dy$), karena sejajar garis $y=5$. Jari-jari $=5-y$, panjang $=x=\sqrt y$.`, ''],
            [T`V=2\pi\int_0^4(5-y)\sqrt y\,dy=2\pi\int_0^4\left(5y^{\frac12}-y^{\frac32}\right)dy`, T`batas $y$: 0 sampai 4`],
            [T`=2\pi\left[\frac{10}{3}y^{\frac32}-\frac25y^{\frac52}\right]_0^4=2\pi\left(\frac{80}{3}-\frac{64}{5}\right)=\frac{416}{15}\pi`, ''],
            [T`\text{Cek dengan cincin }(dx):\;V=\pi\int_0^2\left[(5-x^2)^2-1^2\right]dx=\pi\left(48-\frac{80}{3}+\frac{32}{5}\right)=\frac{416}{15}\pi`, T`$R=5-x^2$, $r=5-4=1$`],
          ],
        },
        { t: 'awas', h: 'Kenapa beda dengan catatan papan', x: T`Di papan, batasnya ditulis $\int_0^2$ sehingga hasilnya $\tfrac{152\sqrt2}{15}\pi$. Angka 2 itu batas untuk $x$, padahal integralnya memakai $dy$. Daerah ini membentang dari $y=0$ sampai $y=4$, jadi batas yang benar $\int_0^4$. Dua cara di atas memberi hasil sama, $\tfrac{416}{15}\pi$. Sebaiknya tanyakan ke dosenmu sebelum EAS supaya kamu tahu jawaban mana yang dianggap benar.` },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, q: T`Dapatkan luas daerah di bawah $y=x^2+1$ di atas sumbu-$x$ pada $[0,3]$.`, key: T`$\left[\tfrac{x^3}{3}+x\right]_0^3=12$`, g: { fmt: 'num', ans: 12 }, chk: { def: 'x^2+1', a: 0, b: 3 } },
    { n: 2, star: 0, src: 'Slide 17a', q: T`Dapatkan luas daerah di atas sumbu-$x$ dan di bawah kurva $y=(1-x)(x-2)$.`, key: T`Memotong sumbu di $x=1,2$: $\int_1^2(-x^2+3x-2)\,dx=\tfrac16$`, g: { fmt: 'num', ans: '1/6' }, chk: { def: '(1-x)(x-2)', a: 1, b: 2 } },
    { n: 3, star: 0, q: T`Dapatkan luas daerah antara $y=x^2$ dan $y=2x$.`, key: T`Potong di $x=0,2$: $4-\tfrac83=\tfrac43$`, g: { fmt: 'num', ans: '4/3' }, chk: { def: '2x-x^2', a: 0, b: 2 } },
    { n: 4, star: 0, q: T`Dapatkan luas daerah antara $y=4-x^2$ dan $y=x+2$.`, key: T`$x^2+x-2=0$, $x=-2,1$: $\int_{-2}^1(2-x-x^2)\,dx=\tfrac92$`, g: { fmt: 'num', ans: 4.5 }, chk: { def: '2-x-x^2', a: -2, b: 1 } },
    { n: 5, star: 0, q: T`Daerah di bawah $y=x^2$ dari $x=0$ sampai $x=2$ diputar terhadap sumbu-$x$. Dapatkan volumenya.`, key: T`$\pi\int_0^2x^4\,dx=\tfrac{32}{5}\pi$`, g: { fmt: 'num', ans: '32pi/5' }, chk: { def: 'pi x^4', a: 0, b: 2 } },
    { n: 6, star: 1, q: T`Dapatkan luas daerah antara $x=y^2$ dan $x=4$.`, key: T`$\int_{-2}^2(4-y^2)\,dy=\tfrac{32}{3}$`, g: { fmt: 'num', ans: '32/3' }, chk: { def: '4-x^2', a: -2, b: 2 } },
    { n: 7, star: 1, q: T`Daerah yang dibatasi $y=x$ dan $y=x^2$ diputar terhadap:`, parts: [
      { q: T`sumbu-$x$`, key: T`$\pi\int_0^1(x^2-x^4)\,dx=\tfrac{2}{15}\pi$`, g: { fmt: 'num', ans: '2pi/15' }, chk: { def: 'pi(x^2-x^4)', a: 0, b: 1 } },
      { q: T`sumbu-$y$`, key: T`$2\pi\int_0^1x(x-x^2)\,dx=\tfrac\pi6$`, g: { fmt: 'num', ans: 'pi/6' }, chk: { def: '2pi x(x-x^2)', a: 0, b: 1 } },
    ] },
    { n: 8, star: 1, q: T`Daerah yang dibatasi $y=x^2$, $y=4$, $x=0$ diputar terhadap:`, parts: [
      { q: T`garis $y=4$`, key: T`Menempel pada sumbu putar, cakram $R=4-x^2$: $\pi\int_0^2(4-x^2)^2\,dx=\tfrac{256}{15}\pi$`, g: { fmt: 'num', ans: '256pi/15' }, chk: { def: 'pi(4-x^2)^2', a: 0, b: 2 } },
      { q: T`garis $x=2$`, key: T`$2\pi\int_0^2(2-x)(4-x^2)\,dx=2\pi\left(16-8-\tfrac{16}{3}+4\right)=\tfrac{40}{3}\pi$`, g: { fmt: 'num', ans: '40pi/3' }, chk: { def: '2pi(2-x)(4-x^2)', a: 0, b: 2 } },
    ] },
    { n: 9, star: 2, q: T`Dapatkan luas total daerah antara $y=\sin x$ dan $y=\cos x$ pada $\left[0,\tfrac\pi2\right]$.`, key: T`Bersilangan di $\tfrac\pi4$: $\int_0^{\pi/4}(\cos x-\sin x)\,dx+\int_{\pi/4}^{\pi/2}(\sin x-\cos x)\,dx=2(\sqrt2-1)$`, g: { fmt: 'num', ans: '2(sqrt(2)-1)' }, chk: { def: 'abs(sin(x)-cos(x))', a: 0, b: 'pi/2' } },
    { n: 10, star: 2, q: T`Daerah yang dibatasi $y=\sqrt x$, $y=0$, dan $x=4$ diputar terhadap:`, parts: [
      { q: T`sumbu-$y$`, key: T`$2\pi\int_0^4x\sqrt x\,dx=\tfrac{128}{5}\pi$`, g: { fmt: 'num', ans: '128pi/5' }, chk: { def: '2pi x sqrt(x)', a: 0, b: 4 } },
      { q: T`garis $y=2$`, key: T`Cincin $R=2$, $r=2-\sqrt x$: $\pi\int_0^4(4\sqrt x-x)\,dx=\tfrac{40}{3}\pi$`, g: { fmt: 'num', ans: '40pi/3' }, chk: { def: 'pi(4-(2-sqrt(x))^2)', a: 0, b: 4 } },
      { q: T`garis $x=5$`, key: T`$2\pi\int_0^4(5-x)\sqrt x\,dx=\tfrac{416}{15}\pi$`, g: { fmt: 'num', ans: '416pi/15' }, chk: { def: '2pi(5-x)sqrt(x)', a: 0, b: 4 } },
    ] },
  ],
};
