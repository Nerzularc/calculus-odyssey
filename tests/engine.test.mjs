import test from 'node:test';
import assert from 'node:assert/strict';
import { grade, exprEquivalent } from '../src/engine/grade.js';
import { parse, evaluate, exprToTex } from '../src/math/expr.js';
import { defaultState, loadState, saveState, exportJSON, importJSON, STORAGE_KEY, createStore, DAY_MS } from '../src/engine/store.js';
import { recordAttempt, computeLevel, levelFromXp, streak, dailyQuests, claimQuest, dueTopics } from '../src/engine/progress.js';
import { buildExam, examConfig, gradeExam, remainingMs, fmtClock, readiness, examQuestions } from '../src/engine/exam.js';
import { pickQuestion, islandUnlocked, conquerIsland, buildIslandChallenge, remedialPlan } from '../src/engine/world.js';
import { scheduleBlocks, buildDiagnostic, dayTasks, DAYS } from '../src/engine/campaign.js';
import { QUESTION } from '../src/data/bank.js';
import { mulberry32 } from '../src/math/numeric.js';

class MemStorage { constructor() { this.m = new Map(); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } }

test('validator: equivalent algebraic forms are accepted', () => {
  const cases = [
    ['2x cos(x^2)', 'cos(x^2)*2*x'], ['(x+1)^2', 'x^2+2x+1'], ['1/(2sqrt(x))', '0.5*x^(-1/2)'],
    ['sin(x)^2', '1-cos(x)^2'], ['(3x+1)/(x-2)', '(6x+2)/(2x-4)'], ['log_2(x+3)', 'ln(x+3)/ln(2)'], ['-x/y', '-(x/y)'],
  ];
  for (const [a, b] of cases) assert.ok(exprEquivalent(a, b, { vars: ['x', 'y'], dom: [0.5, 1.8] }).ok, `${a} ≡ ${b}`);
});

test('validator: look-alike but wrong expressions are rejected', () => {
  const cases = [['2x cos(x^2)', 'cos(2x)'], ['x^2+1', 'x^2-1'], ['sin(x^2)', 'sin(x)^2'], ['15(3x+2)^4', '5(3x+2)^4'], ['1/x^2', '-1/x^2']];
  for (const [a, b] of cases) assert.ok(!exprEquivalent(a, b, { dom: [0.5, 2] }).ok, `${a} ≢ ${b}`);
});

test('validator: antiderivative up to constant, +C reminder', () => {
  const q = { fmt: 'expr', ans: 'x^3', constant: true };
  assert.equal(grade(q, 'x^3 + 7').correct, true);
  assert.equal(grade(q, 'x^3 + C').info, null);
  assert.match(grade(q, 'x^3').info, /\+ C/);
  assert.equal(grade(q, '3x^2').correct, false);
});

test('validator: numbers with tolerance, exact forms, lists, diagnosis', () => {
  assert.ok(grade({ fmt: 'num', ans: '8*pi/3' }, '8.3776').correct);
  assert.ok(grade({ fmt: 'num', ans: '8*pi/3' }, '8pi/3').correct);
  assert.ok(!grade({ fmt: 'num', ans: '8*pi/3' }, '8.5').correct);
  assert.match(grade({ fmt: 'num', ans: 5 }, '-5').msg, /tanda/i);
  assert.match(grade({ fmt: 'num', ans: '8pi', topic: 'disk' }, '32pi').msg, /diameter/);
  assert.ok(grade({ fmt: 'list', ans: [-2, 3] }, 'x = 3, x = -2').correct);
  assert.match(grade({ fmt: 'list', ans: [-2, 3] }, '3').msg, /1 dari 2/);
  assert.ok(grade({ fmt: 'expr', ans: 'x+3' }, 'x+ ').invalid);
  assert.match(grade({ fmt: 'expr', ans: '2x cos(x^2)' }, 'x cos(x^2)').msg, /faktor/);
});

test('parser: implicit multiplication, functions without brackets, precedence', () => {
  const at = (s, x) => evaluate(parse(s), { x });
  assert.equal(at('2x^2', 3), 18);
  assert.equal(at('-x^2', 3), -9);
  assert.ok(Math.abs(at('sin x^2', 1.2) - Math.sin(1.44)) < 1e-12);
  assert.ok(Math.abs(at('sin^2 x', 1.2) - Math.sin(1.2) ** 2) < 1e-12);
  assert.ok(Math.abs(at('x^(2/3)', -8) - 4) < 1e-9);
  assert.equal(at('2^3^2', 0), 512);
  assert.ok(exprToTex('(x+1)/(x-1)').includes('\\frac'));
});

