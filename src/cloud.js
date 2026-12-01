// Integrasi Supabase: login Google, email/password, daftar, lupa password, dan sinkronisasi progres.
// Memakai alur PKCE sehingga token kembali lewat ?code= (tidak bertabrakan dengan router hash #/...).
import { SUPABASE_URL, SUPABASE_KEY, SUPABASE_SDK } from './config.js';

let client = null, loading = null, user = null;
const listeners = new Set();

export const cloudEnabled = () => !!(SUPABASE_URL && SUPABASE_KEY);
export const currentUser = () => user;
export function onAuth(cb) { listeners.add(cb); return () => listeners.delete(cb); }
const emit = (event) => listeners.forEach((cb) => cb(event, user));

export function redirectUrl() {
  return location.origin + location.pathname; // mis. https://username.github.io/calculus-odyssey/
}

export async function getClient() {
  if (!cloudEnabled()) return null;
  if (client) return client;
  loading ||= import(/* @vite-ignore */ SUPABASE_SDK).then((m) => {
    client = m.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: 'calculus-odyssey:auth' },
    });
    client.auth.onAuthStateChange((event, session) => {
      user = session?.user || null;
      emit(event);
    });
    return client;
  });
  return loading;
}

/** Dipanggil saat aplikasi dimuat. Menukar ?code= menjadi sesi bila ada, lalu membersihkan URL. */
export async function initCloud() {
  if (!cloudEnabled()) return { enabled: false };
  const q = new URLSearchParams(location.search);
  const err = q.get('error_description') || q.get('error');
  try {
    const c = await getClient();
    const { data } = await c.auth.getSession(); // detectSessionInUrl menukar ?code= otomatis
    user = data.session?.user || null;
    if (q.has('code') || err) history.replaceState(null, '', redirectUrl() + (err ? '#/akun?err=' + encodeURIComponent(err) : '#/akun?welcome=1'));
    emit('INIT');
    return { enabled: true, user, error: err || null };
  } catch (e) {
    return { enabled: true, user: null, error: 'Tidak bisa memuat layanan login (cek koneksi internet).' };
  }
}

export async function signInGoogle() {
  const c = await getClient();
  const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl(), queryParams: { prompt: 'select_account' } } });
  if (error) throw error;
}
export async function signUpEmail(email, password, name) {
  const c = await getClient();
  const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: redirectUrl(), data: { full_name: name } } });
  if (error) throw error;
  return { needsConfirm: !data.session, user: data.user };
}
export async function signInEmail(email, password) {
  const c = await getClient();
  const { error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function resetPassword(email) {
  const c = await getClient();
  const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl() });
  if (error) throw error;
}
export async function updatePassword(password) {
  const c = await getClient();
  const { error } = await c.auth.updateUser({ password });
  if (error) throw error;
}
export async function signOut() {
  const c = await getClient();
  await c.auth.signOut();
  user = null;
  emit('SIGNED_OUT');
}

export async function pullProgress() {
  const c = await getClient();
  const { data, error } = await c.from('progress').select('state, updated_at').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data;
}
export async function pushProgress(state) {
  if (!user) return;
  const c = await getClient();
  const { error } = await c.from('progress').upsert({ user_id: user.id, state, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Unggah log kejadian pilot (anonim: kode peserta + kejadian). Hanya dipanggil bila ada persetujuan. */
export async function pushEvents(pid, events) {
  if (!user || !events.length) return;
  const c = await getClient();
  const rows = events.map((e) => { const { t, type, ...data } = e; return { user_id: user.id, pid, at: new Date(t).toISOString(), type, data }; });
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await c.from('pilot_events').insert(rows.slice(i, i + 500));
    if (error) throw error;
  }
}

// ---------------- Kru Kapal ----------------
export async function myCrew() {
  if (!user) return null;
  const c = await getClient();
  const { data: mem, error } = await c.from('crew_members').select('crew_id').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  if (!mem) return null;
  const [{ data: crew, error: e1 }, { data: members, error: e2 }, { data: stats, error: e3 }] = await Promise.all([
    c.from('crews').select('id, name, code, created_by').eq('id', mem.crew_id).single(),
    c.from('crew_members').select('user_id, display_name, joined_at').eq('crew_id', mem.crew_id),
    c.from('crew_stats').select('user_id, week, solved, reviews, essays, minutes').eq('crew_id', mem.crew_id),
  ]);
  if (e1 || e2 || e3) throw e1 || e2 || e3;
  return { crew, members, stats, me: user.id };
}
export async function createCrew(name, display) {
  const c = await getClient();
  const { data, error } = await c.rpc('create_crew', { p_name: name, p_display: display });
  if (error) throw error;
  return data;
}
export async function joinCrew(code, display) {
  const c = await getClient();
  const { data, error } = await c.rpc('join_crew', { p_code: code, p_display: display });
  if (error) throw error;
  return data;
}
export async function leaveCrew(crewId) {
  const c = await getClient();
  const { error } = await c.from('crew_members').delete().eq('crew_id', crewId).eq('user_id', user.id);
  if (error) throw error;
}
export async function pushCrewStats(crewId, st) {
  if (!user || !crewId) return;
  const c = await getClient();
  const { error } = await c.from('crew_stats').upsert({ crew_id: crewId, user_id: user.id, week: st.week, solved: st.solved, reviews: st.reviews, essays: st.essays, minutes: Math.min(st.minutes, 10080), updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Pesan error Supabase → Bahasa Indonesia yang ramah. */
export function friendlyError(e) {
  const m = String(e?.message || e || '');
  if (/Invalid login credentials/i.test(m)) return 'Email atau password salah.';
  if (/Email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Buka tautan di email pendaftaran (cek juga folder spam).';
  if (/User already registered/i.test(m)) return 'Email ini sudah terdaftar. Silakan masuk, atau gunakan "Lupa password".';
  if (/Password should be at least/i.test(m)) return 'Password terlalu pendek (minimal 8 karakter).';
  if (/rate limit/i.test(m)) return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
  if (/sudah tergabung|tidak ditemukan|sudah penuh|Harus masuk/i.test(m)) return m.replace(/^.*?(Kamu|Kode|Kru|Harus)/, '$1');
  if (/relation .*crew|crew_members|does not exist/i.test(m)) return 'Fitur Kru belum disiapkan di database. Jalankan ulang supabase/schema.sql.';
  if (/not authorized|Email address not authorized/i.test(m)) return 'Server email belum dikonfigurasi (Supabase default hanya mengirim ke anggota tim). Admin perlu memasang custom SMTP.';
  if (/provider is not enabled/i.test(m)) return 'Login Google belum diaktifkan di Supabase.';
  if (/Failed to fetch|NetworkError|import/i.test(m)) return 'Tidak bisa terhubung ke server. Periksa koneksi internet.';
  return m || 'Terjadi kesalahan.';
}
