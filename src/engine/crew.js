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
  return { week: wk, solved, reviews, essays, minutes: Math.round(ms / 60000) };
}

// Target bersama: skala dengan jumlah anggota agar adil untuk kru kecil maupun penuh.
export const PER_MEMBER = { solved: 25, reviews: 4, essays: 2 };
export const MEMBER_MIN = { solved: 5 }; // ambang "sudah berkontribusi" (bukan peringkat)

export function crewGoals(members, rows, week) {
  const n = Math.max(1, members.length);
  const mine = rows.filter((r) => r.week === week);
  const sum = (k) => mine.reduce((a, r) => a + (r[k] || 0), 0);
  const goals = Object.entries(PER_MEMBER).map(([k, per]) => {
    const target = per * n, have = sum(k);
    return { key: k, target, have, pct: Math.min(100, Math.round((have / target) * 100)), done: have >= target };
  });
  const contributed = Object.fromEntries(members.map((m) => {
    const r = mine.find((x) => x.user_id === m.user_id);
    return [m.user_id, !!r && (r.solved || 0) >= MEMBER_MIN.solved];
  }));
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