test('store: save, reload, export/import, corrupt data recovery', () => {
  const st = new MemStorage();
  const s = defaultState();
  s.xp = 123;
  saveState(s, st);
  assert.equal(loadState(st).xp, 123);
  const round = importJSON(exportJSON(s));
  assert.equal(round.xp, 123);
  assert.throws(() => importJSON('{"hello":1}'));
  st.setItem(STORAGE_KEY, '{broken');
  assert.equal(loadState(st).xp, 0);
  assert.ok([...st.m.keys()].some((k) => k.includes('corrupt')));
  const store = createStore(st);
  store.update((x) => { x.xp = 50; });
  store.flush();
  assert.equal(loadState(st).xp, 50);
});

function att(topic, ok, extra = {}) {
  return { qid: `${topic}-${Math.random()}`, baseId: topic + '-b', topic, level: 2, cat: extra.cat || 'C', fmt: extra.fmt || 'num', ok, hint: false, mode: 'practice', ...extra };
}

test('mastery: needs ≥80% recent, varied formats, then two spaced reviews', () => {
  const s = defaultState();
  let t = Date.now();
  const cats = ['C', 'D', 'A'];
  for (let i = 0; i < 6; i++) recordAttempt(s, att('chain', true, { cat: cats[i % 3], fmt: i % 2 ? 'expr' : 'num' }), t + i);
  assert.equal(s.topics.chain.level, 2, 'proficient');
  assert.ok(s.topics.chain.nextReview > t);
  // review hari berikutnya
  t += DAY_MS + 1000;
  assert.deepEqual(dueTopics(s, t), ['chain']);
  recordAttempt(s, att('chain', true), t);
  assert.equal(s.topics.chain.stage, 1);
  assert.equal(s.topics.chain.level, 2);
  t += 3 * DAY_MS + 1000;
  recordAttempt(s, att('chain', true), t);
  assert.equal(s.topics.chain.level, 3, 'mastered after two spaced reviews');
  // review gagal menurunkan
  t += 7 * DAY_MS + 1000;
  recordAttempt(s, att('chain', false), t);
  assert.ok(s.topics.chain.level < 3);
});

test('mastery: hint-assisted answers do not count as mastery evidence', () => {
  const s = defaultState();
  for (let i = 0; i < 8; i++) recordAttempt(s, att('disk', true, { hint: true, cat: i % 2 ? 'C' : 'D' }));
  assert.ok(s.topics.disk.level < 2);
  assert.equal(computeLevel(s.topics.disk) < 2, true);
});

test('xp: no farming by repeating the same question; mistakes journal & correction bonus', () => {
  const s = defaultState();
  const a = { ...att('rules', true), qid: 'rule-1', baseId: 'rule-1' };
  const ev1 = recordAttempt(s, a);
  assert.ok(ev1.some((e) => e.reason === 'Soal terpecahkan'));
  const ev2 = recordAttempt(s, a);
  assert.ok(!ev2.some((e) => e.reason === 'Soal terpecahkan'), 'repeat gives no question XP');
  const w = { ...att('chain', false), qid: 'chain-1', baseId: 'chain-1', given: '5(3x+2)^4', diag: 'lupa' };
  recordAttempt(s, w);
  assert.equal(s.mistakes.length, 1);
  const before = s.xp;
  recordAttempt(s, { ...w, ok: true });
  assert.ok(s.mistakes[0].resolved);
  assert.ok(s.xp - before >= 15);
  assert.ok(levelFromXp(0).level === 1 && levelFromXp(60).level === 2 && levelFromXp(180).level === 3);
});

