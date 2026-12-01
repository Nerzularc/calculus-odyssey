# ⚓ Calculus Odyssey: The Lost Archipelago

> *"Master the Mathematics. Conquer the Islands."*

Petualangan RPG untuk menguasai **Kalkulus 1 ITS dalam 14 hari**: limit, turunan, aplikasi turunan, integral, dan materi Pekan 14 (luas antar kurva, **metode cakram/cincin**, panjang kurva, luas permukaan benda putar), ditemani **Kapiten Miu**, kucing bajak laut mentor.

![Peta kepulauan](docs/art/map.svg)

## Tiga pengalaman inti

| Mode | Isinya |
|---|---|
| 🗺️ **Penjelajahan** | 8 pulau dengan cerita, titik pemeriksaan (topik), misi, mini-boss, boss, dan hadiah. Pulau terbuka setelah prasyarat dikuasai (mini-boss lulus atau ≥50% topik "Cakap"); pulau lama selalu bisa dikunjungi lagi. |
| 🐱 **Mentor** | Kapiten Miu (6 ekspresi beranimasi) memperkenalkan konsep, memberi 3 tingkat petunjuk, mendiagnosis **mengapa** jawaban salah, merayakan pemahaman, dan merekomendasikan latihan berikutnya. **Tanpa AI**: semua dialog ditulis sebelumnya dan dipicu kondisi yang jelas. |
| 🔬 **Laboratorium** | 11 simulasi interaktif, termasuk **Metode Cakram 3D** (sapuan rotasi 0→360°, irisan cakram/cincin, jumlah cakram → integral, sumbu-x/sumbu-y/garis y = −1, putar & zoom). |

## Fitur

- **Ruang Belajar 6 tahap** untuk 31 topik: Temukan → Visualisasi → Contoh Terbimbing → Latihan Terbimbing (per langkah) → Tantangan Mandiri → Boss Topik.
- **Bank soal 159 soal dasar terverifikasi + 24 generator berparameter**, 3 level (Pemula, Menengah, Ujian), 10 kategori pola soal (A–J), 8 format: pilihan ganda, angka, ekspresi matematika, daftar nilai, urutan langkah, cocokkan grafik, penggeser interaktif, dan soal multi-bagian.
- **Validasi jawaban sungguhan**: ekspresi diuji di 40 titik acak berbenih (bukan cocok-teks), mode "+C" untuk anti-turunan, toleransi numerik, bentuk eksak (`8pi/3`, `sqrt(2)`), pratinjau rumus langsung saat mengetik.
- **Diagnosis kesalahan**: pesan khusus per miskonsepsi (lupa turunan dalam, π(R−r)², diameter sebagai jari-jari, batas substitusi tidak diganti, tanda terbalik, faktor pengali, selisih konstanta, …).
- **Fitur bantuan**: Jelaskan Kesalahanku, Contoh Serupa, Coba Angka Baru, Ulang Besok.
- **Jurnal Kesalahan** (soal, jawabanmu, jawaban benar, miskonsepsi, koreksi, jadwal review) dan **Jurnal Rumus** yang bisa dicari (makna, syarat, variabel, kapan dipakai, contoh, kesalahan umum).
- **Penguasaan terukur**: *Mengenal → Cakap* (≥80% benar tanpa petunjuk pada ≥5 soal terbaru dari ≥2 jenis) → *Menguasai* (lolos review berjarak hari +1 dan +3). Review otomatis +1/+3/+7 hari.
- **Adaptif**: Latihan Kelemahan menambahkan topik prasyarat yang juga lemah; pemilihan soal menyesuaikan level dan mengutamakan soal baru/pernah salah.
- **RPG yang sehat**: XP untuk transisi penguasaan dan perbaikan kesalahan (bukan menebak berulang), level & gelar, 14 pencapaian, 8 aksesori Miu, harta karun pulau, runtun pemaaf (2 hari jeda/minggu), misi harian (Konsep, Latihan, Penguasaan), sesi selalu berakhir dengan saran istirahat, pengingat istirahat setelah 25 menit fokus.
- **Kampanye 14 hari** dengan tes diagnostik, jalur cepat/normal/remedial per hari, jadwal sesi fokus yang bisa diatur (60–180 menit), tugas yang tercentang otomatis, dan revisi matriks opsional.
- **Arena Boss & simulasi ujian**: Kuis 1, ETS, Kuis 2, EAS (100 menit, cakupan/durasi/jumlah soal bisa diatur), ujian akhir Hari 14, navigasi soal, tanda ragu-ragu, konfirmasi pengumpulan, timer yang bertahan saat halaman dimuat ulang, penilaian parsial soal multi-bagian, analisis per topik, dan tinjauan lengkap (yang diuji, konsep, letak kekeliruan, solusi, soal serupa).
- **Analitik**: akurasi per topik, tren 14 hari, waktu belajar aktif, distribusi kesulitan, progresi penguasaan, peringkat kelemahan, estimasi kesiapan berbasis bukti (tanpa menjanjikan nilai).
- **Progres tersimpan** di localStorage, dengan skema berversi + migrasi, cadangan otomatis bila data korup, serta **ekspor/impor JSON**.
- Responsif (navigasi samping desktop, navigasi bawah mobile), navigasi keyboard, dukungan *reduced motion*.

## Arsitektur

