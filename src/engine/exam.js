// Simulasi ujian berwaktu (Kuis 1, ETS, Kuis 2, EAS, ujian akhir kampanye) + estimasi kesiapan.
import { ISLAND, TOPIC, QUESTIONS, instantiate } from '../data/bank.js';
import { grade, answerText } from './grade.js';
import { mulberry32, shuffle } from '../math/numeric.js';
import { recentAccuracy } from './progress.js';

// Cakupan bawaan mengikuti RPS Kalkulus 1 ITS (jadwal 16 minggu); semuanya bisa diubah di Pengaturan.
const T = {
  w1_3: ['real', 'abs', 'line', 'conic', 'func'],
  w5_7: ['inverse', 'explog', 'trig', 'limconcept', 'limcalc', 'cont'],
  w9_11: ['tangent', 'rules', 'chain', 'implicit', 'mono', 'extrema', 'optim', 'antider', 'subst', 'riemann'],
  w13_14: ['ftc', 'between', 'disk', 'arc', 'surface'],
  w15: ['matop', 'obe', 'spl', 'det'],
};
export const MATRIX_TOPICS = T.w15;
export const EXAM_MODES = {
  kuis1: { label: 'Kuis 1', minutes: 100, topics: T.w1_3, count: 8, essays: 3, weeks: 'Minggu 1–3', note: 'RPS: Minggu 4, 100 menit' },
  ets: { label: 'ETS (Evaluasi Tengah Semester)', minutes: 100, topics: [...T.w1_3, ...T.w5_7], count: 12, essays: 5, weeks: 'Minggu 1–7', note: 'RPS: Minggu 8; durasi mengikuti jadwal SKPB (atur di Pengaturan)' },
  kuis2: { label: 'Kuis 2', minutes: 100, topics: T.w9_11, count: 10, essays: 4, weeks: 'Minggu 9–11', note: 'RPS: Minggu 12, 100 menit' },
  eas: { label: 'EAS (Evaluasi Akhir Semester)', minutes: 100, topics: [...T.w9_11, ...T.w13_14, ...T.w15], count: 14, essays: 5, weeks: 'Minggu 9–15', note: 'RPS: Minggu 16; durasi mengikuti jadwal SKPB (atur di Pengaturan)' },
  mock: { label: 'Ujian Akhir Simulasi (Hari 14)', minutes: 100, topics: [...T.w1_3, ...T.w5_7, ...T.w9_11, ...T.w13_14], count: 14, essays: 6, weeks: 'Campuran semua materi kalkulus', note: 'Campuran semua pulau utama' },
};

export function examConfig(state, mode) {
  const base = EXAM_MODES[mode];
  const o = state.profile.examConfig?.[mode] || {};
  const cfg = { ...base, ...o, mode };
  cfg.topics = o.islands?.length ? o.islands.flatMap((i) => ISLAND[i].topics) : base.topics.slice();
  const mw = state.profile.matrixWeight ?? 15;
  if (mw <= 0) cfg.topics = cfg.topics.filter((t) => !MATRIX_TOPICS.includes(t));
  cfg.matrixWeight = mw;
  cfg.style = o.style || 'uraian';
  cfg.islands = [...new Set(cfg.topics.map((t) => TOPIC[t].island))];
  return cfg;
}

/**
 * Susun ujian.
 * style 'uraian' (bawaan, meniru ujian bersama ITS): beberapa nomor uraian berubrik per langkah,
 *   topik sebanyak mungkin berbeda, angka baru untuk setiap nomor bergenerator.
 * style 'campuran': banyak soal pendek + minimal satu soal multi-langkah (latihan kecepatan).
 */
export function buildExam(cfg, seed = Date.now(), style = cfg.style || 'campuran') {
  const rnd = mulberry32(seed);
  const topics = cfg.topics;
  const chosen = [];
  if (style === 'uraian') {
    const n = cfg.essays || 5;
    const essays = shuffle(rnd, QUESTIONS.filter((q) => q.fmt === 'uraian' && !q.custom && topics.includes(q.topic)));
    const multis = shuffle(rnd, QUESTIONS.filter((q) => q.fmt === 'multi' && !q.boss && !q.custom && topics.includes(q.topic)));
    const usedTopic = new Set(), usedIsland = new Map();
    const take = (list, strict) => {
      for (const q of list) {
        if (chosen.length >= n) return;
        if (chosen.includes(q)) continue;
        const isl = TOPIC[q.topic].island;
        if (strict && (usedTopic.has(q.topic) || (usedIsland.get(isl) || 0) >= 2)) continue;
        if (TOPIC[q.topic].island === 'matriks' && chosen.some((c) => TOPIC[c.topic].island === 'matriks')) continue;
        chosen.push(q); usedTopic.add(q.topic); usedIsland.set(isl, (usedIsland.get(isl) || 0) + 1);
      }
    };
    take(essays, true); take(essays, false); take(multis, true); take(multis, false);
  } else {
    const pool = QUESTIONS.filter((q) => topics.includes(q.topic) && q.level >= 2 && q.fmt !== 'slider' && q.fmt !== 'uraian' && !q.custom);
    const multis = shuffle(rnd, pool.filter((q) => q.fmt === 'multi'));
    const nMulti = Math.max(1, Math.round(cfg.count / 5));
    chosen.push(...multis.slice(0, nMulti));
    // Bobot matriks (opsional)
    let matQuota = Infinity;
    if (topics.some((t) => MATRIX_TOPICS.includes(t))) matQuota = Math.max(1, Math.round((cfg.count * (cfg.matrixWeight || 15)) / 100));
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
  }
  // Urutan uraian mengikuti urutan materi (seperti lembar soal), campuran diacak.
  const order = style === 'uraian' ? chosen.slice().sort((a, b) => (TOPIC[a.topic].week ?? 99) - (TOPIC[b.topic].week ?? 99)) : shuffle(rnd, chosen);
  const qs = order.map((q) => (q.gen ? instantiate(q, Math.floor(rnd() * 1e6) + 1) : instantiate(q)));
  return {
    mode: cfg.mode, label: cfg.label, style, seed, startedAt: Date.now(), durationMs: cfg.minutes * 60000,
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
    // Nilai parsial mengikuti rubrik (poin per langkah), seperti penilaian uraian.
    const earned = g.total ? g.score / g.total : g.correct ? 1 : 0;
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
    mode: exam.mode, label: exam.label, style: exam.style || 'campuran', at: now, durationMs: Math.min(now - exam.startedAt, exam.durationMs),
    score: Math.round(score * 100) / 100, total: items.length, pct: Math.round((score / items.length) * 100),
    byTopic, items: items.map((it) => ({ id: it.q.id, baseId: it.q.baseId, topic: it.q.topic, earned: Math.round(it.earned * 1000) / 1000, resp: it.resp, msg: it.g.msg || null, correctText: answerText(it.q), tag: it.g.tag || null,
      steps: it.q.fmt === 'uraian' ? it.q.parts.map((p, k) => ({ pts: p.pts ?? 1, earned: it.empty ? 0 : it.g.parts?.[k]?.earned || 0, tag: p.tag || null })) : null })),
  };
}

/** Estimasi kesiapan berbasis bukti: penguasaan, akurasi terbaru, dan hasil ujian simulasi. Tidak menjanjikan nilai. */
export function readiness(state, topics) {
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