test('streak is forgiving (2 freezes per week) and quests track activity', () => {
  const s = defaultState();
  const now = new Date('2026-12-10T10:00:00').getTime();
  for (const d of [10, 9, 7, 6]) s.log[`2026-12-${String(d).padStart(2, '0')}`] = { att: 3, ok: 2, lessons: 0, hardOk: 0, reviews: 0 };
  const st = streak(s, now);
  assert.equal(st.days, 4);
  assert.equal(st.freezesUsed, 1);
  s.profile.practiceTarget = 3;
  const q = dailyQuests(s, now).find((x) => x.id === 'practice');
  assert.ok(q.done);
  assert.ok(claimQuest(s, 'practice', now).length === 1);
  assert.equal(claimQuest(s, 'practice', now).length, 0, 'cannot claim twice');
});

test('exam: build, timer, grading and readiness', () => {
  const s = defaultState();
  const cfg = examConfig(s, 'eas');
  assert.equal(cfg.style, 'uraian', 'ITS-style essay exam is the default');
  const ex = buildExam(cfg, 42, 'campuran');
  assert.equal(ex.qids.length, cfg.count);
  assert.deepEqual(buildExam(cfg, 42, 'campuran').qids, ex.qids, 'deterministic by seed');
  const qs = examQuestions(ex);
  assert.ok(qs.some((q) => q.fmt === 'multi'), 'includes multi-step problem');
  assert.equal(remainingMs(ex, ex.startedAt + 60000), ex.durationMs - 60000);
  assert.equal(remainingMs(ex, ex.startedAt + ex.durationMs + 5), 0);
  assert.equal(fmtClock(100 * 60000), '1:40:00');
  ex.answers[0] = 'tidak tahu';
  const res = gradeExam(ex, ex.startedAt + 1000);
  assert.equal(res.total, cfg.count);
  assert.ok(res.pct >= 0 && res.pct <= 100);
  const r = readiness(s, cfg.topics);
  assert.ok(r.pct >= 0 && r.pct <= 100 && r.caution);
  assert.ok(examConfig(s, 'eas').islands.includes('matriks'), 'EAS covers week 15 matrices by default');
  assert.ok(!examConfig(s, 'ets').topics.includes('tangent'), 'ETS = weeks 1-7, no derivatives');
  assert.deepEqual(examConfig(s, 'kuis1').topics, ['real', 'abs', 'line', 'conic', 'func']);
  assert.ok(!examConfig(s, 'kuis2').topics.includes('ftc'), 'Kuis 2 = weeks 9-11');
  const s2 = defaultState(); s2.profile.matrixWeight = 0;
  assert.ok(!examConfig(s2, 'eas').islands.includes('matriks'));
  for (const k of ['kuis1', 'ets', 'kuis2', 'eas', 'mock']) {
    const ex = buildExam(examConfig(s, k), 7);
    const allowed = examConfig(s, k).topics;
    assert.ok(examQuestions(ex).every((q) => allowed.includes(q.topic)), `${k}: questions within coverage`);
  }
});

test('world: islands unlock by prerequisite mastery; boss rewards accessory', () => {
  const s = defaultState();
  assert.equal(islandUnlocked(s, 'fondasi'), true);
  assert.equal(islandUnlocked(s, 'fungsi'), false);
  conquerIsland(s, 'fondasi', 'mini');
  assert.equal(islandUnlocked(s, 'fungsi'), true);
  conquerIsland(s, 'fondasi', 'boss');
  assert.ok(s.equipped.includes('scarf'));
  s.profile.freeRoam = true;
  assert.equal(islandUnlocked(s, 'putar'), true);
  const ch = buildIslandChallenge('putar', 'boss', 3);
  assert.ok(ch.questions[0].boss && ch.questions.length === 4);
  assert.equal(buildIslandChallenge('limit', 'mini', 3).questions.length, 4);
});

test('adaptive: picks from requested topics, deterministic with rng, remedial includes prerequisites', () => {
  const s = defaultState();
  const q1 = pickQuestion(s, { topics: ['chain'], rnd: mulberry32(1) });
  const q2 = pickQuestion(s, { topics: ['chain'], rnd: mulberry32(1) });
  assert.equal(q1.id, q2.id);
  assert.equal(q1.topic, 'chain');
  for (let i = 0; i < 5; i++) recordAttempt(s, att('chain', false));
  const plan = remedialPlan(s);
  assert.equal(plan[0].id, 'chain');
  assert.ok(plan[0].prereq.includes('rules') || plan[0].prereq.includes('func'));
});

