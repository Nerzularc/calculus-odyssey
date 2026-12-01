// Pencatatan kejadian untuk pilot (uji coba) dan evaluasi efektivitas.
// Prinsip: anonim (kode peserta acak, tanpa nama/email), lokal dulu, unggah ke cloud hanya bila
// pengguna memberi persetujuan DAN masuk akun. Semua fungsi murni terhadap state.
import { QUESTIONS, TOPIC, instantiate } from '../data/bank.js';

export const EVENT_CAP = 3000;

/** Kejadian selalu dicatat lokal (berguna juga untuk analitik pribadi); unggah perlu persetujuan. */
export function logEvent(state, type, data = {}, now = Date.now()) {
  if (!Array.isArray(state.events)) state.events = [];
  state.events.push({ t: now, type, ...data });
  if (state.events.length > EVENT_CAP) state.events.splice(0, state.events.length - EVENT_CAP);
}

export function newParticipantId(rnd = Math.random) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'P-' + Array.from({ length: 6 }, () => abc[Math.floor(rnd() * abc.length)]).join('');
}

export function setConsent(state, on, now = Date.now()) {
  const R = state.research || (state.research = { consent: false, pre: null, post: null });
  R.consent = !!on;
  R.consentAt = on ? now : null;
  if (on && !R.pid) R.pid = newParticipantId();
  logEvent(state, on ? 'consent-on' : 'consent-off', {}, now);
}

/** Kejadian yang belum terunggah (setelah cap waktu terakhir yang sukses). */
export function pendingEvents(state) {
  const since = state.research?.sentT || 0;
  return (state.events || []).filter((e) => e.t > since);
}

// ---------------- Tes awal / tes akhir (bentuk paralel) ----------------
// Kedua bentuk memakai soal dasar yang SAMA (isomorfik) dengan angka berbeda dari generator,
// sehingga tingkat kesulitannya setara tetapi hafalan jawaban tes awal tidak membantu.
export const PILOT_TOPICS = ['real', 'abs', 'line', 'func', 'inverse', 'explog', 'limcalc', 'cont', 'rules', 'chain', 'extrema', 'antider', 'subst', 'ftc', 'between', 'disk'];
const SHORT = ['num', 'expr', 'list', 'mc'];

export function pilotBaseItems() {
  return PILOT_TOPICS.map((t) => QUESTIONS.find((q) => q.topic === t && q.gen && SHORT.includes(q.fmt) && !q.boss)).filter(Boolean);
}
export function buildPilotTest(form) {
  const off = form === 'post' ? 2000 : 1000;
  return pilotBaseItems().map((q, i) => instantiate(q, off + i * 7 + 1));
}
export function scorePilot(items) {
  const n = items.length, ok = items.filter((x) => x.ok).length;
  return { n, ok, pct: n ? Math.round((ok / n) * 100) : 0 };
}
/** Gain ternormalisasi Hake: (post − pre) / (100 − pre). null bila belum lengkap. */
export function normalizedGain(pre, post) {
  if (pre == null || post == null) return null;
  if (pre >= 100) return post >= 100 ? 0 : null;
  return Math.round(((post - pre) / (100 - pre)) * 100) / 100;
}
export function gainBand(g) {
  if (g == null) return '';
  return g >= 0.7 ? 'tinggi' : g >= 0.3 ? 'sedang' : 'rendah';
}

// ---------------- Ekspor ----------------
const COLS = ['t', 'iso', 'type', 'qid', 'topic', 'island', 'fmt', 'lvl', 'mode', 'ok', 'hint', 'score', 'total', 'tags', 'detail'];
export function eventsCSV(state) {
  const pid = state.research?.pid || '';
  const esc = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = (state.events || []).map((e) => {
    const { t, type, qid, topic, fmt, lvl, mode, ok, hint, score, total, tags, ...rest } = e;
    return [t, new Date(t).toISOString(), type, qid, topic, topic ? TOPIC[topic]?.island : '', fmt, lvl, mode, ok == null ? '' : ok ? 1 : 0, hint == null ? '' : hint ? 1 : 0, score, total, (tags || []).join('|'), Object.keys(rest).length ? JSON.stringify(rest) : ''].map(esc).join(',');
  });
  return ['pid,' + COLS.join(','), ...rows.map((r) => esc(pid) + ',' + r)].join('\n');
}
export function summarizeEvents(state) {
  const ev = state.events || [];
  const att = ev.filter((e) => e.type === 'attempt');
  const days = new Set(ev.map((e) => new Date(e.t).toISOString().slice(0, 10)));
  return {
    total: ev.length, attempts: att.length, firstTry: att.filter((e) => e.ok && !e.hint).length,
    lessons: ev.filter((e) => e.type === 'lesson').length, exams: ev.filter((e) => e.type === 'exam').length, activeDays: days.size,
  };
}
