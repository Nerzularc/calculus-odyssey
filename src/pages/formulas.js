import { FORMULAS } from '../data/formulas.js';
import { ISLANDS, ISLAND } from '../data/bank.js';
import { rich, texToMathML } from '../math/tex.js';
import { esc, on } from '../ui/dom.js';

export function render(root) {
  let q = '', isl = 'all';
  root.innerHTML = `<h1>📖 Jurnal Rumus</h1><p class="muted">Setiap rumus dilengkapi makna, syarat, variabel, kapan dipakai, contoh, dan kesalahan umum. Rumus tanpa pemahaman hanyalah mantra.</p>
    <div class="row" style="margin-bottom:14px"><input class="input" id="fq" placeholder="Cari rumus… (contoh: cakram, rantai, limit)" style="max-width:420px" aria-label="Cari rumus">
    <div class="pill-tabs" id="ft"><button data-i="all" class="on">Semua</button>${ISLANDS.map((i) => `<button data-i="${i.id}">${esc(i.short)}</button>`).join('')}</div></div>
    <div class="grid g2" id="flist"></div>`;
  const draw = () => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = FORMULAS.filter((f) => (isl === 'all' || f.island === isl) && words.every((w) => `${f.name} ${f.meaning} ${f.when} ${f.mistakes}`.toLowerCase().includes(w)));
    root.querySelector('#flist').innerHTML = list.map((f) => `<article class="card parch formula-card">
      <div class="spread"><h3 style="margin:0">${esc(f.name)}</h3><span class="chip">${esc(ISLAND[f.island].short)}</span></div>
      <div class="ftex">${texToMathML(f.tex, true)}</div>
      <dl class="kv"><dt>Makna</dt><dd>${rich(f.meaning)}</dd><dt>Syarat</dt><dd>${rich(f.cond)}</dd><dt>Variabel</dt><dd>${rich(f.vars)}</dd><dt>Kapan dipakai</dt><dd>${rich(f.when)}</dd><dt>Contoh</dt><dd>${rich(f.ex)}</dd><dt>Kesalahan umum</dt><dd>${rich(f.mistakes)}</dd></dl>
    </article>`).join('') || '<div class="empty">Tidak ada rumus yang cocok.</div>';
  };
  root.querySelector('#fq').addEventListener('input', (e) => { q = e.target.value; draw(); });
  on(root, 'click', '#ft button', (e, b) => { isl = b.dataset.i; root.querySelectorAll('#ft button').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
  draw();
}
