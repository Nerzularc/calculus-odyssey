// Konteks aplikasi bersama: store, Kapiten Miu (dock), pemrosesan event hadiah.
import { createStore } from './engine/store.js';
import { recordAttempt, addStudyTime, MASTERY, levelFromXp, titleOf } from './engine/progress.js';
import { TOPIC } from './data/bank.js';
import { miuSVG } from './ui/art.js';
import { toast, confetti, esc } from './ui/dom.js';
import { MIU, pickLine } from './data/dialog.js';
import { rich } from './math/tex.js';

export const store = createStore();

let bubbleTimer = null;
export const app = {
  store,
  get s() { return store.get(); },
  acc() { return store.get().equipped || []; },
  say(text, mood = 'idle', ms = 7000) {
    const dock = document.querySelector('.miu-dock');
    if (!dock) return;
    const b = dock.querySelector('.bubble');
    b.hidden = false;
    b.querySelector('[data-text]').innerHTML = rich(text);
    const m = dock.querySelector('.miu');
    m.className = `miu ${mood}`;
    m.innerHTML = miuSVG(mood, app.acc(), { id: 'dock' });
    clearTimeout(bubbleTimer);
    if (ms) bubbleTimer = setTimeout(() => { b.hidden = true; m.className = 'miu idle'; m.innerHTML = miuSVG('idle', app.acc(), { id: 'dock' }); }, ms);
  },
  handle(events = []) {
    let xp = 0;
    for (const e of events) {
      if (e.type === 'xp') xp += e.amount;
      if (e.type === 'mastery') {
        toast(`⭐ ${esc(TOPIC[e.topic].name)}: <b>${MASTERY[e.level]}</b>`);
        if (e.level >= 2) { confetti(50); app.say(e.level === 3 ? `Luar biasa! **${TOPIC[e.topic].name}** kini Menguasai setelah lolos review berjarak.` : `**${TOPIC[e.topic].name}** naik ke level Cakap! Aku akan mengingatkan review besok supaya ingatannya awet.`, 'celebrate'); }
      }
      if (e.type === 'mastery-down') toast(`🔁 ${esc(TOPIC[e.topic].name)} perlu diulang (level ${MASTERY[e.level]})`);
      if (e.type === 'achievement') { toast(`${e.icon} Pencapaian baru: <b>${esc(e.name)}</b>`); confetti(40); }
      if (e.type === 'reward') { toast(`🎁 Hadiah: ${esc(e.title)} · ${esc(e.treasure)}`, 5000); }
      if (e.type === 'fixed') toast('🛠️ Kesalahan lama berhasil diperbaiki (+15 XP)');
    }
    if (xp) toast(`+${xp} XP`, 2200);
    const before = app._lvl ?? levelFromXp(store.get().xp - xp).level;
    const now = levelFromXp(store.get().xp).level;
    if (now > before) { confetti(90); app.say(`Naik level! Kamu sekarang **Level ${now}: ${titleOf(now)}**.`, 'celebrate'); }
    app._lvl = now;
    app.refreshTop?.();
  },
  record(att) {
    const ev = store.update((s) => recordAttempt(s, att));
    app.handle(ev);
    return ev;
  },
  tick(ms) { store.update((s) => addStudyTime(s, ms)); },
  lineFor(kind, seed) { return pickLine(MIU[kind], seed); },
};
