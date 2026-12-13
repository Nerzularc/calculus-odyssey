// Modul EAS bersama Miu · Bab 6 (Matriks, Determinan, Invers, dan SPL).
// Diadaptasi dari modul persiapan EAS karya Athallah Wira Satya; penjelasan ditulis ulang dengan suara Kapiten Miu.
const T = String.raw;
const M = (rows) => T`\begin{bmatrix}${rows}\end{bmatrix}`;

export const BAB6 = {
  no: 6, id: 'b6', icon: '🧮', title: 'Matriks, Determinan, Invers, dan SPL', island: 'matriks',
  miu: 'Hampir semua soal bab ini dibongkar dengan satu kunci pas: operasi baris elementer (OBE). Determinan, invers, dan sistem persamaan semuanya bisa diselesaikan dengannya. Contoh utamanya diambil dari papan dosenmu dan sama dengan contoh di buku (Suplemen B).',
  sections: [
    {
      no: '6.1', title: 'Pengertian dan jenis matriks',
      body: [
        { t: 'p', x: T`Matriks adalah susunan bilangan menurut baris dan kolom. $A_{m\times n}$ punya $m$ baris dan $n$ kolom. Elemen $a_{ij}$ ada di **baris $i$, kolom $j$**.` },
        { t: 'inti', h: 'Jenis-jenis matriks', x: T`- **Persegi**: banyak baris $=$ banyak kolom.
- **Segitiga atas ($U$)**: di bawah diagonal nol, $a_{ij}=0$ untuk $i>j$. **Segitiga bawah ($L$)**: di atas diagonal nol, $a_{ij}=0$ untuk $i<j$.
- **Diagonal ($D$)**: selain diagonal nol. **Identitas ($I$)**: diagonal, semua diagonalnya 1.
- **Simetris**: $A^T=A$, yaitu $a_{ij}=a_{ji}$, misalnya $${M(T`1&2&4\\2&3&5\\4&5&6`)}$$
- **Simetris miring**: $A^T=-A$, yaitu $a_{ij}=-a_{ji}$; diagonalnya pasti 0, misalnya $${M(T`0&1&-2\\-1&0&3\\2&-3&0`)}$$` },
        { t: 'awas', h: 'Catatan buku', x: T`Di buku, Definisi B.1.6 dan B.1.7 menukar syarat $i<j$ dan $i>j$. Yang di papan dan di daftar ini yang benar.` },
      ],
    },
    {
      no: '6.2', title: 'Operasi matriks',
      body: [
        { t: 'inti', h: 'Inti yang perlu diingat', x: T`- **Tambah/kurang**: ordo harus sama, kerjakan per posisi.
- **Kali skalar** $kA$: semua elemen dikali $k$.
- **Kali matriks**: $A_{m\times k}\cdot B_{k\times n}=C_{m\times n}$. Dua angka tengah harus sama, angka luar menjadi ordo hasil.
- **Transpose** $A^T$: baris menjadi kolom. $(AB)^T=B^TA^T$, urutannya terbalik.
- **Trace** $\mathrm{Tr}(A)$: jumlah elemen diagonal utama, hanya untuk matriks persegi.

Umumnya $AB\ne BA$. Operasi $\dfrac AB$ **tidak ada**; gantinya invers.` },
        {
          t: 'contoh', no: '6.1', title: 'Tipe 1: perkalian matriks', q: T`Hitung $AB$ dengan $A=${M(T`1&2&0\\-1&3&4`)}$ dan $B=${M(T`2&1\\0&-3\\5&2`)}$.`,
          lines: [
            [T`Ordo $(2\times3)(3\times2)$, jadi hasilnya $2\times2$. Elemen $c_{ij}$ adalah baris $i$ dari $A$ dikali kolom $j$ dari $B$.`, ''],
            [T`c_{11}=(1)(2)+(2)(0)+(0)(5)=2`, 'baris 1, kolom 1'],
            [T`c_{12}=(1)(1)+(2)(-3)+(0)(2)=-5`, 'baris 1, kolom 2'],
            [T`c_{21}=(-1)(2)+(3)(0)+(4)(5)=18`, 'baris 2, kolom 1'],
            [T`c_{22}=(-1)(1)+(3)(-3)+(4)(2)=-2`, 'baris 2, kolom 2'],
          ],
          ans: T`$AB=${M(T`2&-5\\18&-2`)}$`,
        },
        {
          t: 'contoh', no: '6.2', title: 'Tipe 2: pecah menjadi simetris + simetris miring', src: 'Papan', q: T`Nyatakan $B=${M(T`1&2&3\\4&5&6\\7&8&9`)}$ sebagai jumlah matriks simetris dan simetris miring.`,
          lines: [
            [T`Rumusnya $B=\underbrace{\tfrac12(B+B^T)}_{\text{simetris}}+\underbrace{\tfrac12(B-B^T)}_{\text{simetris miring}}$, dengan $B^T=${M(T`1&4&7\\2&5&8\\3&6&9`)}$.`, ''],
            [T`\tfrac12(B+B^T)=\tfrac12${M(T`2&6&10\\6&10&14\\10&14&18`)}=${M(T`1&3&5\\3&5&7\\5&7&9`)}`, ''],
            [T`\tfrac12(B-B^T)=\tfrac12${M(T`0&-2&-4\\2&0&-2\\4&2&0`)}=${M(T`0&-1&-2\\1&0&-1\\2&1&0`)}`, ''],
            [T`**Cek:** jumlahkan keduanya, hasilnya kembali ke $B$. Juga $\mathrm{Tr}(B)=1+5+9=15$.`, ''],
          ],
        },
        {
          t: 'contoh', no: '6.3', title: 'Tipe 3: nilpoten dan idempoten', src: 'Papan', q: T`Periksa $A=${M(T`2&-1\\4&-2`)}$ dan $P=${M(T`2&-2\\1&-1`)}$.`,
          lines: [
            [T`A^2=${M(T`4-4&-2+2\\8-8&-4+4`)}=${M(T`0&0\\0&0`)}`, T`$A\ne O$ tetapi $A^2=O$: **nilpoten**`],
            [T`P^2=${M(T`4-2&-4+2\\2-1&-2+1`)}=${M(T`2&-2\\1&-1`)}`, T`$P^2=P$: **idempoten**`],
            [T`Di papan, idempoten ditulis $A^n=A$. Definisi yang umum adalah $A^2=A$; kalau itu benar maka $A^n=A$ untuk semua $n\ge1$.`, ''],
          ],
        },
      ],
    },
    {
      no: '6.3', title: 'Operasi baris elementer (OBE)',
      body: [
        { t: 'inti', h: 'Tiga operasi yang boleh', x: T`- Menukar dua baris: $B_i\leftrightarrow B_j$.
- Mengalikan satu baris dengan $k\ne0$: $kB_i$.
- Menambahkan kelipatan baris lain: $B_i+kB_j$ (yang berubah hanya $B_i$).` },
        { t: 'cepat', h: T`Menentukan $k$ tanpa menebak`, x: T`Untuk menolkan angka $p$ di bawah **pivot** $q$ (angka diagonal), pakai $k=-\dfrac pq$. Contoh: pivot 1, angka di bawahnya 2, maka $B_2-2B_1$. Pivot $-2$, angka di bawahnya 14, maka $k=-\dfrac{14}{-2}=7$, jadi $B_3+7B_2$.
**Urutan yang aman**: nolkan kolom 1 dulu sampai bawah, baru kolom 2. Dengan urutan ini, nol yang sudah jadi tidak akan rusak.` },
        {
          t: 'contoh', no: '6.4', title: 'Tipe 4: OBE menjadi segitiga atas', src: 'Papan', q: T`Ubah $A=${M(T`1&3&-4\\2&4&1\\-4&2&-9`)}$ menjadi matriks segitiga atas.`,
          lines: [
            [T`B_2-2B_1:\;(2,4,1)-(2,6,-8)=(0,-2,9)`, 'langkah 1: kolom 1, pivot 1'],
            [T`B_3+4B_1:\;(-4,2,-9)+(4,12,-16)=(0,14,-25)`, ''],
            [T`B_3+7B_2:\;(0,14,-25)+(0,-14,63)=(0,0,38)`, T`langkah 2: kolom 2, pivot $-2$`],
            [T`${M(T`1&3&-4\\2&4&1\\-4&2&-9`)}\to${M(T`1&3&-4\\0&-2&9\\0&14&-25`)}\to${M(T`1&3&-4\\0&-2&9\\0&0&38`)}=U`, 'langkah 3: tulis rapi'],
          ],
        },
        { t: 'inti', h: 'Istilah eselon', x: T`**Eselon baris**: angka bukan nol pertama di tiap baris adalah 1, posisinya makin ke kanan, dan baris nol ada di paling bawah. **Eselon baris tereduksi**: ditambah syarat di atas setiap angka 1 itu juga nol.` },
      ],
    },
    {
      no: '6.4', title: 'Determinan',
      body: [
        { t: 'p', x: T`Determinan adalah **satu angka** dari matriks persegi. Gunanya terutama untuk mengecek apakah matriks punya invers: $\det A\ne0$ punya, $\det A=0$ tidak punya.` },
        { t: 'inti', h: T`Cara 1: rumus $2\times2$ dan Sarrus $3\times3$`, x: T`$$\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc$$ Untuk $3\times3$, salin dua kolom pertama ke kanan. Jumlahkan tiga diagonal **turun**, kurangi tiga diagonal **naik**. Sarrus **hanya** untuk $3\times3$.` },
        {
          t: 'contoh', no: '6.5', title: 'Tipe 5: Sarrus', q: T`Hitung $\det A$ dengan $A=${M(T`1&2&3\\2&5&3\\1&0&8`)}$.`,
          lines: [
            [T`\text{turun}=(1)(5)(8)+(2)(3)(1)+(3)(2)(0)=46`, ''],
            [T`\text{naik}=(1)(5)(3)+(0)(3)(1)+(8)(2)(2)=47`, ''],
            [T`\det A=46-47=-1`, ''],
          ],
        },
        { t: 'inti', h: 'Cara 2: OBE menjadi segitiga', x: T`Determinan matriks segitiga $=$ **hasil kali diagonalnya**. Pengaruh OBE terhadap determinan:
- $B_i+kB_j$: determinan **tetap**. Ini yang paling sering dipakai.
- $B_i\leftrightarrow B_j$: determinan dikali $-1$.
- $kB_i$: determinan dikali $k$.` },
        {
          t: 'contoh', no: '6.6', title: 'Tipe 6: determinan dengan OBE', q: T`Hitung determinan $A=${M(T`1&3&-4\\2&4&1\\-4&2&-9`)}$.`,
          lines: [
            [T`Dari Contoh 6.4, hanya dengan operasi $B_i+kB_j$, $A$ menjadi $${M(T`1&3&-4\\0&-2&9\\0&0&38`)}$.`, ''],
            [T`\det A=(1)(-2)(38)=-76`, ''],
          ],
        },
        { t: 'inti', h: 'Cara 3: ekspansi kofaktor', x: T`**Minor** $M_{ij}$: determinan yang tersisa setelah baris $i$ dan kolom $j$ dicoret. **Kofaktor**: $C_{ij}=(-1)^{i+j}M_{ij}$. Tandanya seperti papan catur: $$${M(T`+&-&+\\-&+&-\\+&-&+`)}$$ Pilih satu baris atau kolom, kalikan tiap elemen dengan kofaktornya, lalu jumlahkan. Semua pilihan memberi hasil yang sama.` },
        { t: 'cepat', h: 'Pilih yang paling banyak nolnya', x: T`Elemen 0 dikali berapa pun tetap 0, jadi kofaktornya tidak perlu dihitung.` },
        {
          t: 'contoh', no: '6.7', title: 'Tipe 7: ekspansi kofaktor', q: T`Hitung lagi $\det${M(T`1&2&3\\2&5&3\\1&0&8`)}$ dengan kofaktor.`,
          lines: [
            [T`Baris 3 punya nol. Tandanya $+,-,+$.`, ''],
            [T`\det A=+1\begin{vmatrix}2&3\\5&3\end{vmatrix}-0+8\begin{vmatrix}1&2\\2&5\end{vmatrix}`, 'coret baris 3 dan kolom masing-masing'],
            [T`=1(6-15)+8(5-4)=-9+8=-1`, 'sama dengan Sarrus'],
          ],
        },
        { t: 'inti', h: 'Sifat determinan', x: T`$$\det(A^T)=\det A\qquad \det(AB)=\det A\cdot\det B\qquad \det(A^{-1})=\frac{1}{\det A}\qquad \det(kA)=k^n\det A\ (n=\text{ordo})$$ $\det A=0$ kalau ada baris/kolom yang semuanya nol, atau ada dua baris/kolom yang sebanding.` },
        {
          t: 'contoh', no: '6.8', title: 'Tipe 8: memakai sifat', q: T`$Z$ matriks $3\times3$ dengan $\det Z=-5$. Hitung $\det(3Z)$, $\det(2Z^{-1})$, dan $\det\big((2Z)^{-1}\big)$.`,
          lines: [
            [T`\det(3Z)=3^3(-5)=-135`, 'ada 3 baris, masing-masing menyumbang faktor 3'],
            [T`\det(2Z^{-1})=2^3\cdot\frac{1}{-5}=-\frac85`, ''],
            [T`\det\big((2Z)^{-1}\big)=\frac{1}{\det(2Z)}=\frac{1}{8(-5)}=-\frac{1}{40}`, ''],
          ],
        },
      ],
    },
    {
      no: '6.5', title: 'Invers matriks',
      body: [
        { t: 'p', x: T`$A^{-1}$ memenuhi $AA^{-1}=A^{-1}A=I$. Anggap saja **tombol undo**: $A$ mengubah, $A^{-1}$ mengembalikan. $A^{-1}$ **bukan** $\dfrac1A$.` },
        { t: 'inti', h: T`Invers $2\times2$`, x: T`$$A=${M(T`a&b\\c&d`)}\;\Rightarrow\;A^{-1}=\frac{1}{ad-bc}${M(T`d&-b\\-c&a`)}$$ Tukar $a$ dan $d$, negatifkan $b$ dan $c$, bagi dengan determinan.` },
        {
          t: 'contoh', no: '6.9', title: T`Tipe 9: invers $2\times2$ dan syarat invers`, q: T`(a) Dapatkan invers $${M(T`3&5\\1&2`)}$. (b) Untuk $k$ berapa $${M(T`k&2\\8&k`)}$ tidak punya invers?`,
          lines: [
            [T`\text{(a)}\;\det=6-5=1,\qquad A^{-1}=${M(T`2&-5\\-1&3`)}`, ''],
            [T`\text{(b)}\;\det=k^2-16=0\;\Rightarrow\;k=4\text{ atau }k=-4`, ''],
          ],
        },
        { t: 'inti', h: T`Invers $3\times3$ dengan OBE`, x: T`Tempelkan $I$ di kanan, lalu OBE sampai bagian kiri menjadi $I$. Bagian kanan otomatis menjadi $A^{-1}$: $(A\,|\,I)\xrightarrow{\text{OBE}}(I\,|\,A^{-1})$.
Urutan: nolkan **bawah** diagonal (kolom 1, lalu 2), jadikan diagonal 1, lalu nolkan **atas** diagonal (kolom 3, lalu 2).` },
        {
          t: 'contoh', no: '6.10', title: 'Tipe 10: invers dengan OBE', src: 'Papan dan buku', q: T`Dapatkan invers $A=${M(T`1&2&3\\2&5&3\\1&0&8`)}$.`,
          lines: [
            [T`${M(T`1&2&3&\vert&1&0&0\\2&5&3&\vert&0&1&0\\1&0&8&\vert&0&0&1`)}`, 'tempel identitas'],
            [T`\xrightarrow{B_2-2B_1,\;B_3-B_1}${M(T`1&2&3&\vert&1&0&0\\0&1&-3&\vert&-2&1&0\\0&-2&5&\vert&-1&0&1`)}`, 'bawah kolom 1 nol'],
            [T`\xrightarrow{B_3+2B_2}${M(T`1&2&3&\vert&1&0&0\\0&1&-3&\vert&-2&1&0\\0&0&-1&\vert&-5&2&1`)}`, 'bawah kolom 2 nol'],
            [T`\xrightarrow{-1\cdot B_3}${M(T`1&2&3&\vert&1&0&0\\0&1&-3&\vert&-2&1&0\\0&0&1&\vert&5&-2&-1`)}`, 'diagonal menjadi 1'],
            [T`\xrightarrow{B_1-3B_3,\;B_2+3B_3}${M(T`1&2&0&\vert&-14&6&3\\0&1&0&\vert&13&-5&-3\\0&0&1&\vert&5&-2&-1`)}`, 'atas kolom 3 nol'],
            [T`\xrightarrow{B_1-2B_2}${M(T`1&0&0&\vert&-40&16&9\\0&1&0&\vert&13&-5&-3\\0&0&1&\vert&5&-2&-1`)}`, 'atas kolom 2 nol'],
            [T`**Cek satu elemen:** baris 1 $A$ dikali kolom 1 $A^{-1}$: $-40+26+15=1$. Cocok.`, ''],
          ],
          ans: T`$A^{-1}=${M(T`-40&16&9\\13&-5&-3\\5&-2&-1`)}$`,
        },
        { t: 'inti', h: 'Invers dengan adjoin', x: T`$$A^{-1}=\frac{1}{\det A}\,\mathrm{adj}(A),\qquad \mathrm{adj}(A)=(\text{matriks kofaktor})^T$$ Untuk $2\times2$, rumus ini persis menjadi rumus tukar-negatifkan-bagi.` },
        {
          t: 'contoh', no: '6.11', title: 'Tipe 11: invers dengan adjoin', q: T`Dapatkan lagi $A^{-1}$ untuk $A=${M(T`1&2&3\\2&5&3\\1&0&8`)}$ dengan adjoin.`,
          lines: [
            [T`$\det A=-1$ (Contoh 6.5). Hitung 9 kofaktor, perhatikan tandanya.`, ''],
            [T`C_{11}=40,\ C_{12}=-13,\ C_{13}=-5,\ C_{21}=-16,\ C_{22}=5,\ C_{23}=2,\ C_{31}=-9,\ C_{32}=3,\ C_{33}=1`, T`contoh: $C_{12}=-\begin{vmatrix}2&3\\1&8\end{vmatrix}=-13$`],
            [T`\mathrm{adj}(A)=${M(T`40&-13&-5\\-16&5&2\\-9&3&1`)}^T=${M(T`40&-16&-9\\-13&5&3\\-5&2&1`)}`, 'jangan lupa ditranspose'],
            [T`A^{-1}=\frac{1}{-1}\mathrm{adj}(A)=${M(T`-40&16&9\\13&-5&-3\\5&-2&-1`)}`, 'sama dengan cara OBE'],
          ],
        },
        { t: 'cepat', h: 'OBE atau adjoin?', x: T`Banyak angka nol atau angkanya kecil: adjoin enak dipakai. Ada pivot 1 di pojok kiri atas: OBE lebih cepat. Kalau soal menyebut metodenya, ikuti soal.
Sifat yang berguna: $(AB)^{-1}=B^{-1}A^{-1}$, $(A^T)^{-1}=(A^{-1})^T$, $(kA)^{-1}=\tfrac1kA^{-1}$.` },
      ],
    },
    {
      no: '6.6', title: 'Sistem persamaan linear (SPL)',
      body: [
        { t: 'p', x: T`SPL ditulis $A\bar x=\bar b$. Contoh dari papan: $$\begin{cases}x_1+2x_2+3x_3=5\\2x_1+5x_2+3x_3=3\\x_1+8x_3=17\end{cases}\iff ${M(T`1&2&3\\2&5&3\\1&0&8`)}${M(T`x_1\\x_2\\x_3`)}=${M(T`5\\3\\17`)}$$ Variabel yang tidak muncul ditulis dengan koefisien **0**.` },
        {
          t: 'contoh', no: '6.12', title: 'Tipe 12: metode I, eliminasi Gauss', src: 'Papan', q: T`Selesaikan SPL di atas dengan eliminasi Gauss.`,
          lines: [
            [T`${M(T`1&2&3&\vert&5\\2&5&3&\vert&3\\1&0&8&\vert&17`)}\xrightarrow{B_2-2B_1,\;B_3-B_1}${M(T`1&2&3&\vert&5\\0&1&-3&\vert&-7\\0&-2&5&\vert&12`)}`, T`matriks diperluas $(A\,|\,\bar b)$`],
            [T`\xrightarrow{B_3+2B_2}${M(T`1&2&3&\vert&5\\0&1&-3&\vert&-7\\0&0&-1&\vert&-2`)}\xrightarrow{-1\cdot B_3}${M(T`1&2&3&\vert&5\\0&1&-3&\vert&-7\\0&0&1&\vert&2`)}`, 'sampai segitiga atas'],
            [T`x_3=2,\quad x_2=-7+3(2)=-1,\quad x_1=5-2(-1)-3(2)=1`, 'substitusi kembali dari bawah'],
            [T`Cek persamaan 3: $1+8(2)=17$. Cocok. Kalau OBE diteruskan sampai kiri menjadi $I$, namanya **Gauss-Jordan**, dan jawabannya langsung terbaca di kolom kanan.`, ''],
          ],
          ans: T`$x_1=1$, $x_2=-1$, $x_3=2$`,
        },
        {
          t: 'contoh', no: '6.13', title: 'Tipe 13: metode II, matriks invers', src: 'Papan', q: T`Selesaikan SPL yang sama dengan $\bar x=A^{-1}\bar b$.`,
          lines: [
            [T`${M(T`x_1\\x_2\\x_3`)}=${M(T`-40&16&9\\13&-5&-3\\5&-2&-1`)}${M(T`5\\3\\17`)}=${M(T`-200+48+153\\65-15-51\\25-6-17`)}=${M(T`1\\-1\\2`)}`, ''],
            [T`Urutannya harus $A^{-1}\bar b$, bukan $\bar bA^{-1}$. Cara ini cocok kalau $A^{-1}$ sudah diketahui dari nomor sebelumnya.`, ''],
          ],
        },
        {
          t: 'contoh', no: '6.14', title: 'Tipe 14: metode III, Cramer', src: 'buku B.4', q: T`Selesaikan SPL yang sama dengan aturan Cramer.`,
          lines: [
            [T`$x_i=\dfrac{\det A_i}{\det A}$, dengan $A_i$ adalah $A$ yang kolom ke-$i$ diganti $\bar b$. Sudah diketahui $\det A=-1$.`, ''],
            [T`\det A_1=\begin{vmatrix}5&2&3\\3&5&3\\17&0&8\end{vmatrix}=302-303=-1,\quad x_1=\frac{-1}{-1}=1`, ''],
            [T`\det A_2=\begin{vmatrix}1&5&3\\2&3&3\\1&17&8\end{vmatrix}=141-140=1,\quad x_2=\frac{1}{-1}=-1`, ''],
            [T`\det A_3=\begin{vmatrix}1&2&5\\2&5&3\\1&0&17\end{vmatrix}=91-93=-2,\quad x_3=\frac{-2}{-1}=2`, ''],
          ],
        },
        { t: 'cepat', h: 'Cramer untuk satu variabel saja', x: T`Kalau soal hanya menanyakan satu variabel, misalnya $x_3$, Cramer paling cepat: cukup dua determinan. Kalau $\det A=0$, Cramer dan invers **tidak bisa** dipakai, jadi pakai Gauss.` },
        { t: 'inti', h: 'Banyaknya penyelesaian', x: T`Lihat **baris terakhir** setelah OBE, bentuknya $(0\ 0\ p\,|\,q)$ yang berarti $pz=q$:
- $p\ne0$: **satu** penyelesaian.
- $p=0$ dan $q=0$: $0=0$ selalu benar, **banyak** penyelesaian.
- $p=0$ dan $q\ne0$: misalnya $0=3$, mustahil, **tidak ada** penyelesaian.` },
        {
          t: 'contoh', no: '6.15', title: T`Tipe 15: mencari nilai $a$`, src: 'buku B.3.8', q: T`Tentukan $a$ agar SPL $x-2y+3z=1$, $2x-3y+9z=4$, $x-3y+(a^2-4)z=1+a$ punya satu, banyak, atau tidak ada penyelesaian.`,
          lines: [
            [T`${M(T`1&-2&3&\vert&1\\2&-3&9&\vert&4\\1&-3&a^2-4&\vert&1+a`)}\xrightarrow{B_2-2B_1,\;B_3-B_1}${M(T`1&-2&3&\vert&1\\0&1&3&\vert&2\\0&-1&a^2-7&\vert&a`)}`, ''],
            [T`\xrightarrow{B_3+B_2}${M(T`1&-2&3&\vert&1\\0&1&3&\vert&2\\0&0&a^2-4&\vert&a+2`)}`, ''],
            [T`Baris terakhir: $(a-2)(a+2)z=a+2$.`, ''],
            [T`- $a\ne2$ dan $a\ne-2$: **satu** penyelesaian.
- $a=-2$: $0\cdot z=0$, **banyak** penyelesaian. Misalkan $z=t$, maka $y=2-3t$ dan $x=5-9t$.
- $a=2$: $0\cdot z=4$, **tidak ada** penyelesaian.`, ''],
            [T`**SPL homogen** ($\bar b=\bar0$) selalu punya penyelesaian $\bar x=\bar0$ (trivial). Penyelesaian lain (nontrivial) ada hanya kalau $\det A=0$.`, ''],
          ],
        },
      ],
    },
  ],
  latihan: [
    { n: 1, star: 0, q: T`Diketahui ordo $A_{3\times4}$, $B_{3\times4}$, $C_{4\times2}$, $D_{3\times2}$, $E_{4\times3}$. Mana yang bisa dihitung? Sebutkan ordo hasilnya.`, parts: [
      { q: '$BA$', key: T`tidak bisa ($4\ne3$)` },
      { q: '$AC+D$', key: T`bisa, $3\times2$` },
      { q: '$AE+B$', key: T`tidak bisa ($AE$ berordo $3\times3$, $B$ berordo $3\times4$)` },
      { q: '$E(A+B)$', key: T`bisa, $4\times4$` },
    ] },
    { n: 2, star: 0, q: T`Diberikan $A=${M(T`2&1\\0&3`)}$ dan $B=${M(T`1&-1\\4&2`)}$. Hitung:`, parts: [
      { q: '$AB$', key: T`$${M(T`6&0\\12&6`)}$` },
      { q: '$BA$', key: T`$${M(T`2&-2\\8&10`)}$` },
      { q: '$(A+B)^T$', key: T`$${M(T`3&4\\0&5`)}$` },
      { q: T`$\mathrm{Tr}(AB)$`, key: '$12$', g: { fmt: 'num', ans: 12 } },
    ] },
    { n: 3, star: 0, q: T`Dapatkan $a,b,c,d$ jika $${M(T`a-b&b+c\\3d+c&2a-4d`)}=${M(T`16&2\\14&12`)}$.`, key: T`$a=10$, $b=-6$, $c=8$, $d=2$. (Dari $a=b+16$, $c=2-b$, $d=\tfrac{12+b}{3}$, masukkan ke $2a-4d=12$.)`, parts: [
      { q: '$a=$', key: '$10$', g: { fmt: 'num', ans: 10 } },
      { q: '$b=$', key: '$-6$', g: { fmt: 'num', ans: -6 } },
      { q: '$c=$', key: '$8$', g: { fmt: 'num', ans: 8 } },
      { q: '$d=$', key: '$2$', g: { fmt: 'num', ans: 2 } },
    ] },
    { n: 4, star: 0, q: T`Nyatakan $${M(T`2&3\\7&4`)}$ sebagai jumlah matriks simetris dan simetris miring.`, key: T`$${M(T`2&5\\5&4`)}+${M(T`0&-2\\2&0`)}$` },
    { n: 5, star: 0, q: 'Hitung determinan:', parts: [
      { q: T`$\begin{vmatrix}3&5\\-2&4\end{vmatrix}$`, key: '$22$', g: { fmt: 'num', ans: 22 } },
      { q: T`$\begin{vmatrix}3&5&0\\0&1&-3\\-2&4&6\end{vmatrix}$`, key: T`$(18+30+0)-(0-36+0)=84$`, g: { fmt: 'num', ans: 84 } },
      { q: T`$\begin{vmatrix}1&3&4\\2&0&1\\0&1&4\end{vmatrix}$`, key: T`ekspansi baris 2: $-2(12-4)-1(1-0)=-17$`, g: { fmt: 'num', ans: -17 } },
    ] },
    { n: 6, star: 0, q: T`Dapatkan invers $${M(T`-1&-2\\3&5`)}$, lalu cek dengan mengalikannya kembali.`, key: T`$\det=-5+6=1$, inversnya $${M(T`5&2\\-3&-1`)}$` },
    { n: 7, star: 1, q: T`Hitung determinan $${M(T`1&3&5\\2&7&8\\2&9&6`)}$ dengan OBE.`, key: T`$B_2-2B_1$ dan $B_3-2B_1$, lalu $B_3-3B_2$: $${M(T`1&3&5\\0&1&-2\\0&0&2`)}$, jadi $\det=2$.`, g: { fmt: 'num', ans: 2 } },
    { n: 8, star: 1, q: T`$A$ dan $B$ berordo 3 dengan $\det A=4$ dan $\det B=-2$. Hitung:`, parts: [
      { q: T`$\det(AB)$`, key: '$-8$', g: { fmt: 'num', ans: -8 } },
      { q: T`$\det(2A)$`, key: T`$8\cdot4=32$`, g: { fmt: 'num', ans: 32 } },
      { q: T`$\det(A^{-1}B^T)$`, key: T`$\tfrac14\cdot(-2)=-\tfrac12$`, g: { fmt: 'num', ans: -0.5 } },
    ] },
    { n: 9, star: 1, q: T`Dapatkan invers $${M(T`1&0&1\\0&1&1\\1&1&0`)}$ dengan OBE.`, key: T`$\tfrac12${M(T`1&-1&1\\-1&1&1\\1&1&-1`)}$. Urutan OBE: $B_3-B_1$, $B_3-B_2$, $-\tfrac12B_3$, lalu $B_1-B_3$ dan $B_2-B_3$.` },
    { n: 10, star: 1, q: T`Dapatkan invers $${M(T`1&3&4\\0&-1&2\\3&1&5`)}$ dengan adjoin.`, key: T`Ekspansi kolom 1: $\det A=1(-5-2)+3\big(6-(-4)\big)=23$. $A^{-1}=\tfrac{1}{23}${M(T`-7&-11&10\\6&-7&-2\\3&8&-1`)}$.
(Buku menulis $\det A=-1$ karena menghitung $6-4$, bukan $6-(-4)$. Dicek, $AA^{-1}=I$ hanya terpenuhi dengan 23.)`, parts: [{ q: T`$\det A=$`, key: '$23$', g: { fmt: 'num', ans: 23 } }] },
    { n: 11, star: 1, q: T`Selesaikan dengan eliminasi Gauss: $x+y+2z=9$, $2x+4y-3z=1$, $3x+6y-5z=0$.`, key: T`$x=1$, $y=2$, $z=3$. Bentuk akhirnya $${M(T`1&1&2&\vert&9\\0&2&-7&\vert&-17\\0&0&-\frac12&\vert&-\frac32`)}$ setelah $B_2-2B_1$, $B_3-3B_1$, $B_3-\tfrac32B_2$.`, parts: [
      { q: '$x=$', key: '$1$', g: { fmt: 'num', ans: 1 } }, { q: '$y=$', key: '$2$', g: { fmt: 'num', ans: 2 } }, { q: '$z=$', key: '$3$', g: { fmt: 'num', ans: 3 } },
    ] },
    { n: 12, star: 1, q: T`Pakai $A^{-1}$ dari Contoh 6.10 untuk menyelesaikan $x_1+2x_2+3x_3=1$, $2x_1+5x_2+3x_3=1$, $x_1+8x_3=1$.`, key: T`$${M(T`-40+16+9\\13-5-3\\5-2-1`)}=${M(T`-15\\5\\2`)}$`, parts: [
      { q: '$x_1=$', key: '$-15$', g: { fmt: 'num', ans: -15 } }, { q: '$x_2=$', key: '$5$', g: { fmt: 'num', ans: 5 } }, { q: '$x_3=$', key: '$2$', g: { fmt: 'num', ans: 2 } },
    ] },
    { n: 13, star: 2, q: T`Selesaikan dengan aturan Cramer: $x_1+2x_2+3x_3=1$, $2x_1+5x_2+3x_3=2$, $x_1+8x_3=3$.`, key: T`$\det A=-1$, $\det A_1=-19$, $\det A_2=6$, $\det A_3=2$. Jadi $x_1=19$, $x_2=-6$, $x_3=-2$.`, parts: [
      { q: '$x_1=$', key: '$19$', g: { fmt: 'num', ans: 19 } }, { q: '$x_2=$', key: '$-6$', g: { fmt: 'num', ans: -6 } }, { q: '$x_3=$', key: '$-2$', g: { fmt: 'num', ans: -2 } },
    ] },
    { n: 14, star: 2, q: T`Tentukan $a$ agar SPL $x+2y-3z=4$, $3x-y+5z=2$, $4x+y+(a^2-14)z=a+2$ punya satu, banyak, atau tidak ada penyelesaian.`, key: T`Baris terakhir $(a^2-16)z=a-4$. Satu: $a\ne\pm4$. Banyak: $a=4$. Tidak ada: $a=-4$.`, parts: [
      { q: T`Nilai $a$ agar **banyak** penyelesaian:`, key: '$a=4$', g: { fmt: 'num', ans: 4 } },
      { q: T`Nilai $a$ agar **tidak ada** penyelesaian:`, key: '$a=-4$', g: { fmt: 'num', ans: -4 } },
    ] },
    { n: 15, star: 2, q: T`Diketahui $A=${M(T`2&1\\-4&3`)}$ memenuhi $A^2=pA+qI$. Dapatkan $p+q$.`, key: T`$A^2=${M(T`0&5\\-20&5`)}$. Dari elemen (1,2): $5=p$. Dari elemen (1,1): $0=2p+q$, $q=-10$. Jadi $p+q=-5$.
Cara cepat untuk $2\times2$: $p=\mathrm{Tr}(A)$ dan $q=-\det A$.`, g: { fmt: 'num', ans: -5 } },
  ],
};
