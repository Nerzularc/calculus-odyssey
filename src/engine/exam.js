// Simulasi ujian berwaktu (Kuis 1, ETS, Kuis 2, EAS, ujian akhir kampanye) + estimasi kesiapan.
import { ISLAND, TOPIC, QUESTIONS, instantiate } from '../data/bank.js';
import { grade, answerText } from './grade.js';
import { mulberry32, shuffle } from '../math/numeric.js';
import { recentAccuracy } from './progress.js';

// Cakupan bawaan mengikuti urutan RPS; semuanya bisa diubah di Pengaturan.
export const EXAM_MODES = {
  kuis1: { label: 'Kuis 1', minutes: 100, islands: ['fondasi', 'fungsi', 'limit'], count: 10, note: 'RPS: 100 menit' },
  ets: { label: 'ETS (Evaluasi Tengah Semester)', minutes: 100, islands: ['fondasi', 'fungsi', 'limit', 'turunan'], count: 12, note: 'Cakupan dapat diatur' },
  kuis2: { label: 'Kuis 2', minutes: 100, islands: ['turunan', 'ekstrem', 'integral'], count: 10, note: 'RPS: 100 menit' },
  eas: { label: 'EAS (Evaluasi Akhir Semester)', minutes: 100, islands: ['ekstrem', 'integral', 'putar'], count: 12, note: 'Cakupan dapat diatur' },
  mock: { label: 'Ujian Akhir Simulasi (Hari 14)', minutes: 100, islands: ['fondasi', 'fungsi', 'limit', 'turunan', 'ekstrem', 'integral', 'putar'], count: 14, note: 'Campuran semua pulau' },
};

export function examConfig(state, mode) {
  const base = EXAM_MODES[mode];
  const o = state.profile.examConfig?.[mode] || {};
  const cfg = { ...base, ...o, mode };
  const mw = state.profile.matrixWeight || 0;
  if ((mode === 'eas' || mode === 'mock') && mw > 0 && !cfg.islands.includes('matriks')) cfg.islands = [...cfg.islands, 'matriks'];
  cfg.matrixWeight = mw;
  return cfg;
}

/** Susun ujian: campuran topik, minimal satu soal multi-langkah, variasi angka baru untuk soal bergenerator. */
export function buildExam(cfg, seed = Date.now()) {
  const rnd = mulberry32(seed);
  const topics = cfg.islands.flatMap((i) => ISLAND[i].topics);
  const pool = QUESTIONS.filter((q) => topics.includes(q.topic) && q.level >= 2 && q.fmt !== 'slider');
  const chosen = [];
  const multis = shuffle(rnd, pool.filter((q) => q.fmt === 'multi' && !(ISLAND[TOPIC[q.topic].island].optional && cfg.mode !== 'eas' && cfg.mode !== 'mock')));
  const nMulti = Math.max(1, Math.round(cfg.count / 5));
  chosen.push(...multis.slice(0, nMulti));
  // Bobot matriks (opsional)
  let matQuota = Infinity;
  if (cfg.islands.includes('matriks')) matQuota = Math.max(1, Math.round((cfg.count * (cfg.matrixWeight || 10)) / 100));
  const byTopic = topics.map((t) => shuffle(rnd, pool.filter((q) => q.topic === t && q.fmt !== 'multi')));
  let guard = 0, mats = chosen.filter((q) => TOPIC[q.topic].island === 'matriks').length;
  while (chosen.length < cfg.count && guard++ < 500) {
    const i = Math.floor(rnd() * byTopic.length);
    const list = byTopic[i];
    if (!list.length) continue;
    const q = list.shift();
    if (TOPIC[q.topic].island === 'matriks') { if (mats >= matQuota) continue; mats++; }
    if (!chosen.includes(q)) chosen.push(q);
  }
  const qs = shuffle(rnd, chosen).map((q) => (q.gen ? instantiate(q, Math.floor(rnd() * 1e6) + 1) : instantiate(q)));
  return {
    mode: cfg.mode, label: cfg.label, seed, startedAt: Date.now(), durationMs: cfg.minutes * 60000,
    qids: qs.map((q) => ({ id: q.baseId, seed: q.seed ?? null })), answers: {}, flags: {},
  };
}

export function examQuestions(exam) {
  return exam.qids.map(({ id, seed }) => instantiate(QUESTIONS.find((q) => q.id === id), seed));
}

export function remainingMs(exam, now = Date.now()) {
  return Math.max(0, exam.startedAt + exam.durationMs - now);
}
export function fmtClock(ms) {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function gradeExam(exam, now = Date.now()) {
  const qs = examQuestions(exam);
  const items = qs.map((q, i) => {
    const resp = exam.answers[i];
    const empty = resp == null || resp === '' || (Array.isArray(resp) && resp.every((x) => x == null || x === ''));
    const g = empty ? { correct: false, msg: 'Tidak dijawab.' } : grade(q, resp);
    let earned = g.correct ? 1 : 0;
    if (q.fmt === 'multi' && g.parts) earned = g.parts.filter((p) => p.correct).length / g.parts.length;
    return { q, resp, g, earned, empty };
  });
  const score = items.reduce((a, b) => a + b.earned, 0);
  const byTopic = {};
  for (const it of items) {
    const t = it.q.topic;
    byTopic[t] = byTopic[t] || { earned: 0, total: 0 };
    byTopic[t].earned += it.earned;
    byTopic[t].total += 1;
  }
  return {
    mode: exam.mode, label: exam.label, at: now, durationMs: Math.min(now - exam.startedAt, exam.durationMs),
    score: Math.round(score * 100) / 100, total: items.length, pct: Math.round((score / items.length) * 100),
    byTopic, items: items.map((it) => ({ id: it.q.id, baseId: it.q.baseId, topic: it.q.topic, earned: it.earned, resp: it.resp, msg: it.g.msg || null, correctText: answerText(it.q) })),
  };
}

/** Estimasi kesiapan berbasis bukti: penguasaan, akurasi terbaru, dan hasil ujian simulasi. Tidak menjanjikan nilai. */
export function readiness(state, islands) {
  const topics = islands.flatMap((i) => ISLAND[i].topics);
  const mastery = topics.reduce((a, t) => a + (state.topics[t]?.level || 0) / 3, 0) / topics.length;
  const recent = topics.flatMap((t) => (state.topics[t]?.hist || []).slice(-8));
  const acc = recent.length ? recent.filter((e) => e.ok).length / recent.length : 0;
  const exams = state.exams.filter((e) => e.byTopic && Object.keys(e.byTopic).some((t) => topics.includes(t))).slice(-2);
  const examPct = exams.length ? exams.reduce((a, e) => a + e.pct, 0) / exams.length / 100 : null;
  const score = examPct == null ? 0.65 * mastery + 0.35 * acc : 0.5 * mastery + 0.25 * acc + 0.25 * examPct;
  const pct = Math.round(score * 100);
  const evidence = recent.length;
  const band = pct >= 85 ? 'Siap' : pct >= 70 ? 'Cukup siap' : pct >= 50 ? 'Berkembang' : 'Belum siap';
  const weakest = topics.map((t) => ({ t, acc: recentAccuracy(state.topics[t]) ?? 0, lvl: state.topics[t]?.level || 0 }))
    .sort((a, b) => a.lvl - b.lvl || a.acc - b.acc).slice(0, 3).map((x) => x.t);
  return {
    pct, band, evidence, examPct, mastery, acc, weakest,
    caution: evidence < 30 ? 'Data masih sedikit; estimasi ini belum stabil.' : null,
  };
}
