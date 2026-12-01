// Kampanye 14 hari yang menyesuaikan diri dengan hasil diagnostik dan performa.
import { ISLAND, TOPIC, QUESTIONS, instantiate } from '../data/bank.js';
import { dayKey, dayDiff } from './store.js';
import { dueTopics, recentAccuracy } from './progress.js';
import { mulberry32, shuffle } from '../math/numeric.js';

export const DAYS = [
  { day: 1, title: 'Bilangan, nilai mutlak & grafik', topics: ['real', 'abs', 'line', 'conic'] },
  { day: 2, title: 'Fungsi, operasi & invers', topics: ['func', 'inverse'] },
  { day: 3, title: 'Eksponen, logaritma & trigonometri', topics: ['explog', 'trig'] },
  { day: 4, title: 'Konsep & notasi limit', topics: ['limconcept', 'limcalc'] },
  { day: 5, title: 'Menghitung limit & kekontinuan', topics: ['liminf', 'cont'] },
  { day: 6, title: 'Garis singgung & aturan turunan', topics: ['tangent', 'rules'] },
  { day: 7, title: 'Aturan rantai & implisit', topics: ['chain', 'implicit'] },
  { day: 8, title: 'Naik/turun & kecekungan', topics: ['mono'] },
  { day: 9, title: 'Ekstrem relatif & optimisasi', topics: ['extrema', 'optim'] },
  { day: 10, title: 'Anti-turunan & integral tak tentu', topics: ['antider'] },
  { day: 11, title: 'Substitusi & luas sebagai limit', topics: ['subst', 'riemann'] },
  { day: 12, title: 'Integral tentu & TFK', topics: ['ftc'] },
  { day: 13, title: 'Luas antar kurva & metode cakram', topics: ['between', 'disk'] },
  { day: 14, title: 'Tantangan cakram, panjang kurva, luas permukaan & ujian akhir', topics: ['disk', 'arc', 'surface'], finalExam: true },
];
export const MATRIX_DAYS = [
  { day: 'M1', title: 'Matriks, OBE & invers', topics: ['matop', 'obe'] },
  { day: 'M2', title: 'SPL & determinan', topics: ['spl', 'det'] },
];

export const BLOCKS = [
  ['Mengingat & review', 20, 'review'], ['Konsep baru', 30, 'concept'], ['Visualisasi di lab', 20, 'lab'],
  ['Latihan terbimbing & mandiri', 40, 'practice'], ['Soal campuran', 30, 'mixed'], ['Review kesalahan', 10, 'mistakes'],
];

export function scheduleBlocks(minutes = 150, mode = 'normal') {
  const base = BLOCKS.map(([n, m, k]) => [n, m, k]);
  if (mode === 'fast') { base[1][1] -= 10; base[4][1] += 10; }
  if (mode === 'remedial') { base[0][1] += 10; base[4][1] -= 10; }
  const total = base.reduce((a, b) => a + b[1], 0);
  return base.map(([name, m, kind]) => ({ name, kind, minutes: Math.max(5, Math.round((m / total) * minutes / 5) * 5) }));
}

export function campaignDay(state, now = Date.now()) {
  if (!state.campaign.start) return 0;
  return Math.min(14, Math.max(1, dayDiff(state.campaign.start, dayKey(now)) + 1));
}

/** Tes diagnostik: 2 soal per pulau utama (Level 1–2), tanpa petunjuk. */
export function buildDiagnostic(seed = 7) {
  const rnd = mulberry32(seed);
  const out = [];
  for (const isl of ['fondasi', 'fungsi', 'limit', 'turunan', 'ekstrem', 'integral', 'putar']) {
    const pool = shuffle(rnd, QUESTIONS.filter((q) => ISLAND[isl].topics.includes(q.topic) && q.level <= 2 && !q.custom && ['mc', 'num', 'expr', 'list'].includes(q.fmt)));
    const a = pool[0], b = pool.find((q) => q.topic !== a.topic) || pool[1];
    out.push(instantiate(a), instantiate(b));
  }
  return out;
}

