// Kru Kapal: belajar kooperatif 3–5 orang. Tanpa papan peringkat dan tanpa obrolan bebas:
// target bersama, peran bergilir, kuis dua putaran, penjelasan yang dinilai rubrik, uraian berantai,
// petunjuk dari templat, bank soal bersama, dan sesi belajar bareng.
import { cloudEnabled, currentUser, myCrew, createCrew, joinCrew, leaveCrew, pushCrewStats, friendlyError, crewRows, crewInsert, crewUpsert, crewUpdate, advanceQuiz } from '../cloud.js';
import { weekStats, crewGoals, isoWeek, GOAL_LABEL, PER_MEMBER, MEMBER_MIN, membersForDisplay, daysLeftInWeek, assignRoles, ROLES, crewFocus, quizSummary, chainStatus, activeSession, presentMembers, HELP_REASONS, HINT_TEMPLATES } from '../engine/crew.js';
import { grantXp, logDeepen } from '../engine/progress.js';
import { QUESTIONS, QUESTION, TOPIC, TOPICS, instantiate, registerCustom } from '../data/bank.js';
import { MISC } from '../data/misconceptions.js';
import { FORMULAS } from '../data/formulas.js';
import { grade, answerText } from '../engine/grade.js';
import { validateQuestion, normalizeCustom } from '../engine/validate.js';
import { practiceQuestion } from '../ui/practice.js';
import { inputHTML, readResponse } from '../ui/question.js';
import { rich } from '../math/tex.js';
import { esc, on, toast, confirmBox, modal, fmtDate } from '../ui/dom.js';
import { miuEl } from '../ui/art.js';

const TABS = [
  ['ringkas', '⛵ Ringkasan'], ['kuis', '🗳️ Kuis Kru'], ['ajari', '🎤 Ajari Kru'], ['berantai', '⛓️ Uraian Berantai'],
  ['bantu', '🆘 Minta Petunjuk'], ['bank', '📚 Bank Kru'], ['sesi', '⏱️ Belajar Bareng'],
];
const quizPool = () => QUESTIONS.filter((q) => q.fmt === 'mc' && q.level >= 2 && !q.custom && q.choices.length >= 3);

