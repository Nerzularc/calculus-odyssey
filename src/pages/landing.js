import { heroScene, miuEl, mapSVG, brandMark } from '../ui/art.js';
import { ISLANDS } from '../data/bank.js';
import { DAYS } from '../engine/campaign.js';
import { QUESTIONS } from '../data/bank.js';
import { islandStatus, islandProgress } from '../engine/world.js';
import { esc } from '../ui/dom.js';
import { cloudEnabled, currentUser } from '../cloud.js';

export function render(root, { app }) {
  const s = app.s;
  const started = s.started;
  root.innerHTML = `<div class="landing">
    <section class="hero">
      <div class="hero-art">${heroScene()}</div>
      <div class="hero-inner">
        <div>
          <div class="row" style="margin-bottom:18px">${brandMark().replace('class="brand-mark"', 'class="brand-mark" style="width:54px;height:54px"')}<span class="chip gold">Kalkulus 1 · ITS · 14 hari</span></div>
          <h1>CALCULUS ODYSSEY<span>THE LOST ARCHIPELAGO</span></h1>
          <p class="tagline">“Master the Mathematics. Conquer the Islands.”</p>
          <p class="story">Kamu menemukan peta harta kuno di dermaga tua Surabaya. Peta itu menunjuk delapan pulau misterius, dan setiap pulau dijaga tantangan matematika. Pahami kalkulus untuk mengarungi lautan, memperbaiki kapal tua, dan menemukan harta terakhir, ditemani <b>Kapiten Miu</b>, kucing bajak laut yang tak pernah lelah menjelaskan.</p>
          <div class="row" style="margin-top:24px">
            <a class="btn primary lg" href="#/${started ? 'dashboard' : 'campaign'}" data-start>⚓ ${started ? 'Lanjutkan Petualangan' : 'Mulai Petualangan'}</a>
            <a class="btn lg" href="#/map" data-start>🗺️ Lihat Peta</a>
            ${cloudEnabled() && !currentUser() ? '<a class="btn lg" href="#/akun" data-start>👤 Masuk / Daftar</a>' : ''}
          </div>
        </div>
        ${miuEl('happy', app.acc())}
      </div>
    </section>

    <section class="section">
      <h2>Tiga pengalaman inti</h2>
      <div class="grid g3">
        <div class="card feature"><div class="fi">🗺️</div><h3>Mode Penjelajahan</h3><p class="muted">Pulau berikutnya terbuka setelah prasyarat dikuasai. Setiap pulau punya cerita, misi, mini-boss, dan boss. Pulau lama selalu bisa dikunjungi lagi.</p></div>
        <div class="card feature"><div class="fi">🐱</div><h3>Mode Mentor</h3><p class="muted">Kapiten Miu memperkenalkan konsep, memberi tiga tingkat petunjuk, mendiagnosis <i>mengapa</i> jawabanmu keliru, dan menyarankan apa yang perlu dilatih berikutnya. Tanpa AI: semua dialog ditulis dan dipicu kondisi yang jelas.</p></div>
        <div class="card feature"><div class="fi">🔬</div><h3>Laboratorium Matematika</h3><p class="muted">Ubah grafik, geser titik, putar kurva menjadi benda pejal, iris cakram dan cincin, lalu lihat jumlahnya menjadi integral.</p></div>
      </div>
    </section>

    <section class="section">
      <div class="spread"><h2>Pratinjau kepulauan</h2><span class="muted small">${QUESTIONS.length} soal terverifikasi · 31 topik · 11 laboratorium</span></div>
      <a class="preview-map" href="#/map" data-start style="display:block">${mapSVG(ISLANDS, (id) => islandStatus(s, id), (id) => islandProgress(s, id).pct, 'fondasi')}</a>
    </section>

    <section class="section">
      <h2>Target 14 hari</h2>
      <p class="muted" style="max-width:760px">Dalam 14 hari, bangun pemahaman konsep dan kemampuan memecahkan soal secara mandiri, terutama <b>turunan, aplikasi turunan, integral, dan metode cakram</b>. Program menyesuaikan diri dengan hasil tes diagnostik dan performamu. Setiap hari dipecah menjadi sesi fokus 2–3 jam yang bisa kamu atur.</p>
      <div class="days-strip">${DAYS.map((d) => `<div><b>Hari ${d.day}</b>${esc(d.title)}</div>`).join('')}</div>
    </section>
    <footer class="section small muted">Cakupan mengikuti RPS & Diktat Kalkulus 1 ITS (2023). Penjelasan dan soal ditulis baru; pola soal tambahan terinspirasi MIT OpenCourseWare 18.01 dan OpenStax Calculus Vol. 1 (CC BY-NC-SA 4.0). Lihat <code>references/sources.md</code>. · <a href="privacy.html">Kebijakan Privasi</a></footer>
  </div>`;
  root.querySelectorAll('[data-start]').forEach((a) => a.addEventListener('click', () => app.store.update((st) => { st.started = true; })));
}