test('campaign: 14 days, schedule scales, diagnostic covers 7 islands', () => {
  assert.equal(DAYS.length, 14);
  const b = scheduleBlocks(120);
  assert.ok(Math.abs(b.reduce((a, x) => a + x.minutes, 0) - 120) <= 10);
  assert.equal(buildDiagnostic().length, 14);
  const s = defaultState();
  const d = dayTasks(s, 14);
  assert.ok(d.tasks.some((t) => t.kind === 'exam'));
  assert.ok(QUESTION['disk-6']);
});

import { decideSync } from '../src/engine/sync.js';
test('cloud sync decisions', () => {
  const fresh = defaultState();
  const used = defaultState(); used.xp = 50; used.totals.att = 5; used.updatedAt = 5000;
  const remote = (xp, at) => { const r = defaultState(); r.xp = xp; r.totals.att = 3; r.updatedAt = at; return { state: r, updated_at: new Date(at).toISOString() }; };
  assert.equal(decideSync(used, null, 'u1'), 'push', 'no cloud row → upload');
  assert.equal(decideSync({ ...used, cloud: { userId: 'u0', syncedAt: 1 } }, null, 'u1'), 'ask', 'device holds another account\'s data → ask');
  assert.equal(decideSync(fresh, remote(80, 4000), 'u1'), 'pull', 'empty device → download');
  assert.equal(decideSync(used, remote(80, 4000), 'u1'), 'ask', 'unlinked device with data → ask');
  const linked = { ...used, cloud: { userId: 'u1', syncedAt: 10000 }, updatedAt: 20000 };
  assert.equal(decideSync(linked, remote(80, 9000), 'u1'), 'push', 'only local changed');
  assert.equal(decideSync({ ...linked, updatedAt: 9000 }, remote(80, 30000), 'u1'), 'pull', 'only cloud changed');
  assert.equal(decideSync(linked, remote(80, 30000), 'u1'), 'ask', 'both changed');
  assert.equal(decideSync({ ...linked, updatedAt: 10000 }, remote(80, 10000), 'u1'), 'none');
});

test('exam: ITS-style essay format with rubric scoring', async () => {
  const { QUESTIONS } = await import('../src/data/bank.js');
  const { TOPIC } = await import('../src/data/bank.js');
  const s = defaultState();
  for (const mode of ['kuis1', 'ets', 'kuis2', 'eas']) {
    const cfg = examConfig(s, mode);
    for (let seed = 1; seed <= 20; seed++) {
      const ex = buildExam(cfg, seed);
      assert.equal(ex.style, 'uraian');
      assert.equal(ex.qids.length, cfg.essays, `${mode}: ${cfg.essays} nomor`);
      const qs = examQuestions(ex);
      assert.ok(qs.every((q) => cfg.topics.includes(q.topic)), `${mode}: topics in scope`);
      assert.ok(qs.every((q) => q.fmt === 'uraian' || q.fmt === 'multi'), `${mode}: essay items only`);
      assert.ok(qs.filter((q) => TOPIC[q.topic].island === 'matriks').length <= 1, 'at most one matrix item');
      assert.equal(new Set(qs.map((q) => q.topic)).size, qs.length, `${mode}: distinct topics`);
      const weeks = qs.map((q) => TOPIC[q.topic].week ?? 99);
      assert.deepEqual(weeks, weeks.slice().sort((a, b) => a - b), 'ordered like an exam paper');
    }
  }
  // Rubrik: jawab benar semua langkah kecuali satu → nilai parsial sesuai poin.
  const cfg = examConfig(s, 'eas');
  const ex = buildExam(cfg, 7);
  const qs = examQuestions(ex);
  const resp = (p) => (p.fmt === 'list' ? p.ans.map(String).join(', ') : ['mc', 'tf'].includes(p.fmt) ? p.ans : String(p.ans));
  qs.forEach((q, i) => { ex.answers[i] = q.parts.map(resp); });
  const ur = qs.findIndex((q) => q.fmt === 'uraian');
  ex.answers[ur][0] = '';
  const res = gradeExam(ex, ex.startedAt + 1000);
  const q = qs[ur], tot = q.parts.reduce((a, p) => a + p.pts, 0);
  assert.ok(Math.abs(res.items[ur].earned - (tot - q.parts[0].pts) / tot) < 1e-3, 'partial credit by rubric points');
  assert.equal(res.items[ur].steps[0].earned, 0);
  assert.ok(res.items.filter((_, i) => i !== ur).every((it) => it.earned === 1));
  assert.ok(QUESTIONS.filter((x) => x.fmt === 'uraian').length >= 25, 'essay bank size');
});

