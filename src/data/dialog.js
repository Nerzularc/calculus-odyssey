// Dialog Kapiten Miu: ditulis sebelumnya, dipilih secara deterministik sesuai konteks.
// Tidak ada AI: setiap kalimat dipicu oleh kondisi yang jelas (benar/salah/petunjuk/topik).

export const MIU = {
  greet: [
    'Ahoy, Kapten! Angin bagus hari ini untuk berlayar ke pulau berikutnya.',
    'Meong! Peta sudah kubentangkan. Mau lanjut dari mana kita?',
    'Selamat datang kembali di geladak! Kompasku menunjuk ke latihan hari ini.',
  ],
  correct: [
    'Tepat sekali, Kapten! Langkahmu rapi.',
    'Meong-tastis! Jawabanmu benar.',
    'Lurus seperti garis singgung! Benar.',
    'Kompasku berputar gembira. Benar!',
  ],
  correctNoHint: [
    'Benar tanpa petunjuk sama sekali. Itu tanda pemahaman yang sesungguhnya!',
    'Mandiri dan tepat! Navigator sejati tidak butuh peta cadangan.',
  ],
  correctAfterWrong: [
    'Nah! Kesalahan tadi sudah kamu perbaiki sendiri. Justru begini cara belajar yang kuat.',
    'Kamu menemukan jalannya kembali. Ingat-ingat jebakan tadi, ya.',
  ],
  wrong: [
    'Hmm, belum tepat. Kita lihat bagian mana yang meleset.',
    'Ombaknya sedikit membelokkan kapal. Coba periksa lagi langkahmu.',
    'Hampir semua penjelajah pernah tersandung di sini. Mari kita bedah.',
  ],
  wrongRepeated: [
    'Tidak apa-apa, Kapten. Kesalahan berulang artinya kita menemukan bagian yang perlu dilatih. Coba buka petunjuk pertama.',
    'Tarik napas dulu. Mau lihat contoh serupa yang sudah diselesaikan? Setelah itu kita coba lagi dengan angka baru.',
  ],
  hint: ['Ini petunjuk dariku. Coba pikirkan dulu sebelum membuka yang berikutnya.', 'Teropongku menangkap sesuatu…'],
  invalid: ['Aku belum bisa membaca tulisannya. Contoh format: 3x^2 - 2, sqrt(x), sin(x^2), 8pi/3.'],
  bossWin: ['Bosnya tumbang! Kamu menunjukkan pemahaman, bukan sekadar hafalan.', 'Luar biasa! Pulau ini resmi kamu taklukkan.'],
  bossLose: ['Bosnya masih bertahan, tapi kita tahu titik lemahnya sekarang. Latih topik yang disarankan, lalu tantang lagi.'],
  breakTime: ['Sudah 25 menit fokus. Istirahat 5 menit? Otak menyimpan pelajaran saat beristirahat.'],
  review: ['Ada topik yang waktunya diulang hari ini. Mengingat kembali setelah jeda membuat ingatan lebih awet.'],
  examStart: ['Mode ujian: tanpa petunjuk dan tanpa solusi sampai selesai. Atur waktumu, tandai soal yang ragu.'],
  topic: {
    real: 'Garis bilangan adalah pantai kita. Titik kritis membagi pantai menjadi ruas-ruas.',
    abs: 'Nilai mutlak itu jarak. |x − 2| < 3 artinya "kurang dari 3 langkah dari 2".',
    line: 'Gradien adalah kemiringan. Nanti turunan adalah gradien garis singgung!',
    conic: 'Lengkapkan kuadrat supaya pusat dan puncak terlihat jelas.',
    func: 'Komposisi: kerjakan yang paling dalam dulu, seperti singgah di pelabuhan berurutan.',
    inverse: 'Invers membalik perjalanan: dari tujuan kembali ke asal.',
    explog: 'Logaritma menjawab "pangkat berapa?". Selalu cek domainnya positif!',
    trig: 'Gunakan radian dan perhatikan kuadran untuk tanda.',
    limconcept: 'Limit melihat tetangga, bukan titiknya sendiri.',
    limcalc: '0/0 bukan jawaban. Itu sinyal ada faktor yang bisa dicoret.',
    liminf: 'Di kejauhan, suku berpangkat tertinggi yang berkuasa.',
    cont: 'Kontinu: tiang ada, jalan kiri dan kanan bertemu tepat di tiang.',
    tangent: 'Geser titik kedua mendekat: garis potong berubah jadi garis singgung.',
    rules: 'Turunan hasil kali bukan hasil kali turunan!',
    chain: 'Luar dulu, isi tetap, lalu kalikan turunan dalam. Jangan tinggalkan fungsi dalam di dermaga!',
    implicit: 'Setiap kali menurunkan y, tempelkan y′.',
    mono: 'Tanda f′ memberi arah, tanda f″ memberi lengkungan.',
    extrema: 'Lihat gradien sebelum dan sesudah titik: berubah dari + ke − atau sebaliknya?',
    optim: 'Jangan lupa ujung selang. Kadang harta ada di tepi pulau!',
    antider: 'Integral menaikkan pangkat. Dan jangan lupakan si kecil + C.',
    subst: 'Cari fungsi dalam yang turunannya ikut muncul.',
    riemann: 'Makin tipis persegi panjangnya, makin pas dengan kurva.',
    ftc: 'Pada integral tentu dengan substitusi, batasnya ikut berlayar ke u.',
    between: 'Atas dikurangi bawah. Titik potong adalah batas integral.',
    disk: 'Sebelum mengintegralkan, cek jari-jari cakram: apakah diukur dari kurva ke sumbu putar?',
    arc: 'Ruas kecil miring: √(1 + f′²) dx, bukan dx.',
    surface: 'Luas kulit: keliling 2πf dikali ruas miring ds.',
    matop: 'Baris kali kolom. Dan ingat, AB biasanya tidak sama dengan BA.',
    obe: 'OBE: tukar, skala tak nol, tambah kelipatan baris lain.',
    spl: 'Eliminasi satu variabel, lalu substitusi balik.',
    det: 'ad − bc. Kalau nol, matriks tidak bisa dibalik.',
  },
  recommend: {
    weak: (name) => `Kusarankan kita latih "${name}" dulu. Akurasimu di sana masih bisa naik.`,
    prereq: (name, pre) => `Kesalahan di "${name}" sering berakar di "${pre}". Yuk, perkuat fondasinya sebentar.`,
    next: (name) => `Kamu siap untuk tantangan berikutnya: "${name}".`,
  },
};

export function pickLine(list, seed = Date.now()) {
  if (!list || !list.length) return '';
  return list[Math.abs(Math.floor(seed)) % list.length];
}
