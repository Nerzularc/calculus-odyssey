// Kru Kapal: logika murni untuk target bersama mingguan (tanpa papan peringkat).
// Data jaringan ada di src/cloud.js; berkas ini bisa diuji tanpa Supabase.
import { dayKey, DAY_MS } from './store.js';

/** Kunci minggu ISO-8601, misalnya "2026-W49". */
export function isoWeek(t = Date.now()) {
  const d = new Date(t);
  const day = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dow = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() + 4 - dow);
  const y0 = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  const wk = Math.ceil(((day - y0) / DAY_MS + 1) / 7);
  return `${day.getUTCFullYear()}-W${String(wk).padStart(2, '0')}`;
}

/** Statistik minggu berjalan milik pengguna ini (dihitung dari log lokal). */
export function weekStats(state, now = Date.now()) {
  const wk = isoWeek(now);
  let solved = 0, reviews = 0, ms = 0;
  for (const [k, l] of Object.entries(state.log || {})) {
    if (isoWeek(new Date(k + 'T12:00:00').getTime()) !== wk) continue;
    solved += l.ok || 0; reviews += l.reviews || 0; ms += l.ms || 0;
  }
  const essays = (state.events || []).filter((e) => e.type === 'attempt' && e.fmt === 'uraian' && isoWeek(e.t) === wk).length;
  // Hanya jumlah per keluarga miskonsepsi yang belum teratasi (tanpa detail soal), maksimal 8.
  const misc = Object.fromEntries(Object.entries(state.misc || {}).filter(([, m]) => !m.resolved).sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([f, m]) => [f, m.n]));
  return { week: wk, solved, reviews, essays, minutes: Math.round(ms / 60000), misc };
}

// Target bersama: skala dengan jumlah anggota agar adil untuk kru kecil maupun penuh.
export const PER_MEMBER = { solved: 25, reviews: 4, essays: 2 };
export const MEMBER_MIN = { solved: 5 }; // ambang "sudah berkontribusi" (bukan peringkat)

/**
 * Ringkasan mingguan kru dalam bentuk yang SAMA dengan RPC `crew_week_summary` di Supabase.
 * Server tidak pernah mengirim baris skor per orang ke anggota lain; fungsi ini dipakai untuk
 * pengujian dan mock agar logika tampilan tidak bergantung pada data individual.
 */
export function summarizeWeek(members, rows, week) {
  const ids = new Set(members.map((m) => m.user_id));
  const mine = rows.filter((r) => r.week === week && ids.has(r.user_id));
  const sum = (k) => mine.reduce((a, r) => a + (r[k] || 0), 0);
  const ordered = members.slice().sort((a, b) => String(a.joined_at || '').localeCompare(String(b.joined_at || '')) || String(a.user_id).localeCompare(String(b.user_id)));
  const agg = {};
  for (const r of mine) for (const [f, n] of Object.entries(r.misc || {})) {
    const a = agg[f] || (agg[f] = { fam: f, members: 0, total: 0 });
    a.members++; a.total += Number(n) || 0;
  }
  return {
    week,
    totals: { solved: sum('solved'), reviews: sum('reviews'), essays: sum('essays'), minutes: sum('minutes') },
    members: ordered.map((m) => ({ user_id: m.user_id, has_contributed: (mine.find((r) => r.user_id === m.user_id)?.solved || 0) >= MEMBER_MIN.solved })),
    misc: Object.values(agg).sort((a, b) => b.members - a.members || b.total - a.total || a.fam.localeCompare(b.fam)),
  };
}

/** Target bersama dari ringkasan agregat (tanpa angka per anggota). */
export function crewGoals(members, summary) {
  const n = Math.max(1, members.length);
  const T = summary?.totals || {};
  const goals = Object.entries(PER_MEMBER).map(([k, per]) => {
    const target = per * n, have = Number(T[k]) || 0;
    return { key: k, target, have, pct: Math.min(100, Math.round((have / target) * 100)), done: have >= target };
  });
  const flag = Object.fromEntries((summary?.members || []).map((m) => [m.user_id, m.has_contributed === true]));
  const contributed = Object.fromEntries(members.map((m) => [m.user_id, flag[m.user_id] === true]));
  return { goals, contributed, allDone: goals.every((g) => g.done), everyone: members.every((m) => contributed[m.user_id]) };
}

export const GOAL_LABEL = { solved: 'soal terjawab benar', reviews: 'review berjarak', essays: 'soal uraian' };

