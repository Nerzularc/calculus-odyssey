import { LABS, LAB } from '../labs/index.js';
import { esc } from '../ui/dom.js';
import { rich } from '../math/tex.js';
import { checkAchievements, logDeepen } from '../engine/progress.js';
import { PREDICTIONS } from '../data/predictions.js';
import { mulberry32, shuffle, hashStr } from '../math/numeric.js';

export function render(root, { app, params }) {
  const id = params.parts[1] || 'disk';
  const L = LAB[id] || LAB.disk;
  root.innerHTML = `<nav class="pill-tabs" aria-label="Daftar laboratorium" style="margin-bottom:14px">${LABS.map((l) => `<a href="#/lab/${l.id}" class="${l.id === L.id ? 'on' : ''}">${l.icon} ${esc(l.name)}${l.flagship ? ' ⭐' : ''}</a>`).join('')}</nav>
    <h1 style="margin-bottom:4px">${L.icon} ${esc(L.name)}</h1><p class="muted">${esc(L.desc)}</p><div id="predict"></div><div id="labmount"></div>`;
  app.handle(app.store.update((s) => { s.labs[L.id] = true; return checkAchievements(s); }));
  predictCard(root.querySelector('#predict'), app, L.id);
  const c = L.mount(root.querySelector('#labmount'), L.id === 'sketch' ? { onResult: (r) => app.store.update((s) => logDeepen(s, 'sketch', { ok: r.ok, score: r.score, total: r.total, topic: 'mono' })) } : {});
  return () => c?.();
}

/** "Tebak dulu": prediksi sebelum bereksperimen, lalu bandingkan dengan yang terlihat di lab. */
function predictCard(host, app, labId) {
  const list = PREDICTIONS[labId];
  if (!list?.length) return;
  let k = 0;
  const draw = () => {
    const P = list[k];
    const order = shuffle(mulberry32(hashStr(labId + k)), P.choices.map((_, i) => i));
    host.innerHTML = `<div class="card predict-card"><div class="spread"><b>🔮 Tebak dulu sebelum mencoba</b><span class="small muted">${k + 1}/${list.length}</span></div>
      <div style="margin:6px 0 8px">${rich(P.q)}</div>
      <div class="stack">${order.map((i, j) => `<button type="button" class="choice" data-p="${i}"><span class="k">${'ABCD'[j]}</span><span>${rich(P.choices[i])}</span></button>`).join('')}</div>
      <div class="p-fb"></div></div>`;
    host.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      if (host.dataset.locked) return;
      host.dataset.locked = '1';
      const i = Number(b.dataset.p), ok = i === P.ans;
      host.querySelectorAll('[data-p]').forEach((x) => { x.disabled = true; if (Number(x.dataset.p) === P.ans) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      host.querySelector('.p-fb').innerHTML = `<div class="notice small" style="margin-top:8px">${ok ? '✔ Tebakanmu tepat.' : '✘ Tebakan meleset, dan itu bagus untuk belajar.'} <b>Sekarang buktikan di lab:</b> ${esc(P.try)}<details style="margin-top:6px"><summary>Penjelasan</summary>${rich(P.why)}</details>
        ${k < list.length - 1 ? '<button class="btn sm" data-pn style="margin-top:6px">Tebakan berikutnya ›</button>' : ''}</div>`;
      host.querySelector('[data-pn]')?.addEventListener('click', () => { k++; delete host.dataset.locked; draw(); });
      app.store.update((s) => logDeepen(s, 'predict', { ok }));
    }));
  };
  draw();
}
