import { mapSVG, miuEl, ISLAND_ART } from '../ui/art.js';
import { ISLANDS, ISLAND, TOPIC, questionsOfIsland } from '../data/bank.js';
import { ACCESSORIES } from '../data/islands.js';
import { islandStatus, islandProgress, islandUnlocked, unlockReason, nextTopicToLearn } from '../engine/world.js';
import { MASTERY } from '../engine/progress.js';
import { esc, masteryDots, on } from '../ui/dom.js';

export function render(root, { app, params }) {
  const s = app.s;
  const nxt = nextTopicToLearn(s);
  const shipAt = nxt ? nxt.island : 'putar';
  let sel = params.q.island || null;
  root.innerHTML = `<div class="map-wrap">
    <div><div class="map-frame">${mapSVG(ISLANDS, (id) => islandStatus(s, id), (id) => islandProgress(s, id).pct, shipAt)}</div>
      <div class="legend"><span><i style="background:#f3e3bd"></i>Terbuka</span><span><i style="background:#8c8a84"></i>Terkunci (berkabut)</span><span>🏴 Ditaklukkan (boss kalah)</span><span>⛵ Posisi kapal = topik berikutnya</span><span>Bilah warna = kemajuan penguasaan</span></div></div>
    <aside class="island-panel card parch" id="panel" aria-live="polite"></aside>
  </div>`;
  const panel = root.querySelector('#panel');

  const showIsland = (id) => {
    sel = id;
    root.querySelectorAll('.isl').forEach((g) => g.classList.toggle('sel', g.dataset.island === id));
    if (!id) {
      panel.innerHTML = `<div class="mentor">${miuEl('idle', app.acc())}<div class="speech"><b>Kapiten Miu</b><p style="margin:4px 0 0">Klik sebuah pulau untuk melihat tujuan, misi, dan bosnya. Pulau berkabut terbuka setelah kamu menguasai prasyaratnya.</p></div></div>
        ${nxt ? `<hr class="soft"><p>Kapal kita sedang menuju <b>${esc(ISLAND[nxt.island].name)}</b>. Topik berikutnya: <b>${esc(nxt.name)}</b>.</p><a class="btn primary" href="#/learn/${nxt.id}">📜 Masuk Ruang Belajar</a>` : ''}`;
      return;
    }
    const isl = ISLAND[id], pr = islandProgress(s, id), st = islandStatus(s, id), unlocked = islandUnlocked(s, id);
    const nq = questionsOfIsland(id).length;
    panel.innerHTML = `<svg viewBox="-100 -90 200 150" style="width:100%;max-height:160px">${ISLAND_ART[id]()}</svg>
      <div class="spread"><h2 style="margin:0">${isl.no}. ${esc(isl.name)}</h2>${isl.optional ? '<span class="chip">Opsional</span>' : ''}</div>
      <p class="small muted" style="margin:2px 0 8px"><i>${esc(isl.theme)}</i> · ${esc(isl.rps)}</p>
      <p>${esc(isl.story)}</p>
      <p><b>🎯 Tujuan:</b> ${esc(isl.objective)}</p>
      ${!unlocked ? `<div class="notice" style="color:#0b3a3a;background:#dff4f1">🔒 <b>Terkunci.</b> ${esc(unlockReason(id))} Kamu juga bisa mengaktifkan <a href="#/settings">mode jelajah bebas</a>.</div>` : ''}
      <h3 style="margin-top:14px">Titik pemeriksaan (topik)</h3>
      <div class="stack">${isl.topics.map((t) => { const lv = s.topics[t]?.level || 0; return `<a class="topic-row" href="#/learn/${t}"><span><b>${esc(TOPIC[t].name)}</b><br><span class="small muted">${MASTERY[lv]} · ${esc(TOPIC[t].rps)}</span></span>${masteryDots(lv)}</a>`; }).join('')}</div>
      <h3 style="margin-top:16px">Misi & tantangan</h3>
      <div class="stack">
        <a class="btn" href="#/arena?mode=island&island=${id}">⚔️ Misi latihan pulau (${nq} soal)</a>
        <a class="btn ${pr.mini ? '' : 'teal'}" href="#/boss/island/${id}/mini">🦀 Mini-boss: ${esc(isl.miniboss)} ${pr.mini ? '✔' : ''}</a>
        <a class="btn ${pr.boss ? '' : 'coral'}" href="#/boss/island/${id}/boss">🐉 Boss: ${esc(isl.boss)} ${pr.boss ? '✔' : ''}</a>
      </div>
      <h3 style="margin-top:16px">Hadiah</h3>
      <p class="small">🎩 Aksesori Miu: <b>${esc(ACCESSORIES[isl.reward.accessory].name)}</b><br>🏅 Gelar: <b>${esc(isl.reward.title)}</b><br>💎 Harta: <b>${esc(isl.reward.treasure)}</b></p>
      <div class="small muted">Kemajuan: ${pr.pct}% · ${pr.mastered}/${pr.total} topik Menguasai · status: ${{ locked: 'terkunci', open: 'terbuka', active: 'sedang dijelajahi', conquered: 'ditaklukkan' }[st]}</div>`;
  };
  on(root, 'click', '.isl', (e, g) => showIsland(g.dataset.island));
  on(root, 'keydown', '.isl', (e, g) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showIsland(g.dataset.island); } });
  showIsland(sel);
}