test('misconceptions: tags map to families with their own spaced review', async () => {
  const { recordAttempt, dueMisconceptions, misconceptionList } = await import('../src/engine/progress.js');
  const { familyOf, STEP_TAGS, MISC } = await import('../src/data/misconceptions.js');
  const { QUESTIONS } = await import('../src/data/bank.js');
  // setiap label langkah uraian harus punya keluarga
  for (const q of QUESTIONS.filter((x) => x.fmt === 'uraian')) for (const p of q.parts) assert.ok(familyOf(p.tag), `${q.id}: tag ${p.tag} unmapped`);
  for (const t of STEP_TAGS) assert.ok(MISC[familyOf(t)], t);
  const s = defaultState();
  const t0 = Date.UTC(2026, 11, 1, 3);
  recordAttempt(s, { qid: 'ur-washer', baseId: 'ur-washer', topic: 'disk', level: 3, cat: 'D', fmt: 'uraian', ok: false, tags: ['washer-square', 'pi-factor'] }, t0);
  assert.equal(s.misc['volume-setup'].n, 1);
  assert.equal(s.misc['pi-factor'].n, 1);
  assert.deepEqual(dueMisconceptions(s, t0), []);
  const day = 86400000;
  assert.deepEqual(dueMisconceptions(s, t0 + day).sort(), ['pi-factor', 'volume-setup']);
  // review sebelum jatuh tempo tidak memajukan tahap (jarak terjaga)
  recordAttempt(s, { qid: 'x', topic: 'disk', level: 2, ok: true, reviewTag: 'volume-setup' }, t0 + 1000);
  assert.equal(s.misc['volume-setup'].stage, 0);
  let t = t0 + day;
  for (const gap of [3, 7]) { recordAttempt(s, { qid: 'x', topic: 'disk', level: 2, ok: true, reviewTag: 'volume-setup' }, t); t += gap * day; }
  assert.equal(s.misc['volume-setup'].stage, 2);
  recordAttempt(s, { qid: 'x', topic: 'disk', level: 2, ok: true, reviewTag: 'volume-setup' }, t);
  assert.ok(s.misc['volume-setup'].resolved, 'resolved after three spaced successes');
  assert.equal(misconceptionList(s).at(-1).fam, 'volume-setup', 'resolved sorted last');
  // kesalahan baru membuka kembali
  recordAttempt(s, { qid: 'y', topic: 'disk', level: 2, ok: false, tags: ['disk-radius'] }, t + day);
  assert.equal(s.misc['volume-setup'].resolved, null);
  assert.equal(s.misc['volume-setup'].n, 2);
});

test('validator: built-in bank passes, broken contributions are rejected with reasons', async () => {
  const { validateQuestion, normalizeCustom } = await import('../src/engine/validate.js');
  const { QUESTIONS, registerCustom, QUESTION } = await import('../src/data/bank.js');
  for (const q of QUESTIONS.filter((x) => ['num', 'expr', 'list', 'mc'].includes(x.fmt))) {
    const r = validateQuestion(q);
    assert.ok(r.ok, `${q.id}: ${r.errors.join('; ')}`);
  }
  const good = normalizeCustom({ topic: 'chain', level: 2, fmt: 'expr', q: 'Turunan dari $(2x+1)^3$ adalah…', ans: '6(2x+1)^2', obj: 'rantai',
    hints: ['a', 'b', 'c'], sol: [['$6(2x+1)^2$', 'rantai']], wrong: [['3(2x+1)^2', 'lupa turunan dalam']], verify: { k: 'deriv', f: '(2x+1)^3' } });
  assert.ok(validateQuestion(good, { custom: true }).ok);
  const badKey = { ...good, ans: '3(2x+1)^2', wrong: [] };
  assert.match(validateQuestion(badKey, { custom: true }).errors.join(' '), /Verifikasi independen gagal/);
  const sameWrong = { ...good, wrong: [['6(2x+1)^2', 'x']] };
  assert.match(validateQuestion(sameWrong, { custom: true }).errors.join(' '), /dinilai benar/);
  const badTex = { ...good, q: 'Hitung $\\frac{1}{$ ini' };
  assert.ok(!validateQuestion(badTex, { custom: true }).ok);
  const fewHints = { ...good, hints: ['a'] };
  assert.match(validateQuestion(fewHints, { custom: true }).errors.join(' '), /3 petunjuk/);
  const dup = { ...good, id: 'c-dup', q: QUESTIONS[0].q };
  assert.match(validateQuestion(dup, { custom: true }).errors.join(' '), /sama persis/);
  const intQ = normalizeCustom({ topic: 'ftc', level: 1, fmt: 'num', q: 'Hitung $\\int_0^2 3x^2\\,dx$.', ans: '8', obj: 'tfk', hints: ['a', 'b', 'c'], sol: [['8', '']], verify: { k: 'int', f: '3x^2', a: '0', b: '2' } });
  assert.ok(validateQuestion(intQ, { custom: true }).ok, validateQuestion(intQ, { custom: true }).errors.join());
  // pendaftaran ke bank hanya untuk latihan
  const n = QUESTIONS.length;
  registerCustom([good]);
  assert.equal(QUESTIONS.length, n + 1);
  assert.ok(QUESTION[good.id]?.custom);
  registerCustom([]);
  assert.equal(QUESTIONS.length, n);
});

