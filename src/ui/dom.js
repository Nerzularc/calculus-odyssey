// Utilitas DOM kecil: query, escape, toast, modal, konfeti.
import { esc } from '../math/tex.js';
export { esc };

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function on(root, event, selector, handler) {
  root.addEventListener(event, (e) => {
    const t = e.target.closest(selector);
    if (t && root.contains(t)) handler(e, t);
  });
}

export function params() {
  const h = location.hash.replace(/^#/, '');
  const [path, query = ''] = h.split('?');
  return { path: path || '/', parts: (path || '/').split('/').filter(Boolean), q: Object.fromEntries(new URLSearchParams(query)) };
}

export function toast(msg, ms = 3600) {
  let wrap = $('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('aria-live', 'polite'); document.body.append(wrap); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = msg;
  wrap.append(t);
  setTimeout(() => t.remove(), ms);
}

export function modal(html, { onClose, cls = '' } = {}) {
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `<div class="modal card parch ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { back.remove(); document.removeEventListener('keydown', key); onClose?.(); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', key);
  document.body.append(back);
  back.querySelector('button, a, input')?.focus();
  return { el: back.firstElementChild, close };
}

export function confirmBox(text, okText = 'Ya', cancelText = 'Batal') {
  return new Promise((res) => {
    const m = modal(`<p style="font-size:1.05rem">${text}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-close>${cancelText}</button><button class="btn primary" data-ok>${okText}</button></div>`, { onClose: () => res(false) });
    m.el.querySelector('[data-ok]').addEventListener('click', () => { res(true); m.close(); });
  });
}

export function confetti(n = 70) {
  if (document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#e9b44c', '#2ec4b6', '#ef7b62', '#9b7fd1', '#f4d58d', '#7de2d1'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.6 + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.append(p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 2600);
}

export function fmtDate(t) {
  return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}
export function pct(x) { return x == null ? '—' : Math.round(x * 100) + '%'; }
export function masteryDots(level) {
  return `<span class="mastery-dots" title="Level penguasaan ${level}/3">${[1, 2, 3].map((i) => `<i class="${level >= i ? 'on' : ''}"></i>`).join('')}</span>`;
}
