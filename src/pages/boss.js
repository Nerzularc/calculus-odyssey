// Arena Boss: tantangan pulau (mini-boss & boss) + simulasi ujian berwaktu dengan analisis hasil.
import { ISLANDS, ISLAND, TOPIC, QUESTION, instantiate } from '../data/bank.js';
import { EXAM_MODES, examConfig, buildExam, examQuestions, remainingMs, fmtClock, gradeExam, readiness } from '../engine/exam.js';
import { buildIslandChallenge, conquerIsland, islandUnlocked, islandProgress } from '../engine/world.js';
import { recordAttempt, addMistake, grantXp, checkAchievements } from '../engine/progress.js';
import { mountQuestion, solutionHTML, responseText } from '../ui/question.js';
import { practiceQuestion } from '../ui/practice.js';
import { miuEl } from '../ui/art.js';
import { rich } from '../math/tex.js';
import { esc, on, confirmBox, confetti, fmtDate, pct } from '../ui/dom.js';
import { dayKey, dayDiff } from '../engine/store.js';
import { logEvent } from '../engine/telemetry.js';
import { MIU } from '../data/dialog.js';

export function render(root, ctx) {
  const { parts, q } = ctx.params;
  if (parts[1] === 'run') return runExam(root, ctx.app);
  if (parts[1] === 'result') return results(root, ctx.app, Number(parts[2]));
  if (parts[1] === 'island') return islandChallenge(root, ctx.app, parts[2], parts[3] || 'mini');
  if (q.mode && EXAM_MODES[q.mode]) return startScreen(root, ctx.app, q.mode);
  return hub(root, ctx.app);
}

function hub(root, app) {
  const s = app.s;
  const target = s.profile.exam;
  const days = s.profile.examDate ? dayDiff(dayKey(), s.profile.examDate) : null;
  root.innerHTML = `<h1>🐉 Arena Boss & Simulasi Ujian</h1>
    ${s.activeExam ? `<div class="notice" style="margin-bottom:14px">⏳ Ada ujian yang sedang berjalan: <b>${esc(s.activeExam.label)}</b>. <a class="btn sm primary" href="#/boss/run">Lanjutkan</a></div>` : ''}
    <div class="card" style="margin-bottom:18px"><div class="spread"><div><h3 style="margin:0">🎯 Target ujianmu: ${esc(EXAM_MODES[target.toLowerCase()]?.label || target)}</h3>
      <p class="small muted" style="margin:4px 0 0">${days != null ? (days >= 0 ? `${days} hari lagi (${esc(s.profile.examDate)})` : 'Tanggal ujian sudah lewat; perbarui di Pengaturan.') : 'Atur tanggal ujian di Pengaturan agar hitung mundur muncul.'} · Label, durasi, dan cakupan bisa diubah di <a href="#/settings">Pengaturan</a>.</p></div></div></div>
    <h2>Simulasi ujian</h2>
    <div class="grid g3">${Object.entries(EXAM_MODES).map(([k]) => {
      const c = examConfig(s, k), r = readiness(s, c.topics);
      return `<div class="card"><h3>${esc(c.label)}</h3><p class="small muted">${c.minutes} menit · ${c.style === 'uraian' ? `${c.essays} nomor uraian` : `${c.count} soal`} · ${esc(c.weeks)}<br>${esc(c.islands.map((i) => ISLAND[i].short).join(', '))}</p>
        <div class="small">Kesiapan berbasis bukti: <b>${r.pct}%</b> (${esc(r.band)})${r.caution ? `<br><span class="muted">${esc(r.caution)}</span>` : ''}</div>
        <div class="bar" style="margin:8px 0"><i style="width:${r.pct}%"></i></div>
        <a class="btn ${k === target.toLowerCase() ? 'primary' : ''}" href="#/boss?mode=${k}">Mulai simulasi</a></div>`;
    }).join('')}</div>
    <h2 style="margin-top:26px">Boss pulau</h2>
    <div class="grid g4">${ISLANDS.map((i) => {
      const pr = islandProgress(s, i.id), un = islandUnlocked(s, i.id);
      return `<div class="card"><div class="small muted">${i.no}. ${esc(i.name)}</div>
        <a class="btn sm ${pr.mini ? '' : 'teal'}" style="width:100%;margin-top:8px" href="#/boss/island/${i.id}/mini" ${un ? '' : 'aria-disabled="true"'}>🦀 ${esc(i.miniboss)} ${pr.mini ? '✔' : ''}</a>
        <a class="btn sm ${pr.boss ? '' : 'coral'}" style="width:100%;margin-top:6px" href="#/boss/island/${i.id}/boss">🐉 ${esc(i.boss)} ${pr.boss ? '✔' : ''}</a>
        ${un ? '' : '<div class="small muted" style="margin-top:6px">🔒 Pulau masih berkabut (boleh dicoba, tetapi siapkan prasyarat dulu).</div>'}</div>`;
    }).join('')}</div>
    <h2 style="margin-top:26px">Riwayat ujian</h2>
    ${s.exams.length ? `<table class="tbl"><thead><tr><th>Tanggal</th><th>Ujian</th><th>Skor</th><th>Durasi</th><th></th></tr></thead><tbody>${s.exams.map((e, i) => `<tr><td>${fmtDate(e.at)}</td><td>${esc(e.label)}</td><td><b>${e.pct}%</b> (${e.score}/${e.total})</td><td>${Math.round(e.durationMs / 60000)} menit</td><td><a class="btn sm" href="#/boss/result/${i}">Tinjau</a></td></tr>`).reverse().join('')}</tbody></table>` : '<p class="muted">Belum ada simulasi ujian.</p>'}`;
}

