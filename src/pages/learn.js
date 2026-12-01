// Ruang Belajar: 6 tahap per topik.
// Temukan → Visualisasi → Contoh Terbimbing → Latihan Terbimbing → Tantangan Mandiri → Boss Topik
import { TOPIC, TOPICS, ISLAND, questionsOfTopic, instantiate, LEVELS } from '../data/bank.js';
import { LAB } from '../labs/index.js';
import { miuEl } from '../ui/art.js';
import { rich } from '../math/tex.js';
import { esc, masteryDots, on } from '../ui/dom.js';
import { mountQuestion } from '../ui/question.js';
import { answerText } from '../engine/grade.js';
import { practiceQuestion } from '../ui/practice.js';
import { logLesson, MASTERY, checkAchievements } from '../engine/progress.js';
import { nextTopicToLearn } from '../engine/world.js';
import { MIU } from '../data/dialog.js';
import { shuffle, mulberry32 } from '../math/numeric.js';

const STAGES = [['Temukan', '🔎'], ['Visualisasi', '🔬'], ['Contoh Terbimbing', '🧭'], ['Latihan Terbimbing', '🪜'], ['Tantangan Mandiri', '⚔️'], ['Boss Topik', '👑']];

export function render(root, { app, params }) {
  const tid = params.parts[1] || nextTopicToLearn(app.s)?.id || 'real';
  const T = TOPIC[tid];
  if (!T) { root.innerHTML = '<div class="card">Topik tidak ditemukan.</div>'; return; }
  const isl = ISLAND[T.island];
  const done = () => app.s.lessons[tid]?.done || {};
  let stage = Number(params.q.stage || Math.min(5, Object.keys(done()).length));
  let cleanupLab = null;
  const idx = TOPICS.findIndex((t) => t.id === tid);
  const prevT = TOPICS[idx - 1], nextT = TOPICS[idx + 1];

  const complete = (k) => { app.handle(app.store.update((s) => logLesson(s, tid, k))); renderStepper(); };

  root.innerHTML = `<div class="spread" style="margin-bottom:12px">
      <div><div class="small muted"><a href="#/map?island=${isl.id}">${esc(isl.name)}</a> · RPS ${esc(T.rps)}</div><h1 style="margin:2px 0">${esc(T.name)}</h1>
      <div class="row"><span class="chip gold">${MASTERY[app.s.topics[tid]?.level || 0]}</span>${masteryDots(app.s.topics[tid]?.level || 0)}<span class="small muted">🎯 ${esc(T.objective)}</span></div></div>
      <div class="row">${prevT ? `<a class="btn sm" href="#/learn/${prevT.id}">‹ ${esc(prevT.name)}</a>` : ''}${nextT ? `<a class="btn sm" href="#/learn/${nextT.id}">${esc(nextT.name)} ›</a>` : ''}
        <select class="input" id="tpick" style="width:auto">${TOPICS.map((t) => `<option value="${t.id}" ${t.id === tid ? 'selected' : ''}>${esc(ISLAND[t.island].short)} · ${esc(t.name)}</option>`).join('')}</select></div>
    </div>
    <div class="stepper" role="tablist" id="stepper"></div>
    <div id="stage" style="margin-top:16px"></div>`;
  root.querySelector('#tpick').addEventListener('change', (e) => (location.hash = `#/learn/${e.target.value}`));
  const stageEl = root.querySelector('#stage');

  function renderStepper() {
    const d = done();
    root.querySelector('#stepper').innerHTML = STAGES.map(([n, ic], i) => `<button role="tab" aria-selected="${i === stage}" class="${i === stage ? 'on' : ''} ${d[i + 1] ? 'done' : ''}" data-stage="${i}"><span class="n">${d[i + 1] ? '✓' : i + 1}</span>${ic} <span class="lbl">${n}</span></button>`).join('');
    const sp = root.querySelector('#stepper'), on = sp.querySelector('.on');
    if (on && sp.scrollWidth > sp.clientWidth) sp.scrollLeft = on.offsetLeft - sp.clientWidth / 2 + on.offsetWidth / 2;
  }
  const nextBtn = (label = 'Lanjut ke tahap berikutnya ➜') => `<div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn primary" data-go="${stage + 1}">${label}</button></div>`;

  function show(i) {
    cleanupLab?.(); cleanupLab = null;
    stage = i;
    renderStepper();
    const L = T.lesson;
    if (i === 0) {
      const D = L.discover;
      stageEl.innerHTML = `<div class="mentor" style="margin-bottom:14px">${miuEl('happy', app.acc())}<div class="speech"><b>Kapiten Miu</b><p style="margin:4px 0 0">${esc(MIU.topic[tid] || '')}</p></div></div>
        <div class="discover-grid">
          ${[['Apa ini?', D.what], ['Mengapa ada?', D.why], ['Masalah apa yang diselesaikan?', D.problem], ['Di mana akan dipakai?', D.where], ['Hubungan dengan topik sebelumnya', D.connect], ['Analogi', D.analogy]].map(([h, t]) => `<div class="card parch"><h4>${h}</h4><div>${rich(t)}</div></div>`).join('')}
        </div>${nextBtn('Saya paham, lanjut ke visualisasi ➜')}`;
    } else if (i === 1) {
      const lab = LAB[T.lab];
      stageEl.innerHTML = `<div class="notice" style="margin-bottom:12px">🔬 <b>${esc(lab.name)}</b>: ${esc(L.labNote)}</div><div id="labmount"></div>${nextBtn('Sudah kucoba, lanjut ke contoh ➜')}`;
      cleanupLab = lab.mount(stageEl.querySelector('#labmount'), { topic: tid }) || null;
      app.handle(app.store.update((s) => { s.labs[lab.id] = true; return checkAchievements(s); }));
    } else if (i === 2) {
      const ex = L.example;
      let shown = 1;
      stageEl.innerHTML = `<div class="card parch"><h3>🧭 Contoh terbimbing</h3><p class="qstatement">${rich(ex.problem)}</p><div id="wsteps"></div>
        <div class="row" style="margin-top:12px"><button class="btn teal" id="wnext">Langkah berikutnya ▾</button><button class="btn ghost" id="wall">Tampilkan semua</button></div></div><div id="wdone"></div>`;
      const draw = () => {
        stageEl.querySelector('#wsteps').innerHTML = ex.steps.slice(0, shown).map(([tag, tex, why]) => `<div class="wex-step"><div class="tag">${esc(tag)}</div><div>${rich(tex)}<div class="why">${rich(why)}</div></div></div>`).join('');
        if (shown >= ex.steps.length) { stageEl.querySelector('#wnext').disabled = true; stageEl.querySelector('#wdone').innerHTML = nextBtn('Sekarang giliranku mencoba ➜'); complete(3); }
      };
      stageEl.querySelector('#wnext').addEventListener('click', () => { shown++; draw(); });
      stageEl.querySelector('#wall').addEventListener('click', () => { shown = ex.steps.length; draw(); });
      draw();
    } else if (i === 3) {
      const G = L.guided;
      let k = 0;
      stageEl.innerHTML = `<div class="card parch"><h3>🪜 Latihan terbimbing: satu langkah dalam satu waktu</h3><p class="qstatement">${rich(G.problem)}</p><div id="gsteps"></div></div><div id="gdone"></div>`;
      const host = stageEl.querySelector('#gsteps');
      const step = () => {
        if (k >= G.steps.length) { stageEl.querySelector('#gdone').innerHTML = `<div class="mentor" style="margin-top:12px">${miuEl('celebrate', app.acc())}<div class="speech">Semua langkah benar! Sekarang coba tanpa pegangan di Tantangan Mandiri.</div></div>${nextBtn()}`; complete(4); return; }
        const s = G.steps[k];
        const box = document.createElement('div');
        box.className = 'part';
        box.innerHTML = `<div class="part-label">Langkah ${k + 1} dari ${G.steps.length}</div><div class="qmount"></div>`;
        host.append(box);
        const q = { id: `${tid}-g${k}`, topic: tid, level: 1, cat: 'D', q: s.prompt, hints: [s.hint, s.why, `Langkah ini menghasilkan: ${answerText({ ...s, topic: tid })}`], sol: [[s.why, s.why]], obj: T.objective, ...s };
        mountQuestion(box.querySelector('.qmount'), q, {
          mode: 'guided', meta: false, acc: app.acc(), nextLabel: k + 1 < G.steps.length ? 'Langkah berikutnya ➜' : 'Selesai ✓',
          onDone: () => { box.insertAdjacentHTML('beforeend', `<p class="small" style="color:#0b5d58;margin:8px 0 0">✔ ${rich(s.why)}</p>`); },
          onNext: () => { k++; box.querySelectorAll('[data-act]').forEach((b) => (b.hidden = true)); step(); },
        });
      };
      step();
    } else if (i === 4) {
      const pool = shuffle(mulberry32(Date.now() % 1e6), questionsOfTopic(tid).filter((q) => (q.fmt !== 'multi' || q.level < 3) && q.fmt !== 'uraian')).slice(0, 3);
      let k = 0, ok = 0;
      stageEl.innerHTML = `<div class="notice" style="margin-bottom:12px">⚔️ Tiga soal baru tanpa solusi langsung. Pembahasan baru terbuka setelah kamu mencoba sungguh-sungguh.</div><div id="imount"></div>`;
      const host = stageEl.querySelector('#imount');
      const next = () => {
        if (k >= pool.length) {
          host.innerHTML = `<div class="card parch"><div class="mentor">${miuEl(ok >= 2 ? 'celebrate' : 'encourage', app.acc())}<div class="speech"><h3>${ok}/${pool.length} benar pada percobaan pertama</h3><p>${ok >= 2 ? 'Mantap! Saatnya menantang boss topik.' : 'Masih ada yang tergelincir. Ulangi tahap contoh atau latihan di Arena dulu, lalu tantang boss.'}</p></div></div>
            <div class="row" style="justify-content:flex-end"><a class="btn" href="#/arena?mode=topic&topic=${tid}">Latihan lagi di Arena</a><button class="btn primary" data-go="5">👑 Tantang boss topik</button></div></div>`;
          complete(5);
          return;
        }
        const q = pool[k];
        practiceQuestion(host, instantiate(q, app.s.seen[q.id] && q.gen ? Date.now() % 1e6 : null), {
          app, progress: `Soal ${k + 1}/${pool.length}`, onResult: (r) => { if (r.ok && !r.hint) ok++; }, onNext: () => { k++; next(); },
        });
      };
      next();
    } else if (i === 5) {
      const pool = questionsOfTopic(tid, { boss: true });
      const boss = pool.find((q) => q.boss) || pool.filter((q) => q.level === 3)[0] || pool.find((q) => q.level === 2) || pool[0];
      stageEl.innerHTML = `<div class="mentor" style="margin-bottom:12px">${miuEl('thinking', app.acc())}<div class="speech"><b>Boss topik</b><p style="margin:4px 0 0">Soal setingkat ujian. Tanpa petunjuk dan hanya satu kesempatan: jawaban benar yang didapat dengan petunjuk tidak dihitung sebagai penguasaan penuh.</p></div></div><div id="bmount"></div>`;
      practiceQuestion(stageEl.querySelector('#bmount'), instantiate(boss), {
        app, mode: 'challenge', progress: `Level ${boss.level} · ${LEVELS[boss.level]}`, nextLabel: 'Kembali ke peta',
        onResult: (r) => { if (r.ok) { complete(6); app.say(app.lineFor('bossWin', 1), 'celebrate'); } else app.say(app.lineFor('bossLose', 0), 'encourage'); },
        onNext: () => (location.hash = `#/map?island=${isl.id}`),
      });
    }
    if (i === 0 || i === 1) {
      // tahap 1 & 2 dianggap selesai saat lanjut
    }
  }

  on(root, 'click', '[data-stage]', (e, b) => show(Number(b.dataset.stage)));
  on(root, 'click', '[data-go]', (e, b) => {
    const target = Number(b.dataset.go);
    if (stage === 0) complete(1);
    if (stage === 1) complete(2);
    if (target > 5) { location.hash = `#/map?island=${isl.id}`; return; }
    show(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  show(Math.min(stage, 5));
  return () => cleanupLab?.();
}
