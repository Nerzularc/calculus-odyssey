// Dunia RPG: pembukaan pulau, kelengkapan pulau, boss, dan pemilihan soal adaptif.
import { ISLANDS, ISLAND, TOPIC, TOPICS, QUESTIONS, questionsOfTopic, questionsOfIsland, bossOfIsland, instantiate, prereqChain } from '../data/bank.js';
import { recentAccuracy, dueTopics, grantXp, checkAchievements, MASTERY, misconceptionTopics } from './progress.js';
import { familyOf } from '../data/misconceptions.js';
import { shuffle, mulberry32 } from '../math/numeric.js';

export function islandProgress(state, islandId) {
  const isl = ISLAND[islandId];
  const lv = isl.topics.map((t) => state.topics[t]?.level || 0);
  return {
    mastered: lv.filter((l) => l >= 3).length,
    proficient: lv.filter((l) => l >= 2).length,
    total: lv.length,
    pct: Math.round((lv.reduce((a, b) => a + b, 0) / (3 * lv.length)) * 100),
    masteredPct: Math.round((lv.filter((l) => l >= 3).length / lv.length) * 100),
    mini: !!state.islands[islandId]?.mini,
    boss: !!state.islands[islandId]?.boss,
  };
}

/** Pulau terbuka jika semua prasyarat sudah "cukup dikuasai": mini-boss lulus ATAU ≥50% topik Cakap. */
export function islandUnlocked(state, islandId) {
  if (state.profile.freeRoam) return true;
  return ISLAND[islandId].prereq.every((p) => {
    const pr = islandProgress(state, p);
    return pr.mini || pr.boss || pr.proficient / pr.total >= 0.5;
  });
}

export function islandStatus(state, islandId) {
  const pr = islandProgress(state, islandId);
  if (pr.boss) return 'conquered';
  if (!islandUnlocked(state, islandId)) return 'locked';
  if (pr.pct > 0) return 'active';
  return 'open';
}

export function unlockReason(islandId) {
  const isl = ISLAND[islandId];
  return isl.prereq.length ? `Kalahkan mini-boss atau capai level Cakap di separuh topik ${isl.prereq.map((p) => ISLAND[p].name).join(', ')}.` : '';
}

/** Hadiah ketika boss pulau dikalahkan. */
export function conquerIsland(state, islandId, kind = 'boss') {
  const rec = state.islands[islandId] || (state.islands[islandId] = { mini: false, boss: false });
  const ev = [];
  if (kind === 'mini' && !rec.mini) { rec.mini = Date.now(); ev.push(...grantXp(state, `mini:${islandId}`, 60, `Mini-boss ${ISLAND[islandId].miniboss} dikalahkan`)); }
  if (kind === 'boss' && !rec.boss) {
    rec.boss = Date.now();
    rec.mini = rec.mini || Date.now();
    ev.push(...grantXp(state, `boss:${islandId}`, 120, `Boss ${ISLAND[islandId].boss} dikalahkan`));
    const acc = ISLAND[islandId].reward.accessory;
    if (!state.equipped.includes(acc)) state.equipped.push(acc);
    ev.push({ type: 'reward', island: islandId, ...ISLAND[islandId].reward });
  }
  ev.push(...checkAchievements(state));
  return ev;
}

/** Set soal mini-boss (4 soal Level 2–3 dari pulau, tanpa petunjuk) dan boss (soal boss + 3 soal Level 3). */
export function buildIslandChallenge(islandId, kind, seed = Date.now()) {
  const rnd = mulberry32(seed);
  const pool = questionsOfIsland(islandId);
  const vary = (q) => (q.gen ? instantiate(q, Math.floor(rnd() * 1e6) + 1) : instantiate(q));
  if (kind === 'mini') {
    const qs = shuffle(rnd, pool.filter((q) => q.level >= 2 && q.fmt !== 'multi' && q.fmt !== 'uraian' && !q.custom));
    const picked = [];
    for (const t of ISLAND[islandId].topics) { const q = qs.find((x) => x.topic === t && !picked.includes(x)); if (q) picked.push(q); }
    while (picked.length < 4 && qs.length) { const q = qs.shift(); if (!picked.includes(q)) picked.push(q); }
    return { kind, islandId, questions: picked.slice(0, 4).map(vary), pass: 3 };
  }
  const boss = bossOfIsland(islandId);
  const hard = shuffle(rnd, pool.filter((q) => q.level === 3 && !q.boss)).slice(0, 3);
  return { kind, islandId, questions: [instantiate(boss), ...hard.map(vary)], pass: 3, mustFirst: true };
}

// ---------------- Pemilihan soal adaptif ----------------
export function weakTopics(state, limit = 3) {
  const rows = TOPICS.map((t) => {
    const ts = state.topics[t.id];
    if (!ts || ts.hist.length < 3) return null;
    const acc = recentAccuracy(ts, 8);
    return { id: t.id, acc, weak: 1 - acc + (ts.level < 2 ? 0.15 : 0) };
  }).filter(Boolean).filter((r) => r.acc < 0.8);
  return rows.sort((a, b) => b.weak - a.weak).slice(0, limit);
}

