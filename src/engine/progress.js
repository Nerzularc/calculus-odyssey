// Mesin progres: penguasaan topik, ulangan berjarak, XP, level, pencapaian, runtun, misi harian.
// Semua fungsi murni terhadap objek state (mudah diuji).
import { dayKey, dayDiff, DAY_MS } from './store.js';
import { familyOf, MISC } from '../data/misconceptions.js';
import { logEvent } from './telemetry.js';

export const MASTERY = ['Belum dijelajahi', 'Mengenal', 'Cakap', 'Menguasai'];
export const REVIEW_GAPS = [1, 3, 7]; // hari: +1, +3, +7 (disesuaikan dengan horizon 14 hari)
const XP_Q = { 1: 10, 2: 15, 3: 25 };
const XP_LEVELUP = { 1: 20, 2: 50, 3: 100 };

export function topicState(state, id) {
  if (!state.topics[id]) state.topics[id] = { hist: [], score: 0, level: 0, stage: 0, profAt: null, nextReview: null, lastSeen: null, reviews: 0 };
  return state.topics[id];
}

export function recentAccuracy(ts, n = 8) {
  const h = (ts?.hist || []).slice(-n);
  if (!h.length) return null;
  return h.filter((e) => e.ok).length / h.length;
}

/** Hitung level penguasaan berdasarkan kriteria terukur. */
export function computeLevel(ts) {
  if (!ts || !ts.hist.length) return 0;
  const recent = ts.hist.slice(-6);
  const okRecent = recent.filter((e) => e.ok).length;
  const varieties = new Set(ts.hist.slice(-8).filter((e) => e.ok).map((e) => `${e.cat}|${e.fmt}`)).size;
  const proficient = ts.score >= 5 && recent.length >= 5 && okRecent / recent.length >= 0.8 && varieties >= 2;
  if (proficient && ts.stage >= 2) return 3;
  if (proficient) return 2;
  if (ts.score >= 3 || ts.hist.filter((e) => e.ok).length >= 2) return 1;
  return 0;
}

export function mastery(state, id) { return state.topics[id]?.level || 0; }
export function isDue(ts, now = Date.now()) { return !!ts?.nextReview && ts.nextReview <= now; }
export function dueTopics(state, now = Date.now()) {
  return Object.entries(state.topics).filter(([, ts]) => isDue(ts, now)).map(([id]) => id);
}

export function todayLog(state, now = Date.now()) {
  const k = dayKey(now);
  if (!state.log[k]) state.log[k] = { att: 0, ok: 0, hardOk: 0, lessons: 0, reviews: 0, ms: 0, levelUps: 0 };
  return state.log[k];
}

export function levelFromXp(xp) {
  let L = 1;
  while (30 * (L + 1) * L <= xp) L++;
  const cur = 30 * L * (L - 1), next = 30 * (L + 1) * L;
  return { level: L, cur, next, into: xp - cur, need: next - cur };
}
export const TITLES = [
  [1, 'Awak Kapal Baru'], [3, 'Navigator Muda'], [5, 'Penembus Kabut'], [7, 'Ksatria Turunan'],
  [9, 'Pendaki Puncak'], [11, 'Penguasa Teluk'], [13, 'Arsitek Pusaran'], [15, 'Kapten Kalkulus'], [18, 'Legenda Nusantara'],
];
export function titleOf(level) { return TITLES.filter(([l]) => level >= l).pop()[1]; }

function award(state, key, amount, reason, events) {
  if (key && state.awarded[key]) return 0;
  if (key) state.awarded[key] = Date.now();
  state.xp += amount;
  events.push({ type: 'xp', amount, reason });
  return amount;
}
export function grantXp(state, key, amount, reason) {
  const ev = [];
  award(state, key, amount, reason, ev);
  return ev;
}

/**
 * Catat satu jawaban pertama atas satu soal.
 * att = { qid, baseId, topic, level, cat, fmt, ok, hint, variant, boss, mode, given, correctText, diag, retryOk }
 */
