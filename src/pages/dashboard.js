import { miuEl } from '../ui/art.js';
import { esc, pct, masteryDots, fmtDate, on } from '../ui/dom.js';
import { levelFromXp, titleOf, streak, dailyQuests, claimQuest, overallStats, dueTopics, MASTERY, recentAccuracy } from '../engine/progress.js';
import { recommendations, weakTopics, nextTopicToLearn, islandProgress } from '../engine/world.js';
import { campaignDay, DAYS } from '../engine/campaign.js';
import { TOPIC, TOPICS, ISLANDS } from '../data/bank.js';
import { MIU, pickLine } from '../data/dialog.js';
import { dayKey } from '../engine/store.js';

export function render(root, { app }) {
  const draw = () => {
    const s = app.s;
    const L = levelFromXp(s.xp), st = streak(s), stats = overallStats(s);
    const quests = dailyQuests(s);
    const recs = recommendations(s);
    const weak = weakTopics(s, 4);
    const day = campaignDay(s);
    const nxt = nextTopicToLearn(s);
    const masteredPct = Math.round((TOPICS.filter((t) => (s.topics[t.id]?.level || 0) >= 3).length / TOPICS.length) * 100);
    const profPct = Math.round((TOPICS.filter((t) => (s.topics[t.id]?.level || 0) >= 2).length / TOPICS.length) * 100);
    const reviews = Object.entries(s.topics).filter(([, t]) => t.nextReview).sort((a, b) => a[1].nextReview - b[1].nextReview).slice(0, 5);
    const today = s.log[dayKey()] || { att: 0, ok: 0, ms: 0 };
    const name = s.profile.name ? `, Kapten ${esc(s.profile.name)}` : ', Kapten';
    root.innerHTML = `
    <div class="card" style="display:grid;grid-template-columns:auto 1fr auto;gap:20px;align-items:center;background:linear-gradient(120deg,rgba(27,154,170,.25),rgba(26,44,92,.7))">
      ${miuEl(dueTopics(s).length ? 'thinking' : 'idle', app.acc(), '').replace('class="miu', 'style="width:110px" class="miu')}
      <div><h1 style="margin:0">Ahoy${name}!</h1>
        <p class="muted" style="margin:4px 0 10px">${esc(pickLine(MIU.greet, new Date().getDate()))}</p>
        <div class="row"><span class="chip gold">Level ${L.level} · ${esc(titleOf(L.level))}</span><span class="chip teal">${s.xp} XP</span>${day ? `<span class="chip">📅 Kampanye hari ${day}/14</span>` : ''}</div>
        <div class="bar gold" style="margin-top:10px;max-width:420px" title="${L.into}/${L.need} XP menuju level berikutnya"><i style="width:${Math.round((L.into / L.need) * 100)}%"></i></div>
        <div class="small muted">${L.need - L.into} XP lagi menuju Level ${L.level + 1}</div></div>
      <div style="display:grid;gap:10px;min-width:240px">
        ${nxt ? `<a class="btn primary" href="#/learn/${nxt.id}">📜 Lanjut: ${esc(nxt.name)}</a>` : ''}
        <a class="btn teal" href="#/arena?mode=daily">⚔️ Latihan Harian</a>
        ${day ? `<a class="btn" href="#/campaign">📅 Misi Hari ${day}</a>` : `<a class="btn" href="#/campaign">📅 Mulai Kampanye 14 Hari</a>`}
      </div>
    </div>

    <div class="grid g4" style="margin-top:18px">
      <div class="card tile"><div class="ico">🔥</div><div><div class="big">${st.days}</div><div class="small muted">runtun hari${st.freezesUsed ? ` (${st.freezesUsed} hari jeda dimaafkan)` : ''}</div></div></div>
      <div class="card tile"><div class="ico">✅</div><div><div class="big">${stats.att}</div><div class="small muted">soal dikerjakan · ${today.att} hari ini</div></div></div>
      <div class="card tile"><div class="ico">🎯</div><div><div class="big">${pct(stats.accuracy)}</div><div class="small muted">akurasi keseluruhan</div></div></div>
      <div class="card tile"><div class="ring" style="--p:${profPct}"><span>${profPct}%</span></div><div><div class="small"><b>${profPct}%</b> topik Cakap</div><div class="small muted">${masteredPct}% Menguasai</div></div></div>
    </div>

    <div class="grid g2" style="margin-top:18px">
      <div class="card">
        <div class="spread"><h3>🎯 Misi harian</h3><span class="small muted">Target bisa diatur di Pengaturan</span></div>
        <div class="stack">${quests.map((q) => `<div><div class="spread"><span>${q.icon} <b>${q.kind}</b>: ${esc(q.text)}</span>
          ${q.done ? (q.claimed ? '<span class="chip teal">✔ Diklaim</span>' : `<button class="btn sm primary" data-claim="${q.id}">Klaim +20 XP</button>`) : `<span class="small muted">${q.progress}/${q.target}</span>`}</div>
          <div class="bar" style="margin-top:6px"><i style="width:${Math.round((q.progress / Math.max(1, q.target)) * 100)}%"></i></div></div>`).join('')}</div>
        ${day ? `<hr class="soft"><div class="spread"><span>📅 <b>Quest kampanye:</b> Hari ${day} · ${esc(DAYS[day - 1].title)}</span><a class="btn sm" href="#/campaign">Buka</a></div>` : ''}
      </div>
      <div class="card">
        <h3>🧭 Saran Kapiten Miu</h3>
        ${recs.length ? `<div class="stack">${recs.map((r) => `<a class="topic-row" href="${r.href}"><span>${r.kind === 'review' ? '🔁' : r.kind === 'prereq' ? '🧱' : r.kind === 'weak' ? '⚠️' : '➡️'} ${esc(r.text)}</span><span>›</span></a>`).join('')}</div>` : '<p class="muted">Kerjakan beberapa soal dulu, nanti aku bisa memberi saran yang tepat.</p>'}
      </div>
    </div>

    <div class="grid g3" style="margin-top:18px">
      <div class="card">
        <h3>🏆 Topik dikuasai</h3>
        ${TOPICS.filter((t) => (s.topics[t.id]?.level || 0) >= 2).slice(0, 8).map((t) => `<div class="spread small" style="padding:4px 0"><span>${esc(t.name)}</span>${masteryDots(s.topics[t.id].level)}</div>`).join('') || '<p class="muted small">Belum ada. Topik naik ke "Cakap" setelah ≥ 80% benar tanpa petunjuk pada beberapa jenis soal.</p>'}
      </div>
      <div class="card">
        <h3>⚠️ Konsep lemah</h3>
        ${weak.length ? weak.map((w) => `<a class="spread small topic-row" style="margin-bottom:6px" href="#/arena?mode=topic&topic=${w.id}"><span>${esc(TOPIC[w.id].name)}</span><span class="chip coral">${pct(w.acc)}</span></a>`).join('') : '<p class="muted small">Belum terdeteksi. Aku memantau akurasi 8 soal terakhir di setiap topik.</p>'}
        ${weak.length ? '<a class="btn sm" href="#/arena?mode=weak">Latihan Kelemahan</a>' : ''}
      </div>
      <div class="card">
        <h3>🔁 Review berjarak berikutnya</h3>
        ${reviews.length ? reviews.map(([id, t]) => `<div class="spread small" style="padding:4px 0"><span>${esc(TOPIC[id].name)}</span><span class="chip ${t.nextReview <= Date.now() ? 'coral' : ''}">${t.nextReview <= Date.now() ? 'Sekarang' : fmtDate(t.nextReview)}</span></div>`).join('') : '<p class="muted small">Review dijadwalkan otomatis (+1, +3, +7 hari) setelah topik mencapai level Cakap.</p>'}
      </div>
    </div>

    <div class="card" style="margin-top:18px">
      <div class="spread"><h3>🏝️ Kemajuan pulau</h3><a class="btn sm" href="#/map">Buka peta</a></div>
      <div class="grid g4">${ISLANDS.map((i) => { const p = islandProgress(s, i.id); return `<a href="#/map?island=${i.id}" style="text-decoration:none;color:inherit"><div class="small"><b>${i.no}. ${esc(i.name)}</b> ${p.boss ? '🏴' : ''}</div><div class="bar" style="margin-top:4px"><i style="width:${p.pct}%;background:${i.color}"></i></div><div class="small muted">${p.masteredPct}% topik dikuasai</div></a>`; }).join('')}</div>
    </div>`;
  };
  draw();
  on(root, 'click', '[data-claim]', (e, b) => { app.handle(app.store.update((s) => claimQuest(s, b.dataset.claim))); draw(); });
}
