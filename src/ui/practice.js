// Pembungkus soal latihan: mencatat percobaan pertama, angka baru, dan "ulang besok".
import { mountQuestion } from './question.js';
import { answerText } from '../engine/grade.js';
import { instantiate, QUESTION, TOPIC } from '../data/bank.js';
import { addMistake, logWhatIf } from '../engine/progress.js';
import { MIU } from '../data/dialog.js';
import { DAY_MS } from '../engine/store.js';

export function practiceQuestion(el, q, { app, mode = 'practice', onNext, progress, nextLabel, onResult, record = true, extra = null, qopts = {} } = {}) {
  const mount = (qq) => mountQuestion(el, qq, {
    mode, acc: app.acc(), progress, nextLabel,
    confidence: app.s.profile.confidence !== false && mode !== 'challenge', estimate: app.s.profile.estimate !== false && mode !== 'challenge',
    onWhatIf: (w) => app.store.update((s) => { logWhatIf(s, w); }),
    ...qopts,
    onFirst: (r) => {
      if (record) {
        app.record({
          qid: qq.id, baseId: qq.baseId || qq.id, seed: qq.seed ?? null, topic: qq.topic, level: qq.level, cat: qq.cat, fmt: qq.fmt,
          ok: r.ok, hint: r.hint, variant: !!qq.variant, boss: !!qq.boss, mode: mode === 'challenge' ? 'challenge' : 'practice',
          given: r.given, correctText: answerText(qq), diag: r.diag,
          ...(r.total ? { score: r.score, total: r.total } : {}), tags: r.tags?.length ? r.tags : null, conf: r.conf || null, estOk: r.estOk ?? null, ...(extra || {}),
        });
      }
      onResult?.(r, qq);
    },
    onWrong: ({ attempts }) => { if (attempts === 3 && mode !== 'challenge') app.say(MIU.wrongRepeated[1], 'encourage', 8000); },
    onNewNumbers: qq.gen ? () => mount(instantiate(QUESTION[qq.baseId || qq.id], Math.floor(Math.random() * 1e6) + 1)) : null,
    onRemind: () => {
      app.store.update((s) => {
        const m = addMistake(s, { qid: qq.id, baseId: qq.baseId || qq.id, seed: qq.seed ?? null, topic: qq.topic, given: '(dijadwalkan ulang)', correctText: answerText(qq), diag: null });
        m.nextReview = Date.now() + DAY_MS;
      });
      app.say(`Baik! Aku akan mengingatkan **${TOPIC[qq.topic].name}** besok di Jurnal Kesalahan.`, 'encourage', 5000);
    },
    onNext,
  });
  return mount(q);
}