export function recordAttempt(state, att, now = Date.now()) {
  const events = [];
  const ts = topicState(state, att.topic);
  const log = todayLog(state, now);
  const before = ts.level;
  const firstOk = att.ok && !att.hint;

  // Ulangan berjarak: jawaban pada topik yang sudah jatuh tempo dihitung sebagai review.
  if (ts.profAt && isDue(ts, now) && att.mode !== 'exam') {
    if (firstOk) {
      ts.stage += 1;
      ts.reviews += 1;
      state.totals.reviews += 1;
      log.reviews += 1;
      ts.nextReview = now + REVIEW_GAPS[Math.min(ts.stage, REVIEW_GAPS.length - 1)] * DAY_MS;
      award(state, `rev:${att.topic}:${ts.stage}:${dayKey(now)}`, 10, 'Review berjarak berhasil', events);
      events.push({ type: 'review', topic: att.topic, passed: true });
    } else {
      ts.stage = 0;
      ts.nextReview = now + DAY_MS;
      events.push({ type: 'review', topic: att.topic, passed: false });
    }
  }

  ts.hist.push({ t: now, ok: firstOk, hint: !!att.hint, qid: att.qid, cat: att.cat, fmt: att.fmt, lvl: att.level });
  if (ts.hist.length > 40) ts.hist.splice(0, ts.hist.length - 40);
  ts.lastSeen = now;
  if (firstOk) ts.score = Math.min(12, ts.score + (ts.hist.at(-2)?.ok ? 2 : 1));
  else if (!att.ok) ts.score = Math.max(0, ts.score - 1);

  state.totals.att += 1;
  log.att += 1;
  if (att.ok) { state.totals.ok += 1; log.ok += 1; }
  if (firstOk) {
    state.totals.hintFree += 1;
    state.totals.streakNoHint += 1;
    if (att.level >= 2) log.hardOk += 1;
  } else state.totals.streakNoHint = 0;
  state.seen[att.qid] = (state.seen[att.qid] || 0) + 1;

  // XP: hanya untuk soal yang pertama kali dijawab benar; variasi angka bernilai kecil; tebakan berulang 0.
  if (att.ok && att.mode !== 'exam') {
    const base = att.variant ? 5 : att.hint ? 4 : XP_Q[att.level] || 10;
    award(state, `q:${att.qid}`, base, att.hint ? 'Benar dengan petunjuk' : 'Soal terpecahkan', events);
  }

  // Level penguasaan
  ts.level = computeLevel(ts);
  if (ts.level >= 2 && !ts.profAt) {
    ts.profAt = now;
    ts.stage = 0;
    ts.nextReview = now + DAY_MS;
  }
  if (ts.level > before) {
    log.levelUps += 1;
    for (let L = before + 1; L <= ts.level; L++) award(state, `lvl:${att.topic}:${L}`, XP_LEVELUP[L], `${MASTERY[L]}: topik naik level`, events);
    events.push({ type: 'mastery', topic: att.topic, level: ts.level });
  } else if (ts.level < before) events.push({ type: 'mastery-down', topic: att.topic, level: ts.level });

  // Kalibrasi keyakinan & perkiraan
  if (att.conf || att.estOk != null) {
    const C = state.calib || (state.calib = { sure: { n: 0, ok: 0 }, unsure: { n: 0, ok: 0 }, guess: { n: 0, ok: 0 }, est: { n: 0, ok: 0 }, sureWrong: 0 });
    if (att.conf && C[att.conf]) { C[att.conf].n++; if (firstOk) C[att.conf].ok++; }
    if (att.conf === 'sure' && !att.ok) {
      C.sureWrong++;
      const tsx = topicState(state, att.topic);
      tsx.nextReview = now; // yakin tapi salah: review topik ini segera
    }
    if (att.estOk != null) { C.est.n++; if (att.estOk) C.est.ok++; }
  }
  logEvent(state, 'attempt', { qid: att.qid, topic: att.topic, fmt: att.fmt, lvl: att.level, mode: att.mode || 'practice', ok: !!att.ok, hint: !!att.hint,
    ...(att.total ? { score: att.score, total: att.total } : {}), ...(att.tags?.length ? { tags: att.tags } : {}), ...(att.reviewTag ? { review: att.reviewTag } : {}), ...(att.conf ? { conf: att.conf } : {}), ...(att.variant ? { variant: true } : {}) }, now);
  // Miskonsepsi: catat keluarga kesalahan; review berjarak per miskonsepsi.
  if (att.tags?.length) noteMisconceptions(state, att.tags, att.topic, now);
  if (att.reviewTag) reviewMisconception(state, att.reviewTag, firstOk, now, events);

  // Jurnal kesalahan
  if (!att.ok || att.hint) {
    if (!att.ok && att.mode !== 'exam') addMistake(state, att, now);
  }
  if (firstOk) {
    const open = state.mistakes.find((m) => !m.resolved && (m.baseId === att.baseId || m.qid === att.qid));
    if (open) {
      open.resolved = now;
      state.totals.fixed += 1;
      award(state, `fix:${open.id}`, 15, 'Kesalahan lama diperbaiki', events);
      events.push({ type: 'fixed', id: open.id });
    }
  }
  events.push(...checkAchievements(state, now));
  return events;
}