function startScreen(root, app, mode) {
  const s = app.s;
  const cfg = examConfig(s, mode);
  root.innerHTML = `<div class="card parch" style="max-width:760px;margin:0 auto"><div class="mentor">${miuEl('thinking', app.acc())}<div class="speech">
    <h2 style="margin:0">${esc(cfg.label)}</h2><p>${esc(MIU.examStart[0])}</p>
    <fieldset class="style-pick"><legend class="small muted">Format ujian</legend>
      <label class="radio-card"><input type="radio" name="style" value="uraian" ${cfg.style === 'uraian' ? 'checked' : ''}><span><b>📝 Format ITS: ${cfg.essays} nomor uraian</b><br><span class="small muted">Seperti ujian bersama: soal multi-langkah, tiap langkah berbobot poin, nilai parsial.</span></span></label>
      <label class="radio-card"><input type="radio" name="style" value="campuran" ${cfg.style !== 'uraian' ? 'checked' : ''}><span><b>⚡ Latihan kecepatan: ${cfg.count} soal campuran</b><br><span class="small muted">Banyak soal pendek untuk melatih ketangkasan dan cakupan.</span></span></label>
    </fieldset>
    <ul><li>Durasi: <b>${cfg.minutes} menit</b> (timer tetap berjalan bila halaman dimuat ulang)</li><li>Cakupan ${esc(cfg.weeks)}: ${esc(cfg.topics.map((t) => TOPIC[t].name).join(', '))}</li>
    <li>Tanpa petunjuk dan tanpa solusi sampai dikumpulkan; ada navigasi soal dan tanda ragu-ragu ⚑</li><li>Soal bergenerator memakai angka baru, sehingga yang diuji adalah pemilihan metode, bukan hafalan jawaban.</li>
    <li>Soal uraian dan multi-bagian dinilai parsial mengikuti rubrik poin per langkah.</li></ul>
    <p class="small muted">${esc(cfg.note)}. Hasil simulasi tidak menjanjikan nilai ujian sebenarnya.</p></div></div>
    <div class="row" style="justify-content:flex-end"><a class="btn" href="#/boss">Batal</a><button class="btn primary lg" id="go">⏳ Mulai sekarang</button></div></div>`;
  root.querySelector('#go').addEventListener('click', async () => {
    if (app.s.activeExam && !(await confirmBox('Ada ujian lain yang sedang berjalan. Batalkan ujian itu dan mulai yang baru?', 'Mulai baru'))) return;
    const style = root.querySelector('input[name=style]:checked')?.value || cfg.style;
    app.store.update((st) => { st.activeExam = buildExam(cfg, Date.now(), style); });
    location.hash = '#/boss/run';
  });
}