export function diagnosticSummary(results) {
  const byIsland = {};
  for (const r of results) {
    const isl = TOPIC[r.topic].island;
    byIsland[isl] = byIsland[isl] || { ok: 0, n: 0 };
    byIsland[isl].n++;
    if (r.ok) byIsland[isl].ok++;
  }
  return byIsland;
}

export function dayMode(state, day) {
  const d = DAYS[day - 1];
  const diag = state.campaign.diagnostic?.byIsland;
  const islands = [...new Set(d.topics.map((t) => TOPIC[t].island))];
  let mode = 'normal';
  if (diag) {
    const s = islands.map((i) => diag[i]).filter(Boolean);
    if (s.length && s.every((x) => x.ok === x.n)) mode = 'fast';
    if (s.some((x) => x.ok === 0)) mode = 'remedial';
  }
  // Performa nyata mengalahkan diagnostik
  const accs = d.topics.map((t) => recentAccuracy(state.topics[t])).filter((a) => a != null);
  if (accs.length && Math.min(...accs) < 0.5) mode = 'remedial';
  return mode;
}

/** Daftar tugas hari tertentu beserta status selesai yang dihitung dari aktivitas nyata. */
export function dayTasks(state, day, now = Date.now()) {
  const d = DAYS[day - 1];
  const mode = dayMode(state, day);
  const prevTopics = DAYS.slice(0, day - 1).flatMap((x) => x.topics);
  const tasks = [];
  const due = dueTopics(state, now);
  if (day === 1 && !due.length) tasks.push({ kind: 'review', text: 'Pemanasan: tes diagnostik (14 soal)', href: '#/campaign?diag=1', done: !!state.campaign.diagnostic });
  else tasks.push({ kind: 'review', text: due.length ? `Review berjarak (${due.length} topik jatuh tempo)` : 'Pemanasan: tidak ada review jatuh tempo hari ini ✓', href: due.length ? '#/arena?mode=review' : '#/arena?mode=mixed', done: due.length === 0 });
  for (const t of d.topics) {
    const L = state.lessons[t]?.done || {};
    tasks.push({ kind: 'concept', text: `Ruang Belajar: ${TOPIC[t].name}`, href: `#/learn/${t}`, done: Object.keys(L).length >= 5, topic: t });
  }
  for (const t of d.topics) {
    const lv = state.topics[t]?.level || 0;
    tasks.push({ kind: 'practice', text: `Capai level Cakap: ${TOPIC[t].name}`, href: `#/arena?mode=topic&topic=${t}`, done: lv >= 2, topic: t });
  }
  if (prevTopics.length) tasks.push({ kind: 'mixed', text: 'Soal campuran (interleaving) dari topik sebelumnya', href: '#/arena?mode=mixed', done: false, soft: true });
  if (mode === 'remedial') {
    const pre = [...new Set(d.topics.flatMap((t) => TOPIC[t].prereq))].filter((p) => (state.topics[p]?.level || 0) < 2).slice(0, 2);
    for (const p of pre) tasks.push({ kind: 'remedial', text: `Remedial prasyarat: ${TOPIC[p].name}`, href: `#/arena?mode=topic&topic=${p}`, done: (state.topics[p]?.level || 0) >= 2 });
  }
  tasks.push({ kind: 'mistakes', text: 'Buka Jurnal Kesalahan dan perbaiki minimal satu', href: '#/mistakes', done: state.mistakes.filter((m) => !m.resolved).length === 0 });
  if (d.finalExam) tasks.push({ kind: 'exam', text: 'Ujian Akhir Simulasi (100 menit)', href: '#/boss?mode=mock', done: state.exams.some((e) => e.mode === 'mock') });
  return { ...d, mode, tasks, blocks: scheduleBlocks(state.profile.dailyMinutes, mode) };
}