export function addMistake(state, att, now = Date.now()) {
  const existing = state.mistakes.find((m) => !m.resolved && m.qid === att.qid);
  if (existing) { existing.count = (existing.count || 1) + 1; existing.given = att.given; existing.at = now; existing.diag = att.diag || existing.diag; return existing; }
  const m = {
    id: `m${now.toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
    qid: att.qid, baseId: att.baseId, seed: att.seed ?? null, topic: att.topic, at: now,
    given: att.given, correctText: att.correctText, diag: att.diag || null,
    nextReview: now + DAY_MS, resolved: null, count: 1,
  };
  state.mistakes.unshift(m);
  if (state.mistakes.length > 300) state.mistakes.length = 300;
  return m;
}

// ---------------- Runtun pemaaf ----------------
export function studyDays(state) {
  return Object.entries(state.log).filter(([, l]) => l.att > 0 || l.lessons > 0).map(([k]) => k).sort();
}
/** Runtun dengan 2 "jangkar" per 7 hari: hari bolos dimaafkan tanpa memutus runtun. */
export function streak(state, now = Date.now()) {
  const days = new Set(studyDays(state));
  const today = dayKey(now);
  let d = new Date(today + 'T00:00:00').getTime();
  if (!days.has(today)) d -= DAY_MS; // hari ini belum belajar: tidak memutus
  let count = 0, freezes = 2, window = 0, used = 0, pending = 0;
  for (let i = 0; i < 400; i++) {
    const k = dayKey(d);
    if (days.has(k)) { count++; used += pending; pending = 0; }
    else if (freezes > 0) { freezes--; pending++; }
    else break;
    d -= DAY_MS;
    if (++window % 7 === 0) freezes = 2;
  }
  return { days: count, freezesUsed: used, totalDays: days.size };
}

// ---------------- Misi harian ----------------
export function dailyQuests(state, now = Date.now()) {
  const log = state.log[dayKey(now)] || { att: 0, hardOk: 0, lessons: 0, reviews: 0 };
  const target = state.profile.practiceTarget || 10;
  const due = dueTopics(state, now).length;
  return [
    { id: 'concept', kind: 'Misi Konsep', icon: '📜', text: 'Selesaikan 2 tahap di Ruang Belajar', progress: Math.min(log.lessons, 2), target: 2 },
    { id: 'practice', kind: 'Misi Latihan', icon: '⚔️', text: `Kerjakan ${target} soal`, progress: Math.min(log.att, target), target },
    due > 0
      ? { id: 'mastery', kind: 'Misi Penguasaan', icon: '🏆', text: `Selesaikan review jatuh tempo (${due} topik)`, progress: log.reviews, target: log.reviews + due }
      : { id: 'mastery', kind: 'Misi Penguasaan', icon: '🏆', text: 'Jawab benar 5 soal Level 2–3 tanpa petunjuk', progress: Math.min(log.hardOk, 5), target: 5 },
  ].map((q) => ({ ...q, done: q.progress >= q.target, claimed: !!state.claimed[`${dayKey(now)}:${q.id}`] }));
}
export function claimQuest(state, qid, now = Date.now()) {
  const q = dailyQuests(state, now).find((x) => x.id === qid);
  if (!q || !q.done || q.claimed) return [];
  state.claimed[`${dayKey(now)}:${qid}`] = true;
  return grantXp(state, `quest:${dayKey(now)}:${qid}`, 20, `${q.kind} selesai`);
}

// ---------------- Pencapaian ----------------
export const ACHIEVEMENTS = [
  { id: 'first', icon: '⚓', name: 'Angkat Jangkar', desc: 'Jawaban benar pertama.', test: (s) => s.totals.ok >= 1 },
  { id: 'nohint5', icon: '🧭', name: 'Tanpa Peta Cadangan', desc: '5 jawaban benar berturut-turut tanpa petunjuk.', test: (s) => s.totals.streakNoHint >= 5 },
  { id: 'fixer', icon: '🛠️', name: 'Tukang Perbaiki Layar', desc: 'Memperbaiki 5 kesalahan di Jurnal Kesalahan.', test: (s) => s.totals.fixed >= 5 },
  { id: 'explorer', icon: '🔭', name: 'Peneliti Laboratorium', desc: 'Membuka 5 laboratorium berbeda.', test: (s) => Object.keys(s.labs).length >= 5 },
  { id: 'chain', icon: '⛓️', name: 'Penjinak Kraken Rantai', desc: 'Aturan Rantai mencapai level Cakap.', test: (s) => (s.topics.chain?.level || 0) >= 2 },
  { id: 'disk', icon: '🥏', name: 'Pemutar Cakram', desc: 'Metode Cakram mencapai level Cakap.', test: (s) => (s.topics.disk?.level || 0) >= 2 },
  { id: 'scholar', icon: '📚', name: 'Seratus Soal', desc: 'Mengerjakan 100 soal.', test: (s) => s.totals.att >= 100 },
  { id: 'reviewer', icon: '🔁', name: 'Ingatan Pelaut', desc: 'Lulus 10 review berjarak.', test: (s) => s.totals.reviews >= 10 },
  { id: 'consistent', icon: '📅', name: 'Tujuh Hari Berlayar', desc: 'Belajar di 7 hari berbeda.', test: (s) => studyDays(s).length >= 7 },
  { id: 'examinee', icon: '⏳', name: 'Penantang Waktu', desc: 'Menyelesaikan simulasi ujian (≥ separuh soal dijawab).', test: (s) => s.exams.some((e) => (e.answered ?? e.total) >= e.total / 2) },
  { id: 'boss3', icon: '🐉', name: 'Pemburu Boss', desc: 'Mengalahkan 3 boss pulau.', test: (s) => Object.values(s.islands).filter((i) => i.boss).length >= 3 },
  { id: 'master5', icon: '👑', name: 'Lima Mahkota', desc: '5 topik mencapai level Menguasai.', test: (s) => Object.values(s.topics).filter((t) => t.level >= 3).length >= 5 },
  { id: 'diagnostic', icon: '🗺️', name: 'Pembaca Peta', desc: 'Menyelesaikan tes diagnostik kampanye.', test: (s) => !!s.campaign.diagnostic },
  { id: 'treasure', icon: '💎', name: 'Harta Nusantara', desc: 'Mengalahkan boss ketujuh pulau utama.', test: (s) => ['fondasi', 'fungsi', 'limit', 'turunan', 'ekstrem', 'integral', 'putar'].every((i) => s.islands[i]?.boss) },
];
export function checkAchievements(state, now = Date.now()) {
  const ev = [];
  for (const a of ACHIEVEMENTS) {
    if (!state.achievements[a.id] && a.test(state)) {
      state.achievements[a.id] = now;
      ev.push({ type: 'achievement', id: a.id, name: a.name, icon: a.icon });
      award(state, `ach:${a.id}`, 30, `Pencapaian: ${a.name}`, ev);
    }
  }
  return ev;
}

export function overallStats(state) {
  const topics = Object.entries(state.topics);
  return {
    att: state.totals.att,
    ok: state.totals.ok,
    accuracy: state.totals.att ? state.totals.ok / state.totals.att : null,
    mastered: topics.filter(([, t]) => t.level >= 3).length,
    proficient: topics.filter(([, t]) => t.level >= 2).length,
  };
}

export function logLesson(state, topic, stage, now = Date.now()) {
  const L = state.lessons[topic] || (state.lessons[topic] = { done: {} });
  if (L.done[stage]) return [];
  L.done[stage] = now;
  todayLog(state, now).lessons += 1;
  logEvent(state, 'lesson', { topic, stage }, now);
  return grantXp(state, `lesson:${topic}:${stage}`, 5, 'Tahap belajar selesai');
}

export function addStudyTime(state, ms, now = Date.now()) { todayLog(state, now).ms += ms; }

export { dayKey, dayDiff };

// ---------------- Pelacakan miskonsepsi ----------------
// Setiap keluarga miskonsepsi punya jadwal review sendiri (+1, +3, +7 hari). Tiga review berturut-turut
// yang benar tanpa petunjuk menandainya teratasi; kesalahan baru membukanya lagi dari awal.
export const MISC_GAPS = REVIEW_GAPS;
export function noteMisconceptions(state, tags, topic, now = Date.now()) {
  state.misc = state.misc || {};
  const fams = [...new Set(tags.map(familyOf).filter(Boolean))];
  for (const f of fams) {
    const m = state.misc[f] || (state.misc[f] = { n: 0, first: now, last: now, stage: 0, nextReview: now + DAY_MS, resolved: null, topics: [] });
    m.n += 1;
    m.last = now;
    m.stage = 0;
    m.resolved = null;
    m.nextReview = now + DAY_MS;
    if (topic && !m.topics.includes(topic)) m.topics.push(topic);
  }
  return fams;
}
export function reviewMisconception(state, fam, ok, now = Date.now(), events = []) {
  const m = state.misc?.[fam];
  if (!m || m.resolved || m.nextReview == null || m.nextReview > now) return m || null; // hanya saat jatuh tempo: jarak tetap terjaga
  if (ok) {
    m.stage += 1;
    if (m.stage >= MISC_GAPS.length) {
      if (!m.resolved) {
        m.resolved = now;
        award(state, `misc:${fam}:${m.first}`, 20, `Miskonsepsi teratasi: ${MISC[fam]?.name || fam}`, events);
        events.push({ type: 'misc-resolved', fam });
      }
      m.nextReview = null;
    } else m.nextReview = now + MISC_GAPS[m.stage] * DAY_MS;
  } else {
    m.stage = 0;
    m.nextReview = now + DAY_MS;
  }
  return m;
}
export function misconceptionTopics(state, fam) {
  const m = state.misc?.[fam];
  const t = MISC[fam]?.topics;
  return [...new Set([...(t || []), ...(m?.topics || [])])];
}
export function dueMisconceptions(state, now = Date.now()) {
  return Object.entries(state.misc || {}).filter(([, m]) => !m.resolved && m.nextReview != null && m.nextReview <= now).map(([f]) => f);
}
export function misconceptionList(state) {
  return Object.entries(state.misc || {}).map(([fam, m]) => ({ fam, ...m, info: MISC[fam] || { name: fam, fix: '' } }))
    .sort((a, b) => (a.resolved ? 1 : 0) - (b.resolved ? 1 : 0) || b.n - a.n || b.last - a.last);
}

export function logWhatIf(state, { ok, id }, now = Date.now()) {
  const W = state.deepen || (state.deepen = {});
  const w = W.whatif || (W.whatif = { n: 0, ok: 0 });
  w.n++; if (ok) w.ok++;
  logEvent(state, 'whatif', { qid: id, ok: !!ok }, now);
}
/** Catat hasil latihan pendalaman (temukan kesalahan, jelaskan langkah, strategi, sketsa, prediksi lab). */
export function logDeepen(state, kind, { ok, score = null, total = null, topic = null, fam = null } = {}, now = Date.now()) {
  const W = state.deepen || (state.deepen = {});
  const w = W[kind] || (W[kind] = { n: 0, ok: 0 });
  w.n++; if (ok) w.ok++;
  if (fam && !ok) noteMisconceptions(state, [fam], topic, now);
  if (ok) award(state, `deepen:${kind}:${dayKey(now)}:${w.n}`, 4, null, []);
  logEvent(state, 'deepen', { kind, ok: !!ok, ...(score != null ? { score, total } : {}), ...(topic ? { topic } : {}) }, now);
}
/** Ringkasan kalibrasi: akurasi per tingkat keyakinan. */
export function calibrationSummary(state) {
  const C = state.calib || {};
  const rate = (x) => (x && x.n ? Math.round((x.ok / x.n) * 100) : null);
  return { sure: rate(C.sure), unsure: rate(C.unsure), guess: rate(C.guess), est: rate(C.est), n: (C.sure?.n || 0) + (C.unsure?.n || 0) + (C.guess?.n || 0), sureWrong: C.sureWrong || 0 };
}