function runExam(root, app) {
  const ex = app.s.activeExam;
  if (!ex) { location.hash = '#/boss'; return; }
  const qs = examQuestions(ex);
  let cur = 0, timer = null, finished = false;
  root.innerHTML = `<div class="exam-grid"><div id="qhost"></div>
    <aside class="card" style="position:sticky;top:76px;align-self:start"><div class="small muted">${esc(ex.label)}</div><div class="timer" id="clock" aria-live="off"></div>
      <div class="small muted" style="margin-bottom:10px">sisa waktu</div><div class="qnav" id="qnav"></div>
      <div class="row" style="margin-top:12px"><button class="btn sm" id="prev">‹ Sebelumnya</button><button class="btn sm" id="next">Berikutnya ›</button></div>
      <button class="btn sm" id="flag" style="width:100%;margin-top:8px">⚑ Ragu-ragu</button>
      <button class="btn coral" id="submit" style="width:100%;margin-top:12px">Kumpulkan</button></aside></div>`;
  const answered = (i) => { const a = app.s.activeExam?.answers[i]; return a != null && a !== '' && !(Array.isArray(a) && a.every((x) => x == null || x === '')); };
  const nav = () => {
    root.querySelector('#qnav').innerHTML = qs.map((_, i) => `<button class="${answered(i) ? 'ans' : ''} ${i === cur ? 'cur' : ''} ${app.s.activeExam?.flags[i] ? 'flag' : ''}" data-q="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`).join('');
    root.querySelector('#flag').textContent = app.s.activeExam?.flags[cur] ? '⚑ Hapus tanda' : '⚑ Ragu-ragu';
  };
  const show = (i) => {
    cur = Math.max(0, Math.min(qs.length - 1, i));
    mountQuestion(root.querySelector('#qhost'), qs[cur], {
      mode: 'exam', value: app.s.activeExam.answers[cur], progress: `Soal ${cur + 1}/${qs.length}`, acc: app.acc(),
      onChange: (r) => { app.store.update((st) => { st.activeExam.answers[cur] = r; }); nav(); },
    });
    root.querySelector('#qhost').insertAdjacentHTML('beforeend', `<div class="row exam-mnav"><button class="btn" data-q="${cur - 1}" ${cur ? '' : 'disabled'}>‹ Sebelumnya</button><button class="btn primary" data-q="${cur + 1}" ${cur < qs.length - 1 ? '' : 'disabled'}>Berikutnya ›</button></div>`);
    nav();
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    const res = gradeExam(app.s.activeExam);
    const ev = app.store.update((st) => {
      const e = st.activeExam;
      const evs = [];
      res.items.forEach((it, i) => {
        const q = qs[i];
        if (it.resp == null || it.resp === '') return;
        const tags = [...(it.steps || []).filter((x) => !x.earned).map((x) => x.tag), it.tag].filter(Boolean);
        evs.push(...recordAttempt(st, { qid: q.id, baseId: q.baseId, topic: q.topic, level: q.level, cat: q.cat, fmt: q.fmt, ok: it.earned === 1, hint: false, mode: 'exam', tags }));
        if (it.earned < 1) addMistake(st, { qid: q.id, baseId: q.baseId, seed: q.seed ?? null, topic: q.topic, given: responseText(q, it.resp), correctText: it.correctText, diag: it.msg });
      });
      const answeredN = res.items.filter((it) => !(it.resp == null || it.resp === '')).length;
      st.exams.push({ ...res, qids: e.qids, answered: answeredN });
      logEvent(st, 'exam', { mode: res.mode, style: res.style, pct: res.pct, n: res.total, answered: answeredN, minutes: Math.round(res.durationMs / 60000) });
      st.activeExam = null;
      // XP hanya untuk upaya sungguh-sungguh (≥ separuh soal dijawab), sebanding dengan hasil.
      if (answeredN >= res.total / 2) evs.push(...grantXp(st, `exam:${res.at}`, 30 + Math.round(res.pct * 0.6), `Simulasi ${res.label} selesai`));
      evs.push(...checkAchievements(st));
      return evs;
    });
    app.handle(ev);
    location.hash = `#/boss/result/${app.s.exams.length - 1}`;
  };
  const tick = () => {
    const ms = remainingMs(app.s.activeExam || ex);
    const c = root.querySelector('#clock');
    if (c) { c.textContent = fmtClock(ms); c.classList.toggle('warn', ms < 5 * 60000); }
    if (ms <= 0) finish();
  };
  on(root, 'click', '[data-q]', (e, b) => show(Number(b.dataset.q)));
  root.querySelector('#prev').addEventListener('click', () => show(cur - 1));
  root.querySelector('#next').addEventListener('click', () => show(cur + 1));
  root.querySelector('#flag').addEventListener('click', () => { app.store.update((st) => { st.activeExam.flags[cur] = !st.activeExam.flags[cur]; }); nav(); });
  root.querySelector('#submit').addEventListener('click', async () => {
    const un = qs.filter((_, i) => !answered(i)).length, fl = Object.values(app.s.activeExam.flags).filter(Boolean).length;
    if (await confirmBox(`Kumpulkan sekarang? ${un ? `<b>${un} soal belum dijawab.</b> ` : ''}${fl ? `${fl} soal ditandai ragu-ragu.` : ''} Setelah dikumpulkan, jawaban tidak bisa diubah.`, 'Kumpulkan')) finish();
  });
  show(0);
  tick();
  timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}