export function render(root, { app, params }) {
  let data = null, busy = false, err = null, timer = null;
  const tab = TABS.some(([k]) => k === params.q.tab) ? params.q.tab : 'ringkas';
  const intro = `<h1>⛵ Kru Kapal</h1><p class="muted">Berlayar bersama 2–4 teman dengan <b>target bersama</b> setiap minggu. Tidak ada peringkat antaranggota: yang terlihat hanya kemajuan kolektif.</p>`;
  const card = (html, mood = 'thinking') => `<div class="card parch"><div class="mentor">${miuEl(mood, app.acc())}<div class="speech">${html}</div></div></div>`;
  const nameOf = (uid) => data?.members.find((m) => m.user_id === uid)?.display_name || 'Anggota';
  const me = () => data?.me;

  const draw = () => {
    clearInterval(timer);
    if (!cloudEnabled()) { root.innerHTML = intro + card('Kru membutuhkan akun karena data dibagi antaranggota. Situs ini belum tersambung ke Supabase; pemilik situs bisa mengikuti <b>docs/SUPABASE.md</b>.'); return; }
    if (!currentUser()) { root.innerHTML = intro + card('Masuk akun dulu agar bisa membuat atau bergabung dengan kru.<div class="row" style="margin-top:10px"><a class="btn primary" href="#/akun">Masuk / Daftar</a></div>'); return; }
    if (busy && !data) { root.innerHTML = intro + '<div class="card">Memuat kru…</div>'; return; }
    if (err) { root.innerHTML = intro + card(`<b>Gagal memuat kru.</b><br>${esc(err)}<div class="row" style="margin-top:10px"><button class="btn" id="retry">Coba lagi</button></div>`, 'confused'); return; }
    if (!data) return drawJoin();
    root.innerHTML = intro + `<div class="spread card" style="margin-bottom:12px"><div><div class="small muted">Kru</div><h2 style="margin:0">⛵ ${esc(data.crew.name)}</h2></div>
        <div style="text-align:right"><div class="small muted">Kode gabung</div><b class="mono" style="font-size:1.3rem;letter-spacing:.1em">${esc(data.crew.code)}</b> <button class="btn sm" id="copy">Salin undangan</button></div></div>
      <nav class="pill-tabs" style="margin-bottom:14px">${TABS.map(([k, l]) => `<a href="#/kru?tab=${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</nav>
      <div id="tab"></div>`;
    const host = root.querySelector('#tab');
    ({ ringkas: tabSummary, kuis: tabQuiz, ajari: tabTeach, berantai: tabChain, bantu: tabHelp, bank: tabBank, sesi: tabSession })[tab](host);
  };

  function drawJoin() {
    const nick = app.s.profile.name || '';
    root.innerHTML = intro + `<div class="grid g2">
      <form class="card" id="mk"><h3 style="margin-top:0">Buat kru baru</h3>
        <label class="ctrl"><span class="small"><b>Nama kru</b></span><input class="input" name="crew" required minlength="2" maxlength="40" placeholder="Kru Kalkulus 5051"></label>
        <label class="ctrl"><span class="small"><b>Nama panggilanmu di kru</b></span><input class="input" name="nick" required maxlength="30" value="${esc(nick)}"></label>
        <button class="btn primary">⛵ Buat kru</button><p class="small muted">Kamu akan mendapat kode 6 huruf untuk dibagikan ke teman.</p></form>
      <form class="card" id="jn"><h3 style="margin-top:0">Gabung dengan kode</h3>
        <label class="ctrl"><span class="small"><b>Kode kru</b></span><input class="input mono" name="code" required pattern="[A-HJ-NP-Za-hj-np-z2-9]{6}" title="6 karakter: huruf tanpa I dan O, angka 2–9" maxlength="6" placeholder="AB3XYZ" style="text-transform:uppercase"></label>
        <label class="ctrl"><span class="small"><b>Nama panggilanmu di kru</b></span><input class="input" name="nick" required maxlength="30" value="${esc(nick)}"></label>
        <button class="btn teal">🤝 Gabung</button><p class="small muted">Satu kru maksimal 5 orang; satu akun hanya di satu kru.</p></form></div>`;
  }

  // ---------------- Ringkasan: target, awak & peran, fokus miskonsepsi ----------------
  function tabSummary(host) {
    const { crew, members, summary } = data;
    const wk = isoWeek();
    const G = crewGoals(members, summary);
    const roles = assignRoles(members, wk);
    const focus = crewFocus(summary).slice(0, 3);
    const mine = weekStats(app.s);
    host.innerHTML = `<div class="grid g2">
      <div class="card"><h3 style="margin-top:0">Target bersama minggu ini <span class="small muted">(${esc(wk)}, sisa ${daysLeftInWeek()} hari)</span></h3>
        ${G.goals.map((g) => `<div style="margin-bottom:10px"><div class="spread small"><span>${g.done ? '✅' : '🎯'} ${g.target} ${GOAL_LABEL[g.key]}</span><span><b>${g.have}</b>/${g.target}</span></div><div class="bar"><i style="width:${g.pct}%;background:${g.done ? 'var(--green-400)' : 'var(--teal-400)'}"></i></div></div>`).join('')}
        <p class="small muted">Target = ${Object.entries(PER_MEMBER).map(([k, v]) => `${v} ${GOAL_LABEL[k]}`).join(', ')} per anggota, dijumlahkan.</p>
        ${G.allDone ? `<div class="notice">🎉 Semua target kru tercapai!${app.s.awarded?.[`crew:${crew.id}:${wk}`] ? '' : ' <button class="btn sm primary" id="claim">Ambil hadiah kru (+30 XP)</button>'}</div>` : ''}</div>
      <div class="card"><h3 style="margin-top:0">Awak & peran minggu ini (${members.length}/5)</h3>
        <div class="stack">${membersForDisplay(members).map((m) => { const r = roles[m.user_id]; return `<div class="role-row"><div class="spread"><span>${m.user_id === me() ? '🧭' : '⚓'} <b>${esc(m.display_name)}</b>${m.user_id === me() ? ' <span class="small muted">(kamu)</span>' : ''}</span><span class="chip ${G.contributed[m.user_id] ? 'teal' : ''}">${G.contributed[m.user_id] ? '✓ ikut mendayung' : 'belum minggu ini'}</span></div><div class="small">${r.icon} ${r.name}: <span class="muted">${esc(r.task)}</span></div></div>`; }).join('')}</div>
        <p class="small muted" style="margin-top:8px">Peran bergilir otomatis tiap minggu. “Ikut mendayung” = minimal ${MEMBER_MIN.solved} soal benar.</p></div>
    </div>
    <div class="card" style="margin-top:16px"><h3 style="margin-top:0">🧩 Fokus miskonsepsi kru</h3>
      ${focus.length ? `<p class="small muted">Gabungan anonim Peta Miskonsepsi anggota (hanya jumlah, tanpa nama).</p><div class="stack">${focus.map((f, i) => `<div class="spread"><span>${i === 0 ? '⭐ ' : ''}<b>${esc(MISC[f.fam]?.name || f.fam)}</b> <span class="small muted">· dialami ${f.members} dari ${members.length} anggota</span></span><a class="btn sm ${i === 0 ? 'teal' : ''}" href="#/arena?mode=misc&tag=${f.fam}">🎯 Latih</a></div>`).join('')}</div><p class="small" style="margin-top:8px">Saran: jadikan <b>${esc(MISC[focus[0].fam]?.name || '')}</b> fokus minggu ini. ${esc(MISC[focus[0].fam]?.fix || '')}</p>` : '<p class="small muted">Belum ada data. Fokus muncul setelah anggota mengerjakan soal dan progres tersinkron.</p>'}</div>
    <div class="card" style="margin-top:16px"><div class="spread"><h3 style="margin:0">Kontribusimu minggu ini</h3><button class="btn sm teal" id="sync">🔄 Kirim sekarang</button></div>
      <p class="small">${mine.solved} soal benar · ${mine.reviews} review · ${mine.essays} uraian · ${mine.minutes} menit.</p>
      <div class="row"><button class="btn coral sm" id="leave" style="margin-left:auto">Keluar dari kru</button></div></div>`;
  }

  // ---------------- Kuis Kru dua putaran (Peer Instruction) ----------------
  async function tabQuiz(host) {
    host.innerHTML = '<div class="card">Memuat kuis…</div>';
    const [quizzes, answers] = await Promise.all([crewRows('crew_quiz', data.crew.id), crewRows('crew_quiz_answers', data.crew.id)]);
    const Q = quizzes.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))[0];
    const intro2 = '<p class="small muted">Cara kerja: semua menjawab sendiri-sendiri (putaran 1) → lihat sebaran jawaban tanpa nama → diskusikan di luar aplikasi → jawab lagi (putaran 2) → ungkap kunci. Metode ini disebut <i>Peer Instruction</i>.</p>';
    if (!Q || Q.round === 3 && host.dataset.fresh) { host.innerHTML = `<div class="card">${intro2}<button class="btn primary" id="newquiz">🗳️ Mulai kuis baru</button></div>${Q ? quizView(Q, answers) : ''}`; }
    else host.innerHTML = `<div class="card">${intro2}<button class="btn sm" id="newquiz">🗳️ Mulai kuis baru</button></div>${quizView(Q, answers)}`;
    host.querySelector('#newquiz')?.addEventListener('click', async () => {
      const pool = quizPool();
      const base = pool[Math.floor(Math.random() * pool.length)];
      try { await crewInsert('crew_quiz', data.crew.id, { qid: base.id, seed: base.gen ? Math.floor(Math.random() * 1e6) + 1 : null, round: 1 }); tabQuiz(host); } catch (e) { toast(esc(friendlyError(e))); }
    });
    host.querySelectorAll('[data-qa]').forEach((b) => b.addEventListener('click', async () => {
      try { await crewUpsert('crew_quiz_answers', data.crew.id, { quiz_id: Q.id, round: Number(b.dataset.round), choice: Number(b.dataset.qa) }); tabQuiz(host); } catch (e) { toast(esc(friendlyError(e))); }
    }));
    host.querySelector('#advance')?.addEventListener('click', async (e) => {
      try { await advanceQuiz(Q.id, Number(e.target.dataset.to)); if (Number(e.target.dataset.to) === 3) { const mine2 = answers.find((a) => a.quiz_id === Q.id && a.user_id === me() && a.round === 2); const q = instantiate(QUESTION[Q.qid], Q.seed ?? undefined); app.store.update((s) => logDeepen(s, 'crewquiz', { ok: mine2?.choice === q.ans, topic: q.topic })); } tabQuiz(host); } catch (x) { toast(esc(friendlyError(x))); }
    });
    timer = setInterval(() => { if (root.isConnected && Q && Q.round < 3) tabQuiz(host); else clearInterval(timer); }, 10000);
  }
  function quizView(Q, answers) {
    const base = QUESTION[Q.qid];
    if (!base) return '';
    const q = Q.seed != null && base.gen ? instantiate(base, Q.seed) : instantiate(base);
    const A = answers.filter((a) => a.quiz_id === Q.id);
    const S = quizSummary(A, q.choices.length);
    const n = data.members.length;
    const myAns = (r) => A.find((a) => a.user_id === me() && a.round === r);
    const bars = (d, tot) => `<div class="stack">${q.choices.map((c, i) => `<div class="distr"><span class="k">${'ABCDEFGH'[i]}</span><div class="bar"><i style="width:${tot ? (d[i] / tot) * 100 : 0}%;background:${Q.round === 3 && i === q.ans ? 'var(--green-400)' : 'var(--teal-400)'}"></i></div><span class="small">${d[i]}</span></div>`).join('')}</div>`;
    const choiceBtns = (round) => `<div class="stack">${q.choices.map((c, i) => `<button class="choice ${myAns(round)?.choice === i ? 'sel' : ''}" data-qa="${i}" data-round="${round}"><span class="k">${'ABCDEFGH'[i]}</span><span>${rich(c)}</span></button>`).join('')}</div>`;
    let body = '';
    if (Q.round === 1) body = `<p class="small"><b>Putaran 1:</b> jawab sendiri dulu, jangan berdiskusi. (${S.n1}/${n} sudah menjawab)</p>${choiceBtns(1)}
      <div class="row" style="margin-top:10px"><button class="btn teal" id="advance" data-to="2" ${S.n1 >= Math.min(2, n) ? '' : 'disabled'}>Tampilkan sebaran & mulai diskusi</button></div>`;
    else if (Q.round === 2) body = `<p class="small"><b>Sebaran putaran 1</b> (tanpa nama):</p>${bars(S.r1, S.n1)}
      <div class="notice small" style="margin:10px 0">💬 Diskusikan di grup kalian: yang memilih jawaban berbeda, jelaskan alasanmu. Lalu jawab lagi. (${S.n2}/${n} sudah menjawab ulang)</div>${choiceBtns(2)}
      <div class="row" style="margin-top:10px"><button class="btn primary" id="advance" data-to="3" ${S.n2 >= 1 ? '' : 'disabled'}>Ungkap jawaban</button></div>`;
    else {
      const gain = S.n1 && S.n2 ? Math.round((S.r2[q.ans] / S.n2) * 100) - Math.round((S.r1[q.ans] / S.n1) * 100) : null;
      body = `<div class="grid g2"><div><p class="small"><b>Putaran 1</b></p>${bars(S.r1, S.n1)}</div><div><p class="small"><b>Putaran 2</b></p>${bars(S.r2, S.n2)}</div></div>
        <div class="feedback ok" style="padding:10px 12px">Kunci: <b>${'ABCDEFGH'[q.ans]}. ${rich(q.choices[q.ans])}</b>${gain != null ? `<br><span class="small">Diskusi mengubah persentase jawaban benar sebesar ${gain >= 0 ? '+' : ''}${gain} poin.</span>` : ''}</div>
        <details style="margin-top:8px"><summary>Pembahasan</summary>${(q.sol || []).map(([t, w]) => `<div>${rich(t)} <span class="muted small">${esc(w || '')}</span></div>`).join('')}</details>`;
    }
    return `<div class="card parch" style="margin-top:12px"><div class="chip teal" style="margin-bottom:8px">${esc(TOPIC[q.topic].name)}</div><div class="qstatement">${rich(q.q)}</div>${body}</div>`;
  }

  // ---------------- Ajari Kru ----------------
  async function tabTeach(host) {
    host.innerHTML = '<div class="card">Memuat…</div>';
    const [posts, ratings] = await Promise.all([crewRows('crew_posts', data.crew.id), crewRows('crew_ratings', data.crew.id)]);
    posts.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    host.innerHTML = `<form class="card" id="teach"><h3 style="margin-top:0">🎤 Jelaskan satu konsep ke kru</h3>
        <p class="small muted">Menjelaskan adalah cara belajar paling kuat. Tulis dengan kata-katamu sendiri: apa konsepnya, langkah-langkahnya, dan satu contoh. Teman menilai dengan rubrik, bukan komentar bebas.</p>
        <label class="ctrl"><span class="small"><b>Topik</b></span><select class="input" name="topic">${TOPICS.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>
        <label class="ctrl"><span class="small"><b>Penjelasanmu</b> (40–1200 karakter; matematika boleh di antara $…$)</span><textarea class="input" name="body" rows="5" minlength="40" maxlength="1200" placeholder="Aturan rantai dipakai saat ada fungsi di dalam fungsi. Langkahnya: ... Contoh: ..."></textarea></label>
        <button class="btn primary">Bagikan ke kru</button></form>
      <div class="stack" style="margin-top:14px">${posts.length ? posts.map((p) => postView(p, ratings.filter((r) => r.post_id === p.id))).join('') : '<p class="muted small">Belum ada penjelasan. Jadilah yang pertama!</p>'}</div>`;
    host.querySelector('#teach').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target, body = f.elements.namedItem('body').value.trim();
      if (body.length < 40) { toast('Penjelasan minimal 40 karakter.'); return; }
      try { await crewInsert('crew_posts', data.crew.id, { topic: f.elements.namedItem('topic').value, body }); toast('Penjelasan dibagikan.'); tabTeach(host); } catch (x) { toast(esc(friendlyError(x))); }
    });
    host.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', async () => {
      const box = b.closest('[data-post]');
      const val = (k) => box.querySelector(`input[name=${k}]`).checked;
      try { await crewUpsert('crew_ratings', data.crew.id, { post_id: box.dataset.post, correct: val('correct'), ordered: val('ordered'), example: val('example') }); toast('Penilaian tersimpan.'); tabTeach(host); } catch (x) { toast(esc(friendlyError(x))); }
    }));
  }
  function postView(p, rs) {
    const mineP = p.user_id === me();
    const myR = rs.find((r) => r.user_id === me());
    const cnt = (k) => rs.filter((r) => r[k]).length;
    return `<div class="card" data-post="${p.id}"><div class="spread"><span><b>${esc(nameOf(p.user_id))}</b> · <span class="chip teal">${esc(TOPIC[p.topic]?.name || p.topic)}</span></span><span class="small muted">${p.created_at ? fmtDate(new Date(p.created_at).getTime()) : ''}</span></div>
      <div class="teach-body">${rich(p.body)}</div>
      <div class="small muted" style="margin-top:6px">Penilaian teman (${rs.length}): ✔ konsep benar ${cnt('correct')} · 🔢 langkah urut ${cnt('ordered')} · 💡 ada contoh ${cnt('example')}</div>
      ${mineP ? '' : `<div class="row small" style="margin-top:6px"><label><input type="checkbox" name="correct" ${myR?.correct ? 'checked' : ''}> Konsepnya benar</label><label><input type="checkbox" name="ordered" ${myR?.ordered ? 'checked' : ''}> Langkahnya urut</label><label><input type="checkbox" name="example" ${myR?.example ? 'checked' : ''}> Ada contoh</label><button class="btn sm" data-rate>${myR ? 'Perbarui' : 'Nilai'}</button></div>`}</div>`;
  }

  // ---------------- Uraian Berantai ----------------
  async function tabChain(host) {
    host.innerHTML = '<div class="card">Memuat…</div>';
    const [chains, steps] = await Promise.all([crewRows('crew_chain', data.crew.id), crewRows('crew_chain_steps', data.crew.id)]);
    chains.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    const C = chains[0];
    const head = `<div class="card"><p class="small muted" style="margin-top:0">Satu soal uraian dipecah per langkah. Setiap anggota mengambil langkah (maksimal bagian adilnya), dan soal baru selesai kalau <b>semua</b> langkah benar. Semua orang bertanggung jawab atas bagiannya.</p>
      <div class="row"><select class="input" id="ctopic" style="max-width:280px"><option value="">Topik acak</option>${[...new Set(QUESTIONS.filter((q) => q.fmt === 'uraian').map((q) => q.topic))].map((t) => `<option value="${t}">${esc(TOPIC[t].name)}</option>`).join('')}</select><button class="btn primary" id="newchain">⛓️ Mulai uraian berantai</button></div></div>`;
    if (!C || !QUESTION[C.qid]) { host.innerHTML = head; wireNew(); return; }
    const q = instantiate(QUESTION[C.qid], C.seed ?? undefined);
    const S = chainStatus(steps.filter((s) => s.chain_id === C.id), q.parts.length, data.members);
    host.innerHTML = head + `<div class="card parch" style="margin-top:12px"><div class="spread"><span class="chip teal">${esc(TOPIC[q.topic].name)}</span><span class="small">${S.done}/${q.parts.length} langkah selesai</span></div>
      <div class="qstatement">${rich(q.q)}</div>
      ${S.complete ? '<div class="feedback ok" style="padding:10px 12px">🎉 Uraian berantai selesai! Seluruh kru berhasil.</div>' : ''}
      <div class="stack">${q.parts.map((p, i) => {
        const st = S.byStep[i];
        const mineS = st?.user_id === me();
        const canClaim = !st && (S.perMember[me()] || 0) < S.cap;
        return `<div class="chain-step ${st?.ok ? 'ok' : ''}" data-step="${i}"><div class="spread"><span>${rich(p.label)} <span class="chip pts">${p.pts ?? 1} poin</span></span>
          <span class="small">${st ? `${st.ok ? '✅' : '✍️'} ${esc(nameOf(st.user_id))}` : canClaim ? `<button class="btn sm teal" data-claim="${i}">Ambil langkah ini</button>` : '<span class="muted">menunggu anggota lain</span>'}</span></div>
          ${st?.ok ? `<div class="small">Jawaban: ${rich(answerText(p))}</div>` : mineS ? `<div class="chain-input">${inputHTML(p, `c.${i}`, '')}</div><button class="btn sm primary" data-ans="${i}">Periksa langkahku</button><div class="chain-fb small"></div>` : ''}</div>`;
      }).join('')}</div></div>`;
    wireNew();
    host.querySelectorAll('.chain-input .choice').forEach((c) => c.addEventListener('click', () => { c.parentElement.querySelectorAll('.choice').forEach((x) => x.classList.toggle('sel', x === c)); }));
    host.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', async () => {
      try { await crewInsert('crew_chain_steps', data.crew.id, { chain_id: C.id, step: Number(b.dataset.claim), ok: false }); tabChain(host); } catch (x) { toast(esc(/duplicate|unique/i.test(x.message || '') ? 'Langkah itu baru saja diambil anggota lain.' : friendlyError(x))); tabChain(host); }
    }));
    host.querySelectorAll('[data-ans]').forEach((b) => b.addEventListener('click', async () => {
      const i = Number(b.dataset.ans), p = q.parts[i], box = b.closest('[data-step]');
      const resp = readResponse(box, p, `c.${i}`);
      const g = grade({ topic: q.topic, ...p }, resp);
      const fb = box.querySelector('.chain-fb');
      if (g.empty || g.invalid) { fb.textContent = g.msg || 'Isi dulu jawabannya.'; return; }
      if (!g.correct) { fb.innerHTML = `✘ Belum tepat. ${g.msg ? rich(g.msg) : p.fb ? rich(p.fb) : 'Coba lagi atau minta petunjuk ke kru.'}`; return; }
      try { await crewUpdate('crew_chain_steps', { chain_id: C.id, step: i }, { ok: true, answer: String(Array.isArray(resp) ? resp.join(',') : resp).slice(0, 200) }); app.store.update((s) => logDeepen(s, 'chain', { ok: true, topic: q.topic })); tabChain(host); } catch (x) { toast(esc(friendlyError(x))); }
    }));
    function wireNew() {
      host.querySelector('#newchain')?.addEventListener('click', async () => {
        const t = host.querySelector('#ctopic').value;
        const pool = QUESTIONS.filter((x) => x.fmt === 'uraian' && x.gen && (!t || x.topic === t));
        const base = pool[Math.floor(Math.random() * pool.length)];
        try { await crewInsert('crew_chain', data.crew.id, { qid: base.id, seed: Math.floor(Math.random() * 1e6) + 1 }); tabChain(host); } catch (x) { toast(esc(friendlyError(x))); }
      });
    }
    timer = setInterval(() => { if (root.isConnected && !S.complete && !host.querySelector('.chain-input input:focus')) tabChain(host); }, 15000);
  }

  // ---------------- Minta Petunjuk ----------------
  async function tabHelp(host) {
    host.innerHTML = '<div class="card">Memuat…</div>';
    const [helps, hints] = await Promise.all([crewRows('crew_help', data.crew.id), crewRows('crew_hints', data.crew.id)]);
    helps.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    const mistakes = (app.s.mistakes || []).filter((m) => !m.resolved && QUESTION[m.baseId || m.qid]).slice(0, 15);
    host.innerHTML = `<form class="card" id="askf"><h3 style="margin-top:0">🆘 Minta petunjuk (bukan jawaban)</h3>
        ${mistakes.length ? `<label class="ctrl"><span class="small"><b>Soal yang membuatmu buntu</b> (dari Jurnal Kesalahan)</span><select class="input" name="m">${mistakes.map((m, i) => `<option value="${i}">${esc(TOPIC[m.topic]?.name || '')}: ${esc(String(QUESTION[m.baseId || m.qid].q).replace(/\$[^$]*\$/g, '…').slice(0, 70))}</option>`).join('')}</select></label>
        <label class="ctrl"><span class="small"><b>Di mana kamu buntu?</b></span><select class="input" name="reason">${HELP_REASONS.map((r, i) => `<option value="${i}">${esc(r)}</option>`).join('')}</select></label><button class="btn primary">Minta petunjuk ke kru</button>`
        : '<p class="small muted">Jurnal Kesalahanmu kosong. Soal yang keliru otomatis bisa diajukan di sini.</p>'}</form>
      <div class="stack" style="margin-top:14px">${helps.length ? helps.map((h) => helpView(h, hints.filter((x) => x.help_id === h.id))).join('') : '<p class="muted small">Belum ada permintaan.</p>'}</div>`;
    host.querySelector('#askf')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target, m = mistakes[Number(f.elements.namedItem('m').value)];
      try { await crewInsert('crew_help', data.crew.id, { qid: m.baseId || m.qid, seed: m.seed ?? null, topic: m.topic, reason: Number(f.elements.namedItem('reason').value) }); toast('Permintaan terkirim ke kru.'); tabHelp(host); } catch (x) { toast(esc(friendlyError(x))); }
    });
    host.querySelectorAll('[data-hint]').forEach((b) => b.addEventListener('click', async () => {
      const box = b.closest('[data-help]');
      const t = Number(box.querySelector('select[name=tpl]').value), fid = box.querySelector('select[name=fm]').value || null;
      try { await crewInsert('crew_hints', data.crew.id, { help_id: box.dataset.help, template: t, formula: fid }); toast('Petunjuk terkirim.'); tabHelp(host); } catch (x) { toast(esc(/duplicate|unique/i.test(x.message || '') ? 'Kamu sudah mengirim petunjuk itu.' : friendlyError(x))); }
    }));
    host.querySelectorAll('[data-resolve]').forEach((b) => b.addEventListener('click', async () => {
      try { await crewUpdate('crew_help', { id: b.dataset.resolve }, { resolved: true }); tabHelp(host); } catch (x) { toast(esc(friendlyError(x))); }
    }));
  }
  function helpView(h, hs) {
    const base = QUESTION[h.qid];
    if (!base) return '';
    const q = h.seed != null && base.gen ? instantiate(base, h.seed) : instantiate(base);
    const mineH = h.user_id === me();
    const F = Object.fromEntries(FORMULAS.map((f) => [f.id, f]));
    return `<div class="card ${h.resolved ? 'done-card' : ''}" data-help="${h.id}"><div class="spread"><span><b>${esc(nameOf(h.user_id))}</b> buntu: <i>${esc(HELP_REASONS[h.reason] || '')}</i></span>${h.resolved ? '<span class="chip teal">✓ terbantu</span>' : ''}</div>
      <div class="qstatement" style="font-size:.98rem">${rich(q.q)}</div>
      ${hs.length ? `<ul class="small">${hs.map((x) => `<li><b>${esc(nameOf(x.user_id))}:</b> ${esc(HINT_TEMPLATES[x.template] || '')}${x.formula && F[x.formula] ? `<br><span class="muted">Rumus yang relevan: ${esc(F[x.formula].name)}</span> ${rich(`$${F[x.formula].tex}$`)}` : ''}</li>`).join('')}</ul>` : '<p class="small muted">Belum ada petunjuk.</p>'}
      ${mineH ? (h.resolved ? '' : `<button class="btn sm teal" data-resolve="${h.id}">✓ Sudah terbantu</button>`) : h.resolved ? '' : `<div class="row small"><select class="input" name="tpl" style="max-width:340px">${HINT_TEMPLATES.map((t, i) => `<option value="${i}">${esc(t)}</option>`).join('')}</select>
        <select class="input" name="fm" style="max-width:220px"><option value="">(tanpa rumus)</option>${FORMULAS.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select><button class="btn sm primary" data-hint>Kirim petunjuk</button></div>`}</div>`;
  }

  // ---------------- Bank Soal Kru ----------------
  async function tabBank(host) {
    host.innerHTML = '<div class="card">Memuat…</div>';
    const rows = (await crewRows('crew_bank', data.crew.id)).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    const mineBank = (app.s.custom || []).filter((c) => c.valid);
    host.innerHTML = `<div class="card"><h3 style="margin-top:0">📚 Bank Soal Kru</h3><p class="small muted">Bagikan soal dari Bank Soal Kontribusimu. Setiap soal divalidasi ulang otomatis saat dibagikan dan saat disimpan teman. Tantangannya: kerjakan soal buatan temanmu.</p>
      ${mineBank.length ? `<div class="row"><select class="input" id="share" style="max-width:420px">${mineBank.map((c, i) => `<option value="${i}">${esc(TOPIC[c.q.topic]?.name || '')}: ${esc(c.q.q.replace(/\$[^$]*\$/g, '…').slice(0, 60))}</option>`).join('')}</select><button class="btn primary" id="sharebtn">Bagikan ke kru</button></div>` : '<p class="small">Belum punya soal kontribusi. <a href="#/bank">Tulis soal di Bank Soal Kontribusi</a>.</p>'}</div>
      <div class="stack" style="margin-top:14px">${rows.length ? rows.map((r) => `<div class="card" data-cb="${r.id}"><div class="spread"><span><b>${esc(nameOf(r.user_id))}</b> · <span class="chip teal">${esc(TOPIC[r.q?.topic]?.name || '')}</span></span><span class="row"><button class="btn sm teal" data-try>▶ Kerjakan</button>${r.user_id === me() ? '' : '<button class="btn sm" data-save>💾 Simpan ke bankku</button>'}</span></div><div class="small" style="margin-top:6px">${rich(r.q?.q || '')}</div></div>`).join('') : '<p class="muted small">Belum ada soal kru.</p>'}</div>`;
    host.querySelector('#sharebtn')?.addEventListener('click', async () => {
      const c = mineBank[Number(host.querySelector('#share').value)];
      const res = validateQuestion(c.q, { custom: true });
      if (!res.ok) { toast(esc(res.errors[0])); return; }
      try { await crewInsert('crew_bank', data.crew.id, { q: c.q }); toast('Soal dibagikan.'); tabBank(host); } catch (x) { toast(esc(friendlyError(x))); }
    });
    host.querySelectorAll('[data-cb]').forEach((box) => {
      const r = rows.find((x) => x.id === box.dataset.cb);
      const q = normalizeCustom({ ...(r.q || {}), id: `c-kru-${String(r.id).slice(0, 8)}` });
      const res = validateQuestion(q, { custom: true });
      box.querySelector('[data-try]').addEventListener('click', () => {
        if (!res.ok) { toast('Soal ini tidak lolos validasi di perangkatmu.'); return; }
        const m = modal('<div id="trybox"></div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-close>Tutup</button></div>');
        practiceQuestion(m.el.querySelector('#trybox'), { ...q, baseId: q.id }, { app, record: false, onNext: () => m.close(), onResult: (rr) => app.store.update((s) => logDeepen(s, 'crewbank', { ok: rr.ok, topic: q.topic })) });
      });
      box.querySelector('[data-save]')?.addEventListener('click', () => {
        if (!res.ok) { toast(esc(res.errors[0])); return; }
        app.store.update((s) => { s.custom = s.custom || []; if (!s.custom.some((c) => c.q.id === q.id)) s.custom.unshift({ q, valid: true, active: true, at: Date.now() }); });
        registerCustom((app.s.custom || []).filter((c) => c.active && c.valid).map((c) => c.q));
        toast('Tersimpan dan aktif di latihanmu.');
      });
    });
  }

  // ---------------- Sesi belajar bareng ----------------
  async function tabSession(host) {
    const [sessions, presence] = await Promise.all([crewRows('crew_sessions', data.crew.id), crewRows('crew_presence', data.crew.id)]);
    const S = activeSession(sessions);
    if (S) { try { await crewUpsert('crew_presence', data.crew.id, { seen_at: new Date().toISOString() }); } catch { /* opsional */ } }
    const here = presentMembers(S ? [...presence.filter((p) => p.user_id !== me()), { user_id: me(), seen_at: new Date().toISOString() }] : presence);
    const left = S ? Math.max(0, new Date(S.starts_at).getTime() + S.minutes * 60000 - Date.now()) : 0;
    const mm = (ms) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;
    host.innerHTML = `<div class="card" style="text-align:center"><h3 style="margin-top:0">⏱️ Belajar Bareng</h3>
      ${S ? `<div class="timer" style="font-size:3rem" id="stimer">${mm(left)}</div><p class="small">Dimulai oleh <b>${esc(nameOf(S.user_id))}</b> · ${S.minutes} menit fokus</p>
        <p>Sedang ikut: ${here.map((u) => `<span class="chip teal">${esc(nameOf(u))}</span>`).join(' ') || '–'}</p>
        <p class="small muted">Biarkan halaman ini terbuka di satu tab, lalu belajar di tab lain atau di buku. Tidak ada skor: tujuannya saling menemani fokus.</p>
        <div class="row" style="justify-content:center"><a class="btn teal" href="#/arena?mode=daily" target="_blank" rel="noopener">⚔️ Buka latihan di tab baru</a></div>`
        : `<p class="small muted">Mulai sesi fokus bersama. Anggota lain melihat timer yang sama dan siapa saja yang ikut.</p><div class="row" style="justify-content:center">${[25, 45, 60].map((m) => `<button class="btn ${m === 25 ? 'primary' : ''}" data-start="${m}">${m} menit</button>`).join('')}</div>`}</div>`;
    host.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', async () => {
      try { await crewInsert('crew_sessions', data.crew.id, { minutes: Number(b.dataset.start), starts_at: new Date().toISOString() }); app.store.update((s) => logDeepen(s, 'session', { ok: true })); tabSession(host); } catch (x) { toast(esc(friendlyError(x))); }
    }));
    let tick = 0;
    timer = setInterval(() => {
      if (!root.isConnected) return clearInterval(timer);
      tick++;
      const el = host.querySelector('#stimer');
      if (S && el) { const l = Math.max(0, new Date(S.starts_at).getTime() + S.minutes * 60000 - Date.now()); el.textContent = mm(l); if (!l) { clearInterval(timer); toast('Sesi selesai. Istirahat 5 menit!'); tabSession(host); } }
      if (tick % 30 === 0) tabSession(host);
    }, 1000);
  }

  // ---------------- Data & aksi umum ----------------
  const load = async () => {
    busy = true; err = null; draw();
    try {
      data = await myCrew();
      app.store.update((s) => { s.crew = data ? { id: data.crew.id, name: data.crew.name, code: data.crew.code } : null; }, { touch: false });
    } catch (e) { err = friendlyError(e); }
    busy = false;
    try { draw(); } catch (e) { err = friendlyError(e); draw(); }
  };
  const sendStats = async () => { if (!data) return; try { await pushCrewStats(data.crew.id, weekStats(app.s)); data = await myCrew(); draw(); } catch (x) { toast(esc(friendlyError(x))); } };
  on(root, 'submit', '#mk', async (e, f) => {
    e.preventDefault();
    try { await createCrew(f.elements.namedItem('crew').value.trim(), f.elements.namedItem('nick').value.trim()); toast('Kru dibuat! Bagikan kodenya.'); await load(); await sendStats(); } catch (x) { toast(esc(friendlyError(x)), 5000); }
  });
  on(root, 'submit', '#jn', async (e, f) => {
    e.preventDefault();
    try { await joinCrew(f.elements.namedItem('code').value.trim().toUpperCase(), f.elements.namedItem('nick').value.trim()); toast('Selamat bergabung!'); await load(); await sendStats(); } catch (x) { toast(esc(friendlyError(x)), 5000); }
  });
  on(root, 'click', '#sync', sendStats);
  on(root, 'click', '#retry', load);
  on(root, 'click', '#copy', () => {
    const txt = `Gabung Kru "${data.crew.name}" di Calculus Odyssey: buka ${location.origin}${location.pathname}#/kru lalu masukkan kode ${data.crew.code}`;
    navigator.clipboard?.writeText(txt).then(() => toast('Undangan disalin.'), () => toast(esc(txt), 8000));
  });
  on(root, 'click', '#claim', () => { app.handle(app.store.update((s) => grantXp(s, `crew:${data.crew.id}:${isoWeek()}`, 30, 'Target kru mingguan tercapai'))); draw(); });
  on(root, 'click', '#leave', async () => {
    if (!(await confirmBox('Keluar dari kru ini? Kamu bisa bergabung lagi dengan kodenya selama kru belum penuh.', 'Keluar'))) return;
    try { await leaveCrew(data.crew.id); data = null; app.store.update((s) => { s.crew = null; }, { touch: false }); draw(); } catch (x) { toast(esc(friendlyError(x))); }
  });
  // Sesi login dipulihkan secara asinkron: muat kru begitu akun siap (atau saat keluar).
  app.onCloud = () => {
    if (!root.isConnected) return;
    if (currentUser() && !data && !busy) load();
    else if (!currentUser() && data) { data = null; draw(); }
  };
  if (cloudEnabled() && currentUser()) load(); else draw();
  return () => { clearInterval(timer); app.onCloud = null; };
}
export { ROLES };
