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
- **Bank soal 204 soal dasar terverifikasi, 65 di antaranya bergenerator** (setiap topik punya minimal satu generator, sehingga latihan ulang selalu memakai angka baru), 3 level (Pemula, Menengah, Ujian), 10 kategori pola soal (A–J), 9 format: pilihan ganda, angka, ekspresi matematika, daftar nilai, urutan langkah, cocokkan grafik, penggeser interaktif, soal multi-bagian, dan **soal uraian berubrik**.
- **Mode Uraian (format ujian ITS)**: 31 soal multi-langkah bergenerator yang meniru pola ujian bersama (pertidaksamaan, komposisi & invers, limit sekawan, kontinuitas dengan parameter, keterdiferensialan |x|, aturan rantai, turunan implisit, analisis fungsi lengkap, optimasi tabung/kerucut/segitiga, TFK, cakram/cincin, panjang busur, Cramer). Tiap langkah berbobot poin, dinilai mandiri (kesalahan di awal tidak menghapus poin langkah berikutnya), diberi umpan balik per langkah, dan bisa “dibuka kuncinya” agar tetap bisa lanjut. Pola soal diriset dari RPS dan arsip ujian publik ([`docs/pola-soal-ets-eas.md`](docs/pola-soal-ets-eas.md)); tidak ada soal arsip yang disalin.
- **Validasi jawaban sungguhan**: ekspresi diuji di 40 titik acak berbenih (bukan cocok-teks), mode "+C" untuk anti-turunan, toleransi numerik, bentuk eksak (`8pi/3`, `sqrt(2)`), pratinjau rumus langsung saat mengetik.
- **Diagnosis kesalahan**: pesan khusus per miskonsepsi (lupa turunan dalam, π(R−r)², diameter sebagai jari-jari, batas substitusi tidak diganti, tanda terbalik, faktor pengali, selisih konstanta, …).
- **Fitur bantuan**: Jelaskan Kesalahanku, Contoh Serupa, Coba Angka Baru, Ulang Besok.
- **Peta Miskonsepsi**: kesalahan dikelompokkan ke 30 keluarga penyebab (misalnya “mengalikan pertidaksamaan tanpa tahu tandanya”, “0/0 dianggap 0”, “cincin π(R − r)²”, “lupa turunan dalam”), baik dari langkah uraian maupun pola umum yang dikenali penilai (tanda terbalik, faktor π, faktor 2, kebalikan, desimal). Setiap keluarga punya jadwal review sendiri (+1, +3, +7 hari) dan sesi latihan sasaran; tiga review benar berjarak = teratasi.
- **Papan ketik matematika** untuk ponsel/tablet (√, π, xⁿ, sin, ln, log₂, kursor, hapus, “Periksa ↵”), otomatis aktif di layar sentuh dan bisa diatur di Pengaturan.
- **Jurnal Kesalahan** (soal, jawabanmu, jawaban benar, miskonsepsi, koreksi, jadwal review) dan **Jurnal Rumus** yang bisa dicari (makna, syarat, variabel, kapan dipakai, contoh, kesalahan umum).
- **Penguasaan terukur**: *Mengenal → Cakap* (≥80% benar tanpa petunjuk pada ≥5 soal terbaru dari ≥2 jenis) → *Menguasai* (lolos review berjarak hari +1 dan +3). Review otomatis +1/+3/+7 hari.
- **Adaptif**: Latihan Kelemahan menambahkan topik prasyarat yang juga lemah; pemilihan soal menyesuaikan level dan mengutamakan soal baru/pernah salah.
- **RPG yang sehat**: XP untuk transisi penguasaan dan perbaikan kesalahan (bukan menebak berulang), level & gelar, 14 pencapaian, 8 aksesori Miu, harta karun pulau, runtun pemaaf (2 hari jeda/minggu), misi harian (Konsep, Latihan, Penguasaan), sesi selalu berakhir dengan saran istirahat, pengingat istirahat setelah 25 menit fokus.
- **Kampanye 14 hari** dengan tes diagnostik, jalur cepat/normal/remedial per hari, jadwal sesi fokus yang bisa diatur (60–180 menit), tugas yang tercentang otomatis, dan revisi matriks opsional.
- **Arena Boss & simulasi ujian**: Kuis 1, ETS, Kuis 2, EAS (100 menit, cakupan/durasi/jumlah soal bisa diatur) dalam dua format: **format ITS** (3–6 nomor uraian berubrik, urut seperti lembar soal, nilai 0–100 dari poin rubrik) atau **latihan kecepatan** (12–14 soal campuran), ujian akhir Hari 14, navigasi soal, tanda ragu-ragu, konfirmasi pengumpulan, timer yang bertahan saat halaman dimuat ulang, penilaian parsial soal multi-bagian, analisis per topik, dan tinjauan lengkap (yang diuji, konsep, letak kekeliruan, solusi, soal serupa).
- **Analitik**: akurasi per topik, tren 14 hari, waktu belajar aktif, distribusi kesulitan, progresi penguasaan, peringkat kelemahan, estimasi kesiapan berbasis bukti (tanpa menjanjikan nilai).
- **Bank Soal Kontribusi**: mahasiswa/asisten/dosen menulis soal sendiri dengan pratinjau langsung dan **validasi otomatis tanpa AI** (kunci diterima penilai, jawaban keliru benar-benar keliru, TeX terbaca, tidak duplikat, kunci dicocokkan dengan turunan/anti-turunan/integral/limit/akar yang dihitung numerik). Soal bisa diekspor/impor sebagai JSON; impor memvalidasi ulang setiap soal. Soal kontribusi hanya dipakai di latihan, tidak di ujian simulasi.
- **Asah Pemahaman** (`#/asah`, tanpa AI): **Temukan Kesalahan** (solusi uraian dengan satu langkah keliru yang nyata, pilih langkah dan alasannya), **Jelaskan Langkah** (pilih alasan yang membenarkan tiap langkah), **Contoh Memudar** (tiga soal kembar: dua langkah dicontohkan, lalu satu, lalu mandiri), **Pilih Strategi** (tentukan metode sebelum menghitung), **Bagaimana Jika?** (variasi satu syarat soal uraian), dan **Sketsa Turunan** (gambar f′ dari grafik f, dinilai dari tanda dan besar relatif).
- **Simulasi Badai** (`#/badai`, tanpa AI): 100 soal sulit Limit & Turunan dalam lima bagian. Setiap soal punya animasi makna sendiri (19 jenis: kapal mendekati limit, zoom ke tak hingga, potongan fungsi yang disambung, sekan → singgung, lensa titik sudut, kurva implisit, peta naik-turun, keluarga F + C, kerucut terisi, tangga tergelincir, karton dilipat, kaleng hemat bahan, dan lainnya), langkah **tebak-dulu** (pembahasan tiap langkah baru terbuka setelah memilih, tebakan keliru masuk Peta Miskonsepsi), dan jawaban akhir yang dinilai otomatis. Angka yang merupakan jawaban disembunyikan di animasi sampai soalnya terjawab, lalu terbuka sebagai bukti numerik. Semua kunci diverifikasi numerik di `tests/badai.test.mjs`.
- **Modul EAS bersama Miu** (`#/modul`, tanpa AI): materi persiapan EAS Matematika 1 (Bekal Aljabar, Turunan, Aplikasi Turunan, Anti Turunan & Substitusi, Integral Tertentu & TFK, Luas & Volume Benda Putar, Matriks & SPL) yang diadaptasi dari modul karya Athallah Wira Satya, ditulis ulang dengan suara Kapiten Miu. 83 contoh memakai alur **tutup, coba, buka**: penyelesaian tertutup, mahasiswa menulis langkahnya dulu, lalu membuka satu baris dan menandai "sama/beda" sehingga Miu tahu di baris mana ia tergelincir. Ada kotak inti/cara cepat/hati-hati, garis tanda dan grafik, 76 soal latihan bertingkat (153 bagian) (⋆ setara quiz, ⋆⋆ setara ETS/EAS) yang dinilai otomatis bila jawabannya angka atau ekspresi, tiga paket simulasi EAS 100 menit dengan timer dan pembahasan baris demi baris, jadwal belajar 5 hari, dan lembar rumus yang bisa dicetak. Kunci yang dinilai otomatis diverifikasi numerik di `tests/modul.test.mjs`.
- **Kalibrasi keyakinan & perkiraan**: sebelum memeriksa, pilih *yakin / ragu / menebak* dan perkiraan kasar besar jawaban; jawaban "yakin tapi salah" langsung dijadwalkan ulang. **Tebak dulu** di setiap lab (prediksi → amati → jelaskan). **Kembali ke prasyarat** otomatis setelah dua kali meleset di percobaan pertama.
- **Kru Kapal** (butuh akun): kelompok 2–5 orang dengan kode gabung dan target bersama mingguan yang menyesuaikan jumlah anggota, peran bergilir mingguan, fokus miskonsepsi kru (agregat anonim), **Kuis Kru dua putaran** (*Peer Instruction*), **Ajari Kru** (penjelasan dinilai teman dengan rubrik), **Uraian Berantai** (tiap anggota mengerjakan langkah berbeda), **Minta Petunjuk** (hanya templat petunjuk + rumus, bukan jawaban), **Bank Soal Kru** (divalidasi ulang otomatis), dan **Belajar Bareng** (timer fokus bersama). Sengaja tanpa papan peringkat dan tanpa obrolan bebas; skor per anggota tidak pernah dikirim ke anggota lain (RLS + RPC agregat).
- **Pilot & Data**: persetujuan eksplisit, kode peserta anonim, tes awal dan tes akhir bentuk paralel (16 soal isomorfik dengan angka berbeda), gain ternormalisasi Hake, log kejadian lokal yang bisa diekspor CSV/JSON, dan unggahan anonim ke Supabase hanya bila setuju.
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
                           world.js (pulau, adaptif), exam.js, campaign.js, store.js (localStorage),
                           deepen.js (Asah Pemahaman, kalibrasi), crew.js (Kru Kapal, logika murni)
  badai/                   anims.js (19 animasi Simulasi Badai)
                           data/modul/ (Modul EAS bersama Miu: bab 0–6, paket A–C, jadwal, lembar rumus)
  data/badai/              part1–3.js (100 soal, langkah, kunci), kit.js, index.js
  data/                    islands.js, topics-a/b.js (pelajaran), q-*.js (bank soal), formulas.js, dialog.js, bank.js
  labs/                    labs2d.js (10 lab), disk3d.js (lab unggulan), sketch.js (sketsa turunan), index.js
  ui/                      art.js (ilustrasi SVG), question.js, practice.js, plot.js, dom.js
  pages/                   landing, dashboard, map, learn, arena, lab, boss, campaign, progress, formulas, mistakes,
                           settings, asah, badai, kru, bank, pilot, account