function results(root, app, idx) {
  const e = app.s.exams[idx];
  if (!e) { root.innerHTML = '<div class="card">Hasil tidak ditemukan. <a href="#/boss">Kembali</a></div>'; return; }
  const qs = e.qids.map(({ id, seed }) => instantiate(QUESTION[id], seed));
  const cfg = EXAM_MODES[e.mode] ? examConfig(app.s, e.mode) : null;
  const r = cfg ? readiness(app.s, cfg.topics) : null;
  const topics = Object.entries(e.byTopic).map(([t, v]) => ({ t, p: v.earned / v.total, ...v })).sort((a, b) => a.p - b.p);
  const weak = topics.filter((x) => x.p < 0.6);
  root.innerHTML = `<div class="card hero-card">${miuEl(e.pct >= 80 ? 'celebrate' : e.pct >= 55 ? 'happy' : 'encourage', app.acc()).replace('class="miu', 'style="width:110px" class="miu')}
      <div><div class="small muted">${esc(e.label)} · ${fmtDate(e.at)} · ${Math.round(e.durationMs / 60000)} menit</div><h1 style="margin:2px 0">${e.style === 'uraian' ? `Nilai ${e.pct}/100` : `Skor ${e.pct}%`} <span class="muted" style="font-size:.6em">(${e.style === 'uraian' ? `${e.total} nomor uraian, dinilai per langkah` : `${e.score}/${e.total}`})</span></h1>
      ${r ? `<p style="margin:0">Estimasi kesiapan berbasis bukti: <b>${r.pct}% · ${esc(r.band)}</b>. ${r.caution ? esc(r.caution) : ''} <span class="muted small">(gabungan penguasaan topik, akurasi terbaru, dan hasil simulasi; bukan janji nilai.)</span></p>` : ''}</div></div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card"><h3>Hasil per topik</h3>${topics.map((x) => `<div style="margin-bottom:8px"><div class="spread small"><span>${esc(TOPIC[x.t].name)}</span><span>${Math.round(x.p * 100)}% (${+x.earned.toFixed(2)}/${x.total})</span></div><div class="bar"><i style="width:${Math.round(x.p * 100)}%;background:${x.p >= 0.8 ? 'var(--green-400)' : x.p >= 0.5 ? 'var(--gold-400)' : 'var(--coral-400)'}"></i></div></div>`).join('')}</div>
      <div class="card"><h3>Diagnosis & langkah berikutnya</h3>${weak.length ? `<p>Topik yang perlu diperkuat:</p><div class="stack">${weak.map((x) => `<a class="topic-row" href="#/learn/${x.t}"><span>⚠️ ${esc(TOPIC[x.t].name)}</span><span class="small">Ruang Belajar ›</span></a>`).join('')}</div><a class="btn teal" style="margin-top:10px" href="#/arena?mode=weak">🩹 Latihan Kelemahan</a>` : '<p>Tidak ada topik di bawah 60%. Pertahankan dengan review berjarak dan soal campuran.</p><a class="btn teal" href="#/arena?mode=mixed">🔀 Soal campuran</a>'}
        <p class="small muted" style="margin-top:10px">Jawaban yang salah sudah masuk ke <a href="#/mistakes">Jurnal Kesalahan</a>.</p></div>
    </div>
    <h2 style="margin-top:24px">Tinjauan jawaban lengkap</h2>
    <div class="stack">${e.items.map((it, i) => {
      const q = qs[i];
      const status = it.earned === 1 ? '✅ Benar' : it.earned > 0 ? `🟡 Sebagian (${Math.round(it.earned * 100)}%)` : it.resp == null || it.resp === '' ? '⬜ Tidak dijawab' : '❌ Salah';
      const rubric = it.steps ? `<table class="tbl rubric"><thead><tr><th>Langkah</th><th>Poin</th></tr></thead><tbody>${it.steps.map((st, k) => `<tr class="${st.earned ? 'ok' : 'no'}"><td>${rich(q.parts[k]?.label || `Langkah ${k + 1}`)}</td><td><b>${st.earned}</b>/${st.pts}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td><b>${it.steps.reduce((a, st) => a + st.earned, 0)}</b>/${it.steps.reduce((a, st) => a + st.pts, 0)}</td></tr></tfoot></table>` : '';
      return `<details class="card parch" ${it.earned < 1 ? 'open' : ''}><summary><span class="row" style="display:inline-flex"><b>Soal ${i + 1}</b> · ${status} · <span class="chip teal">${esc(TOPIC[q.topic].name)}</span></span></summary>
        <div class="qstatement" style="font-size:1.02rem">${rich(q.q)}</div>${rubric}
        ${it.earned < 1 ? `<dl class="kv"><dt>1. Yang diuji</dt><dd>${rich(q.obj)}</dd><dt>2. Konsep yang diperlukan</dt><dd>${esc(TOPIC[q.topic].name)} (${esc(TOPIC[q.topic].rps)}). ${esc(MIU.topic[q.topic] || '')}</dd>
          <dt>Jawabanmu</dt><dd>${rich(responseText(q, it.resp))}</dd><dt>3. Letak kekeliruan</dt><dd>${it.msg ? rich(it.msg) : it.resp == null || it.resp === '' ? 'Tidak dijawab. Atur waktu: kerjakan dulu soal yang paling yakin.' : 'Tidak cocok dengan pola kesalahan umum. Bandingkan setiap langkahmu dengan pembahasan di bawah.'}</dd></dl>` : ''}
        <div>4. ${solutionHTML(q)}</div>
        ${it.earned < 1 ? `<a class="btn sm teal" style="margin-top:10px" href="#/arena?mode=topic&topic=${q.topic}">5. 🎯 Latih soal serupa</a>` : ''}
      </details>`;
    }).join('')}</div>`;
  if (e.pct >= 80) confetti(60);
}

function islandChallenge(root, app, islandId, kind) {
  const isl = ISLAND[islandId];
  if (!isl) { location.hash = '#/boss'; return; }
  const ch = buildIslandChallenge(islandId, kind, Date.now());
  const name = kind === 'mini' ? isl.miniboss : isl.boss;
  let k = 0;
  const res = [];
  root.innerHTML = `<div class="card hero-card" style="background:linear-gradient(120deg,rgba(239,123,98,.25),rgba(26,44,92,.7))">${miuEl('thinking', app.acc()).replace('class="miu', 'style="width:90px" class="miu')}
    <div><div class="small muted">${esc(isl.name)} · ${kind === 'mini' ? 'Mini-boss' : 'Boss pulau'}</div><h1 style="margin:0">${kind === 'mini' ? '🦀' : '🐉'} ${esc(name)}</h1>
    <p class="small" style="margin:4px 0 0">${ch.questions.length} soal tanpa petunjuk, satu kesempatan per soal. Menang jika minimal ${ch.pass} benar${ch.mustFirst ? ' <b>dan soal boss multi-langkah (soal pertama) terjawab benar seluruhnya</b>' : ''}.</p></div></div>
    <div class="qprogress" id="qp" style="margin-top:14px">${ch.questions.map(() => '<i></i>').join('')}</div><div id="qhost" style="margin-top:14px"></div>`;
  const host = root.querySelector('#qhost');
  const bar = () => root.querySelectorAll('#qp i').forEach((i, j) => { i.className = j < res.length ? (res[j] ? 'ok' : 'no') : j === res.length ? 'cur' : ''; });
  const next = () => {
    bar();
    if (k >= ch.questions.length) return finish();
    practiceQuestion(host, ch.questions[k], { app, mode: 'challenge', progress: `${k + 1}/${ch.questions.length}`, onResult: (r) => res.push(r.ok), onNext: () => { k++; next(); } });
  };
  const finish = () => {
    const ok = res.filter(Boolean).length;
    const win = ok >= ch.pass && (!ch.mustFirst || res[0]);
    if (win) { app.handle(app.store.update((s) => conquerIsland(s, islandId, kind))); confetti(100); }
    host.innerHTML = `<div class="card parch"><div class="mentor">${miuEl(win ? 'celebrate' : 'encourage', app.acc())}<div class="speech">
      <h2 style="margin:0">${win ? `${esc(name)} dikalahkan!` : `${esc(name)} masih bertahan`}</h2><p>${ok}/${ch.questions.length} benar. ${win ? esc(MIU.bossWin[0]) : esc(MIU.bossLose[0])}</p>
      ${win && kind === 'boss' ? `<p>🎁 Hadiah: aksesori Miu baru, gelar <b>${esc(isl.reward.title)}</b>, dan harta <b>${esc(isl.reward.treasure)}</b>.</p>` : ''}
      ${win && kind === 'mini' ? '<p>Pulau-pulau yang bergantung pada pulau ini kini terbuka.</p>' : ''}</div></div>
      <div class="row" style="justify-content:flex-end"><a class="btn" href="#/map?island=${islandId}">🗺️ Kembali ke peta</a>${win ? '' : `<a class="btn" href="#/arena?mode=island&island=${islandId}">⚔️ Latihan pulau</a><button class="btn primary" id="again">Tantang lagi</button>`}</div></div>`;
    host.querySelector('#again')?.addEventListener('click', () => islandChallenge(root, app, islandId, kind));
  };
  next();
}
