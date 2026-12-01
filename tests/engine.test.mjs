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
  const ex = buildExam(cfg, 42);
  assert.equal(ex.qids.length, cfg.count);
  assert.deepEqual(buildExam(cfg, 42).qids, ex.qids, 'deterministic by seed');
  const qs = examQuestions(ex);
  assert.ok(qs.some((q) => q.fmt === 'multi'), 'includes multi-step problem');
  assert.equal(remainingMs(ex, ex.startedAt + 60000), ex.durationMs - 60000);
  assert.equal(remainingMs(ex, ex.startedAt + ex.durationMs + 5), 0);
  assert.equal(fmtClock(100 * 60000), '1:40:00');
  ex.answers[0] = 'tidak tahu';
  const res = gradeExam(ex, ex.startedAt + 1000);
  assert.equal(res.total, cfg.count);
  assert.ok(res.pct >= 0 && res.pct <= 100);
  const r = readiness(s, cfg.islands);
  assert.ok(r.pct >= 0 && r.pct <= 100 && r.caution);
  const s2 = defaultState(); s2.profile.matrixWeight = 20;
  assert.ok(examConfig(s2, 'eas').islands.includes('matriks'));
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
