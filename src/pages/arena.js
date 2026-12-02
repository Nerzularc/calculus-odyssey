// Arena Soal: mode latihan harian, mandiri per topik/pulau, acak, campuran (interleaving),
// kelemahan, review berjarak, dan pengulangan dari Jurnal Kesalahan. Sesi berakhir (tanpa loop tak berujung).
import { TOPIC, TOPICS, ISLANDS, ISLAND, QUESTION, instantiate } from '../data/bank.js';
import { pickQuestion, modeTopics, islandUnlocked, remedialPlan } from '../engine/world.js';
import { campaignDay, DAYS } from '../engine/campaign.js';
import { dueTopics, MASTERY, dueMisconceptions } from '../engine/progress.js';
import { MISC } from '../data/misconceptions.js';
import { prereqSuggestion } from '../engine/deepen.js';
import { practiceQuestion } from '../ui/practice.js';
import { miuEl } from '../ui/art.js';
import { esc, masteryDots, pct } from '../ui/dom.js';

const MODES = {
  daily: { icon: '☀️', name: 'Latihan Harian', desc: 'Campuran topik kampanye hari ini, review jatuh tempo, dan topik sebelumnya.' },
  topic: { icon: '🎯', name: 'Penyelesaian Mandiri', desc: 'Soal satu topik pilihan, tingkat kesulitan menyesuaikan.' },
  island: { icon: '🏝️', name: 'Misi Pulau', desc: 'Semua topik dalam satu pulau.' },
  random: { icon: '🎲', name: 'Tantangan Acak', desc: 'Soal Level 2–3 acak dari pulau yang terbuka.' },
  mixed: { icon: '🔀', name: 'Topik Campuran', desc: 'Interleaving: topik berganti setiap soal tanpa label, melatih memilih metode.' },
  weak: { icon: '🩹', name: 'Latihan Kelemahan', desc: 'Fokus ke topik ber-akurasi rendah beserta prasyaratnya.' },
  review: { icon: '🔁', name: 'Review Berjarak', desc: 'Topik yang jadwal review-nya sudah tiba.' },
  misc: { icon: '🧩', name: 'Latihan Miskonsepsi', desc: 'Soal yang menyasar pola kesalahanmu sendiri, dijadwalkan ulang +1, +3, +7 hari.', hidden: true },
  uraian: { icon: '📝', name: 'Latihan Uraian', desc: 'Format ujian ITS: soal multi-langkah, tiap langkah berbobot poin dan diberi umpan balik.' },
};

export function render(root, { app, params }) {
  const mode = params.q.mode;
  if (params.q.retry) return retry(root, app, params.q.retry);
  if (!mode || !MODES[mode]) return hub(root, app);
  return session(root, app, mode, params.q);
}

function hub(root, app) {
  const s = app.s;
  const due = dueTopics(s).length, weak = remedialPlan(s).length, miscDue = dueMisconceptions(s);
  root.innerHTML = `<div class="spread"><h1>⚔️ Arena Soal</h1><div class="row"><label class="small">Panjang sesi <select class="input" id="len" style="width:auto"><option>5</option><option selected>8</option><option>12</option></select></label></div></div>
    <p class="muted">Setiap sesi punya akhir yang jelas. Jawaban pertama tanpa petunjuk dihitung sebagai bukti penguasaan; petunjuk tetap boleh dipakai untuk belajar.</p>
    ${miscDue.length ? `<div class="notice" style="margin-bottom:14px">🧩 Review miskonsepsi jatuh tempo: ${miscDue.map((f) => `<a class="btn sm" href="#/arena?mode=misc&tag=${f}">${esc(MISC[f]?.name || f)}</a>`).join(' ')}</div>` : ''}
    <div class="grid g3">${Object.entries(MODES).filter(([k, m]) => k !== 'topic' && k !== 'island' && !m.hidden).map(([k, m]) => {
      const dis = (k === 'review' && !due) || (k === 'weak' && !weak);
      return `<a class="card feature" ${dis ? 'aria-disabled="true" style="opacity:.55;pointer-events:none"' : ''} href="#/arena?mode=${k}" data-mode="${k}"><div class="fi">${m.icon}</div><h3>${m.name}</h3><p class="muted small">${m.desc}${k === 'review' ? ` (${due} jatuh tempo)` : ''}${k === 'weak' && !weak ? ' Belum ada topik lemah terdeteksi.' : ''}</p></a>`;
    }).join('')}
      <a class="card feature" href="#/learn"><div class="fi">🪜</div><h3>Latihan Terbimbing</h3><p class="muted small">Selesaikan langkah demi langkah di Ruang Belajar.</p></a>
      <a class="card feature" href="#/boss"><div class="fi">⏳</div><h3>Kuis Berwaktu & Simulasi ETS/EAS</h3><p class="muted small">Ujian 100 menit tanpa petunjuk di Arena Boss.</p></a>
      <a class="card feature" href="#/boss"><div class="fi">🐉</div><h3>Pertarungan Boss</h3><p class="muted small">Mini-boss dan boss setiap pulau.</p></a>
    </div>
    <h2 style="margin-top:26px">Penyelesaian mandiri per topik</h2>
    <div class="grid g2">${ISLANDS.map((isl) => `<div class="card"><div class="spread"><h3>${isl.no}. ${esc(isl.name)}</h3><a class="btn sm" href="#/arena?mode=island&island=${isl.id}">Semua topik</a></div>
      ${isl.topics.map((t) => `<a class="topic-row" style="margin-top:6px" href="#/arena?mode=topic&topic=${t}"><span>${esc(TOPIC[t].name)} <span class="small muted">· ${MASTERY[s.topics[t]?.level || 0]}</span></span>${masteryDots(s.topics[t]?.level || 0)}</a>`).join('')}</div>`).join('')}</div>`;
  root.querySelector('#len').addEventListener('change', (e) => sessionStorage.setItem('co-len', e.target.value));
  const saved = sessionStorage.getItem('co-len'); if (saved) root.querySelector('#len').value = saved;
}

