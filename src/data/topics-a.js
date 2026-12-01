// Topik & pelajaran (6 tahap) untuk Pulau 1–4.
// Penjelasan ditulis baru dalam Bahasa Indonesia; cakupan mengikuti RPS/Diktat ITS (nomor subbab dari daftar isi).
const r = String.raw;

export const TOPICS_A = [
  // ===================== PULAU 1: FONDASI =====================
  {
    id: 'real', week: 1, island: 'fondasi', name: 'Bilangan Real & Pertidaksamaan', rps: '1.1', prereq: [], lab: 'transform',
    objective: 'Menyelesaikan pertidaksamaan linear, kuadrat, dan rasional dengan uji tanda.',
    lesson: {
      discover: {
        what: r`Pertidaksamaan menanyakan **semua** nilai $x$ yang membuat suatu pernyataan benar, misalnya $2x-5<7$. Jawabannya bukan satu angka, melainkan sebuah selang (interval).`,
        why: r`Kalkulus terus-menerus bertanya "di mana": di mana fungsi terdefinisi, di mana naik, di mana positif. Semua itu adalah pertidaksamaan.`,
        problem: r`Menentukan himpunan penyelesaian tanpa menebak, termasuk ketika ada pecahan atau kuadrat.`,
        where: r`Domain fungsi (Bab 2), interval naik/turun (Bab 5), dan menentukan di mana $f(x) \ge g(x)$ untuk luas antara kurva (Pekan 14).`,
        connect: r`Ini fondasi pertama. Garis bilangan real adalah "peta laut" tempat semua pulau lain digambar.`,
        analogy: r`Bayangkan garis bilangan sebagai pantai. Titik-titik kritis adalah batu karang yang membagi pantai menjadi beberapa ruas; di setiap ruas, tanda ekspresi tidak berubah, jadi cukup periksa satu titik per ruas.`,
      },
      labNote: 'Geser parameter dan lihat di mana grafik berada di atas sumbu-x: itulah himpunan penyelesaian f(x) > 0.',
      example: {
        problem: r`Selesaikan $\dfrac{x-1}{x+2} \ge 0$.`,
        steps: [
          ['Diketahui', r`Ekspresi rasional $\frac{x-1}{x+2}$ dibandingkan dengan nol.`, 'Membandingkan dengan nol memungkinkan uji tanda.'],
          ['Ditanya', r`Semua $x$ yang membuat pecahan bernilai positif atau nol.`, 'Kita mencari selang, bukan satu angka.'],
          ['Konsep', r`Tanda pecahan hanya bisa berubah di pembuat nol pembilang ($x=1$) dan penyebut ($x=-2$).`, 'Di antara titik-titik ini tanda tetap, jadi cukup diuji sekali per selang.'],
          ['Metode', r`Uji tanda pada selang $(-\infty,-2)$, $(-2,1)$, $(1,\infty)$.`, 'Jangan kalikan kedua ruas dengan $x+2$: tandanya tidak diketahui sehingga arah pertidaksamaan bisa terbalik.'],
          ['Substitusi', r`$x=-3$: $\frac{-4}{-1}=4>0$. $x=0$: $\frac{-1}{2}<0$. $x=2$: $\frac{1}{4}>0$.`, 'Satu titik uji mewakili seluruh selangnya.'],
          ['Hasil', r`$x<-2$ atau $x \ge 1$, yaitu $(-\infty,-2)\cup[1,\infty)$.`, r`$x=1$ ikut karena pecahan bernilai $0$; $x=-2$ tidak ikut karena penyebut nol.`],
          ['Verifikasi', r`Coba $x=-10$: $\frac{-11}{-8}>0$ ✓. Coba $x=-1$: $\frac{-2}{1}<0$ ✓ (memang tidak termasuk).`, 'Cek titik jauh dan titik di selang yang ditolak.'],
        ],
      },
      guided: {
        problem: r`Selesaikan $x^2 - x - 6 < 0$ langkah demi langkah.`,
        steps: [
          { prompt: r`Faktorkan $x^2-x-6$. Tuliskan **pembuat nol** (pisahkan dengan koma).`, fmt: 'list', ans: [3, -2], hint: r`Cari dua bilangan yang hasil kalinya $-6$ dan jumlahnya $-1$.`, why: 'Pembuat nol adalah batas selang uji tanda.' },
          { prompt: r`Pada selang $(-2,3)$, misalnya $x=0$, tanda $x^2-x-6$ adalah…`, fmt: 'mc', choices: ['Negatif', 'Positif', 'Nol'], ans: 0, hint: r`Hitung $0^2-0-6$.`, why: 'Satu titik uji menentukan tanda seluruh selang.' },
          { prompt: 'Himpunan penyelesaiannya adalah…', fmt: 'mc', choices: [r`$-2<x<3$`, r`$x<-2$ atau $x>3$`, r`$-3<x<2$`], ans: 0, hint: 'Kita ingin ekspresi negatif (< 0).', why: 'Parabola terbuka ke atas bernilai negatif di antara akar-akarnya.' },
        ],
      },
    },
  },
  {
    id: 'abs', week: 1, island: 'fondasi', name: 'Nilai Mutlak', rps: '1.2', prereq: ['real'], lab: 'transform',
    objective: 'Menyelesaikan persamaan dan pertidaksamaan nilai mutlak dengan makna jarak.',
    lesson: {
      discover: {
        what: r`$|a|$ adalah **jarak** $a$ ke $0$. Jadi $|x-c|$ adalah jarak $x$ ke $c$. Secara formal $|a|=a$ jika $a\ge0$ dan $|a|=-a$ jika $a<0$.`,
        why: r`Kalkulus mengukur "seberapa dekat": definisi limit memakai $|x-a|<\delta$. Nilai mutlak adalah alat ukur kedekatan.`,
        problem: r`Mengubah pernyataan jarak menjadi pertidaksamaan biasa yang bisa diselesaikan.`,
        where: r`Definisi limit, kekontinuan, fungsi tidak terdiferensialkan seperti $|x|$ di $0$, dan integral $\int|f|$ untuk luas.`,
        connect: r`Memakai pertidaksamaan dari topik sebelumnya, kini dengan bahasa jarak.`,
        analogy: r`$|x-2|<3$ artinya "kapal berada kurang dari 3 mil laut dari pelabuhan di titik 2", yaitu di antara $-1$ dan $5$.`,
      },
      labNote: 'Pilih |x| lalu geser h: perhatikan bentuk V yang puncaknya berpindah ke x = h.',
      example: {
        problem: r`Selesaikan $|3x+1| \ge 4$.`,
        steps: [
          ['Konsep', r`$|u|\ge k$ (dengan $k>0$) berarti $u\ge k$ **atau** $u\le -k$.`, 'Jarak ke 0 minimal k berarti berada di luar selang (−k, k).'],
          ['Metode', r`Pisahkan: $3x+1\ge4$ atau $3x+1\le-4$.`, 'Dua kasus karena dua arah dari 0.'],
          ['Aljabar', r`$x\ge1$ atau $x\le-\frac{5}{3}$.`, 'Selesaikan setiap pertidaksamaan linear.'],
          ['Hasil', r`$(-\infty,-\tfrac53]\cup[1,\infty)$.`, 'Gabungan karena kata "atau".'],
          ['Verifikasi', r`$x=0$: $|1|=1<4$, tidak termasuk ✓.`, 'Titik di tengah memang harus ditolak.'],
        ],
      },
      guided: {
        problem: r`Selesaikan $|2x-3|=5$.`,
        steps: [
          { prompt: r`Kasus positif: $2x-3=5$. Nilai $x$ = ?`, fmt: 'num', ans: 4, hint: 'Pindahkan 3, lalu bagi 2.', why: 'Isi mutlak bisa bernilai +5.' },
          { prompt: r`Kasus negatif: $2x-3=-5$. Nilai $x$ = ?`, fmt: 'num', ans: -1, hint: 'Isi mutlak juga bisa bernilai −5.', why: 'Kasus kedua sering terlupa.' },
        ],
      },
    },
  },
  {
    id: 'line', week: 2, island: 'fondasi', name: 'Garis & Jarak', rps: '1.4', prereq: ['real'], lab: 'transform',
    objective: 'Menghitung gradien, persamaan garis (sejajar/tegak lurus), dan jarak.',
    lesson: {
      discover: {
        what: r`Gradien $m=\frac{y_2-y_1}{x_2-x_1}$ mengukur kecuraman garis. Persamaan garis melalui $(x_1,y_1)$: $y-y_1=m(x-x_1)$. Jarak dua titik: $d=\sqrt{(\Delta x)^2+(\Delta y)^2}$.`,
        why: r`Turunan adalah gradien garis singgung. Sebelum memahami turunan, kita harus fasih dengan gradien garis biasa.`,
        problem: r`Menuliskan garis dari informasi titik dan arah, serta mengukur jarak.`,
        where: r`Garis singgung (Bab 4), aproksimasi linear, panjang busur (Pekan 14) yang dibangun dari banyak ruas garis pendek.`,
        connect: r`Jarak adalah teorema Pythagoras; panjang kurva nanti adalah jumlah jarak-jarak kecil.`,
        analogy: r`Gradien seperti kemiringan jalan: naik 3 meter setiap maju 1 meter berarti $m=3$.`,
      },
      labNote: 'Pilih fungsi linear dan geser a (gradien) serta k (titik potong): lihat bagaimana garis berputar dan bergeser.',
      example: {
        problem: r`Tentukan garis yang tegak lurus $2x+3y=6$ dan melalui $(2,1)$.`,
        steps: [
          ['Diketahui', r`Garis $2x+3y=6 \Rightarrow y=-\frac23x+2$, jadi $m_1=-\frac23$.`, 'Ubah ke bentuk y = mx + c untuk membaca gradien.'],
          ['Konsep', r`Tegak lurus: $m_1\cdot m_2=-1$, sehingga $m_2=\frac32$.`, 'Kebalikan negatif, bukan sekadar kebalikan.'],
          ['Substitusi', r`$y-1=\frac32(x-2)$.`, 'Bentuk titik-gradien.'],
          ['Hasil', r`$y=\frac32x-2$.`, 'Sederhanakan.'],
          ['Verifikasi', r`$x=2 \Rightarrow y=3-2=1$ ✓ dan $-\frac23\cdot\frac32=-1$ ✓.`, 'Cek titik dan syarat tegak lurus.'],
        ],
      },
      guided: {
        problem: r`Garis melalui $(2,-1)$ dengan gradien $4$.`,
        steps: [
          { prompt: r`Tulis bentuk titik-gradien lalu sederhanakan menjadi $y=\dots$`, fmt: 'expr', ans: '4x-9', wrong: [['4x-7', r`Hati-hati: $y-y_1$ dengan $y_1=-1$ menjadi $y+1$.`]], hint: r`$y-(-1)=4(x-2)$.`, why: 'Tanda negatif titik sering terbalik.' },
          { prompt: r`Titik potong sumbu-$y$ garis ini adalah $y=$`, fmt: 'num', ans: -9, hint: 'Substitusi x = 0.', why: 'Konstanta pada y = mx + c.' },
        ],
      },
    },
  },
  {
    id: 'conic', week: 2, island: 'fondasi', name: 'Grafik, Lingkaran & Parabola', rps: '1.3, 1.5', prereq: ['line'], lab: 'transform',
    objective: 'Membaca pusat/jari-jari lingkaran dan puncak parabola dengan melengkapkan kuadrat.',
    lesson: {
      discover: {
        what: r`Lingkaran: $(x-a)^2+(y-b)^2=r^2$ berpusat $(a,b)$, jari-jari $r$. Parabola $y=ax^2+bx+c$ berpuncak di $x=-\frac{b}{2a}$.`,
        why: r`Bentuk-bentuk ini muncul lagi saat benda diputar: lingkaran adalah penampang cakram, parabola adalah profil mangkuk.`,
        problem: r`Mengubah persamaan acak menjadi bentuk baku agar sifat geometrinya terbaca.`,
        where: r`Metode cakram (penampang lingkaran), optimisasi (puncak parabola), garis singgung lingkaran.`,
        connect: r`Rumus jarak dari topik garis langsung menghasilkan persamaan lingkaran.`,
        analogy: r`Melengkapkan kuadrat seperti merapikan muatan kapal: susun ulang supaya pusat beratnya terlihat.`,
      },
      labNote: 'Pilih x² lalu geser h dan k: puncak parabola berpindah ke (h, k).',
      example: {
        problem: r`Tentukan pusat dan jari-jari $x^2+y^2-6x+4y-12=0$.`,
        steps: [
          ['Metode', r`Lengkapkan kuadrat: $(x^2-6x+9)+(y^2+4y+4)=12+9+4$.`, 'Tambahkan (setengah koefisien)² di kedua ruas.'],
          ['Aljabar', r`$(x-3)^2+(y+2)^2=25$.`, 'Sekarang dalam bentuk baku.'],
          ['Hasil', r`Pusat $(3,-2)$, $r=5$.`, r`Perhatikan tanda: $(y+2)$ berarti $b=-2$, dan $r=\sqrt{25}$, bukan 25.`],
        ],
      },
      guided: {
        problem: r`Parabola $y=x^2-4x+1$.`,
        steps: [
          { prompt: r`Absis puncak $x_p=-\frac{b}{2a}=$`, fmt: 'num', ans: 2, hint: 'a = 1, b = −4.', why: 'Sumbu simetri parabola.' },
          { prompt: r`Ordinat puncak $y_p=$`, fmt: 'num', ans: -3, hint: 'Substitusi x = 2 ke persamaan.', why: 'Nilai minimum karena a > 0.' },
        ],
      },
    },
  },
  // ===================== PULAU 2: FUNGSI =====================
  {
    id: 'func', week: 3, island: 'fungsi', name: 'Fungsi, Domain & Komposisi', rps: '2.1–2.3', prereq: ['real'], lab: 'transform',
    objective: 'Menentukan domain, menghitung nilai fungsi, dan membentuk komposisi f∘g.',
    lesson: {
      discover: {
        what: r`Fungsi memetakan setiap input ke **tepat satu** output. Domain adalah semua input yang sah. Komposisi $(f\circ g)(x)=f(g(x))$: kerjakan $g$ dulu, lalu $f$.`,
        why: r`Hampir semua soal kalkulus memakai fungsi bersusun. Aturan rantai (Bab 4) dan substitusi (Bab 6) adalah cara menurunkan dan mengintegralkan komposisi.`,
        problem: r`Mengetahui di mana fungsi bermakna dan bagaimana fungsi digabung.`,
        where: r`Aturan rantai, substitusi integral, domain fungsi akar/log/pecahan.`,
        connect: r`Domain ditentukan dengan pertidaksamaan dari Pulau Fondasi.`,
        analogy: r`Komposisi seperti dua pelabuhan berturut-turut: kapal singgah di $g$ dulu, muatannya diproses, lalu dikirim ke $f$.`,
      },
      labNote: 'Ubah b dan h: perhatikan bahwa a·f(b(x−h))+k adalah komposisi fungsi dasar dengan fungsi linear.',
      example: {
        problem: r`$f(x)=x^2+1$, $g(x)=2x-3$. Tentukan $(f\circ g)(x)$ dan $(g\circ f)(x)$.`,
        steps: [
          ['Konsep', r`$(f\circ g)(x)=f(g(x))$: masukkan $g(x)$ ke setiap $x$ di $f$.`, 'Urutan penting: yang paling kanan dikerjakan pertama.'],
          ['Substitusi', r`$f(2x-3)=(2x-3)^2+1$.`, 'Ganti x pada f dengan (2x − 3), lengkap dengan kurungnya.'],
          ['Aljabar', r`$=4x^2-12x+10$.`, r`$(2x-3)^2=4x^2-12x+9$, jangan lupa suku tengah.`],
          ['Hasil', r`$(g\circ f)(x)=2(x^2+1)-3=2x^2-1$, berbeda dari $f\circ g$.`, 'Komposisi umumnya tidak komutatif.'],
        ],
      },
      guided: {
        problem: r`$f(x)=\sqrt{x}$ dan $g(x)=x-4$.`,
        steps: [
          { prompt: r`Tuliskan $(f\circ g)(x)$.`, fmt: 'expr', ans: 'sqrt(x-4)', dom: [4.5, 9], hint: 'Masukkan g(x) ke dalam akar.', why: 'Komposisi = substitusi.' },
          { prompt: r`Domain $f\circ g$ adalah…`, fmt: 'mc', choices: [r`$x\ge4$`, r`$x\ge0$`, r`semua bilangan real`], ans: 0, hint: 'Isi akar harus ≥ 0.', why: 'Domain komposisi ditentukan oleh input yang sah untuk fungsi luar.' },
        ],
      },
    },
  },
  {
    id: 'inverse', week: 5, island: 'fungsi', name: 'Fungsi Invers', rps: '2.4', prereq: ['func'], lab: 'transform',
    objective: 'Menentukan syarat invers (satu-satu) dan mencari rumus f⁻¹.',
    lesson: {
      discover: {
        what: r`$f^{-1}$ membalik kerja $f$: jika $f(a)=b$ maka $f^{-1}(b)=a$. Hanya fungsi **satu-satu** yang punya invers. Grafik $f^{-1}$ adalah cermin grafik $f$ terhadap garis $y=x$.`,
        why: r`Untuk "memutar balik" persamaan: dari output kembali ke input. Logaritma adalah invers eksponen; $\arcsin$ invers $\sin$.`,
        problem: r`Menyelesaikan $f(x)=b$ secara sistematis.`,
        where: r`Logaritma, fungsi trigonometri invers, metode cakram terhadap sumbu-$y$ (menulis $x=g(y)$).`,
        connect: r`Memakai komposisi: $f(f^{-1}(x))=x$.`,
        analogy: r`Kalau $f$ adalah resep "kalikan 3 lalu kurangi 6", invers adalah resep mundur "tambah 6 lalu bagi 3".`,
      },
      labNote: 'Aktifkan "Tampilkan invers": grafik dicerminkan terhadap y = x. Coba x² dan perhatikan kenapa cerminnya bukan fungsi.',
      example: {
        problem: r`Tentukan invers $f(x)=\dfrac{2x+1}{x-3}$.`,
        steps: [
          ['Metode', r`Tulis $y=\frac{2x+1}{x-3}$, lalu selesaikan untuk $x$.`, 'Invers berarti input dinyatakan dalam output.'],
          ['Aljabar', r`$y(x-3)=2x+1 \Rightarrow xy-2x=3y+1 \Rightarrow x(y-2)=3y+1$.`, 'Kumpulkan semua suku x di satu ruas.'],
          ['Hasil', r`$f^{-1}(x)=\dfrac{3x+1}{x-2}$.`, 'Tukar nama variabel di akhir.'],
          ['Verifikasi', r`$f(0)=-\frac13$ dan $f^{-1}(-\frac13)=\frac{-1+1}{-\frac13-2}=0$ ✓.`, 'Invers harus mengembalikan input semula.'],
        ],
      },
      guided: {
        problem: r`$f(x)=3x-6$.`,
        steps: [
          { prompt: r`Dari $y=3x-6$, nyatakan $x$ dalam $y$: $x=$`, fmt: 'expr', ans: '(y+6)/3', vars: ['y'], hint: 'Tambah 6, lalu bagi 3.', why: 'Membalik urutan operasi.' },
          { prompt: r`Jadi $f^{-1}(x)=$`, fmt: 'expr', ans: '(x+6)/3', wrong: [['1/(3x-6)', r`$f^{-1}$ bukan $\frac{1}{f}$. Pangkat $-1$ di sini berarti invers fungsi.`]], hint: 'Ganti y dengan x.', why: 'Penamaan variabel input standar.' },
        ],
      },
    },
  },
  {
    id: 'explog', week: 5, island: 'fungsi', name: 'Eksponensial & Logaritma', rps: 'RPS', prereq: ['inverse'], lab: 'transform',
    objective: 'Menggunakan sifat eksponen dan logaritma untuk menyelesaikan persamaan (tanpa turunan/integral).',
    lesson: {
      discover: {
        what: r`$a^x$ tumbuh berlipat; $\log_a x$ adalah inversnya: $\log_a x=y \iff a^y=x$. Sifat: $\log(ab)=\log a+\log b$, $\log a^n=n\log a$.`,
        why: r`Pertumbuhan dan peluruhan (bunga, populasi, radioaktif) bersifat eksponensial; logaritma "menurunkan pangkat" agar bisa diselesaikan.`,
        problem: r`Menyelesaikan persamaan dengan variabel di pangkat.`,
        where: r`Model pertumbuhan, skala desibel/pH, dan nanti limit khusus. (Sesuai RPS, turunan/integral eksponen-log tidak dibahas di sini.)`,
        connect: r`Logaritma adalah fungsi invers dari eksponen.`,
        analogy: r`Eksponen bertanya "berapa hasilnya jika 2 dilipatkan 5 kali?", logaritma bertanya "berapa kali harus dilipatkan agar jadi 32?"`,
      },
      labNote: 'Bandingkan 2^x dan log₂x dengan tombol invers: keduanya cermin terhadap y = x.',
      example: {
        problem: r`Selesaikan $\log x+\log(x-3)=1$ (basis 10).`,
        steps: [
          ['Konsep', r`$\log x+\log(x-3)=\log\big(x(x-3)\big)$.`, 'Sifat penjumlahan logaritma.'],
          ['Aljabar', r`$x(x-3)=10 \Rightarrow x^2-3x-10=0 \Rightarrow (x-5)(x+2)=0$.`, r`$\log y=1 \iff y=10^1$.`],
          ['Verifikasi', r`$x=-2$ membuat $\log(-2)$ tak terdefinisi, jadi ditolak.`, 'Logaritma hanya untuk bilangan positif: selalu cek domain.'],
          ['Hasil', r`$x=5$.`, 'Satu-satunya solusi sah.'],
        ],
      },
      guided: {
        problem: r`Selesaikan $2^{x+1}=32$.`,
        steps: [
          { prompt: r`Tulis $32$ sebagai $2^n$. $n=$`, fmt: 'num', ans: 5, hint: '2·2·2·2·2.', why: 'Samakan basis.' },
          { prompt: r`Maka $x=$`, fmt: 'num', ans: 4, hint: 'x + 1 = n.', why: 'Basis sama ⇒ pangkat sama.' },
        ],
      },
    },
  },
  {
    id: 'trig', week: 6, island: 'fungsi', name: 'Trigonometri', rps: 'RPS', prereq: ['func'], lab: 'unitcircle',
    objective: 'Menggunakan radian, nilai sudut istimewa, identitas, dan menyelesaikan persamaan trigonometri.',
    lesson: {
      discover: {
        what: r`Pada lingkaran satuan, titik pada sudut $\theta$ adalah $(\cos\theta,\sin\theta)$ dan $\tan\theta=\frac{\sin\theta}{\cos\theta}$. Kalkulus memakai **radian**: $180^\circ=\pi$.`,
        why: r`Gerak berulang (gelombang, putaran) dimodelkan dengan sinus dan cosinus. Rumus turunan $\frac{d}{dx}\sin x=\cos x$ hanya berlaku dalam radian.`,
        problem: r`Menghitung nilai trigonometri dan mencari sudut yang memenuhi persamaan.`,
        where: r`Limit $\frac{\sin x}{x}$, turunan dan integral trigonometri, substitusi.`,
        connect: r`Identitas $\sin^2x+\cos^2x=1$ adalah persamaan lingkaran satuan dari Pulau Fondasi.`,
        analogy: r`Sinus adalah ketinggian sebuah lentera di roda kincir yang berputar; cosinus adalah posisi mendatarnya.`,
      },
      labNote: 'Geser sudut θ: lihat titik (cos θ, sin θ) dan bagaimana sinus terbentang menjadi gelombang. Perhatikan kuadran tempat sin dan cos positif.',
      example: {
        problem: r`Selesaikan $2\sin x=1$ untuk $0\le x\le2\pi$.`,
        steps: [
          ['Aljabar', r`$\sin x=\frac12$.`, 'Isolasi fungsi trigonometri.'],
          ['Konsep', r`$\sin$ positif di kuadran I dan II.`, 'Ada dua sudut dalam satu putaran.'],
          ['Hasil', r`$x=\frac{\pi}{6}$ dan $x=\pi-\frac{\pi}{6}=\frac{5\pi}{6}$.`, 'Sudut acuan π/6.'],
          ['Verifikasi', r`$\sin\frac{5\pi}{6}=\sin 150^\circ=\frac12$ ✓.`, 'Cek solusi kedua.'],
        ],
      },
      guided: {
        problem: r`Jika $\tan\theta=\frac34$ dan $\theta$ di kuadran III.`,
        steps: [
          { prompt: r`Panjang sisi miring segitiga acuan (sisi 3 dan 4) =`, fmt: 'num', ans: 5, hint: 'Pythagoras.', why: 'Membangun segitiga acuan.' },
          { prompt: r`Nilai $\cos\theta=$`, fmt: 'num', ans: -0.8, wrong: [[0.8, 'Di kuadran III, cosinus bernilai negatif.']], hint: 'Samping/miring, lalu tentukan tanda kuadran III.', why: 'Tanda ditentukan kuadran.' },
        ],
      },
    },
  },
  // ===================== PULAU 3: LIMIT =====================
  {
    id: 'limconcept', week: 6, island: 'limit', name: 'Makna & Notasi Limit', rps: '3.1', prereq: ['func'], lab: 'limit',
    objective: 'Membaca notasi limit kiri/kanan dan menentukan apakah limit ada.',
    lesson: {
      discover: {
        what: r`$\lim_{x\to a} f(x)=L$ berarti nilai $f(x)$ bisa dibuat sedekat apa pun ke $L$ asal $x$ cukup dekat ke $a$ (tetapi $x\ne a$). Limit ada jika limit kiri = limit kanan.`,
        why: r`Kita perlu cara membicarakan nilai "di titik yang tidak bisa dihitung langsung", misalnya gradien di satu titik (yang memberi $\frac00$).`,
        problem: r`Menangani titik bermasalah: lubang, loncatan, dan pembagian dengan nol.`,
        where: r`Definisi turunan, kekontinuan, integral sebagai limit jumlah Riemann.`,
        connect: r`Memakai nilai mutlak sebagai ukuran "dekat".`,
        analogy: r`Kapal di kabut tebal: kamu tidak melihat dermaga $f(a)$, tetapi dari arah kiri dan kanan semua lampu menunjuk ke titik $L$ yang sama.`,
      },
      labNote: 'Perkecil jarak ke a dan amati nilai f dari kiri dan kanan. Pada |x|/x, keduanya menuju nilai berbeda: limit tidak ada.',
      example: {
        problem: r`$\lim_{x\to2^-}f(x)=3$, $\lim_{x\to2^+}f(x)=3$, $f(2)=5$. Berapa $\lim_{x\to2}f(x)$?`,
        steps: [
          ['Konsep', r`Limit dua sisi ada jika limit kiri = limit kanan.`, 'Kedua sisi bernilai 3.'],
          ['Hasil', r`$\lim_{x\to2}f(x)=3$.`, r`Nilai $f(2)=5$ **tidak** memengaruhi limit.`],
          ['Interpretasi', r`Grafik punya titik yang "terangkat" di $x=2$: ada lubang di $(2,3)$ dan titik terisi di $(2,5)$.`, 'Inilah diskontinuitas yang bisa dihapus.'],
        ],
      },
      guided: {
        problem: r`Fungsi $f(x)=\dfrac{x^2-1}{x-1}$ di sekitar $x=1$.`,
        steps: [
          { prompt: r`Nilai $f(0.99)=$ (desimal, 2 angka di belakang koma)`, fmt: 'num', ans: 1.99, tol: 0.006, hint: r`$\frac{0.99^2-1}{0.99-1}$.`, why: 'Mendekati dari kiri.' },
          { prompt: r`Tebakan $\lim_{x\to1}f(x)=$`, fmt: 'num', ans: 2, hint: 'Nilai f(1.01) ≈ 2.01.', why: 'Kiri dan kanan menuju angka yang sama.' },
        ],
      },
    },
  },
  {
    id: 'limcalc', week: 7, island: 'limit', name: 'Menghitung Limit', rps: '3.2', prereq: ['limconcept'], lab: 'limit',
    objective: 'Menghitung limit bentuk 0/0 dengan faktorisasi, perkalian sekawan, dan limit trigonometri.',
    lesson: {
      discover: {
        what: r`Coba substitusi dulu. Jika hasilnya $\frac00$ (bentuk tak tentu), sederhanakan: faktorkan, kalikan sekawan, atau pakai $\lim_{x\to0}\frac{\sin x}{x}=1$.`,
        why: r`$\frac00$ bukan jawaban: ia sinyal bahwa ada faktor yang bisa dicoret. Turunan dari definisi selalu menghasilkan $\frac00$.`,
        problem: r`Mengubah ekspresi menjadi bentuk lain yang sama di sekitar $a$ tetapi bisa disubstitusi.`,
        where: r`Turunan dari definisi, asimtot, kekontinuan.`,
        connect: r`Faktorisasi dari Pulau Fondasi menjadi senjata utama.`,
        analogy: r`$\frac00$ seperti peta yang tintanya luntur di satu titik. Kamu tidak menyerah; kamu menggambar ulang jalannya di sekitar titik itu.`,
      },
      labNote: 'Bandingkan tabel nilai dengan hasil aljabar. Pilih sin x / x: nilai f mendekati 1 walau f(0) tidak terdefinisi.',
      example: {
        problem: r`Hitung $\displaystyle\lim_{x\to4}\frac{\sqrt{x}-2}{x-4}$.`,
        steps: [
          ['Diketahui', r`Substitusi langsung: $\frac{0}{0}$.`, 'Bentuk tak tentu, butuh manipulasi.'],
          ['Metode', r`Kalikan sekawan $\frac{\sqrt x+2}{\sqrt x+2}$.`, r`$(\sqrt x-2)(\sqrt x+2)=x-4$ akan mencoret penyebut.`],
          ['Aljabar', r`$\frac{x-4}{(x-4)(\sqrt x+2)}=\frac{1}{\sqrt x+2}$ untuk $x\ne4$.`, 'Pencoretan sah karena limit tidak melihat x = 4 itu sendiri.'],
          ['Hasil', r`$\frac{1}{\sqrt4+2}=\frac14$.`, 'Sekarang substitusi aman.'],
          ['Verifikasi', r`$x=4.01$: $\frac{0.0025}{0.01}\approx0.2498$ ✓.`, 'Cek numerik.'],
        ],
      },
      guided: {
        problem: r`$\displaystyle\lim_{x\to3}\frac{x^2-9}{x-3}$`,
        steps: [
          { prompt: r`Faktorkan pembilang: $x^2-9=(x-3)(\dots)$. Isi titik-titik:`, fmt: 'expr', ans: 'x+3', hint: 'Selisih dua kuadrat.', why: 'Mencari faktor yang sama dengan penyebut.' },
          { prompt: 'Nilai limitnya =', fmt: 'num', ans: 6, wrong: [[0, r`$\frac00$ bukan 0. Coret faktor $(x-3)$ dulu.`]], hint: 'Substitusi x = 3 ke x + 3.', why: 'Setelah dicoret, substitusi langsung.' },
        ],
      },
    },
  },
  {
    id: 'liminf', week: null, enrichment: true, island: 'limit', name: 'Limit di Tak Hingga', rps: '3.3 (pengayaan)', prereq: ['limcalc'], lab: 'limit',
    objective: 'Menghitung limit x → ∞ dan membaca asimtot datar/tegak.',
    lesson: {
      discover: {
        what: r`$\lim_{x\to\infty}f(x)=L$ berarti grafik mendatar menuju $y=L$ (asimtot datar). Untuk fungsi rasional, bagi dengan pangkat tertinggi penyebut.`,
        why: r`Untuk mengetahui perilaku jangka panjang: apakah suatu besaran stabil, tumbuh, atau meluruh.`,
        problem: r`Menangani $\frac{\infty}{\infty}$ dan $\infty-\infty$.`,
        where: r`Sketsa grafik, asimtot, integral tak wajar (lanjutan).`,
        connect: r`Pelengkap limit biasa; bentuk tak tentu kembali muncul.`,
        analogy: r`Seperti dua kapal yang sama-sama melaju sangat jauh: yang penting adalah perbandingan kecepatan, bukan jaraknya.`,
      },
      labNote: 'Pilih fungsi rasional dan perhatikan garis putus-putus asimtot ketika x makin besar.',
      example: {
        problem: r`$\displaystyle\lim_{x\to\infty}\left(\sqrt{x^2+4x}-x\right)$`,
        steps: [
          ['Diketahui', r`Bentuk $\infty-\infty$, tak tentu.`, 'Tidak bisa langsung dianggap 0.'],
          ['Metode', r`Kalikan sekawan: $\frac{(x^2+4x)-x^2}{\sqrt{x^2+4x}+x}=\frac{4x}{\sqrt{x^2+4x}+x}$.`, 'Mengubah selisih menjadi pecahan.'],
          ['Aljabar', r`Bagi dengan $x$: $\frac{4}{\sqrt{1+4/x}+1}$.`, r`$\sqrt{x^2}=x$ untuk $x>0$.`],
          ['Hasil', r`$\frac{4}{1+1}=2$.`, r`Karena $\frac4x\to0$.`],
        ],
      },
      guided: {
        problem: r`$\displaystyle\lim_{x\to\infty}\frac{3x^2-x}{2x^2+5}$`,
        steps: [
          { prompt: 'Pangkat tertinggi penyebut adalah…', fmt: 'mc', choices: [r`$x^2$`, r`$x$`, r`$x^3$`], ans: 0, hint: 'Lihat 2x² + 5.', why: 'Kita membagi dengan pangkat ini.' },
          { prompt: 'Nilai limitnya =', fmt: 'num', ans: 1.5, hint: 'Suku −x/x² dan 5/x² menuju 0.', why: 'Rasio koefisien utama.' },
        ],
      },
    },
  },
  {
    id: 'cont', week: 7, island: 'limit', name: 'Kekontinuan', rps: '3.4', prereq: ['limcalc'], lab: 'continuity',
    objective: 'Memeriksa tiga syarat kontinu, mengklasifikasi diskontinuitas, dan mencari parameter agar kontinu.',
    lesson: {
      discover: {
        what: r`$f$ kontinu di $a$ jika: (1) $f(a)$ terdefinisi, (2) $\lim_{x\to a}f(x)$ ada, (3) keduanya sama. Gagal salah satu: lubang (bisa dihapus), loncatan, atau asimtot tegak.`,
        why: r`Banyak teorema (nilai antara, ekstrem di selang tertutup, TFK) hanya berlaku untuk fungsi kontinu.`,
        problem: r`Memastikan grafik bisa digambar tanpa mengangkat pena, dan memperbaiki fungsi sepotong-sepotong.`,
        where: r`Uji ekstrem mutlak pada $[a,b]$, keterdiferensialan, integral tentu.`,
        connect: r`Syarat kedua adalah limit dari topik sebelumnya.`,
        analogy: r`Jembatan antar pulau: harus ada tiangnya ($f(a)$), jalan dari kiri dan kanan harus bertemu (limit ada), dan bertemu tepat di tiang itu.`,
      },
      labNote: 'Atur a, b, c sampai ketiga syarat bercentang hijau. Coba buat lubang, lalu loncatan.',
      example: {
        problem: r`Cari $k$ agar $f(x)=\begin{cases}x^2+k, & x<2\\ 3x-1, & x\ge2\end{cases}$ kontinu.`,
        steps: [
          ['Konsep', r`Titik rawan hanya di $x=2$ (tempat rumus berganti).`, 'Setiap potongan polinomial sudah kontinu.'],
          ['Substitusi', r`Limit kiri: $4+k$. Limit kanan = $f(2)$: $5$.`, 'Hitung kedua sisi.'],
          ['Hasil', r`$4+k=5 \Rightarrow k=1$.`, 'Samakan kedua sisi.'],
        ],
      },
      guided: {
        problem: r`$f(x)=\dfrac{x^2-4}{x-2}$ di $x=2$.`,
        steps: [
          { prompt: r`$\lim_{x\to2}f(x)=$`, fmt: 'num', ans: 4, hint: 'Faktorkan pembilang.', why: 'Syarat kedua kekontinuan.' },
          { prompt: 'Jenis diskontinuitas di x = 2:', fmt: 'mc', choices: ['Dapat dihapus (lubang)', 'Loncatan', 'Asimtot tegak'], ans: 0, hint: 'Limit ada, tetapi f(2) tidak terdefinisi.', why: 'Bisa diperbaiki dengan mendefinisikan f(2) = 4.' },
        ],
      },
    },
  },
  // ===================== PULAU 4: TURUNAN =====================
  {
    id: 'tangent', week: 9, island: 'turunan', name: 'Garis Singgung & Laju Perubahan', rps: '4.1–4.2', prereq: ['limcalc', 'line'], lab: 'derivative',
    objective: 'Memaknai turunan sebagai limit gradien garis potong dan sebagai laju sesaat.',
    lesson: {
      discover: {
        what: r`$f'(a)=\displaystyle\lim_{h\to0}\frac{f(a+h)-f(a)}{h}$: gradien garis potong ketika titik kedua digeser mendekati titik pertama, sehingga menjadi garis singgung.`,
        why: r`Laju rata-rata mudah dihitung, tetapi kita ingin laju **sesaat**: kecepatan tepat pada satu detik, bukan rata-rata perjalanan.`,
        problem: r`Menghitung kemiringan kurva di satu titik.`,
        where: r`Seluruh Bab 4–5: aturan turunan, optimisasi, laju terkait, garis singgung.`,
        connect: r`Gabungan gradien garis (Pulau 1) dan limit $\frac00$ (Pulau 3).`,
        analogy: r`Speedometer kapal menunjukkan kecepatan sesaat. Ia "memotret" jarak yang ditempuh dalam selang waktu yang sangat-sangat kecil.`,
      },
      labNote: 'Geser h menuju 0: garis potong (oranye) berputar menjadi garis singgung (biru). Bandingkan gradien rata-rata dan sesaat.',
      example: {
        problem: r`Tentukan garis singgung $y=x^3$ di $x=1$.`,
        steps: [
          ['Diketahui', r`Titik singgung $(1,1)$.`, 'f(1) = 1.'],
          ['Konsep', r`Gradien singgung $m=f'(1)$.`, 'Turunan = gradien garis singgung.'],
          ['Metode', r`$f'(x)=3x^2 \Rightarrow m=3$.`, 'Aturan pangkat (dibuktikan dari definisi di lab).'],
          ['Substitusi', r`$y-1=3(x-1)$.`, 'Bentuk titik-gradien.'],
          ['Hasil', r`$y=3x-2$.`, 'Garis singgung.'],
          ['Verifikasi', r`Garis melewati $(1,1)$ ✓ dan di dekat $x=1$ hampir menempel kurva.`, 'Cek di lab.'],
        ],
      },
      guided: {
        problem: r`$f(x)=x^2$ di $x=3$ dari definisi.`,
        steps: [
          { prompt: r`Sederhanakan $\frac{(3+h)^2-9}{h}$ untuk $h\ne0$:`, fmt: 'expr', ans: '6+h', vars: ['h'], hint: r`$(3+h)^2=9+6h+h^2$.`, why: 'Mencoret h menghilangkan bentuk 0/0.' },
          { prompt: r`Ambil $h\to0$: $f'(3)=$`, fmt: 'num', ans: 6, hint: 'Substitusi h = 0.', why: 'Limit gradien garis potong.' },
        ],
      },
    },
  },
  {
    id: 'rules', week: 9, island: 'turunan', name: 'Aturan Diferensiasi', rps: '4.3', prereq: ['tangent'], lab: 'derivative',
    objective: 'Menggunakan aturan pangkat, jumlah, hasil kali, hasil bagi, dan turunan trigonometri.',
    lesson: {
      discover: {
        what: r`$(x^n)'=nx^{n-1}$; $(uv)'=u'v+uv'$; $\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}$; $(\sin x)'=\cos x$, $(\cos x)'=-\sin x$, $(\tan x)'=\sec^2x$.`,
        why: r`Menghitung limit definisi setiap kali terlalu lama. Aturan-aturan ini adalah hasil limit yang sudah dibuktikan sekali untuk selamanya.`,
        problem: r`Menurunkan fungsi apa pun yang dibangun dari fungsi dasar.`,
        where: r`Semua aplikasi turunan, dan dibalik untuk integral.`,
        connect: r`Setiap aturan adalah limit definisi dari topik sebelumnya.`,
        analogy: r`Aturan turunan seperti rumus navigasi siap pakai: tidak perlu mengukur bintang dari nol setiap malam.`,
      },
      labNote: 'Bandingkan nilai turunan numerik di lab dengan hasil aturanmu pada beberapa titik.',
      example: {
        problem: r`Turunkan $f(x)=\dfrac{x^2+1}{x-1}$.`,
        steps: [
          ['Konsep', r`Hasil bagi: $u=x^2+1$, $v=x-1$.`, 'Identifikasi pembilang dan penyebut.'],
          ['Metode', r`$u'=2x$, $v'=1$; $f'=\frac{u'v-uv'}{v^2}$.`, 'Urutan pembilang: u′v dulu, lalu dikurangi uv′.'],
          ['Substitusi', r`$\frac{2x(x-1)-(x^2+1)}{(x-1)^2}$.`, 'Masukkan semua bagian.'],
          ['Aljabar', r`$=\frac{x^2-2x-1}{(x-1)^2}$.`, r`$2x^2-2x-x^2-1$.`],
          ['Verifikasi', r`Di $x=2$: hasil $\frac{4-4-1}{1}=-1$; numerik $\frac{f(2.001)-f(1.999)}{0.002}\approx-1$ ✓.`, 'Cek numerik mendeteksi salah tanda.'],
        ],
      },
      guided: {
        problem: r`$f(x)=x^2\sin x$`,
        steps: [
          { prompt: r`Dengan $u=x^2$, maka $u'=$`, fmt: 'expr', ans: '2x', hint: 'Aturan pangkat.', why: 'Bagian pertama aturan hasil kali.' },
          { prompt: r`Dengan $v=\sin x$, maka $v'=$`, fmt: 'expr', ans: 'cos(x)', hint: 'Turunan sinus.', why: 'Bagian kedua.' },
          { prompt: r`$f'(x)=u'v+uv'=$`, fmt: 'expr', ans: '2x sin(x) + x^2 cos(x)', wrong: [['2x cos(x)', 'Turunan hasil kali bukan hasil kali turunan. Gunakan u′v + uv′.']], hint: 'Gabungkan.', why: 'Aturan hasil kali.' },
        ],
      },
    },
  },
  {
    id: 'chain', week: 9, island: 'turunan', name: 'Aturan Rantai', rps: '4.4', prereq: ['rules', 'func'], lab: 'derivative',
    objective: 'Menurunkan fungsi komposisi dengan aturan rantai, termasuk rantai berlapis.',
    lesson: {
      discover: {
        what: r`Jika $y=f(g(x))$, maka $y'=f'(g(x))\cdot g'(x)$: turunan fungsi luar (dengan isi tetap) **dikali** turunan fungsi dalam.`,
        why: r`Hampir semua fungsi nyata adalah komposisi: $\sin(x^2)$, $\sqrt{x^2+9}$, $(3x+2)^5$.`,
        problem: r`Mengukur laju perubahan berantai: $y$ bergantung pada $u$, $u$ bergantung pada $x$.`,
        where: r`Diferensiasi implisit, laju terkait, substitusi integral (aturan rantai yang dibalik).`,
        connect: r`Komposisi dari Selat Fungsi bertemu aturan turunan.`,
        analogy: r`Roda gigi: jika roda besar berputar 2 kali lebih cepat dari roda sedang, dan roda sedang 3 kali lebih cepat dari roda kecil, maka roda besar 6 kali lebih cepat. Laju dikalikan.`,
      },
      labNote: 'Pilih sin(x²): bandingkan gradien di lab dengan cos(x²) (salah) dan 2x·cos(x²) (benar).',
      example: {
        problem: r`Turunkan $y=\cos^3(2x)$.`,
        steps: [
          ['Konsep', r`Tiga lapis: pangkat tiga ← cosinus ← $2x$.`, 'Kupas dari luar ke dalam.'],
          ['Metode', r`Luar: $(\,\cdot\,)^3 \to 3(\,\cdot\,)^2$. Tengah: $\cos \to -\sin$. Dalam: $2x\to2$.`, 'Setiap lapis menyumbang satu faktor.'],
          ['Substitusi', r`$y'=3\cos^2(2x)\cdot(-\sin2x)\cdot2$.`, 'Kalikan semua faktor.'],
          ['Hasil', r`$y'=-6\cos^2(2x)\sin(2x)$.`, 'Sederhanakan koefisien.'],
          ['Verifikasi', r`Lupa faktor 2 dari lapisan terdalam adalah kesalahan paling umum.`, 'Hitung jumlah lapis = jumlah faktor.'],
        ],
      },
      guided: {
        problem: r`Turunkan $y=\sin(x^2)$.`,
        steps: [
          { prompt: 'Fungsi luarnya adalah…', fmt: 'mc', choices: [r`$\sin u$`, r`$u^2$`, r`$x^2$`], ans: 0, hint: 'Operasi yang dikerjakan terakhir.', why: 'Langkah 1: identifikasi luar.' },
          { prompt: r`Fungsi dalam $u=$`, fmt: 'expr', ans: 'x^2', hint: 'Isi di dalam sinus.', why: 'Langkah 2: identifikasi dalam.' },
          { prompt: r`Turunan luar dengan isi tetap: $\cos(\dots)$. Tulis lengkap:`, fmt: 'expr', ans: 'cos(x^2)', wrong: [['cos(2x)', 'Isi fungsi luar tetap x², jangan diturunkan di dalam cosinus.']], hint: 'Isi tidak diubah.', why: 'Langkah 3.' },
          { prompt: r`Turunan dalam $u'=$`, fmt: 'expr', ans: '2x', hint: 'Aturan pangkat.', why: 'Langkah 4.' },
          { prompt: r`Gabungkan: $y'=$`, fmt: 'expr', ans: '2x cos(x^2)', wrong: [['cos(x^2)', 'Wah Kapten, fungsi dalamnya hilang! Kalikan juga dengan turunan dalam 2x.']], hint: 'Kalikan langkah 3 dan 4.', why: 'Langkah 5: aturan rantai.' },
        ],
      },
    },
  },
  {
    id: 'implicit', week: 9, island: 'turunan', name: 'Diferensiasi Implisit', rps: '4.4', prereq: ['chain'], lab: 'derivative',
    objective: 'Menurunkan persamaan F(x, y) = 0 terhadap x dan mencari dy/dx serta garis singgung.',
    lesson: {
      discover: {
        what: r`Jika $y$ tidak dinyatakan eksplisit, turunkan kedua ruas terhadap $x$ dan perlakukan $y$ sebagai fungsi $x$: $\frac{d}{dx}y^n=ny^{n-1}\frac{dy}{dx}$.`,
        why: r`Kurva seperti lingkaran $x^2+y^2=25$ tidak bisa ditulis sebagai satu fungsi $y=f(x)$, tetapi tetap punya garis singgung.`,
        problem: r`Mencari gradien tanpa harus menyelesaikan $y$.`,
        where: r`Garis singgung kurva implisit, laju terkait, turunan fungsi invers.`,
        connect: r`Ini aturan rantai dengan fungsi dalam $y(x)$.`,
        analogy: r`Seperti mengikuti dua kapal yang terikat tali: kamu tidak tahu rute masing-masing, tetapi tahu hubungan keduanya sehingga bisa menghitung kecepatan relatif.`,
      },
      labNote: 'Pilih fungsi akar √(25 − x²) (setengah lingkaran atas): bandingkan gradien di lab dengan −x/y.',
      example: {
        problem: r`Gradien singgung $x^2+xy+y^2=7$ di $(1,2)$.`,
        steps: [
          ['Metode', r`Turunkan kedua ruas: $2x+\big(y+xy'\big)+2yy'=0$.`, r`$xy$ butuh aturan hasil kali; $y^2$ butuh aturan rantai.`],
          ['Aljabar', r`$y'(x+2y)=-(2x+y) \Rightarrow y'=-\frac{2x+y}{x+2y}$.`, 'Kumpulkan suku y′.'],
          ['Substitusi', r`$y'=-\frac{2+2}{1+4}=-\frac45$.`, 'Masukkan titik.'],
          ['Verifikasi', r`Titik memenuhi kurva: $1+2+4=7$ ✓.`, 'Selalu cek titiknya ada di kurva.'],
        ],
      },
      guided: {
        problem: r`$x^2+y^2=25$`,
        steps: [
          { prompt: r`Turunan $y^2$ terhadap $x$ adalah…`, fmt: 'mc', choices: [r`$2y\,y'$`, r`$2y$`, r`$0$`], ans: 0, wrong: [[1, 'y adalah fungsi x, jadi perlu dikali y′ (aturan rantai).']], hint: 'Aturan rantai.', why: 'Inti diferensiasi implisit.' },
          { prompt: r`Maka $\frac{dy}{dx}=$`, fmt: 'expr', ans: '-x/y', vars: ['x', 'y'], dom: [0.5, 4], hint: '2x + 2y y′ = 0.', why: 'Selesaikan untuk y′.' },
        ],
      },
    },
  },
];