tests/                     bank.test.mjs (verifikasi kunci jawaban), engine.test.mjs, imports.test.mjs, badai.test.mjs, modul.test.mjs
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

255 tes mencakup: setiap soal (kunci diterima, setiap "jawaban salah" memang ditolak, rumus bisa dirender), **verifikasi independen** kunci jawaban (turunan numerik, integral Simpson, limit, akar persamaan, maksimum), 65 generator × 30 benih, rubrik uraian (nilai parsial per langkah), susunan ujian format ITS untuk Kuis 1/ETS/Kuis 2/EAS, pemetaan miskonsepsi dan jadwal review-nya, validator soal kontribusi (termasuk seluruh bank bawaan), log pilot dan gain, logika kru (target dari ringkasan agregat, peran bergilir, fokus miskonsepsi, kuis dua putaran, uraian berantai, sesi bersama), pembangun Asah Pemahaman (temukan kesalahan, jelaskan langkah, contoh memudar, strategi, sketsa, prasyarat), kalibrasi keyakinan, pemeriksaan bahwa setiap impor antarmodul benar-benar diekspor, verifikasi numerik independen ke-100 kunci Simulasi Badai (limit dua sisi, turunan vs beda pusat, kontinuitas, garis singgung, implisit, laju terkait, optimasi brute-force, nilai awal), verifikasi numerik kunci Modul EAS (turunan, integral tak tentu dan tertentu, implisit) serta pemeriksaan render seluruh rumusnya, langkah latihan terbimbing, validator ekspresi (bentuk setara diterima, bentuk mirip tapi salah ditolak), persistensi + impor/ekspor + pemulihan data korup, kriteria penguasaan & review berjarak, anti-farming XP, runtun pemaaf, timer & penilaian ujian, pembukaan pulau, pemilihan soal adaptif, dan kampanye.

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