function topicsForDaily(s) {
  const day = campaignDay(s);
  const dayTopics = day ? DAYS[day - 1].topics : [];
  const due = dueTopics(s);
  const touched = Object.keys(s.topics);
  return { dayTopics, due, touched };
}

function session(root, app, mode, q) {
  const s = app.s;
  const N = mode === 'uraian' ? 3 : mode === 'misc' ? 4 : Number(sessionStorage.getItem('co-len') || 8);
  const ctx = { topic: q.topic, island: q.island, tag: q.tag };
  let topics = mode === 'daily' ? null : modeTopics(s, mode, ctx);
  if (mode !== 'daily' && !topics?.length) {
    root.innerHTML = `<div class="card"><div class="mentor">${miuEl('thinking', app.acc())}<div class="speech">${mode === 'review' ? 'Belum ada review yang jatuh tempo. Review otomatis dijadwalkan setelah topik mencapai level Cakap.' : mode === 'misc' ? 'Miskonsepsi ini belum tercatat untukmu. Peta Miskonsepsi di Jurnal Kesalahan terisi otomatis saat ada langkah yang keliru.' : 'Belum ada topik lemah yang terdeteksi. Kerjakan beberapa soal dulu ya.'}</div></div><a class="btn" href="#/arena">Kembali</a></div>`;
    return;
  }
  const title = mode === 'topic' ? TOPIC[q.topic].name : mode === 'island' ? ISLAND[q.island].name : mode === 'misc' ? (MISC[q.tag]?.name || MODES[mode].name) : MODES[mode].name;
  const results = [];
  const recent = [], offered = new Set();
  const scores = [];
  const used = new Set();
  let lastTopic = null;
  root.innerHTML = `<div class="spread" style="margin-bottom:10px"><div><div class="small muted">${MODES[mode].icon} ${MODES[mode].name}</div><h2 style="margin:0">${esc(title)}</h2></div><a class="btn sm" href="#/arena">✕ Akhiri sesi</a></div>
    <div class="qprogress" id="qp" aria-label="Kemajuan sesi">${Array.from({ length: N }, () => '<i></i>').join('')}</div><div id="qhost" style="margin-top:14px"></div>`;
  const host = root.querySelector('#qhost');
  const bar = () => root.querySelectorAll('#qp i').forEach((i, k) => { i.className = k < results.length ? (results[k] ? 'ok' : 'no') : k === results.length ? 'cur' : ''; });

  const choose = () => {
    let tlist = topics;
    if (mode === 'daily') {
      const { dayTopics, due, touched } = topicsForDaily(app.s);
      const r = Math.random();
      tlist = r < 0.45 && dayTopics.length ? dayTopics : r < 0.7 && due.length ? due : touched.length ? touched : dayTopics.length ? dayTopics : TOPICS.filter((t) => islandUnlocked(app.s, t.island)).slice(0, 4).map((t) => t.id);
    }
    if (mode === 'mixed' && lastTopic && tlist.length > 1) tlist = tlist.filter((t) => t !== lastTopic);
    const opts = { topics: tlist, exclude: used };
    if (mode === 'random') opts.levels = [2, 3];
    if (mode === 'uraian') { opts.formats = ['uraian']; opts.variantChance = 1; }
    if (mode === 'misc') { opts.family = q.tag; opts.variantChance = 1; }
    return pickQuestion(app.s, opts) || pickQuestion(app.s, mode === 'uraian' ? { topics: tlist, formats: ['uraian'], variantChance: 1 } : { topics: tlist });
  };

  const next = () => {
    bar();
    if (results.length >= N) return summary();
    const qq = choose();
    if (!qq) return summary();
    used.add(qq.baseId || qq.id);
    lastTopic = qq.topic;
    practiceQuestion(host, qq, {
      app, progress: `${results.length + 1}/${N}`, extra: mode === 'misc' ? { reviewTag: q.tag } : null,
      onResult: (r, qq) => {
        results.push(r.total ? r.score / r.total >= 0.7 && !r.hint : r.ok && !r.hint); if (r.total) scores.push([r.score, r.total]); bar();
        // Dua kesalahan berturut-turut di topik yang sama: tawarkan cek prasyarat.
        recent.push({ topic: qq.topic, ok: r.total ? r.score / r.total >= 0.7 : r.ok });
        const pre = mode !== 'prereq' && !offered.has(qq.topic) ? prereqSuggestion(recent, qq.topic) : null;
        if (pre) {
          offered.add(qq.topic);
          host.querySelector('.calnote')?.insertAdjacentHTML('beforeend', `<div class="notice small" style="margin-top:8px">🧱 Dua kali meleset di <b>${esc(TOPIC[qq.topic].name)}</b>. Sering kali sumbernya ada di materi dasar. Cek cepat prasyaratnya: ${pre.map((t) => `<a class="btn sm" href="#/arena?mode=topic&topic=${t}">${esc(TOPIC[t].name)}</a>`).join(' ')} <a class="btn sm" href="#/learn/${qq.topic}">📘 Ulang materi</a></div>`);
        }
      },
      onNext: next,
    });
    if (mode === 'mixed') host.querySelector('.qhead .chip.teal')?.replaceWith(Object.assign(document.createElement('span'), { className: 'chip teal', textContent: 'Topik: tebak sendiri metodenya 🔀' }));
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const summary = () => {
    const ok = results.filter(Boolean).length;
    const ratio = results.length ? ok / results.length : 0;
    host.innerHTML = `<div class="card parch"><div class="mentor">${miuEl(ratio >= 0.8 ? 'celebrate' : ratio >= 0.5 ? 'happy' : 'encourage', app.acc())}<div class="speech">
      <h2 style="margin:0">${scores.length ? `Sesi uraian selesai: ${scores.reduce((a, x) => a + x[0], 0)}/${scores.reduce((a, x) => a + x[1], 0)} poin` : `Sesi selesai: ${ok}/${results.length} benar tanpa petunjuk (${pct(ratio)})`}</h2>
      <p>${ratio >= 0.8 ? 'Luar biasa! Kalau masih segar, lanjutkan ke tantangan berikutnya, atau istirahat dulu agar ingatan mengendap.' : ratio >= 0.5 ? 'Kemajuan yang bagus. Buka Jurnal Kesalahan untuk memperbaiki yang tadi meleset.' : 'Tidak apa-apa, kesalahan adalah peta menuju pemahaman. Aku sarankan kembali ke Ruang Belajar topik ini, lalu coba lagi.'}</p>
      <p class="small">💡 Saran: istirahat 5–10 menit sebelum sesi berikutnya. Belajar berjarak lebih awet daripada maraton.</p></div></div>
      <div class="row" style="justify-content:flex-end"><a class="btn" href="#/mistakes">🛠️ Jurnal Kesalahan</a><a class="btn" href="#/dashboard">🏠 Dasbor</a><button class="btn primary" id="again">Sesi baru</button></div></div>`;
    host.querySelector('#again').addEventListener('click', () => session(root, app, mode, q));
  };
  next();
}

function retry(root, app, mid) {
  const m = app.s.mistakes.find((x) => x.id === mid);
  if (!m || !QUESTION[m.baseId]) { root.innerHTML = '<div class="card">Entri tidak ditemukan. <a href="#/mistakes">Kembali</a></div>'; return; }
  const base = QUESTION[m.baseId];
  const qq = base.gen ? instantiate(base, Math.floor(Math.random() * 1e6) + 1) : instantiate(base, m.seed);
  root.innerHTML = `<div class="spread" style="margin-bottom:10px"><h2 style="margin:0">🛠️ Perbaiki kesalahan: ${esc(TOPIC[m.topic].name)}</h2><a class="btn sm" href="#/mistakes">‹ Jurnal</a></div>
    <p class="muted small">${base.gen ? 'Soal yang sama dengan angka baru, supaya yang diuji adalah caranya, bukan hafalan jawaban.' : 'Soal yang sama. Jawab benar tanpa petunjuk untuk menandai kesalahan ini sebagai diperbaiki (+15 XP).'}</p><div id="qhost"></div>`;
  practiceQuestion(root.querySelector('#qhost'), qq, { app, nextLabel: 'Kembali ke jurnal', onNext: () => (location.hash = '#/mistakes') });
}
