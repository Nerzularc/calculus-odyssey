// Progres & Analitik: akurasi per topik, tren, waktu, distribusi kesulitan, penguasaan, kelemahan, kesiapan.
import { TOPICS, TOPIC, ISLANDS, ISLAND } from '../data/bank.js';
import { MASTERY, recentAccuracy, ACHIEVEMENTS, studyDays } from '../engine/progress.js';
import { EXAM_MODES, examConfig, readiness } from '../engine/exam.js';
import { dayKey, DAY_MS } from '../engine/store.js';
import { esc, pct } from '../ui/dom.js';

function bars(rows, { max = 1, fmtV = (v) => pct(v), color = '#2ec4b6', w = 640 } = {}) {
  const rh = 26, H = rows.length * rh + 10, lw = 210;
  return `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="Diagram batang">${rows.map((r, i) => {
    const y = 6 + i * rh, bw = r.v == null ? 0 : ((w - lw - 70) * r.v) / max;
    return `<text x="${lw - 8}" y="${y + 16}" text-anchor="end" font-size="12" fill="#a9b6d6">${esc(r.label)}</text>
      <rect x="${lw}" y="${y + 4}" width="${w - lw - 70}" height="14" rx="7" fill="rgba(255,255,255,.07)"/>
      <rect x="${lw}" y="${y + 4}" width="${bw}" height="14" rx="7" fill="${r.color || color}"/>
      <text x="${w - 62}" y="${y + 16}" font-size="12" font-weight="700" fill="#e8eefc">${r.v == null ? '—' : fmtV(r.v)}</text>`;
  }).join('')}</svg>`;
}

