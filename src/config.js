// Konfigurasi Supabase (opsional). Biarkan kosong untuk mode tamu/offline: aplikasi tetap berjalan penuh
// dengan progres di localStorage. Isi keduanya untuk mengaktifkan login Google + email dan sinkronisasi progres.
//
// Ambil dari Supabase Dashboard → Project Settings → API Keys / Data API:
//   SUPABASE_URL  : https://<project-ref>.supabase.co
//   SUPABASE_KEY  : publishable key (sb_publishable_...) atau anon key lama.
// Kunci publishable AMAN berada di kode frontend SELAMA Row Level Security aktif (lihat supabase/schema.sql).
// JANGAN PERNAH menaruh secret key / service_role key di sini.
export const SUPABASE_URL = 'https://olnefcfhoxsaytefmlwy.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_Zvb5KYEUl2IExPNoF6huEA_JBH0eHqG';

// SDK dimuat dari CDN hanya ketika cloud aktif (tetap tanpa build step).
export const SUPABASE_SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
