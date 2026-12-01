import { QUESTION, TOPIC, instantiate } from '../data/bank.js';
import { rich } from '../math/tex.js';
import { solutionHTML } from '../ui/question.js';
import { esc, fmtDate, on } from '../ui/dom.js';
import { miuEl } from '../ui/art.js';
import { DAY_MS } from '../engine/store.js';

export function render(root, { app }) {
  let filter = 'open';
  const draw = () => {
    const s = app.s;
    const all = s.mistakes;
    const list = all.filter((m) => (filter === 'open' ? !m.resolved : filter === 'due' ? !m.resolved && m.nextReview <= Date.now() : m.resolved));
    const due = all.filter((m) => !m.resolved && m.nextReview <= Date.now()).length;
    root.innerHTML = `<h1>🛠️ Jurnal Kesalahan</h1>
      <p class="muted">Setiap jawaban keliru tercatat di sini beserta diagnosisnya. Memperbaiki kesalahan lama (benar tanpa petunjuk) memberi +15 XP. Kesalahan adalah peta, bukan hukuman.</p>
      <div class="pill-tabs" style="margin-bottom:14px"><button data-f="open" class="${filter === 'open' ? 'on' : ''}">Terbuka (${all.filter((m) => !m.resolved).length})</button><button data-f="due" class="${filter === 'due' ? 'on' : ''}">Jatuh tempo (${due})</button><button data-f="done" class="${filter === 'done' ? 'on' : ''}">Sudah diperbaiki (${all.filter((m) => m.resolved).length})</button></div>
      ${list.length ? `<div class="stack">${list.map((m) => {
        const base = QUESTION[m.baseId];
        if (!base) return '';
        const q = instantiate(base, m.seed);
        return `<article class="card parch"><div class="spread"><div class="row"><span class="chip teal">${esc(TOPIC[m.topic].name)}</span><span class="chip">Level ${q.level}</span>${m.count > 1 ? `<span class="chip coral">${m.count}× keliru</span>` : ''}</div><span class="small muted">${fmtDate(m.at)}${m.resolved ? ` · ✔ diperbaiki ${fmtDate(m.resolved)}` : ` · review: ${m.nextReview <= Date.now() ? '<b>sekarang</b>' : fmtDate(m.nextReview)}`}</span></div>
          <div class="qstatement" style="font-size:1.02rem">${rich(q.q)}</div>
          <dl class="kv"><dt>Jawabanmu</dt><dd>${rich(m.given || '')}</dd><dt>Jawaban benar</dt><dd>${rich(m.correctText || '')}</dd><dt>Miskonsepsi</dt><dd>${m.diag ? rich(m.diag) : '<span class="muted">Tidak cocok dengan pola umum. Bandingkan langkahmu dengan pembahasan.</span>'}</dd></dl>
          <details style="margin-top:8px"><summary>Koreksi: pembahasan lengkap</summary>${solutionHTML(q, { showWrong: true })}</details>
          ${m.resolved ? '' : `<div class="row" style="margin-top:12px"><a class="btn teal sm" href="#/arena?retry=${m.id}">🔁 Coba lagi${base.gen ? ' (angka baru)' : ''}</a><button class="btn sm" data-later="${m.id}">📅 Ulang besok</button><a class="btn sm" href="#/learn/${m.topic}?stage=2">📘 Contoh serupa</a></div>`}
        </article>`;
      }).join('')}</div>` : `<div class="card"><div class="mentor">${miuEl('happy', app.acc())}<div class="speech">${filter === 'done' ? 'Belum ada kesalahan yang diperbaiki.' : 'Jurnal bersih! Tidak ada kesalahan terbuka di sini.'}</div></div></div>`}`;
  };
  on(root, 'click', '[data-f]', (e, b) => { filter = b.dataset.f; draw(); });
  on(root, 'click', '[data-later]', (e, b) => { app.store.update((s) => { const m = s.mistakes.find((x) => x.id === b.dataset.later); if (m) m.nextReview = Date.now() + DAY_MS; }); draw(); });
  draw();
}
