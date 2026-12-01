// Titik masuk: shell, router hash (aman untuk subpath GitHub Pages), pelacak waktu belajar.
import { app, store } from './app.js';
import { params, $, modal, esc } from './ui/dom.js';
import { brandMark, miuSVG } from './ui/art.js';
import { levelFromXp, streak, titleOf } from './engine/progress.js';
import * as Landing from './pages/landing.js';
import * as Dashboard from './pages/dashboard.js';
import * as MapPage from './pages/map.js';
import * as Learn from './pages/learn.js';
import * as Arena from './pages/arena.js';
import * as Lab from './pages/lab.js';
import * as Formulas from './pages/formulas.js';
import * as Mistakes from './pages/mistakes.js';
import * as Boss from './pages/boss.js';
import * as Progress from './pages/progress.js';
import * as Campaign from './pages/campaign.js';
import * as Settings from './pages/settings.js';

const NAV = [
  ['dashboard', '🏠', 'Dasbor'], ['map', '🗺️', 'Peta Petualangan'], ['campaign', '📅', 'Kampanye 14 Hari'], ['learn', '📜', 'Ruang Belajar'],
  ['arena', '⚔️', 'Arena Soal'], ['lab', '🔬', 'Laboratorium'], ['boss', '🐉', 'Arena Boss & Ujian'], 'sep',
  ['formulas', '📖', 'Jurnal Rumus'], ['mistakes', '🛠️', 'Jurnal Kesalahan'], ['progress', '📈', 'Progres & Analitik'], ['settings', '⚙️', 'Pengaturan'],
];
const ROUTES = { dashboard: Dashboard, map: MapPage, learn: Learn, arena: Arena, lab: Lab, formulas: Formulas, mistakes: Mistakes, boss: Boss, progress: Progress, campaign: Campaign, settings: Settings };
const TITLES = { dashboard: 'Dasbor Kapten', map: 'Peta Kepulauan', learn: 'Ruang Belajar', arena: 'Arena Soal', lab: 'Laboratorium Matematika', formulas: 'Jurnal Rumus', mistakes: 'Jurnal Kesalahan', boss: 'Arena Boss & Simulasi Ujian', progress: 'Progres & Analitik', campaign: 'Kampanye 14 Hari', settings: 'Pengaturan' };

const root = document.getElementById('app');
let cleanup = null;

function shellHTML() {
  return `<div class="shell">
    <aside class="side" aria-label="Navigasi utama">
      <a class="brand" href="#/">${brandMark()}<span><b>Calculus Odyssey</b><small>The Lost Archipelago</small></span></a>
      <nav class="nav">${NAV.map((n) => (n === 'sep' ? '<div class="nav-sep"></div>' : `<a href="#/${n[0]}" data-nav="${n[0]}"><span class="ico">${n[1]}</span>${n[2]}</a>`)).join('')}</nav>
      <div class="side-foot">Progres tersimpan di peramban ini. Cadangkan lewat <a href="#/settings">Pengaturan</a>.</div>
    </aside>
    <div class="main">
      <header class="topbar"><div class="page-title" id="page-title"></div><div id="top-stats" class="row"></div></header>
      <main id="view" class="content" tabindex="-1"></main>
    </div>
  </div>
  <nav class="bottom-nav" aria-label="Navigasi ringkas">
    ${[['dashboard', '🏠', 'Dasbor'], ['map', '🗺️', 'Peta'], ['arena', '⚔️', 'Arena'], ['lab', '🔬', 'Lab']].map(([k, i, t]) => `<a href="#/${k}" data-nav="${k}"><span class="ico">${i}</span>${t}</a>`).join('')}
    <a href="#" data-menu><span class="ico">☰</span>Menu</a>
  </nav>
  <div class="miu-dock"><div class="bubble" hidden role="status"><button class="x" aria-label="Tutup">×</button><b class="who">Kapiten Miu</b><span data-text></span></div><div class="miu idle" title="Kapiten Miu">${miuSVG('idle', app.acc(), { id: 'dock' })}</div></div>`;
}

app.refreshTop = () => {
  const el = $('#top-stats');
  if (!el) return;
  const s = store.get();
  const L = levelFromXp(s.xp), st = streak(s);
  el.innerHTML = `<span class="stat-pill" title="${esc(titleOf(L.level))}">⚓ Lv ${L.level} <span class="xpbar"><i style="width:${Math.round((L.into / L.need) * 100)}%"></i></span></span>
    <span class="stat-pill hide-sm">✨ ${s.xp} XP</span><span class="stat-pill" title="Runtun pemaaf: 2 hari jeda per minggu tidak memutus runtun">🔥 ${st.days} hari</span>`;
};

function ensureShell() {
  if (!$('.shell')) {
    root.innerHTML = shellHTML();
    $('.bottom-nav [data-menu]').addEventListener('click', (e) => {
      e.preventDefault();
      const m = modal(`<h3>Menu</h3><div class="lab-list">${NAV.filter((n) => n !== 'sep').map((n) => `<a href="#/${n[0]}" data-close style="color:var(--ink-900);background:rgba(43,33,23,.06)"><span>${n[1]}</span>${n[2]}</a>`).join('')}</div>`);
      m.el.addEventListener('click', (ev) => { if (ev.target.closest('a')) m.close(); });
    });
    $('.miu-dock .x').addEventListener('click', () => ($('.miu-dock .bubble').hidden = true));
    $('.miu-dock .miu').addEventListener('click', () => app.say(app.lineFor('greet', Date.now()), 'happy'));
  }
}

async function route() {
  cleanup?.();
  cleanup = null;
  const p = params();
  const page = p.parts[0] || '';
  document.documentElement.classList.toggle('reduce-motion', !!store.get().profile.reducedMotion);
  if (!page) {
    root.innerHTML = '';
    cleanup = Landing.render(root, { params: p, app }) || null;
    window.scrollTo(0, 0);
    return;
  }
  ensureShell();
  const mod = ROUTES[page] || Dashboard;
  const view = $('#view');
  view.className = 'content' + (page === 'map' ? ' wide' : '');
  $('#page-title').textContent = TITLES[page] || '';
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === page));
  document.title = `${TITLES[page] || 'Calculus Odyssey'} · Calculus Odyssey`;
  app.refreshTop();
  view.innerHTML = '';
  try {
    cleanup = mod.render(view, { params: p, app }) || null;
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="card"><h2>Ups, ada ombak tak terduga</h2><p class="muted">${esc(err.message)}</p><a class="btn" href="#/dashboard">Kembali ke dasbor</a></div>`;
  }
  view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

// ---- Pelacak waktu belajar aktif & saran istirahat (tidak memaksa) ----
let lastActive = Date.now(), focusStart = Date.now(), breakShown = false;
['pointerdown', 'keydown', 'scroll', 'input'].forEach((ev) => window.addEventListener(ev, () => {
  const now = Date.now();
  if (now - lastActive > 10 * 60000) { focusStart = now; breakShown = false; }
  lastActive = now;
}, { passive: true }));
setInterval(() => {
  const now = Date.now();
  if (document.visibilityState === 'visible' && now - lastActive < 60000 && location.hash.length > 2) {
    app.tick(15000);
    if (!breakShown && now - focusStart > 25 * 60000) { breakShown = true; app.say(app.lineFor('breakTime', 0), 'encourage', 12000); }
  }
}, 15000);