/** Daftar anggota untuk ditampilkan: urut nama (bukan skor) supaya tidak menjadi papan peringkat. */
export function membersForDisplay(members) {
  return members.slice().sort((a, b) => a.display_name.localeCompare(b.display_name, 'id'));
}

export function daysLeftInWeek(now = Date.now()) {
  const dow = new Date(now).getDay() || 7;
  return 7 - dow;
}
export { dayKey };

// ---------------- Peran bergilir ----------------
export const ROLES = [
  { id: 'nav', icon: '🧭', name: 'Navigator', task: 'Memilih fokus miskonsepsi kru minggu ini dan memulai Kuis Kru.' },
  { id: 'check', icon: '🔎', name: 'Pemeriksa', task: 'Menilai semua penjelasan di Ajari Kru dan menjawab permintaan petunjuk.' },
  { id: 'note', icon: '📝', name: 'Juru Catat', task: 'Membagikan 2 soal ke Bank Soal Kru dari topik yang sedang dipelajari.' },
  { id: 'explain', icon: '🎤', name: 'Penjelas', task: 'Menulis satu penjelasan konsep di Ajari Kru.' },
  { id: 'pace', icon: '⏱️', name: 'Penjaga Ritme', task: 'Memulai minimal dua Sesi Belajar Bareng minggu ini.' },
];
const weekNum = (wk) => Number(String(wk).split('-W')[1]) || 0;
/** Peran berpindah setiap minggu; deterministik dari minggu dan urutan id anggota (tanpa database). */
export function assignRoles(members, week) {
  const ids = members.map((m) => m.user_id).sort();
  const w = weekNum(week);
  return Object.fromEntries(ids.map((id, i) => [id, ROLES[(i + w) % ROLES.length]]));
}

// ---------------- Fokus miskonsepsi kru ----------------
/** Keluarga miskonsepsi yang dialami paling banyak anggota minggu ini (anonim, agregat). */
export function crewFocus(summary) {
  return (summary?.misc || []).slice();
}

// ---------------- Kuis Kru dua putaran ----------------
export function quizSummary(answers, nChoices) {
  const dist = (round) => { const d = Array(nChoices).fill(0); answers.filter((a) => a.round === round).forEach((a) => { if (a.choice < nChoices) d[a.choice]++; }); return d; };
  return { r1: dist(1), r2: dist(2), n1: answers.filter((a) => a.round === 1).length, n2: answers.filter((a) => a.round === 2).length };
}

// ---------------- Uraian Berantai ----------------
export function chainStatus(steps, nSteps, members) {
  const byStep = Object.fromEntries(steps.map((s) => [s.step, s]));
  const done = steps.filter((s) => s.ok).length;
  const perMember = {};
  steps.forEach((s) => { perMember[s.user_id] = (perMember[s.user_id] || 0) + 1; });
  const cap = Math.ceil(nSteps / Math.max(1, members.length));
  return { byStep, done, complete: done === nSteps, cap, perMember };
}

// ---------------- Sesi belajar bareng ----------------
export function activeSession(sessions, now = Date.now()) {
  return sessions.filter((s) => { const t = new Date(s.starts_at).getTime(); return t <= now + 60000 && t + s.minutes * 60000 > now; })
    .sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at))[0] || null;
}
export function presentMembers(presence, now = Date.now()) {
  return presence.filter((p) => now - new Date(p.seen_at).getTime() < 90000).map((p) => p.user_id);
}

// ---------------- Minta petunjuk ----------------
export const HELP_REASONS = ['Tidak tahu harus mulai dari mana', 'Tidak tahu rumus mana yang dipakai', 'Hasilku berbeda dari kunci', 'Tidak paham pembahasannya', 'Bingung di satu langkah tertentu'];
export const HINT_TEMPLATES = [
  'Kenali dulu bentuk soalnya: pembagian, perkalian, komposisi, akar, atau nilai mutlak?',
  'Tulis rumus umumnya dulu, baru substitusikan angkanya.',
  'Periksa tanda minus dan faktor pengali di langkah tengah.',
  'Coba substitusi angka sederhana (misalnya x = 1) untuk mengecek hasilmu.',
  'Lihat lagi contoh di Ruang Belajar untuk topik ini, bagian Contoh.',
  'Gambar sketsa grafiknya; sering langsung kelihatan mana yang di atas atau di bawah.',
  'Cek syarat domain atau penyebut nol sebelum menyimpulkan.',
  'Pecah soal menjadi lapisan luar dan dalam, kerjakan satu per satu.',
];

