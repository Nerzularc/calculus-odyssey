// "Tebak dulu" untuk setiap laboratorium: prediksi → amati di lab → penjelasan.
export const PREDICTIONS = {
  disk: [
    { q: 'Daerah di bawah $y=\\sqrt x$ diputar mengelilingi garis $y=-1$, bukan sumbu-x. Volumenya dibanding semula…', choices: ['Lebih besar', 'Sama', 'Lebih kecil'], ans: 0, why: 'Setiap irisan menjadi cincin dengan R = √x + 1 dan r = 1, luasnya π(x + 2√x) > πx.', try: 'Pilih preset dengan sumbu y = −1 dan bandingkan volumenya.' },
    { q: 'Untuk kurva yang naik, jumlah volume cakram titik kanan saat n digandakan akan…', choices: ['Turun mendekati volume eksak dari atas', 'Naik mendekati volume eksak dari bawah', 'Tidak berubah'], ans: 0, why: 'Cakram titik kanan memakai jari-jari terbesar di tiap irisan, jadi selalu kelebihan; makin tipis, kelebihannya makin kecil.' , try: 'Geser jumlah cakram n dan perhatikan angka "jumlah cakram" dibanding integral.' },
  ],
  derivative: [
    { q: 'Untuk $f(x)=x^2$ di $a=1$ dengan $h>0$, gradien garis potong dibanding $f\'(1)=2$…', choices: ['Lebih besar', 'Lebih kecil', 'Sama'], ans: 0, why: 'Gradien garis potongnya ((1 + h)² − 1)/h = 2 + h, selalu lebih dari 2 untuk h > 0.', try: 'Geser h dari kanan menuju 0.' },
    { q: 'Saat h → 0 dari kiri (h < 0) pada fungsi yang mulus, gradien garis potong…', choices: ['Menuju nilai yang sama dengan dari kanan', 'Menuju nilai lain', 'Tidak punya limit'], ans: 0, why: 'Fungsi terdiferensial punya turunan kiri = turunan kanan.', try: 'Buat h negatif lalu dekatkan ke 0.' },
  ],
  analysis: [
    { q: 'Di titik tempat $f\'$ berganti tanda dari + ke −, f memiliki…', choices: ['Maksimum lokal', 'Minimum lokal', 'Titik belok'], ans: 0, why: 'f naik lalu turun: puncak.', try: 'Cari titik tempat grafik f′ memotong sumbu-x dari atas.' },
    { q: 'Jika $f\'\'>0$ pada suatu selang, grafik f di selang itu…', choices: ['Cekung ke atas', 'Cekung ke bawah', 'Pasti naik'], ans: 0, why: 'f″ > 0 berarti kemiringan bertambah: bentuk mangkuk. Cekung tidak menentukan naik/turun.', try: 'Bandingkan daerah f″ > 0 dengan bentuk grafik f.' },
  ],
  riemann: [
    { q: 'Untuk fungsi yang turun, jumlah Riemann titik kiri…', choices: ['Melebihi nilai eksak', 'Kurang dari nilai eksak', 'Selalu tepat'], ans: 0, why: 'Pada fungsi turun, ujung kiri adalah titik tertinggi tiap subselang.', try: 'Pilih fungsi yang turun dan metode kiri.' },
    { q: 'Aturan trapesium untuk fungsi cekung ke atas memberi hasil…', choices: ['Sedikit melebihi nilai eksak', 'Sedikit kurang', 'Tepat'], ans: 0, why: 'Tali busur fungsi cekung ke atas berada di atas grafiknya.', try: 'Pilih trapesium dan bandingkan dengan nilai eksak.' },
  ],
  between: [
    { q: 'Kedua kurva bersilangan di tengah selang. Jika kamu mengintegralkan (f − g) sekali saja dari ujung ke ujung, hasilnya…', choices: ['Lebih kecil dari luas sebenarnya', 'Sama dengan luas', 'Lebih besar dari luas'], ans: 0, why: 'Bagian tempat g di atas f bernilai negatif dan mengurangi total. Pecah integral di titik potong.', try: 'Pilih preset kurva bersilangan.' },
  ],
  arc: [
    { q: 'Poligon pendekatan dengan ruas makin banyak, panjangnya…', choices: ['Naik mendekati panjang kurva, tidak pernah melebihinya', 'Turun mendekati panjang kurva', 'Bisa melebihi panjang kurva'], ans: 0, why: 'Ruas garis adalah jarak terpendek antardua titik, jadi poligon tidak pernah lebih panjang dari kurvanya.', try: 'Tambah jumlah ruas n.' },
  ],
  limit: [
    { q: 'Fungsi tidak terdefinisi di x = a. Apakah limitnya di a masih mungkin ada?', choices: ['Ya, limit tidak bergantung pada nilai di titik itu', 'Tidak mungkin', 'Hanya jika nilainya 0'], ans: 0, why: 'Limit melihat nilai di sekitar a, bukan di a.', try: 'Dekati titik berlubang dari kiri dan kanan.' },
    { q: 'Jika limit kiri dan limit kanan berbeda, maka limitnya…', choices: ['Tidak ada', 'Rata-rata keduanya', 'Sama dengan limit kanan'], ans: 0, why: 'Limit (dua sisi) ada hanya jika kedua limit sepihak sama.', try: 'Pilih fungsi loncatan.' },
  ],
  continuity: [
    { q: 'Fungsi dengan "lubang" (titik dihapus) di x = a. Limitnya di a…', choices: ['Ada, tetapi fungsi tidak kontinu', 'Tidak ada', 'Ada dan fungsi kontinu'], ans: 0, why: 'Diskontinuitas dapat dihapus: limit ada, tetapi tidak sama dengan nilai fungsi (atau nilainya tidak ada).', try: 'Buat lubang lalu periksa tiga syarat kontinu.' },
  ],
  transform: [
    { q: '$y=f(x-2)$ menggeser grafik f…', choices: ['2 satuan ke kanan', '2 satuan ke kiri', '2 satuan ke atas'], ans: 0, why: 'Nilai yang dulu muncul di x kini muncul di x + 2.', try: 'Ubah geseran horizontal menjadi 2.' },
    { q: '$y=-f(x)$ mencerminkan grafik terhadap…', choices: ['Sumbu-x', 'Sumbu-y', 'Garis y = x'], ans: 0, why: 'Setiap nilai y berganti tanda, x tetap.', try: 'Aktifkan pencerminan vertikal.' },
  ],
  unitcircle: [
    { q: 'Pada lingkaran satuan, $\\sin\\theta$ adalah…', choices: ['Koordinat y titik', 'Koordinat x titik', 'Panjang busur'], ans: 0, why: 'Titik di lingkaran satuan adalah (cos θ, sin θ).', try: 'Geser sudut dan amati koordinatnya.' },
    { q: 'Jika θ ditambah 2π, nilai sin θ…', choices: ['Tetap sama', 'Berganti tanda', 'Bertambah 2π'], ans: 0, why: 'Satu putaran penuh kembali ke titik yang sama: periode 2π.', try: 'Putar sudut satu putaran penuh.' },
  ],
  matrix: [
    { q: 'Matriks dengan det = 0 memetakan persegi satuan menjadi…', choices: ['Ruas garis atau titik (luas 0)', 'Persegi yang lebih kecil', 'Persegi panjang'], ans: 0, why: '|det| adalah faktor skala luas. Luas 0 berarti bidang dipipihkan.', try: 'Atur entri sehingga baris sebanding.' },
    { q: 'det negatif berarti transformasi…', choices: ['Membalik orientasi (ada pencerminan)', 'Memperkecil luas', 'Tidak bisa dibalik'], ans: 0, why: 'Tanda determinan menyatakan orientasi; besarnya menyatakan skala luas.', try: 'Tukar dua kolom dan amati arah persegi.' },
  ],
};