function line(points, { w = 640, h = 220, color = '#e9b44c', label = '' } = {}) {
  const pad = 32, n = points.length;
  const sx = (i) => pad + ((w - 2 * pad) * i) / Math.max(1, n - 1), sy = (v) => h - pad - (h - 2 * pad) * v;
  const d = points.map((p, i) => (p.v == null ? null : `${sx(i)},${sy(p.v)}`)).filter(Boolean);
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
    ${[0, 0.5, 1].map((v) => `<line x1="${pad}" x2="${w - pad}" y1="${sy(v)}" y2="${sy(v)}" stroke="rgba(255,255,255,.08)"/><text x="${pad - 6}" y="${sy(v) + 4}" font-size="10" text-anchor="end" fill="#a9b6d6">${v * 100}%</text>`).join('')}
    ${d.length > 1 ? `<polyline points="${d.join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>` : ''}
    ${points.map((p, i) => (p.v == null ? '' : `<circle cx="${sx(i)}" cy="${sy(p.v)}" r="4" fill="${color}"><title>${p.label}: ${pct(p.v)} (${p.n} soal)</title></circle>`)).join('')}
    ${points.map((p, i) => (i % 2 === 0 ? `<text x="${sx(i)}" y="${h - 8}" font-size="10" text-anchor="middle" fill="#a9b6d6">${p.label}</text>` : '')).join('')}</svg>`;
}

export function render(root, { app }) {
  const s = app.s;
  const days = Array.from({ length: 14 }, (_, i) => { const t = Date.now() - (13 - i) * DAY_MS; const k = dayKey(t); const l = s.log[k]; return { label: new Date(t).getDate() + '/' + (new Date(t).getMonth() + 1), v: l && l.att ? l.ok / l.att : null, n: l?.att || 0, ms: l?.ms || 0 }; });
  const levelCounts = [0, 1, 2, 3].map((L) => TOPICS.filter((t) => (s.topics[t.id]?.level || 0) === L).length);
  const diff = { 1: 0, 2: 0, 3: 0 }, diffOk = { 1: 0, 2: 0, 3: 0 };
  Object.values(s.topics).forEach((t) => t.hist.forEach((h) => { diff[h.lvl] = (diff[h.lvl] || 0) + 1; if (h.ok) diffOk[h.lvl] = (diffOk[h.lvl] || 0) + 1; }));
  const weak = TOPICS.map((t) => ({ t, acc: recentAccuracy(s.topics[t.id]), n: s.topics[t.id]?.hist.length || 0, lv: s.topics[t.id]?.level || 0 })).filter((x) => x.n >= 2).sort((a, b) => a.acc - b.acc).slice(0, 8);
  const totalMin = Math.round(Object.values(s.log).reduce((a, l) => a + (l.ms || 0), 0) / 60000);
  const maxMs = Math.max(1, ...days.map((d) => d.ms));
  root.innerHTML = `<h1>📈 Progres & Analitik</h1>
    <p class="muted">Semua angka dihitung dari aktivitasmu yang sebenarnya. "Persentase topik dikuasai" memakai kriteria terukur, bukan jumlah pelajaran yang dibuka.</p>
    <div class="grid g4">
      <div class="card tile"><div class="ico">🧭</div><div><div class="big">${Math.round(((levelCounts[2] + levelCounts[3]) / TOPICS.length) * 100)}%</div><div class="small muted">topik Cakap atau lebih</div></div></div>
      <div class="card tile"><div class="ico">👑</div><div><div class="big">${Math.round((levelCounts[3] / TOPICS.length) * 100)}%</div><div class="small muted">topik Menguasai</div></div></div>
      <div class="card tile"><div class="ico">⏱️</div><div><div class="big">${totalMin}</div><div class="small muted">menit belajar aktif</div></div></div>
      <div class="card tile"><div class="ico">📅</div><div><div class="big">${studyDays(s).length}</div><div class="small muted">hari belajar</div></div></div>
    </div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card chart"><h3>Tren akurasi 14 hari</h3>${line(days, { label: 'Tren akurasi harian' })}<p class="small muted">Akurasi harian (benar/dikerjakan). Titik kosong berarti tidak ada latihan di hari itu.</p></div>
      <div class="card chart"><h3>Waktu belajar per hari</h3><svg viewBox="0 0 640 200">${days.map((d, i) => { const bh = (150 * d.ms) / maxMs; return `<rect x="${30 + i * 43}" y="${170 - bh}" width="30" height="${bh}" rx="6" fill="#2ec4b6"><title>${d.label}: ${Math.round(d.ms / 60000)} menit</title></rect><text x="${45 + i * 43}" y="190" font-size="10" text-anchor="middle" fill="#a9b6d6">${d.label}</text>`; }).join('')}</svg><p class="small muted">Waktu dihitung hanya saat kamu aktif di halaman (tanpa menghitung tab yang ditinggal).</p></div>
    </div>
    <div class="card chart" style="margin-top:18px"><h3>Akurasi per topik (8 soal terakhir)</h3>
      ${ISLANDS.map((isl) => `<h4 class="small" style="margin:12px 0 4px;color:${isl.color}">${isl.no}. ${esc(isl.name)}</h4>${bars(isl.topics.map((t) => ({ label: TOPIC[t].name, v: recentAccuracy(s.topics[t]), color: isl.color })))}`).join('')}</div>
    <div class="grid g3" style="margin-top:18px">
      <div class="card chart"><h3>Progresi penguasaan</h3>${bars(MASTERY.map((m, L) => ({ label: m, v: levelCounts[L] })), { max: TOPICS.length, fmtV: (v) => `${v} topik`, w: 420 })}
        <p class="small muted">Cakap = ≥80% benar tanpa petunjuk pada ≥5 soal terbaru dengan ≥2 jenis soal. Menguasai = Cakap + lulus 2 review berjarak (hari +1 dan +3).</p></div>
      <div class="card chart"><h3>Distribusi tingkat kesulitan</h3>${bars([1, 2, 3].map((L) => ({ label: `Level ${L} (${diff[L] || 0} soal)`, v: diff[L] ? diffOk[L] / diff[L] : null, color: ['#5cc98a', '#e9b44c', '#ef7b62'][L - 1] })), { w: 420 })}<p class="small muted">Panjang batang = akurasi pada level tersebut.</p></div>
      <div class="card"><h3>Peringkat kelemahan</h3>${weak.length ? `<table class="tbl"><tr><th>Topik</th><th>Akurasi</th><th></th></tr>${weak.map((w) => `<tr><td>${esc(w.t.name)}</td><td>${pct(w.acc)}</td><td><a class="btn sm" href="#/arena?mode=topic&topic=${w.t.id}">Latih</a></td></tr>`).join('')}</table>` : '<p class="muted small">Butuh minimal 2 soal per topik untuk menilai.</p>'}</div>
    </div>
    <div class="card" style="margin-top:18px"><h3>🎯 Penilaian kesiapan (berbasis bukti)</h3><p class="small muted">Gabungan penguasaan topik (bobot terbesar), akurasi terbaru, dan hasil simulasi ujian bila ada. Ini estimasi kesiapan, <b>bukan</b> prediksi nilai.</p>
      <div class="grid g3">${Object.keys(EXAM_MODES).map((k) => { const c = examConfig(s, k), r = readiness(s, c.islands); return `<div><div class="spread"><b>${esc(c.label)}</b><span class="chip ${r.pct >= 70 ? 'teal' : r.pct >= 50 ? 'gold' : 'coral'}">${r.pct}% · ${esc(r.band)}</span></div><div class="bar" style="margin:6px 0"><i style="width:${r.pct}%"></i></div><div class="small muted">Bukti: ${r.evidence} jawaban terbaru · topik terlemah: ${r.weakest.map((t) => esc(TOPIC[t].name)).join(', ')}${r.caution ? `<br>⚠ ${esc(r.caution)}` : ''}</div></div>`; }).join('')}</div></div>
    <div class="card" style="margin-top:18px"><h3>🏅 Pencapaian</h3><div class="badge-grid">${ACHIEVEMENTS.map((a) => `<div class="badge ${s.achievements[a.id] ? '' : 'off'}"><div class="bi">${a.icon}</div><b class="small">${esc(a.name)}</b><div class="small muted">${esc(a.desc)}</div></div>`).join('')}</div></div>`;
}