test('telemetry: events, consent, parallel pre/post forms and normalized gain', async () => {
  const T = await import('../src/engine/telemetry.js');
  const { recordAttempt } = await import('../src/engine/progress.js');
  const s = defaultState();
  recordAttempt(s, { qid: 'chain-1', topic: 'chain', level: 1, fmt: 'expr', ok: true }, 1000);
  assert.equal(s.events.at(-1).type, 'attempt');
  assert.equal(T.pendingEvents(s).length, 1);
  T.setConsent(s, true, 2000);
  assert.match(s.research.pid, /^P-[A-Z0-9]{6}$/);
  s.research.sentT = 1500;
  assert.deepEqual(T.pendingEvents(s).map((e) => e.type), ['consent-on']);
  const csv = T.eventsCSV(s);
  assert.ok(csv.split('\n')[0].startsWith('pid,t,iso,type'));
  assert.equal(csv.split('\n').length, 3);
  const pre = T.buildPilotTest('pre'), post = T.buildPilotTest('post');
  assert.equal(pre.length, T.PILOT_TOPICS.length);
  assert.deepEqual(pre.map((q) => q.baseId), post.map((q) => q.baseId), 'same item structure');
  assert.notDeepEqual(pre.map((q) => JSON.stringify(q.ans)), post.map((q) => JSON.stringify(q.ans)), 'different numbers');
  assert.equal(T.normalizedGain(40, 70), 0.5);
  assert.equal(T.normalizedGain(null, 70), null);
  for (let i = 0; i < 3100; i++) T.logEvent(s, 'x', {}, 3000 + i);
  assert.equal(s.events.length, T.EVENT_CAP);
});

test('crew: ISO week, weekly stats and cooperative goals without ranking', async () => {
  const C = await import('../src/engine/crew.js');
  assert.equal(C.isoWeek(new Date(2026, 11, 1, 12).getTime()), '2026-W49');
  assert.equal(C.isoWeek(new Date(2027, 0, 1, 12).getTime()), '2026-W53');
  assert.equal(C.isoWeek(new Date(2026, 0, 1, 12).getTime()), '2026-W01');
  const s = defaultState();
  const now = new Date(2026, 11, 2, 12).getTime();
  s.log['2026-12-01'] = { att: 10, ok: 7, reviews: 2, ms: 30 * 60000 };
  s.log['2026-11-29'] = { att: 5, ok: 5, reviews: 0, ms: 0 }; // minggu lalu
  s.events.push({ t: now, type: 'attempt', fmt: 'uraian' });
  const st = C.weekStats(s, now);
  assert.deepEqual(st, { week: '2026-W49', solved: 7, reviews: 2, essays: 1, minutes: 30, misc: {} });
  const members = [{ user_id: 'b', display_name: 'Zaki' }, { user_id: 'a', display_name: 'Ayu' }, { user_id: 'c', display_name: 'Bima' }];
  const rows = [{ user_id: 'a', week: st.week, solved: 40, reviews: 6, essays: 3 }, { user_id: 'b', week: st.week, solved: 3, reviews: 0, essays: 0 }, { user_id: 'c', week: '2026-W48', solved: 99 }, { user_id: 'gone', week: st.week, solved: 50 }];
  const sum = C.summarizeWeek(members, rows, st.week);
  assert.ok(!JSON.stringify(sum).includes('"solved":40'), 'summary carries no per-member scores');
  assert.equal(sum.totals.solved, 43, 'departed members are not counted');
  const G = C.crewGoals(members, sum);
  assert.equal(G.goals.find((g) => g.key === 'solved').target, 75, 'target scales with crew size');
  assert.equal(G.goals.find((g) => g.key === 'solved').have, 43, 'only this week counts');
  assert.deepEqual(G.contributed, { a: true, b: false, c: false });
  assert.deepEqual(C.membersForDisplay(members).map((m) => m.display_name), ['Ayu', 'Bima', 'Zaki'], 'sorted by name, not score');
});