## Login Google/email & sinkronisasi (opsional, Supabase)

Situs tetap statis di GitHub Pages; Supabase hanya dipakai sebagai backend akun dan penyimpanan progres. Isi `src/config.js`, jalankan `supabase/schema.sql`, lalu ikuti panduan lengkap di [`docs/SUPABASE.md`](docs/SUPABASE.md). Tanpa konfigurasi, aplikasi berjalan dalam mode tamu. Fitur akun: Google, daftar & masuk dengan email + password, lupa password, sinkronisasi otomatis, pilihan versi bila progres di dua perangkat berbeda, dan "keluar & hapus data" untuk komputer bersama.

## Catatan sumber kurikulum

Cakupan sudah dicocokkan dengan **jadwal RPS 16 minggu** (foto RPS dari pengguna): setiap topik diberi nomor minggu, dan cakupan Kuis 1 (M1–3), ETS (M1–7), Kuis 2 (M9–11), dan EAS (M9–15, termasuk matriks) mengikuti tabel itu. Isi Diktat 2023 belum tersedia, jadi tidak ada nomor halaman diktat yang dikutip. Semua penjelasan dan soal ditulis baru. Rincian ada di [`references/sources.md`](references/sources.md) dan [`docs/curriculum-matrix.md`](docs/curriculum-matrix.md). Jika RPS/diktat tersedia, cakupan bisa diselaraskan dengan mengedit `src/data/topics-*.js` dan `src/data/q-*.js`.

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