/** Topik remedial: topik lemah + prasyarat yang juga belum kuat. */
export function remedialPlan(state) {
  const weak = weakTopics(state, 3);
  return weak.map((w) => {
    const pre = prereqChain(w.id, 2).filter((p) => (state.topics[p]?.level || 0) < 2 && (recentAccuracy(state.topics[p]) ?? 0) < 0.8);
    return { ...w, prereq: pre.slice(0, 2) };
  });
}

/**
 * Pilih soal berikutnya.
 * opts: { topics: [...], levels: [1,2,3], exclude: Set(baseId), rnd, preferNew, variantChance }
 */
export function pickQuestion(state, opts = {}) {
  const rnd = opts.rnd || Math.random;
  const topics = opts.topics?.length ? opts.topics : TOPICS.map((t) => t.id);
  let pool = topics.flatMap((t) => questionsOfTopic(t));
  if (opts.levels) pool = pool.filter((q) => opts.levels.includes(q.level));
  if (opts.formats) pool = pool.filter((q) => opts.formats.includes(q.fmt));
  if (opts.family) {
    // Latihan miskonsepsi: utamakan soal yang langkahnya memuat miskonsepsi itu (separuh peluang).
    const fam = pool.filter((q) => q.parts?.some((p) => familyOf(p.tag) === opts.family));
    if (fam.length && rnd() < 0.5) pool = fam;
  }
  if (opts.exclude) pool = pool.filter((q) => !opts.exclude.has(q.id));
  if (!pool.length) return null;
  const weights = pool.map((q) => {
    const ts = state.topics[q.topic];
    const score = ts?.score || 0;
    const target = score < 3 ? 1 : score < 6 ? 2 : 3;
    let w = 1 / (1 + Math.abs(q.level - target));
    // Soal uraian panjang: jarang muncul di sesi campuran, kecuali sesi uraian memintanya.
    if (q.fmt === 'uraian' && !opts.formats?.includes('uraian')) w *= 0.25;
    const seen = state.seen[q.id] || 0;
    w *= seen === 0 ? 3 : 1 / (1 + seen);
    if (state.mistakes.some((m) => !m.resolved && m.baseId === q.id)) w *= 2.5;
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rnd() * total, idx = 0;
  while (idx < pool.length - 1 && x > weights[idx]) { x -= weights[idx]; idx++; }
  const q = pool[idx];
  const seen = state.seen[q.id] || 0;
  // Soal yang sudah pernah dijawab dan punya generator: tampilkan dengan angka baru.
  const useVariant = q.gen && (seen > 0 || rnd() < (opts.variantChance ?? 0));
  return instantiate(q, useVariant ? Math.floor(rnd() * 1e6) + 1 : null);
}

export function modeTopics(state, mode, ctx = {}) {
  if (mode === 'topic' && ctx.topic) return [ctx.topic];
  if (mode === 'island' && ctx.island) return ISLAND[ctx.island].topics;
  if (mode === 'weak') {
    const plan = remedialPlan(state);
    if (!plan.length) return null;
    return [...new Set(plan.flatMap((p) => [p.id, ...p.prereq]))];
  }
  if (mode === 'review') {
    const due = dueTopics(state);
    return due.length ? due : null;
  }
  if (mode === 'misc' && ctx.tag) {
    const t = misconceptionTopics(state, ctx.tag);
    return t.length ? t : null;
  }
  if (mode === 'mixed') {
    const touched = Object.keys(state.topics);
    return touched.length >= 2 ? touched : TOPICS.filter((t) => islandUnlocked(state, t.island)).map((t) => t.id);
  }
  return TOPICS.filter((t) => islandUnlocked(state, t.island)).map((t) => t.id);
}

export function nextTopicToLearn(state) {
  for (const isl of ISLANDS) {
    if (isl.optional || !islandUnlocked(state, isl.id)) continue;
    for (const t of isl.topics) if ((state.topics[t]?.level || 0) < 2) return TOPIC[t];
  }
  return null;
}

export function recommendations(state, now = Date.now()) {
  const recs = [];
  const due = dueTopics(state, now);
  if (due.length) recs.push({ kind: 'review', text: `Review berjarak: ${due.map((d) => TOPIC[d].name).slice(0, 3).join(', ')}`, href: '#/arena?mode=review' });
  for (const w of remedialPlan(state)) {
    if (w.prereq.length) recs.push({ kind: 'prereq', text: `Kesalahan di "${TOPIC[w.id].name}" bisa berakar di "${TOPIC[w.prereq[0]].name}". Perkuat dulu.`, href: `#/learn/${w.prereq[0]}` });
    else recs.push({ kind: 'weak', text: `Akurasi "${TOPIC[w.id].name}" ${Math.round(w.acc * 100)}%. Latih lagi dengan Latihan Kelemahan.`, href: `#/arena?mode=topic&topic=${w.id}` });
  }
  const nxt = nextTopicToLearn(state);
  if (nxt) recs.push({ kind: 'next', text: `Lanjutkan petualangan: "${nxt.name}" (${MASTERY[state.topics[nxt.id]?.level || 0]}).`, href: `#/learn/${nxt.id}` });
  return recs.slice(0, 4);
}

export { QUESTIONS };