test('deepen: spot-the-error, explain, fading, strategy, sketch, prerequisites, what-if', async () => {
  const D = await import('../src/engine/deepen.js');
  const { QUESTIONS, QUESTION, TOPIC, instantiate } = await import('../src/data/bank.js');
  const { grade } = await import('../src/engine/grade.js');
  const { WHATIF } = await import('../src/data/whatif.js');
  const { PREDICTIONS } = await import('../src/data/predictions.js');
  const { LAB } = await import('../src/labs/index.js').catch(() => ({ LAB: null }));
  for (let seed = 1; seed <= 60; seed++) {
    const S = D.buildSpot(seed);
    assert.ok(S.wrongStep >= 0 && S.wrongStep < S.steps.length);
    assert.equal(S.reasons.length, 4);
    assert.equal(new Set(S.reasons).size, 4, 'distinct reasons');
    assert.ok(S.reasonAns >= 0);
    assert.ok(S.steps.every((st) => st.text && !String(st.text).includes('undefined')), `${S.id}: step text`);
    const E = D.buildExplain(seed);
    for (const st of E.steps) { assert.equal(new Set(st.choices).size, 4, `${E.id}: distinct whys`); assert.ok(st.ans >= 0); }
    const q = D.buildStrategy(seed);
    assert.ok(q.ans >= 0 && q.ans < q.choices.length && /\$/.test(q.q));
  }
  for (let k = 0; k < D.STRATEGY_FAMILIES; k++) assert.ok(D.buildStrategy(7, k).sol[0][1].length > 10);
  const F = D.buildFading(11);
  assert.deepEqual(F.map((x) => x.revealed), [2, 1, 0]);
  assert.equal(new Set(F.map((x) => x.q.baseId)).size, 1, 'same twin problem');
  // sketsa: jawaban sempurna lulus, tanda terbalik gagal
  const t = [3, 1, 0, -1, -3, -1, 0, 1, 3];
  assert.ok(D.scoreSketch(t, t).pass);
  assert.ok(!D.scoreSketch(t, t.map((v) => -v)).pass);
  assert.ok(D.scoreSketch(t, t.map((v) => v * 1.2)).pass, 'small scale error tolerated');
  // prasyarat setelah dua kesalahan beruntun
  assert.equal(D.prereqSuggestion([{ topic: 'chain', ok: false }], 'chain'), null);
  assert.deepEqual(D.prereqSuggestion([{ topic: 'chain', ok: false }, { topic: 'chain', ok: false }], 'chain'), TOPIC.chain.prereq);
  assert.equal(D.prereqSuggestion([{ topic: 'chain', ok: false }, { topic: 'chain', ok: true }], 'chain'), null);
  // estimasi
  assert.equal(D.bucketOfValue(-2), 0); assert.equal(D.bucketOfValue(0.5), 1); assert.equal(D.bucketOfValue(7), 2); assert.equal(D.bucketOfValue(64), 3); assert.equal(D.bucketOfValue(1e3), 4);
  // bagaimana-jika: setiap soal uraian punya satu, kunci valid
  for (const q of QUESTIONS.filter((x) => x.fmt === 'uraian')) assert.ok(WHATIF[q.id], `whatif for ${q.id}`);
  for (const [id, W] of Object.entries(WHATIF)) { assert.ok(QUESTION[id], id); assert.ok(W.ans >= 0 && W.ans < W.choices.length && W.why && W.ctx); }
  for (const [lab, list] of Object.entries(PREDICTIONS)) for (const P of list) assert.ok(P.ans < P.choices.length && P.try && P.why, lab);
});

