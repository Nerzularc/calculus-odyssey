import { LABS, LAB } from '../labs/index.js';
import { esc } from '../ui/dom.js';
import { checkAchievements } from '../engine/progress.js';

export function render(root, { app, params }) {
  const id = params.parts[1] || 'disk';
  const L = LAB[id] || LAB.disk;
  root.innerHTML = `<nav class="pill-tabs" aria-label="Daftar laboratorium" style="margin-bottom:14px">${LABS.map((l) => `<a href="#/lab/${l.id}" class="${l.id === L.id ? 'on' : ''}">${l.icon} ${esc(l.name)}${l.flagship ? ' ⭐' : ''}</a>`).join('')}</nav>
    <h1 style="margin-bottom:4px">${L.icon} ${esc(L.name)}</h1><p class="muted">${esc(L.desc)}</p><div id="labmount"></div>`;
  app.handle(app.store.update((s) => { s.labs[L.id] = true; return checkAchievements(s); }));
  const c = L.mount(root.querySelector('#labmount'), {});
  return () => c?.();
}
