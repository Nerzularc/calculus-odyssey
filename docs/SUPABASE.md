# Menyambungkan Calculus Odyssey ke Supabase (login Google + email & sinkronisasi progres)

Situs tetap di-host di **GitHub Pages**. Supabase dipakai sebagai backend untuk **akun** (Google, email + password, daftar, lupa password) dan **menyimpan progres** agar bisa dilanjutkan di perangkat lain. Tanpa konfigurasi ini, aplikasi tetap berjalan penuh dalam mode tamu (progres di localStorage).

## 1. Membuat proyek

| Isian | Saran | Alasan |
|---|---|---|
| Project name | `Calculus Odyssey` | Bebas |
| Database password | Klik **Generate a password**, simpan di password manager | Aplikasi tidak memakainya; hanya untuk akses langsung ke Postgres |
| Region | **Southeast Asia (Singapore)**, bukan *Auto* | Paling dekat dengan Surabaya, latensi lebih rendah |
| Enable Data API | ✅ **Nyala** | Dibutuhkan supabase-js untuk membaca/menulis tabel `progress` |
| Grant API access to new tables automatically | ❌ **Mati** | Lebih aman; hak akses diberikan eksplisit di `schema.sql` |
| Enable RLS on new tables automatically | ✅ **Nyala** | Jaring pengaman: tabel baru tidak pernah terbuka tanpa kebijakan |

## 2. Membuat tabel & keamanan

Buka **SQL Editor → New query**, tempel isi [`supabase/schema.sql`](../supabase/schema.sql), lalu **Run**. Skrip ini membuat tabel `progress` (satu baris JSON per akun), mengaktifkan Row Level Security dengan kebijakan "hanya pemilik", mencabut akses `anon`, dan membatasi ukuran data (~1 MB).

Skrip yang sama juga membuat dua fitur opsional:

- **`pilot_events`**: log kejadian anonim untuk pilot. Baris hanya masuk bila pengguna mencentang persetujuan di halaman Pilot & Data. Pengguna hanya bisa menambah dan membaca barisnya sendiri; peneliti membaca semua baris dari **Table Editor** atau **SQL Editor** di dashboard (misalnya `select pid, type, at, data from pilot_events order by pid, at;`), lalu ekspor CSV.
- **Kru Kapal**: tabel `crews`, `crew_members`, `crew_stats` dan fungsi `create_crew`, `join_crew`. Anggota hanya bisa membaca data kru tempat ia bergabung; kuota maksimal 5 orang dan "satu akun satu kru" ditegakkan di database, bukan hanya di aplikasi.

Skrip aman dijalankan ulang (memakai `if not exists` dan `drop policy if exists`), jadi untuk memperbarui proyek yang sudah ada cukup jalankan seluruh isinya lagi.

## 3. Kunci API → `src/config.js`

**Project Settings → API Keys** (dan **Data API** untuk URL):

```js
export const SUPABASE_URL = 'https://<project-ref>.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_...'; // atau anon key lama
```

Kunci **publishable/anon** aman ada di kode publik karena RLS aktif. **Jangan pernah** memasukkan *secret key* atau *service_role key*.

## 4. URL Configuration

**Authentication → URL Configuration**

- **Site URL**: `https://USERNAME.github.io/calculus-odyssey/`
- **Redirect URLs**: tambahkan
  - `https://USERNAME.github.io/calculus-odyssey/`
  - `http://localhost:8080/` (untuk uji lokal)

Aplikasi memakai alur **PKCE**, jadi setelah login pengguna kembali ke URL di atas dengan `?code=...`. Ini tidak bentrok dengan navigasi `#/...`.

## 5. Login email + daftar

**Authentication → Sign In / Providers → Email**

- Enable Email provider: ✅
- **Confirm email**: ✅ (pengguna harus klik tautan di email sebelum bisa masuk)
- Secure email change & secure password change: ✅
- Minimum password length: **8** (aplikasi juga memeriksa ini)

> ⚠️ **Penting: server email bawaan Supabase hanya untuk uji coba.** Tanpa custom SMTP, Supabase menolak mengirim email ke alamat yang bukan anggota tim proyek, dan batas kirimnya sangat kecil. Artinya **daftar dengan email tidak akan berfungsi untuk mahasiswa lain** sampai kamu memasang custom SMTP di **Authentication → Emails → SMTP Settings** (misalnya Brevo atau Resend, keduanya punya paket gratis). Login Google tidak terpengaruh. Setelah SMTP terpasang, kamu juga bisa menerjemahkan subjek dan isi email ke Bahasa Indonesia di tab **Templates**.

## 6. Login dengan Google

1. Buka [Google Cloud Console](https://console.cloud.google.com/) → buat proyek.
2. **Google Auth Platform / OAuth consent screen**: tipe *External*, isi nama aplikasi "Calculus Odyssey", email dukungan, dan scope `openid`, `email`, `profile`. Selama status *Testing*, hanya *test users* yang bisa masuk; klik **Publish app** saat siap dipakai umum.
3. **Clients → Create client → Web application**:
   - *Authorized JavaScript origins*: `https://USERNAME.github.io` dan `http://localhost:8080`
   - *Authorized redirect URIs*: salin **Callback URL** dari halaman provider Google di Supabase, bentuknya `https://<project-ref>.supabase.co/auth/v1/callback`
4. Salin **Client ID** dan **Client secret** → Supabase **Authentication → Sign In / Providers → Google** → aktifkan → tempel → **Save**.

## 7. Uji coba

1. `python3 -m http.server 8080`, buka `http://localhost:8080/#/akun`.
2. Klik **Lanjutkan dengan Google** → kembali ke aplikasi dalam keadaan masuk.
3. Kerjakan satu soal, tunggu ±4 detik → di Supabase **Table Editor → progress** muncul satu baris.
4. Buka situs di perangkat lain, masuk dengan akun yang sama → progres dimuat. Jika kedua perangkat punya progres berbeda, aplikasi menanyakan versi mana yang dipakai.
5. Uji **Daftar** dan **Lupa password** setelah custom SMTP terpasang.
6. **Kru Kapal**: buka `#/kru`, buat kru, salin kode, lalu gabung dari akun kedua. Di **Table Editor → crew_members** muncul dua baris.
7. **Pilot**: buka `#/pilot`, centang persetujuan, kerjakan satu soal, tunggu ±4 detik → baris baru di **pilot_events**.

## Catatan

- Mode tamu tetap tersedia; login tidak pernah diwajibkan.
- Pada paket gratis, proyek Supabase yang tidak aktif lama bisa di-*pause* otomatis; buka dashboard untuk mengaktifkannya kembali. Progres lokal di peramban tidak terpengaruh.
- Tombol **Keluar & hapus data di perangkat ini** disarankan untuk komputer lab/bersama.