Static frontend **tanpa dependensi dan tanpa build step**. Pilihan ini disengaja: lingkungan pembuatan tidak punya akses npm, dan hasilnya lebih ringan serta tidak bisa rusak karena versi paket.

| Kebutuhan di brief | Implementasi |
|---|---|
| React + Vite | ES modules native + router hash (`src/main.js`), komponen sebagai modul fungsi |
| KaTeX/MathJax | Konverter LaTeX → **MathML Core** sendiri (`src/math/tex.js`), dirender native oleh Chrome, Edge, Firefox, Safari |
| Three.js | Mesin 3D kecil di Canvas 2D: proyeksi perspektif, shading Lambert, painter's algorithm (`src/labs/disk3d.js`) |
| mathjs | Parser + evaluator ekspresi sendiri (`src/math/expr.js`), uji kesetaraan numerik (`src/engine/grade.js`) |
| Vitest | `node:test` bawaan Node ≥ 20 |

```
index.html                 shell HTML
assets/css/main.css        design system (navy, teal, perkamen, emas, koral)
src/
  main.js, app.js          router, shell, store global, pemrosesan event hadiah
  math/                    expr.js (parser), tex.js (LaTeX→MathML), numeric.js
  engine/                  grade.js (validasi), progress.js (penguasaan, XP, review, misi, pencapaian),
                           world.js (pulau, adaptif), exam.js, campaign.js, store.js (localStorage)
  data/                    islands.js, topics-a/b.js (pelajaran), q-*.js (bank soal), formulas.js, dialog.js, bank.js
  labs/                    labs2d.js (10 lab), disk3d.js (lab unggulan), index.js
  ui/                      art.js (ilustrasi SVG), question.js, practice.js, plot.js, dom.js
  pages/                   landing, dashboard, map, learn, arena, lab, boss, campaign, progress, formulas, mistakes, settings
tests/                     bank.test.mjs (verifikasi kunci jawaban), engine.test.mjs
references/sources.md      sumber, pengaruh, lisensi
docs/                      curriculum-matrix.md, art/*.svg
scripts/gen-docs.mjs       menghasilkan docs dari data
```

## Menjalankan secara lokal

```bash
# Python (sudah ada di kebanyakan komputer)
python3 -m http.server 8080
# lalu buka http://localhost:8080
```

ES modules tidak berjalan dari `file://`, jadi gunakan server lokal sederhana (atau ekstensi *Live Server* di VS Code).

## Menguji

```bash
npm test     # = node --test tests/*.test.mjs  (Node ≥ 20, tanpa npm install)
```

178 tes mencakup: setiap soal (kunci diterima, setiap "jawaban salah" memang ditolak, rumus bisa dirender), **verifikasi independen** kunci jawaban (turunan numerik, integral Simpson, limit, akar persamaan, maksimum), 24 generator × 30 benih, langkah latihan terbimbing, validator ekspresi (bentuk setara diterima, bentuk mirip tapi salah ditolak), persistensi + impor/ekspor + pemulihan data korup, kriteria penguasaan & review berjarak, anti-farming XP, runtun pemaaf, timer & penilaian ujian, pembukaan pulau, pemilihan soal adaptif, dan kampanye.

## Deploy ke GitHub Pages

1. Buat repositori baru di GitHub (misalnya `calculus-odyssey`) dan unggah seluruh isi folder ini ke branch `main`:
   ```bash
   git init && git add . && git commit -m "Calculus Odyssey"
   git branch -M main
   git remote add origin https://github.com/USERNAME/calculus-odyssey.git
   git push -u origin main
   ```
2. Di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` akan menjalankan tes lalu menerbitkan situs. Alamatnya: `https://USERNAME.github.io/calculus-odyssey/`.

Semua path relatif dan navigasi memakai hash (`#/map`, `#/learn/disk`), sehingga situs langsung berfungsi di subpath repositori tanpa konfigurasi `base` dan tanpa trik `404.html`.

## Catatan sumber kurikulum

RPS dan Diktat Kalkulus 1 ITS 2023 **tidak tersedia** saat aplikasi dibuat. Cakupan diambil dari deskripsi di master prompt dan dicek silang dengan dokumen publik ITS; tidak ada nomor halaman diktat yang dikutip. Semua penjelasan dan soal ditulis baru. Rincian ada di [`references/sources.md`](references/sources.md) dan [`docs/curriculum-matrix.md`](docs/curriculum-matrix.md). Jika RPS/diktat tersedia, cakupan bisa diselaraskan dengan mengedit `src/data/topics-*.js` dan `src/data/q-*.js`.

## Menambah soal

Tambahkan objek ke salah satu `src/data/q-*.js`:

```js
{
  id: 'disk-9', topic: 'disk', level: 2, cat: 'D', fmt: 'num',
  obj: 'Tujuan belajar', q: r`Pernyataan soal dengan $\LaTeX$`, ans: '8pi',
  wrong: [['16pi/3', 'Diagnosis miskonsepsi spesifik']],
  hints: ['Konsep', 'Metode', 'Langkah berikutnya'],
  sol: [[r`$V=\pi\int_0^4 x\,dx$`, 'Mengapa langkah ini']],
  verify: { k: 'int', f: 'pi*x', a: 0, b: 4 },   // diverifikasi otomatis oleh npm test
}
```

Jalankan `npm test`; soal dengan kunci yang salah akan langsung gagal.
