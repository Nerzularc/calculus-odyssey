// Topik & pelajaran (6 tahap) untuk Pulau 5–8.
const r = String.raw;

export const TOPICS_B = [
  // ===================== PULAU 5: EKSTREM =====================
  {
    id: 'mono', week: 10, island: 'ekstrem', name: 'Naik, Turun & Kecekungan', rps: '5.2', prereq: ['rules'], lab: 'analysis',
    objective: 'Menentukan interval naik/turun dari tanda f′ dan kecekungan serta titik belok dari tanda f″.',
    lesson: {
      discover: {
        what: r`$f'>0$ ⇒ $f$ **naik**; $f'<0$ ⇒ $f$ **turun**. $f''>0$ ⇒ cekung ke atas (seperti mangkuk); $f''<0$ ⇒ cekung ke bawah. Titik belok: kecekungan berganti.`,
        why: r`Turunan adalah gradien. Gradien positif berarti grafik menanjak. Dengan membaca tanda, kita tahu bentuk grafik tanpa menggambar ribuan titik.`,
        problem: r`Membuat sketsa dan memahami perilaku fungsi dari rumus.`,
        where: r`Ekstrem relatif, optimisasi, sketsa grafik di ujian.`,
        connect: r`Uji tanda dari Pulau Fondasi diterapkan pada $f'$ dan $f''$.`,
        analogy: r`$f'$ adalah kompas pendaki (naik atau turun), $f''$ adalah rasa di kaki: apakah lereng makin landai atau makin curam.`,
      },
      labNote: 'Gerakkan kursor x: tanda f′ mewarnai daerah naik/turun, tanda f″ mewarnai kecekungan. Temukan titik di mana f″ berganti tanda.',
      example: {
        problem: r`$f(x)=x^3-3x^2-9x+1$: interval naik/turun dan kecekungan.`,
        steps: [
          ['Metode', r`$f'(x)=3x^2-6x-9=3(x-3)(x+1)$.`, 'Faktorkan untuk mencari pembuat nol.'],
          ['Substitusi', r`Uji tanda: $x<-1$: $+$; $-1<x<3$: $-$; $x>3$: $+$.`, 'Satu titik uji per selang.'],
          ['Hasil', r`Naik pada $(-\infty,-1)$ dan $(3,\infty)$; turun pada $(-1,3)$.`, 'Tanda f′ → arah grafik.'],
          ['Aljabar', r`$f''(x)=6x-6$: cekung bawah untuk $x<1$, cekung atas untuk $x>1$.`, 'Tanda f″ → kecekungan.'],
          ['Interpretasi', r`Titik belok di $x=1$, tepat di tengah dua titik kritis.`, 'Untuk polinom kubik, titik belok selalu di tengah kedua ekstremnya.'],
        ],
      },
      guided: {
        problem: r`$f(x)=x^3-3x^2$`,
        steps: [
          { prompt: r`$f''(x)=$`, fmt: 'expr', ans: '6x-6', hint: r`$f'(x)=3x^2-6x$.`, why: 'Turunan kedua mengukur perubahan gradien.' },
          { prompt: 'f cekung ke atas pada…', fmt: 'mc', choices: [r`$x>1$`, r`$x<1$`, r`$x>2$`], ans: 0, hint: 'Kapan 6x − 6 > 0?', why: 'f″ > 0 ⇒ cekung ke atas.' },
        ],
      },
    },
  },
  {
    id: 'extrema', week: 10, island: 'ekstrem', name: 'Ekstrem Relatif (Uji I & II)', rps: '5.3', prereq: ['mono'], lab: 'analysis',
    objective: 'Menemukan titik kritis dan mengklasifikasikannya dengan uji turunan pertama dan kedua.',
    lesson: {
      discover: {
        what: r`Titik kritis: $f'(c)=0$ atau $f'(c)$ tidak ada. **Uji I**: $f'$ berganti $+\to-$ ⇒ maksimum relatif; $-\to+$ ⇒ minimum relatif. **Uji II**: $f''(c)<0$ ⇒ maks; $f''(c)>0$ ⇒ min; $f''(c)=0$ ⇒ uji gagal.`,
        why: r`Puncak dan lembah adalah tempat garis singgung mendatar (atau patah). Mengetahui klasifikasinya menghindari salah sebut maks/min.`,
        problem: r`Menemukan dan memastikan jenis titik ekstrem.`,
        where: r`Optimisasi, sketsa grafik, soal ETS/EAS.`,
        connect: r`Langsung memakai tanda $f'$ dan $f''$ dari topik sebelumnya.`,
        analogy: r`Di puncak gunung kamu berhenti menanjak lalu mulai menurun: gradien berganti dari positif ke negatif.`,
      },
      labNote: 'Lihat titik merah (maks) dan biru (min). Pilih x⁴: f″(0) = 0 tetapi tetap minimum, jadi uji II gagal dan uji I yang menentukan.',
      example: {
        problem: r`Klasifikasikan titik kritis $f(x)=x^3-12x$.`,
        steps: [
          ['Metode', r`$f'(x)=3x^2-12=0 \Rightarrow x=\pm2$.`, 'Titik kritis.'],
          ['Konsep', r`$f''(x)=6x$.`, 'Uji II lebih cepat jika f″ mudah dihitung.'],
          ['Substitusi', r`$f''(2)=12>0$ ⇒ min; $f''(-2)=-12<0$ ⇒ maks.`, 'Tanda f″ menentukan.'],
          ['Hasil', r`Maks relatif $f(-2)=16$, min relatif $f(2)=-16$.`, 'Sebut x dan nilai f-nya.'],
          ['Verifikasi', r`Uji I: $f'(-3)=15>0$, $f'(0)=-12<0$ ⇒ $+\to-$ di $x=-2$ ✓.`, 'Dua uji sepakat.'],
        ],
      },
      guided: {
        problem: r`$f(x)=x+\dfrac4x$, $x>0$`,
        steps: [
          { prompt: r`$f'(x)=$`, fmt: 'expr', ans: '1-4/x^2', dom: [0.5, 4], hint: r`$\frac4x=4x^{-1}$.`, why: 'Turunkan dulu.' },
          { prompt: 'Titik kritis (x > 0): x =', fmt: 'num', ans: 2, wrong: [[-2, 'Domain soal x > 0, jadi −2 ditolak.']], hint: 'x² = 4.', why: 'f′ = 0.' },
          { prompt: 'Jenis titik kritis tersebut:', fmt: 'mc', choices: ['Minimum relatif', 'Maksimum relatif', 'Titik belok'], ans: 0, hint: r`$f''(x)=\frac{8}{x^3}>0$.`, why: 'Uji turunan kedua.' },
        ],
      },
    },
  },
  {
    id: 'optim', week: 10, island: 'ekstrem', name: 'Maks/Min Mutlak & Optimisasi', rps: '5.5', prereq: ['extrema'], lab: 'analysis',
    objective: 'Mencari nilai ekstrem mutlak pada selang tertutup dan menyelesaikan masalah optimisasi.',
    lesson: {
      discover: {
        what: r`Pada $[a,b]$, fungsi kontinu pasti punya maks dan min mutlak. Kandidatnya: titik kritis di dalam selang **dan** kedua ujung. Bandingkan semua nilai $f$.`,
        why: r`Di dunia nyata kita ingin biaya terkecil, volume terbesar, waktu tercepat, selalu dengan batasan.`,
        problem: r`Menerjemahkan cerita menjadi fungsi satu variabel lalu mencari nilai terbaiknya.`,
        where: r`Desain kemasan, rekayasa, ekonomi, soal cerita ujian.`,
        connect: r`Memakai titik kritis (topik sebelumnya) ditambah pemeriksaan ujung selang.`,
        analogy: r`Mencari titik tertinggi di sebuah pulau: periksa puncak-puncak di tengah, tetapi jangan lupa tebing di tepi pantai yang mungkin lebih tinggi.`,
      },
      labNote: 'Pilih fungsi dan perhatikan nilai di ujung selang: kadang maksimum mutlak ada di tepi, bukan di titik kritis.',
      example: {
        problem: r`Kotak tanpa tutup dari karton $12\times12$ dengan memotong persegi $x$ di tiap sudut. Volume maksimum?`,
        steps: [
          ['Diketahui', r`Alas $(12-2x)\times(12-2x)$, tinggi $x$, dengan $0<x<6$.`, 'Gambar dulu, lalu batasi domain.'],
          ['Ditanya', r`Maksimumkan $V(x)=x(12-2x)^2$.`, 'Satu variabel.'],
          ['Metode', r`$V'(x)=(12-2x)^2-4x(12-2x)=(12-2x)(12-6x)$.`, 'Aturan hasil kali + rantai, lalu faktorkan.'],
          ['Aljabar', r`$V'=0 \Rightarrow x=2$ (karena $x=6$ di luar domain terbuka).`, 'Pilih yang sah.'],
          ['Hasil', r`$V(2)=2\cdot8^2=128$ satuan kubik.`, 'Volume maksimum.'],
          ['Verifikasi', r`$V'(1)=10\cdot6>0$, $V'(3)=6\cdot(-6)<0$ ⇒ maks ✓.`, 'Uji I.'],
          ['Interpretasi', r`Memotong 2 satuan menghasilkan kotak $8\times8\times2$.`, 'Jawab dalam konteks.'],
        ],
      },
      guided: {
        problem: r`Maks/min mutlak $f(x)=x^2-4x+3$ pada $[0,5]$.`,
        steps: [
          { prompt: 'Titik kritis di dalam selang: x =', fmt: 'num', ans: 2, hint: 'f′(x) = 2x − 4.', why: 'Kandidat interior.' },
          { prompt: 'Nilai maksimum mutlak =', fmt: 'num', ans: 8, wrong: [[3, 'Kamu belum memeriksa ujung kanan x = 5.'], [-1, 'Itu nilai minimum (di titik kritis).']], hint: 'Bandingkan f(0), f(2), f(5).', why: 'Ujung selang adalah kandidat.' },
        ],
      },
    },
  },
  // ===================== PULAU 6: INTEGRAL =====================
  {
    id: 'antider', week: 11, island: 'integral', name: 'Anti-turunan & Integral Tak Tentu', rps: '6.1', prereq: ['rules'], lab: 'riemann',
    objective: 'Menentukan anti-turunan polinomial, akar, dan trigonometri beserta konstanta C.',
    lesson: {
      discover: {
        what: r`$F$ anti-turunan $f$ jika $F'=f$. Ditulis $\int f(x)\,dx=F(x)+C$. Aturan pangkat: $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ ($n\ne-1$); $\int\cos x\,dx=\sin x+C$; $\int\sin x\,dx=-\cos x+C$.`,
        why: r`Jika kita tahu laju (kecepatan), kita ingin kembali ke besaran asli (posisi).`,
        problem: r`Membalik turunan. $+C$ muncul karena konstanta hilang saat diturunkan.`,
        where: r`Integral tentu (TFK), luas, volume, fisika gerak.`,
        connect: r`Setiap aturan turunan dibaca dari kanan ke kiri.`,
        analogy: r`Turunan adalah merekam kecepatan dari jejak kapal; anti-turunan adalah merekonstruksi jejak dari catatan kecepatan. Titik awalnya (C) perlu informasi tambahan.`,
      },
      labNote: 'Di lab Riemann, luas dari 0 sampai x bertambah dengan laju f(x): itulah anti-turunan.',
      example: {
        problem: r`$\int\left(\sqrt x+\dfrac{1}{x^2}\right)dx$`,
        steps: [
          ['Metode', r`Tulis sebagai pangkat: $x^{1/2}+x^{-2}$.`, 'Aturan pangkat butuh bentuk xⁿ.'],
          ['Aljabar', r`$\frac{x^{3/2}}{3/2}+\frac{x^{-1}}{-1}$.`, 'Naikkan pangkat, bagi pangkat baru.'],
          ['Hasil', r`$\frac23x^{3/2}-\frac1x+C$.`, 'Jangan lupa C.'],
          ['Verifikasi', r`Turunkan: $x^{1/2}+x^{-2}$ ✓.`, 'Cara mengecek integral: turunkan hasilnya.'],
        ],
      },
      guided: {
        problem: r`$\int(6x^2-4x+3)\,dx$`,
        steps: [
          { prompt: r`$\int6x^2\,dx=$ (tanpa C)`, fmt: 'expr', ans: '2x^3', hint: '6 · x³/3.', why: 'Aturan pangkat dengan konstanta.' },
          { prompt: r`Hasil lengkap $\int(6x^2-4x+3)\,dx=$`, fmt: 'expr', ans: '2x^3-2x^2+3x', constant: true, hint: 'Integralkan suku demi suku, tambahkan C.', why: 'Integral bersifat linear.' },
        ],
      },
    },
  },
  {
    id: 'subst', week: 11, island: 'integral', name: 'Integrasi dengan Substitusi', rps: '6.2', prereq: ['antider', 'chain'], lab: 'riemann',
    objective: 'Memilih u yang tepat dan mengintegralkan dengan substitusi.',
    lesson: {
      discover: {
        what: r`Jika integran berbentuk $f(g(x))\,g'(x)$, misalkan $u=g(x)$, $du=g'(x)\,dx$, sehingga $\int f(g(x))g'(x)\,dx=\int f(u)\,du$.`,
        why: r`Ini aturan rantai yang dibalik. Integran hasil aturan rantai selalu memuat "jejak" turunan fungsi dalam.`,
        problem: r`Mengintegralkan komposisi.`,
        where: r`Integral tentu dengan substitusi, volume, panjang busur.`,
        connect: r`Aturan rantai (Kerajaan Turunan) + anti-turunan.`,
        analogy: r`Seperti mengganti peta rumit dengan peta sederhana (koordinat $u$), berlayar di sana, lalu kembali ke koordinat $x$.`,
      },
      labNote: 'Kunci memilih u: cari fungsi dalam yang turunannya (kurang lebih) ikut muncul di integran.',
      example: {
        problem: r`$\int x\cos(x^2)\,dx$`,
        steps: [
          ['Konsep', r`Ada $\cos(x^2)$ dan faktor $x$, yang sebanding dengan turunan $x^2$.`, 'Pola f(g(x))·g′(x).'],
          ['Metode', r`$u=x^2$, $du=2x\,dx \Rightarrow x\,dx=\frac12du$.`, 'Sesuaikan konstanta.'],
          ['Substitusi', r`$\frac12\int\cos u\,du=\frac12\sin u+C$.`, 'Integral sederhana.'],
          ['Hasil', r`$\frac12\sin(x^2)+C$.`, 'Kembali ke x.'],
          ['Verifikasi', r`$\frac{d}{dx}\frac12\sin(x^2)=\frac12\cos(x^2)\cdot2x=x\cos(x^2)$ ✓.`, 'Faktor ½ menetralkan 2 dari rantai.'],
        ],
      },
      guided: {
        problem: r`$\int2x(x^2+1)^4\,dx$`,
        steps: [
          { prompt: r`Pilihan $u$ yang tepat:`, fmt: 'mc', choices: [r`$u=x^2+1$`, r`$u=2x$`, r`$u=(x^2+1)^4$`], ans: 0, hint: 'Fungsi dalam yang turunannya ada di integran.', why: 'Langkah memilih u.' },
          { prompt: r`Integral menjadi $\int u^4\,du=$ (dalam u, tanpa C)`, fmt: 'expr', ans: 'u^5/5', vars: ['u'], hint: 'Aturan pangkat.', why: 'du = 2x dx tepat ada.' },
          { prompt: r`Hasil akhir dalam $x$:`, fmt: 'expr', ans: '(x^2+1)^5/5', constant: true, hint: 'Ganti u kembali.', why: 'Jawaban harus dalam variabel awal.' },
        ],
      },
    },
  },
  {
    id: 'riemann', week: 11, island: 'integral', name: 'Luas sebagai Limit (Riemann)', rps: '6.3', prereq: ['antider'], lab: 'riemann',
    objective: 'Menghitung jumlah Riemann dan memahami integral tentu sebagai limitnya.',
    lesson: {
      discover: {
        what: r`Bagi $[a,b]$ menjadi $n$ bagian selebar $\Delta x=\frac{b-a}{n}$. Jumlah Riemann $\sum f(x_i^*)\Delta x$ mendekati luas. $\int_a^bf(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^nf(x_i^*)\Delta x$.`,
        why: r`Luas daerah melengkung tidak bisa dihitung dengan rumus persegi panjang; tetapi banyak persegi panjang tipis bisa.`,
        problem: r`Mendefinisikan luas secara tepat sebagai limit.`,
        where: r`Definisi integral tentu, metode cakram (jumlah cakram), panjang busur (jumlah ruas).`,
        connect: r`Limit (Pulau 3) bertemu penjumlahan.`,
        analogy: r`Mengisi teluk dengan perahu-perahu persegi: makin kecil perahunya, makin rapat dan makin pas mengikuti garis pantai.`,
      },
      labNote: 'Naikkan n dan bandingkan aproksimasi kiri, kanan, tengah dengan nilai eksak. Untuk fungsi naik, kiri selalu di bawah.',
      example: {
        problem: r`Jumlah Riemann kiri $f(x)=x^2$ pada $[0,2]$, $n=4$.`,
        steps: [
          ['Diketahui', r`$\Delta x=\frac{2-0}{4}=0.5$; titik kiri $0,\,0.5,\,1,\,1.5$.`, 'Titik kiri setiap subselang.'],
          ['Substitusi', r`$f$: $0,\,0.25,\,1,\,2.25$.`, 'Tinggi tiap persegi panjang.'],
          ['Hasil', r`$L_4=0.5(0+0.25+1+2.25)=1.75$.`, 'Jumlahkan tinggi × lebar.'],
          ['Interpretasi', r`Nilai eksak $\frac83\approx2.667$. $L_4$ terlalu kecil karena $f$ naik.`, 'Arah kesalahan bisa diprediksi.'],
        ],
      },
      guided: {
        problem: r`Jumlah Riemann **kanan** untuk $f(x)=x^2$ pada $[0,2]$, $n=4$.`,
        steps: [
          { prompt: 'Titik kanan subselang terakhir adalah x =', fmt: 'num', ans: 2, hint: 'Subselang terakhir [1.5, 2].', why: 'Ujung kanan dipakai.' },
          { prompt: r`$R_4=$`, fmt: 'num', ans: 3.75, hint: '0.5·(0.25 + 1 + 2.25 + 4).', why: 'Untuk f naik, R ≥ luas eksak.' },
        ],
      },
    },
  },
  {
    id: 'ftc', week: 13, island: 'integral', name: 'Integral Tentu & TFK', rps: '6.4–6.6', prereq: ['riemann', 'subst'], lab: 'riemann',
    objective: 'Mengevaluasi integral tentu dengan TFK, menurunkan fungsi integral, dan substitusi dengan batas baru.',
    lesson: {
      discover: {
        what: r`**TFK I**: $\frac{d}{dx}\int_a^xf(t)\,dt=f(x)$. **Evaluasi**: $\int_a^bf(x)\,dx=F(b)-F(a)$ untuk anti-turunan $F$. Dengan substitusi pada integral tentu, **batas ikut diubah** ke nilai $u$.`,
        why: r`Limit jumlah Riemann sulit dihitung langsung. TFK menghubungkan luas dengan anti-turunan, sehingga luas cukup dihitung dari dua nilai $F$.`,
        problem: r`Menghitung integral tentu dengan cepat dan tepat.`,
        where: r`Luas antara kurva, volume, panjang busur, luas permukaan.`,
        connect: r`Penyatuan turunan (Pulau 4) dan integral (Riemann).`,
        analogy: r`Untuk tahu total jarak yang ditempuh, cukup lihat odometer di awal dan di akhir; tidak perlu menjumlahkan setiap detik.`,
      },
      labNote: 'Perhatikan bahwa daerah di bawah sumbu-x dihitung negatif (luas bertanda).',
      example: {
        problem: r`$\displaystyle\int_0^1x(x^2+1)^3\,dx$`,
        steps: [
          ['Metode', r`$u=x^2+1$, $du=2x\,dx$.`, 'Substitusi.'],
          ['Konsep', r`Batas baru: $x=0\to u=1$; $x=1\to u=2$.`, 'Batas harus mengikuti variabel baru.'],
          ['Substitusi', r`$\frac12\int_1^2u^3\,du=\frac12\left[\frac{u^4}{4}\right]_1^2$.`, 'Sekarang semua dalam u.'],
          ['Hasil', r`$\frac12\cdot\frac{16-1}{4}=\frac{15}{8}$.`, 'Evaluasi F(b) − F(a).'],
          ['Verifikasi', r`Jika batas tidak diubah, hasilnya keliru menjadi $\frac18$.`, 'Kesalahan klasik.'],
        ],
      },
      guided: {
        problem: r`$\frac{d}{dx}\displaystyle\int_0^{x^2}\cos t\,dt$`,
        steps: [
          { prompt: r`Tulis $G(u)=\int_0^u\cos t\,dt$. Menurut TFK I, $G'(u)=$`, fmt: 'expr', ans: 'cos(u)', vars: ['u'], hint: 'TFK I.', why: 'Turunan fungsi integral.' },
          { prompt: r`Dengan aturan rantai ($u=x^2$), turunannya =`, fmt: 'expr', ans: '2x cos(x^2)', wrong: [['cos(x^2)', 'Batas atas x² adalah fungsi dalam; kalikan dengan turunannya 2x.']], hint: "G′(u) · u′.", why: 'TFK + aturan rantai.' },
        ],
      },
    },
  },
  // ===================== PULAU 7: BENDA PUTAR =====================
  {
    id: 'between', week: 14, island: 'putar', name: 'Luas antara Dua Kurva', rps: 'Pekan 14', prereq: ['ftc'], lab: 'between',
    objective: 'Menentukan titik potong, kurva atas/bawah, dan luas daerah antara dua kurva.',
    lesson: {
      discover: {
        what: r`Luas antara $y=f(x)$ (atas) dan $y=g(x)$ (bawah) pada $[a,b]$: $A=\int_a^b[f(x)-g(x)]\,dx$. Jika kurva bersilangan, pecah di titik potong (atau pakai $|f-g|$).`,
        why: r`Integral $\int f$ adalah luas bertanda di atas sumbu. Untuk luas di antara dua kurva, kurangkan tinggi bawah dari tinggi atas.`,
        problem: r`Menghitung luas daerah yang dibatasi dua kurva.`,
        where: r`Langkah pertama sebelum benda putar: daerah inilah yang nanti diputar.`,
        connect: r`Integral tentu (Teluk Integral).`,
        analogy: r`Seperti menghitung luas pita di antara dua garis pantai: ukur lebar di setiap titik, lalu jumlahkan.`,
      },
      labNote: 'Geser x: tinggi persegi panjang representatif adalah atas − bawah. Perhatikan titik potong menjadi batas integral.',
      example: {
        problem: r`Luas antara $y=4-x^2$ dan $y=x+2$.`,
        steps: [
          ['Metode', r`Titik potong: $4-x^2=x+2 \Rightarrow x^2+x-2=0 \Rightarrow x=-2,\,1$.`, 'Batas integral dari titik potong.'],
          ['Konsep', r`Di $x=0$: $4>2$, jadi parabola di atas.`, 'Uji satu titik untuk tahu atas/bawah.'],
          ['Substitusi', r`$\int_{-2}^1\big[(4-x^2)-(x+2)\big]dx=\int_{-2}^1(2-x-x^2)\,dx$.`, 'Atas − bawah.'],
          ['Hasil', r`$\left[2x-\frac{x^2}2-\frac{x^3}3\right]_{-2}^1=\frac76+\frac{10}3=\frac92$.`, 'Evaluasi TFK.'],
        ],
      },
      guided: {
        problem: r`Daerah antara $y=x$ dan $y=x^2$.`,
        steps: [
          { prompt: 'Titik-titik potong (x):', fmt: 'list', ans: [0, 1], hint: 'x = x² ⇒ x(x − 1) = 0.', why: 'Batas integral.' },
          { prompt: 'Kurva atas pada (0, 1) adalah…', fmt: 'mc', choices: [r`$y=x$`, r`$y=x^2$`], ans: 0, hint: 'Coba x = 0.5.', why: 'Menentukan urutan pengurangan.' },
          { prompt: 'Luasnya =', fmt: 'num', ans: '1/6', hint: '∫₀¹ (x − x²) dx.', why: '1/2 − 1/3.' },
        ],
      },
    },
  },
  {
    id: 'disk', week: 14, island: 'putar', name: 'Volume Benda Putar: Cakram & Cincin', rps: 'Pekan 14', prereq: ['between', 'conic'], lab: 'disk',
    objective: 'Membangun integral volume metode cakram/cincin terhadap sumbu-x dan sumbu-y dari irisan.',
    lesson: {
      discover: {
        what: r`Putar daerah di bawah $y=f(x)$ pada $[a,b]$ mengelilingi sumbu-$x$. Iris tegak lurus sumbu: setiap irisan adalah **cakram** berjari-jari $R=f(x)$ dan tebal $\Delta x$, volumenya $\pi[f(x)]^2\Delta x$. Jumlahkan dan ambil limit: $$V=\int_a^b\pi[f(x)]^2\,dx.$$ Jika daerah tidak menempel sumbu, irisan berlubang (**cincin/washer**): $V=\int_a^b\pi\big(R^2-r^2\big)\,dx$.`,
        why: r`Benda melengkung tidak punya rumus volume sederhana, tetapi setiap irisan tipisnya adalah silinder pendek yang volumenya mudah: luas lingkaran × tebal.`,
        problem: r`Menghitung volume tong, kerucut, mangkuk, dan bentuk rotasi lainnya.`,
        where: r`Teknik (tangki, poros), desain produk, soal Pekan 14 dan EAS.`,
        connect: r`Luas lingkaran $\pi r^2$ (Fondasi) + jumlah Riemann + integral tentu.`,
        analogy: r`Seperti memotong mentimun menjadi irisan tipis: volume mentimun = jumlah volume semua irisan.`,
      },
      labNote: 'Mainkan sapuan rotasi 0°→360°, lalu tampilkan cakram. Naikkan jumlah cakram: jumlah volumenya mendekati nilai integral. Coba mode cincin dan sumbu-y.',
      example: {
        problem: r`Daerah $y=x^2$, $y=4$, $x=0$ (kuadran I) diputar mengelilingi **sumbu-$y$**.`,
        steps: [
          ['Diketahui', r`Daerah antara sumbu-$y$ dan kurva, $0\le y\le4$.`, 'Sketsa dulu.'],
          ['Ditanya', r`Volume benda putar terhadap sumbu-$y$.`, 'Sumbu menentukan arah irisan.'],
          ['Konsep', r`Irisan tegak lurus sumbu-$y$ adalah cakram mendatar dengan tebal $\Delta y$.`, 'Integrasi terhadap y.'],
          ['Metode', r`Jari-jari = jarak kurva ke sumbu-$y$ = $x=\sqrt y$.`, 'Tulis x sebagai fungsi y.'],
          ['Substitusi', r`$V=\int_0^4\pi(\sqrt y)^2\,dy=\pi\int_0^4y\,dy$.`, 'Luas cakram = π R².'],
          ['Hasil', r`$\pi\left[\frac{y^2}{2}\right]_0^4=8\pi$.`, 'Evaluasi.'],
          ['Verifikasi', r`Silinder pembatas berjari-jari 2, tinggi 4 bervolume $16\pi$; mangkuk ini tepat separuhnya ✓ (masuk akal).`, 'Cek kewajaran.'],
          ['Interpretasi', r`$8\pi\approx25{,}13$ satuan kubik.`, 'Jawaban dengan satuan.'],
        ],
      },
      guided: {
        problem: r`Daerah di bawah $y=\sqrt x$ pada $[0,4]$ diputar mengelilingi sumbu-$x$.`,
        steps: [
          { prompt: 'Jari-jari cakram di posisi x adalah…', fmt: 'mc', choices: [r`$\sqrt x$`, r`$2\sqrt x$`, r`$x$`, r`$4-\sqrt x$`], ans: 0, wrong: [[1, 'Itu diameter. Jari-jari = jarak dari kurva ke sumbu putar.']], hint: 'Jarak dari sumbu-x ke kurva.', why: 'Langkah 3: identifikasi jari-jari.' },
          { prompt: r`Luas cakram $A(x)=$`, fmt: 'expr', ans: 'pi*x', wrong: [['pi*sqrt(x)', 'Luas lingkaran memakai jari-jari kuadrat: π(√x)².']], dom: [0.1, 4], hint: 'π R².', why: 'Langkah 5: luas penampang.' },
          { prompt: 'Batas integral: a, b =', fmt: 'list', ans: [0, 4], hint: 'Selang daerahnya.', why: 'Langkah 2: interval.' },
          { prompt: 'Volume V =', fmt: 'num', ans: '8*pi', ansTex: r`8\pi`, hint: 'π ∫₀⁴ x dx.', why: 'Langkah 6–7: integralkan.' },
        ],
      },
    },
  },
  {
    id: 'arc', week: 14, island: 'putar', name: 'Panjang Kurva', rps: 'Pekan 14', prereq: ['ftc', 'chain'], lab: 'arc',
    objective: 'Menurunkan dan menghitung panjang busur L = ∫√(1 + f′²) dx.',
    lesson: {
      discover: {
        what: r`Dekati kurva dengan ruas-ruas garis. Ruas kecil panjangnya $\sqrt{\Delta x^2+\Delta y^2}=\sqrt{1+(\Delta y/\Delta x)^2}\,\Delta x$. Limitnya: $L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx$ (syarat: $f'$ kontinu).`,
        why: r`Panjang tali, kabel, atau lintasan melengkung tidak bisa diukur dengan penggaris lurus.`,
        problem: r`Mengukur panjang kurva secara tepat.`,
        where: r`Kabel jembatan, lintasan, dan rumus luas permukaan benda putar.`,
        connect: r`Rumus jarak (Fondasi) + turunan + integral.`,
        analogy: r`Mengukur garis pantai dengan tongkat pendek: makin pendek tongkatnya, makin akurat panjang garis pantai yang terukur.`,
      },
      labNote: 'Naikkan jumlah ruas: panjang poligon naik dan mendekati nilai integral dari bawah.',
      example: {
        problem: r`Panjang $y=\frac23x^{3/2}$ pada $[0,3]$.`,
        steps: [
          ['Metode', r`$f'(x)=x^{1/2}$ sehingga $1+[f']^2=1+x$.`, 'Fungsi ini dipilih agar akarnya sederhana.'],
          ['Substitusi', r`$L=\int_0^3\sqrt{1+x}\,dx$.`, 'Bentuk integral.'],
          ['Aljabar', r`$=\left[\frac23(1+x)^{3/2}\right]_0^3=\frac23(8-1)$.`, 'Substitusi u = 1 + x.'],
          ['Hasil', r`$L=\frac{14}{3}\approx4{,}667$.`, 'Panjang kurva.'],
          ['Verifikasi', r`Ruas lurus dari $(0,0)$ ke $(3,2\sqrt3)$ panjangnya $\approx4{,}58$; kurva sedikit lebih panjang ✓.`, 'Garis lurus selalu terpendek.'],
        ],
      },
      guided: {
        problem: r`$y=2x+1$ pada $[0,3]$ (cek rumus dengan garis lurus).`,
        steps: [
          { prompt: r`$\sqrt{1+[f'(x)]^2}=$`, fmt: 'num', ans: 'sqrt(5)', hint: "f′ = 2.", why: 'Integran konstan.' },
          { prompt: 'L =', fmt: 'num', ans: '3*sqrt(5)', hint: '√5 · 3.', why: 'Sama dengan rumus jarak ✓.' },
        ],
      },
    },
  },
  {
    id: 'surface', week: 14, island: 'putar', name: 'Luas Permukaan Benda Putar', rps: 'Pekan 14', prereq: ['arc', 'disk'], lab: 'disk',
    objective: 'Menghitung luas permukaan S = ∫2πf(x)√(1 + f′²) dx untuk rotasi terhadap sumbu-x.',
    lesson: {
      discover: {
        what: r`Putar ruas kecil kurva (panjang $ds=\sqrt{1+f'^2}\,dx$) mengelilingi sumbu-$x$: terbentuk pita (frustum) dengan keliling $2\pi f(x)$. Maka $S=\int_a^b2\pi f(x)\sqrt{1+[f'(x)]^2}\,dx$ (syarat $f\ge0$, $f'$ kontinu).`,
        why: r`Untuk menghitung bahan kulit: cat, lembaran logam, kain.`,
        problem: r`Luas kulit benda putar, bukan isinya.`,
        where: r`Desain tangki, kubah, antena parabola.`,
        connect: r`Gabungan panjang busur ($ds$) dan keliling lingkaran $2\pi R$.`,
        analogy: r`Membungkus benda putar dengan pita tipis: panjang pita = keliling, lebarnya = panjang ruas miring $ds$, bukan $dx$.`,
      },
      labNote: 'Di lab cakram, bayangkan hanya kulit luarnya. Lebar setiap pita adalah ruas miring ds, bukan tebal dx.',
      example: {
        problem: r`Bola: putar $y=\sqrt{4-x^2}$ pada $[-2,2]$ mengelilingi sumbu-$x$.`,
        steps: [
          ['Metode', r`$f'=\frac{-x}{\sqrt{4-x^2}}$, maka $1+f'^2=\frac{4}{4-x^2}$.`, 'Sederhanakan dulu.'],
          ['Aljabar', r`$f\sqrt{1+f'^2}=\sqrt{4-x^2}\cdot\frac{2}{\sqrt{4-x^2}}=2$.`, 'Akar saling menghilangkan.'],
          ['Substitusi', r`$S=\int_{-2}^22\pi\cdot2\,dx=16\pi$.`, 'Integran konstan.'],
          ['Verifikasi', r`Rumus bola $4\pi r^2=4\pi\cdot4=16\pi$ ✓.`, 'Cocok dengan rumus geometri.'],
        ],
      },
      guided: {
        problem: r`Kerucut: $y=\frac34x$ pada $[0,4]$ diputar terhadap sumbu-$x$.`,
        steps: [
          { prompt: r`$\sqrt{1+f'^2}=$`, fmt: 'num', ans: 1.25, hint: "f′ = 3/4; 1 + 9/16 = 25/16.", why: 'Faktor kemiringan.' },
          { prompt: 'S =', fmt: 'num', ans: '15*pi', ansTex: r`15\pi`, wrong: [['6*pi', 'Kamu memakai dx, bukan ds. Lebar pita adalah ruas miring.']], hint: '2π ∫₀⁴ (3x/4)(5/4) dx.', why: 'Cocok dengan πrℓ = π·3·5.' },
        ],
      },
    },
  },
  // ===================== PULAU 8: MATRIKS =====================
  {
    id: 'matop', week: 15, island: 'matriks', name: 'Matriks & Operasinya', rps: 'B.1', prereq: [], lab: 'matrix',
    objective: 'Menjumlahkan, mengalikan skalar, dan mengalikan matriks.',
    lesson: {
      discover: {
        what: r`Entri $(i,j)$ dari $AB$ = baris $i$ dari $A$ "dikali-titik" kolom $j$ dari $B$. Perkalian umumnya **tidak komutatif**: $AB\ne BA$.`,
        why: r`Matriks merangkum banyak persamaan linier dan transformasi (putar, skala) dalam satu objek.`,
        problem: r`Menghitung kombinasi linier secara sistematis.`,
        where: r`Sistem persamaan linier, transformasi geometri, grafika komputer.`,
        connect: r`Pulau opsional; memakai aritmetika dasar.`,
        analogy: r`Baris adalah resep, kolom adalah bahan: entri hasil kali = total resep × bahan.`,
      },
      labNote: 'Ubah entri matriks dan lihat persegi satuan bertransformasi.',
      example: {
        problem: r`$A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$, $B=\begin{pmatrix}2&0\\1&3\end{pmatrix}$. Hitung $AB$.`,
        steps: [
          ['Metode', r`$(AB)_{11}=1\cdot2+2\cdot1=4$, $(AB)_{12}=1\cdot0+2\cdot3=6$.`, 'Baris 1 × kolom 1, kolom 2.'],
          ['Aljabar', r`$(AB)_{21}=3\cdot2+4\cdot1=10$, $(AB)_{22}=0+12=12$.`, 'Baris 2.'],
          ['Hasil', r`$AB=\begin{pmatrix}4&6\\10&12\end{pmatrix}$.`, 'Susun.'],
        ],
      },
      guided: {
        problem: r`Dengan $A,B$ di atas, hitung $BA$.`,
        steps: [
          { prompt: r`$(BA)_{11}=$`, fmt: 'num', ans: 2, hint: '2·1 + 0·3.', why: 'Baris 1 B × kolom 1 A.' },
          { prompt: 'Apakah AB = BA?', fmt: 'mc', choices: ['Tidak', 'Ya'], ans: 0, hint: '(AB)₁₁ = 4.', why: 'Tidak komutatif.' },
        ],
      },
    },
  },
  {
    id: 'obe', week: 15, island: 'matriks', name: 'OBE & Matriks Invers', rps: 'B.2', prereq: ['matop'], lab: 'matrix',
    objective: 'Menggunakan operasi baris elementer dan menghitung invers matriks.',
    lesson: {
      discover: {
        what: r`OBE: tukar baris, kalikan baris dengan skalar ≠ 0, tambahkan kelipatan baris lain. Invers $2\times2$: $\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$.`,
        why: r`Invers memungkinkan "membagi" dengan matriks untuk menyelesaikan $AX=B$.`,
        problem: r`Menyederhanakan matriks dan mencari invers secara sistematis.`,
        where: r`Sistem persamaan linier, transformasi balik.`,
        connect: r`Perkalian matriks + determinan.`,
        analogy: r`OBE seperti merapikan barisan awak kapal tanpa mengubah siapa saja awaknya.`,
      },
      labNote: 'Jika det = 0, persegi satuan gepeng menjadi garis: tidak ada invers.',
      example: {
        problem: r`Invers $\begin{pmatrix}2&1\\5&3\end{pmatrix}$.`,
        steps: [
          ['Metode', r`$\det=2\cdot3-1\cdot5=1$.`, 'Harus ≠ 0.'],
          ['Hasil', r`$\begin{pmatrix}3&-1\\-5&2\end{pmatrix}$.`, 'Tukar diagonal utama, negasi diagonal lain.'],
          ['Verifikasi', r`$AA^{-1}=\begin{pmatrix}6-5&-2+2\\15-15&-5+6\end{pmatrix}=I$ ✓.`, 'Kalikan untuk mengecek.'],
        ],
      },
      guided: {
        problem: r`$A=\begin{pmatrix}2&1\\1&3\end{pmatrix}$`,
        steps: [
          { prompt: r`$\det A=$`, fmt: 'num', ans: 5, hint: '2·3 − 1·1.', why: 'Penyebut invers.' },
          { prompt: r`Entri $(1,1)$ dari $A^{-1}$ =`, fmt: 'num', ans: '3/5', hint: 'd / det.', why: 'Rumus invers 2×2.' },
        ],
      },
    },
  },
  {
    id: 'spl', week: 15, island: 'matriks', name: 'Sistem Persamaan Linier', rps: 'B.3', prereq: ['obe'], lab: 'matrix',
    objective: 'Menyelesaikan SPL dengan eliminasi/OBE.',
    lesson: {
      discover: {
        what: r`SPL ditulis $A\mathbf{x}=\mathbf{b}$. Eliminasi Gauss memakai OBE pada matriks diperbesar $[A\,|\,\mathbf b]$ hingga bentuk eselon, lalu substitusi balik.`,
        why: r`Banyak masalah (rangkaian listrik, campuran, keseimbangan) berupa beberapa persamaan linier serentak.`,
        problem: r`Mencari nilai semua variabel sekaligus.`,
        where: r`Teknik, ekonomi, statistika.`,
        connect: r`OBE dari topik sebelumnya.`,
        analogy: r`Seperti membuka kunci berlapis: buka satu variabel, gunakan untuk membuka berikutnya.`,
      },
      labNote: 'Dua persamaan linier = dua garis; solusinya adalah titik potongnya.',
      example: {
        problem: r`$x+y+z=6,\;2x-y+z=3,\;x+2y-z=2$.`,
        steps: [
          ['Metode', r`Dari pers. 1: $z=6-x-y$. Substitusi ke 2 dan 3.`, 'Kurangi jumlah variabel.'],
          ['Aljabar', r`$x-2y=-3$ dan $2x+3y=8$.`, 'Dua persamaan dua variabel.'],
          ['Hasil', r`$y=2$, $x=1$, $z=3$.`, 'Substitusi balik.'],
          ['Verifikasi', r`$2-2+3=3$ ✓, $1+4-3=2$ ✓.`, 'Cek ke semua persamaan.'],
        ],
      },
      guided: {
        problem: r`$x+y=5$ dan $2x-y=1$`,
        steps: [
          { prompt: 'Jumlahkan kedua persamaan: 3x = 6, maka x =', fmt: 'num', ans: 2, hint: 'y saling menghilang.', why: 'Eliminasi.' },
          { prompt: 'y =', fmt: 'num', ans: 3, hint: 'Substitusi ke x + y = 5.', why: 'Substitusi balik.' },
        ],
      },
    },
  },
  {
    id: 'det', week: 15, island: 'matriks', name: 'Determinan', rps: 'B.4', prereq: ['matop'], lab: 'matrix',
    objective: 'Menghitung determinan 2×2 dan 3×3 serta memaknai det = 0.',
    lesson: {
      discover: {
        what: r`$\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc$. Untuk $3\times3$, ekspansi kofaktor sepanjang satu baris. $\det A=0$ ⇔ $A$ tidak punya invers.`,
        why: r`Determinan adalah faktor skala luas/volume dari transformasi, dan penanda apakah SPL punya solusi tunggal.`,
        problem: r`Menguji keterbalikan matriks dengan satu angka.`,
        where: r`Invers, aturan Cramer, nilai eigen (lanjutan).`,
        connect: r`Dipakai pada rumus invers.`,
        analogy: r`Determinan memberi tahu seberapa besar peta diperbesar atau diperkecil, dan apakah ia terbalik (tanda negatif).`,
      },
      labNote: 'Luas jajaran genjang hasil transformasi = |det|. Buat det = 0 dan lihat bentuknya gepeng.',
      example: {
        problem: r`$\det\begin{pmatrix}1&2&3\\0&1&4\\5&6&0\end{pmatrix}$`,
        steps: [
          ['Metode', r`Ekspansi baris 1: $1\begin{vmatrix}1&4\\6&0\end{vmatrix}-2\begin{vmatrix}0&4\\5&0\end{vmatrix}+3\begin{vmatrix}0&1\\5&6\end{vmatrix}$.`, 'Tanda bergantian + − +.'],
          ['Aljabar', r`$1(-24)-2(-20)+3(-5)$.`, 'Hitung minor.'],
          ['Hasil', r`$-24+40-15=1$.`, 'Determinan.'],
        ],
      },
      guided: {
        problem: r`$\begin{pmatrix}3&1\\4&2\end{pmatrix}$`,
        steps: [
          { prompt: 'det =', fmt: 'num', ans: 2, wrong: [[10, 'Rumusnya ad − bc, bukan ad + bc.']], hint: '3·2 − 1·4.', why: 'Rumus 2×2.' },
        ],
      },
    },
  },
];