Soal uraian memakai `fmt: 'uraian'` dengan `parts`, dan setiap langkah wajib punya `pts` (poin) serta `tag` (label miskonsepsi yang dipetakan di `src/data/misconceptions.js`). Contoh lengkap ada di `src/data/q-uraian.js`. Tanpa menyentuh kode, soal juga bisa ditulis lewat halaman **Bank Soal Kontribusi** dan dibagikan sebagai JSON.

## Pilot dan evaluasi

1. Mahasiswa membuka **Pilot & Data**, mencentang persetujuan (mendapat kode anonim `P-XXXXXX`), lalu mengerjakan tes awal.
2. Mereka belajar seperti biasa minimal satu minggu (kampanye 14 hari cocok untuk ini).
3. Tes akhir memakai struktur soal yang sama dengan angka berbeda; aplikasi menghitung gain ternormalisasi `g = (akhir − awal)/(100 − awal)`.
4. Data dikumpulkan dengan ekspor CSV dari tiap perangkat, atau otomatis lewat tabel `pilot_events` di Supabase bila peserta masuk akun dan setuju. Kolom CSV: `pid, t, iso, type, qid, topic, island, fmt, lvl, mode, ok, hint, score, total, tags, detail`.

Catatan metodologis: tanpa kelompok pembanding, gain belum membuktikan sebab-akibat. Untuk klaim efektivitas, bandingkan dengan kelompok yang belajar tanpa aplikasi (atau desain *waitlist*), dan laporkan juga waktu belajar dari log.
