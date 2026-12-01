// Gabungan kurikulum + bank soal + utilitas pemilihan soal.
import { ISLANDS, ISLAND } from './islands.js';
import { TOPICS_A } from './topics-a.js';
import { TOPICS_B } from './topics-b.js';
import { Q_FONDASI_FUNGSI } from './q-fondasi-fungsi.js';
import { Q_LIMIT_TURUNAN } from './q-limit-turunan.js';
import { Q_EKSTREM_INTEGRAL } from './q-ekstrem-integral.js';
import { Q_PUTAR_MATRIKS } from './q-putar-matriks.js';
import { Q_EXTRA } from './q-extra.js';
import { mulberry32 } from '../math/numeric.js';
import { evalNumber } from '../math/expr.js';

export { ISLANDS, ISLAND };
export const TOPICS = [...TOPICS_A, ...TOPICS_B];
export const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
export const QUESTIONS = [...Q_FONDASI_FUNGSI, ...Q_LIMIT_TURUNAN, ...Q_EKSTREM_INTEGRAL, ...Q_PUTAR_MATRIKS, ...Q_EXTRA];
export const QUESTION = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));

export const CATEGORIES = {
  A: 'Pemahaman konsep', B: 'Membaca notasi', C: 'Komputasi langsung', D: 'Multi-langkah', E: 'Interpretasi grafik',
  F: 'Penalaran visual', G: 'Pemodelan dunia nyata', H: 'Pemilihan metode', I: 'Pembuktian/justifikasi', J: 'Campuran (ujian)',
};
export const LEVELS = { 1: 'Pemula', 2: 'Menengah', 3: 'Ujian' };

export function islandOfTopic(topicId) { return ISLAND[TOPIC[topicId]?.island]; }
export function topicsOfIsland(islandId) { return ISLAND[islandId].topics.map((t) => TOPIC[t]); }
export function questionsOfTopic(topicId, { boss = false } = {}) {
  return QUESTIONS.filter((q) => q.topic === topicId && (boss || !q.boss));
}
export function questionsOfIsland(islandId, opts) {
  return ISLAND[islandId].topics.flatMap((t) => questionsOfTopic(t, opts));
}
export function bossOfIsland(islandId) {
  return QUESTIONS.find((q) => q.boss && ISLAND[islandId].topics.includes(q.topic));
}

/** Kembalikan soal siap tampil. seed != null & soal punya gen ⇒ variasi angka baru. */
export function instantiate(q, seed = null) {
  if (seed == null || !q.gen) return { ...q, baseId: q.id };
  const v = q.gen(mulberry32(seed));
  const out = { ...q, ...v, baseId: q.id, id: `${q.id}~${seed}`, seed, variant: true };
  // Buang diagnosis "salah" yang kebetulan bernilai sama dengan kunci pada variasi ini.
  if ((out.fmt === 'num' || out.fmt === 'slider') && out.wrong) {
    const a = typeof out.ans === 'string' ? evalNumber(out.ans) : out.ans;
    out.wrong = out.wrong.filter(([w]) => Math.abs((typeof w === 'string' ? evalNumber(w) : w) - a) > 1e-9);
  }
  return out;
}

/** Rantai prasyarat topik (untuk remedial adaptif). */
export function prereqChain(topicId, depth = 2) {
  const out = [];
  let frontier = [topicId];
  for (let d = 0; d < depth; d++) {
    frontier = frontier.flatMap((t) => TOPIC[t]?.prereq || []).filter((t) => !out.includes(t));
    out.push(...frontier);
  }
  return out;
}