test('calibration: "sure but wrong" schedules the topic for immediate review', async () => {
  const { recordAttempt, calibrationSummary } = await import('../src/engine/progress.js');
  const s = defaultState();
  recordAttempt(s, { qid: 'a', topic: 'chain', level: 2, ok: false, conf: 'sure', estOk: false }, 5000);
  assert.equal(s.topics.chain.nextReview, 5000, 'due immediately');
  const s2 = defaultState();
  recordAttempt(s2, { qid: 'a', topic: 'chain', level: 2, ok: false, conf: 'unsure' }, 5000);
  assert.ok(s2.topics.chain.nextReview == null || s2.topics.chain.nextReview > 5000, 'ordinary mistake is not pulled forward');
  recordAttempt(s, { qid: 'b', topic: 'chain', level: 2, ok: true, conf: 'guess', estOk: true }, 6000);
  const C = calibrationSummary(s);
  assert.equal(C.sure, 0); assert.equal(C.guess, 100); assert.equal(C.est, 50); assert.equal(C.sureWrong, 1);
});

test('crew collaboration: rotating roles, misconception focus, quiz rounds, chain, sessions', async () => {
  const C = await import('../src/engine/crew.js');
  const members = [{ user_id: 'b', display_name: 'Zaki' }, { user_id: 'a', display_name: 'Ayu' }, { user_id: 'c', display_name: 'Bima' }];
  const r49 = C.assignRoles(members, '2026-W49'), r50 = C.assignRoles(members, '2026-W50');
  assert.equal(new Set(Object.values(r49).map((r) => r.id)).size, 3, 'distinct roles');
  assert.notEqual(r49.a.id, r50.a.id, 'roles rotate weekly');
  const rows = [
    { user_id: 'a', week: 'W', misc: { sign: 3, 'chain-rule': 1 } },
    { user_id: 'b', week: 'W', misc: { 'chain-rule': 2 } },
    { user_id: 'c', week: 'W', misc: { 'chain-rule': 1, sign: 1 } },
    { user_id: 'c', week: 'old', misc: { matrix: 9 } },
  ];
  const F = C.crewFocus(C.summarizeWeek(members, rows, 'W'));
  assert.equal(F[0].fam, 'chain-rule'); assert.equal(F[0].members, 3);
  assert.ok(!F.some((f) => f.fam === 'matrix'), 'only this week');
  const S = C.quizSummary([{ round: 1, choice: 0 }, { round: 1, choice: 2 }, { round: 1, choice: 2 }, { round: 2, choice: 0 }], 4);
  assert.deepEqual(S.r1, [1, 0, 2, 0]); assert.deepEqual(S.r2, [1, 0, 0, 0]); assert.equal(S.n1, 3); assert.equal(S.n2, 1);
  const ch = C.chainStatus([{ step: 0, user_id: 'a', ok: true }, { step: 1, user_id: 'a', ok: false }], 5, members);
  assert.equal(ch.cap, 2); assert.equal(ch.perMember.a, 2); assert.equal(ch.done, 1); assert.ok(!ch.complete);
  const now = Date.UTC(2026, 11, 2, 10);
  const sess = [{ starts_at: new Date(now - 10 * 60000).toISOString(), minutes: 25 }, { starts_at: new Date(now - 90 * 60000).toISOString(), minutes: 25 }];
  assert.ok(C.activeSession(sess, now));
  assert.equal(C.activeSession([sess[1]], now), null);
  assert.deepEqual(C.presentMembers([{ user_id: 'a', seen_at: new Date(now - 30000).toISOString() }, { user_id: 'b', seen_at: new Date(now - 300000).toISOString() }], now), ['a']);
  const st = C.weekStats({ log: {}, events: [], misc: { sign: { n: 4, resolved: null }, matrix: { n: 2, resolved: 123 } } }, now);
  assert.deepEqual(st.misc, { sign: 4 }, 'only unresolved families, counts only');
});

