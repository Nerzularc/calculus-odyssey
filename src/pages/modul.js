// Modul EAS bersama Miu: materi persiapan EAS Matematika 1 (turunan sampai SPL) dengan alur "tutup, coba, buka".
// Contoh dibuka baris demi baris setelah mahasiswa menulis versinya sendiri; latihan bernilai otomatis bila jawabannya
// berupa angka/ekspresi, selebihnya dicocokkan sendiri dengan kunci. Paket A/B/C memakai timer 100 menit.
import { BABS, BAB_BY_NO, PAKET, PAKET_INFO, JADWAL, RUMUS, CARA_BACA, SOURCE, contohOf, latihanItems } from '../data/modul/index.js';
import { miuEl } from '../ui/art.js';
import { rich } from '../math/tex.js';
import { esc, toast, on, confirmBox } from '../ui/dom.js';
import { grade } from '../engine/grade.js';
import { logDeepen } from '../engine/progress.js';
import { compile } from '../math/expr.js';
import { Plot } from '../ui/plot.js';

const STARS = ['dasar', '⋆ setara quiz', '⋆⋆ setara ETS/EAS'];
const LETTER = 'abcdefgh';
const MOD = (s) => s.modul || (s.modul = { contoh: {}, lat: {}, paket: {} });
const rec = (s) => s.modul || { contoh: {}, lat: {}, paket: {} };
let paketTimer = null;

export function render(view, { app, params }) {
  clearInterval(paketTimer); paketTimer = null;
  // Wadah baru per render: semua pendengar event ikut hilang saat pindah halaman.
  view.innerHTML = '';
  const root = document.createElement('div');
  view.append(root);
  const q = params.q;
  const stop = () => { clearInterval(paketTimer); paketTimer = null; };
  if (q.paket && PAKET.find((p) => p.id === q.paket)) paketPage(root, app, PAKET.find((p) => p.id === q.paket), q.mode);
  else if (q.rumus) rumusPage(root, app);
  else if (q.bab != null && BAB_BY_NO[Number(q.bab)]) babPage(root, app, BAB_BY_NO[Number(q.bab)], q.tab === 'latihan' ? 'latihan' : 'materi', q.star);
  else hub(root, app);
  return stop;
}

// ---------------- Statistik ----------------
function babStats(s, B) {
  const R = rec(s), cs = contohOf(B), items = latihanItems(B);
  const cDone = cs.filter((c) => R.contoh[c.no]?.done).length;
  const lDone = items.filter((it) => R.lat[`${B.no}:${it.key}`]?.ok).length;
  return { cDone, cTot: cs.length, lDone, lTot: items.length, pct: Math.round(((cDone + lDone) / Math.max(1, cs.length + items.length)) * 100) };
}
const mentor = (app, mood, html, cls = '') => `<div class="mentor ${cls}">${miuEl(mood, app.acc())}<div class="speech"><b>Kapiten Miu</b><div>${html}</div></div></div>`;

// ---------------- Hub ----------------
function hub(root, app) {
  const s = app.s, R = rec(s);
  const all = BABS.map((B) => babStats(s, B));
  const cDone = all.reduce((a, b) => a + b.cDone, 0), cTot = all.reduce((a, b) => a + b.cTot, 0);
  const lDone = all.reduce((a, b) => a + b.lDone, 0), lTot = all.reduce((a, b) => a + b.lTot, 0);
  const paketDone = PAKET.filter((P) => R.paket[P.id]?.best != null).length;
  const nextBab = BABS.find((B, i) => all[i].pct < 100);
  const dayDone = (D) => (D.bab.length ? D.bab.every((n) => babStats(s, BAB_BY_NO[n]).pct >= 60) : paketDone >= 2);
  const today = JADWAL.find((D) => !dayDone(D)) || JADWAL[JADWAL.length - 1];
  root.innerHTML = `<h1>📘 Modul EAS bersama Miu</h1>
    ${mentor(app, 'happy', `<p style="margin:4px 0 0">Ahoy! Ini peta persiapan EAS Matematika 1: turunan, aplikasi turunan, integral, luas dan volume benda putar, sampai matriks. Setiap contoh <b>ditutup dulu</b>. Tulis langkahmu di kertas, baru buka satu baris dan bandingkan. Begitu cara kapten belajar, bukan cuma menonton peta.</p>`)}
    <div class="grid g3" style="margin:14px 0">
      <div class="card tile"><div class="ico">🧭</div><div style="flex:1"><div class="big">${cDone}<span class="small muted"> / ${cTot}</span></div><div class="small muted">contoh sudah dibuka sendiri</div><div class="bar" style="margin-top:8px"><i style="width:${Math.round((cDone / cTot) * 100)}%"></i></div></div></div>
      <div class="card tile"><div class="ico">✍️</div><div style="flex:1"><div class="big">${lDone}<span class="small muted"> / ${lTot}</span></div><div class="small muted">bagian latihan benar</div><div class="bar" style="margin-top:8px"><i style="width:${Math.round((lDone / lTot) * 100)}%"></i></div></div></div>
      <div class="card tile"><div class="ico">⏱️</div><div><div class="big">${paketDone}<span class="small muted"> / 3</span></div><div class="small muted">paket simulasi EAS selesai</div></div></div>
    </div>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:16px">
      ${nextBab ? `<a class="btn primary" href="#/modul?bab=${nextBab.no}">⛵ Lanjut: Bab ${nextBab.no} · ${esc(nextBab.title)}</a>` : '<span class="chip gold">🏆 Semua bab tuntas</span>'}
      <a class="btn" href="#/modul?rumus=1">📜 Lembar rumus</a>
    </div>
    <section class="card parch"><div class="spread" style="flex-wrap:wrap;gap:8px"><h2 style="margin:0">🗓️ Jadwal belajar 5 hari</h2><span class="small muted">Kalau waktunya hanya 4 hari, gabungkan hari 1 dan 2, dan lewati soal ⋆⋆ di putaran pertama.</span></div>
      <div class="mx-days">${JADWAL.map((D) => `<div class="mx-day ${dayDone(D) ? 'done' : ''} ${D === today ? 'now' : ''}"><div class="mx-dn">${dayDone(D) ? '✓' : `Hari ${D.hari}`}</div><div><b>${esc(D.pelajari)}</b><div class="small muted">Kerjakan: ${esc(D.kerjakan)}</div>
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${D.bab.map((n) => `<a class="chip" href="#/modul?bab=${n}">${BAB_BY_NO[n].icon} Bab ${n}</a>`).join('') || PAKET.slice(1).map((P) => `<a class="chip" href="#/modul?paket=${P.id}">⏱️ Paket ${P.id}</a>`).join('')}</div></div></div>`).join('')}</div>
    </section>
    <div class="notice" style="margin:16px 0">🔒 <b>Cara membaca contoh supaya benar-benar paham.</b> ${esc(CARA_BACA)}</div>
    <h2>📚 Bab</h2>
    <div class="mx-babs">${BABS.map((B, i) => { const st = all[i]; return `<a class="card mx-bab ${st.pct >= 100 ? 'done' : ''}" href="#/modul?bab=${B.no}">
        <div class="mx-bi">${B.icon}</div><div style="flex:1;min-width:0"><div class="small muted">Bab ${B.no}</div><h3 style="margin:2px 0 6px">${esc(B.title)}</h3>
        <div class="small muted">🧭 ${st.cDone}/${st.cTot} contoh · ✍️ ${st.lDone}/${st.lTot} latihan</div><div class="bar" style="margin-top:8px"><i style="width:${st.pct}%"></i></div></div></a>`; }).join('')}</div>
    <h2 style="margin-top:22px">⏱️ Paket simulasi EAS</h2>
    <p class="small muted" style="max-width:860px">${esc(PAKET_INFO.miu)}</p>
    <div class="grid g3">${PAKET.map((P) => { const r = R.paket[P.id]; return `<a class="card mx-paket" href="#/modul?paket=${P.id}"><div class="spread"><h3 style="margin:0">Paket ${P.id}</h3>${r?.best != null ? `<span class="chip gold">terbaik ${r.best}%</span>` : '<span class="chip">belum</span>'}</div>
      <div class="small muted" style="margin-top:6px">Tingkat: ${esc(P.level)}<br>Kapan: ${esc(P.when)}<br>5 soal beranak · 100 menit</div></a>`; }).join('')}</div>
    <p class="small muted" style="margin-top:18px">Sumber: "${esc(SOURCE.title)}" karya ${esc(SOURCE.author)} (${esc(SOURCE.org)}, ${esc(SOURCE.date)}). Penjelasan ditulis ulang dengan suara Kapiten Miu; soal, rumus, dan langkah hitung mengikuti modul. Kunci yang dinilai otomatis sudah dicek ulang secara numerik.</p>`;
}

// ---------------- Bab ----------------
function babPage(root, app, B, tab, starFilter) {
  const st = babStats(app.s, B);
  const prev = BAB_BY_NO[B.no - 1], next = BAB_BY_NO[B.no + 1];
  root.innerHTML = `<div class="spread" style="margin-bottom:10px;flex-wrap:wrap;gap:10px">
      <div><div class="small muted"><a href="#/modul">📘 Modul EAS</a> · Bab ${B.no}</div><h1 style="margin:2px 0">${B.icon} ${esc(B.title)}</h1>
      <div class="small muted">🧭 ${st.cDone}/${st.cTot} contoh · ✍️ ${st.lDone}/${st.lTot} latihan</div></div>
      <div class="row" style="gap:6px">${prev ? `<a class="btn sm" href="#/modul?bab=${prev.no}">‹ Bab ${prev.no}</a>` : ''}${next ? `<a class="btn sm" href="#/modul?bab=${next.no}">Bab ${next.no} ›</a>` : `<a class="btn sm" href="#/modul?paket=A">Paket A ›</a>`}</div>
    </div>
    <nav class="pill-tabs" style="margin-bottom:14px"><a href="#/modul?bab=${B.no}" class="${tab === 'materi' ? 'on' : ''}">🧭 Materi &amp; contoh</a><a href="#/modul?bab=${B.no}&tab=latihan" class="${tab === 'latihan' ? 'on' : ''}">✍️ Latihan ${B.no || ''}</a></nav>
    <div id="mxbody"></div>`;
  const body = root.querySelector('#mxbody');
  if (tab === 'latihan') return latihanView(body, app, B, starFilter);
  body.innerHTML = `${mentor(app, 'idle', `<p style="margin:4px 0 0">${esc(B.miu)}</p>`)}
    <div class="mx-toc">${B.sections.map((S) => `<a href="#mx-${S.no.replace('.', '-')}" data-jump="mx-${S.no.replace('.', '-')}">${S.no} ${rich(S.title)}</a>`).join('')}</div>
    ${B.sections.map((S) => `<section class="mx-sec" id="mx-${S.no.replace('.', '-')}"><h2>${esc(S.no)} ${rich(S.title)}</h2>${S.body.map((b, i) => blockHtml(b, `${S.no}-${i}`)).join('')}</section>`).join('')}
    <div class="card parch" style="margin-top:18px">${mentor(app, 'encourage', `<p style="margin:4px 0 0">Contohnya sudah kamu bongkar. Sekarang uji dirimu tanpa pegangan di latihan bab ini. Soal ⋆ setara quiz, ⋆⋆ setara ETS/EAS.</p>`)}
      <div class="row" style="justify-content:flex-end"><a class="btn primary" href="#/modul?bab=${B.no}&tab=latihan">✍️ Kerjakan Latihan ${B.no || ''}</a></div></div>`;
  body.querySelectorAll('.mx-contoh').forEach((el) => mountContoh(el, app, findContoh(B, el.dataset.no)));
  body.querySelectorAll('[data-plotfor]').forEach((el) => { el.innerHTML = plotSvg(findContoh(B, el.dataset.plotfor).plot); });
  on(body, 'click', '[data-jump]', (e, a) => { e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}
const findContoh = (B, no) => contohOf(B).find((c) => c.no === no);

function blockHtml(b) {
  if (b.t === 'p') return `<div class="mx-p">${rich(b.x)}</div>`;
  if (b.t === 'inti' || b.t === 'cepat' || b.t === 'awas') {
    const tag = { inti: '📌 Inti', cepat: '⚡ Cara cepat', awas: '⚠️ Hati-hati' }[b.t];
    return `<div class="mx-box ${b.t}"><div class="mx-bh"><span>${tag}</span>${b.h ? ` · ${rich(b.h)}` : ''}</div><div class="mx-bx">${rich(b.x)}</div></div>`;
  }
  if (b.t === 'contoh') return `<div class="card parch mx-contoh" data-no="${esc(b.no)}"></div>`;
  return '';
}

// Satu baris pembahasan: string (rumus blok / teks kaya) atau blok khusus (garis tanda, grafik).
function lineHtml(x, plot) {
  if (x && typeof x === 'object') {
    if (x.t === 'tanda') return tandaHtml(x);
    if (x.t === 'plot') return `<div class="mx-plot">${plotSvg(plot)}</div>`;
  }
  const s = String(x);
  return s.includes('$') ? `<div class="mx-lx">${rich(s)}</div>` : `<div class="mx-lx">${rich(`$$${s}$$`)}</div>`;
}
function tandaHtml(T) {
  const cols = T.s.map((sg, i) => `<div class="seg ${sg === '+' ? 'pos' : 'neg'}"><b>${sg === '+' ? '+' : '−'}</b><i class="ln"></i><em>${esc(T.lab?.[i] || '')}</em></div>${i < T.pts.length ? `<div class="tick"><b></b><i class="ln"><u></u></i><em>${esc(T.pts[i])}</em></div>` : ''}`).join('');
  return `<div class="mx-tanda" role="img" aria-label="Garis tanda ${esc(T.f)}: ${T.s.map((sg, i) => `${sg} ${T.lab?.[i] || ''}${i < T.pts.length ? `, titik ${T.pts[i]}` : ''}`).join(', ')}"><div class="fl">${esc(T.f)}</div><div class="tl">${cols}</div></div>`;
}
function plotSvg(P) {
  if (!P) return '';
  const p = new Plot({ xmin: P.x[0], xmax: P.x[1], ymin: P.y[0], ymax: P.y[1], width: 560, height: 300 });
  p.grid();
  const f = compile(P.f), F = (x) => { try { return f({ x }); } catch { return NaN; } };
  const G = P.g ? ((g) => (x) => g({ x }))(compile(P.g)) : null;
  if (P.fill) p.area(F, G || (() => 0), P.fill[0], P.fill[1]);
  for (const v of P.asym?.v || []) p.vline(v, { color: '#c0603f' });
  for (const h of P.asym?.h || []) p.hline(h, { color: '#c0603f' });
  if (P.asym?.line) { const L = compile(P.asym.line); p.fn((x) => L({ x }), { color: '#c0603f', width: 1.6, dash: '6 5' }); }
  p.fn(F, { color: '#1b6f8f' });
  if (G) p.fn(G, { color: '#ef7b62' });
  for (const [x, y, lbl] of P.pts || []) p.point(x, y, { label: lbl ? `${lbl} (${x}, ${y})` : '' });
  return p.svg('role="img" aria-label="Grafik"');
}

// ---------------- Contoh: tutup, coba, buka ----------------
function mountContoh(el, app, C) {
  const old = rec(app.s).contoh[C.no];
  let shown = old?.done ? C.lines.length : 0;
  const marks = old?.marks ? [...old.marks] : [];
  const save = (done, xp = true) => app.handle(app.store.update((s) => {
    const R = MOD(s), first = !R.contoh[C.no]?.done;
    R.contoh[C.no] = { done: done || !!R.contoh[C.no]?.done, marks: [...marks], at: Date.now() };
    if (done && first && xp) logDeepen(s, 'modul-contoh', { ok: true });
  }));
  const draw = () => {
    const done = shown >= C.lines.length;
    const same = marks.filter((m) => m === 1).length, diff = marks.findIndex((m) => m === -1);
    el.innerHTML = `${C.bahas ? '<h4 style="margin:4px 0 0">📖 Pembahasan</h4>' : `<div class="spread" style="gap:8px;flex-wrap:wrap"><h3 style="margin:0">🧭 Contoh ${esc(C.no)} <span class="small muted" style="font-weight:600">· ${rich(C.title)}</span></h3>${C.src ? `<span class="chip">${esc(C.src)}</span>` : ''}</div>
      <div class="qstatement" style="margin:10px 0">${rich(C.q)}</div>`}
      ${shown === 0 ? `<div class="mx-cover">✍️ <b>${C.bahas ? 'Pembahasan' : 'Penyelesaian'} masih tertutup.</b> ${C.bahas ? 'Lihat kertasmu, lalu buka satu baris untuk membandingkan.' : 'Tulis langkah pertamamu di kertas dulu, lalu buka satu baris untuk membandingkan.'}</div>` : ''}
      <ol class="mx-lines">${C.lines.slice(0, shown).map(([x, note], i) => `<li class="mx-line ${marks[i] === 1 ? 'same' : marks[i] === -1 ? 'diff' : ''}">
        <div class="mx-ln">${i + 1}</div><div class="mx-lc">${lineHtml(x, C.plot)}${note ? `<div class="why">${rich(note)}</div>` : ''}</div>
        <div class="mx-cmp" role="group" aria-label="Bandingkan baris ${i + 1}"><button class="btn sm ${marks[i] === 1 ? 'teal' : 'ghost'}" data-mk="${i}" data-v="1" title="Tulisanku sama">✓ sama</button><button class="btn sm ${marks[i] === -1 ? 'coral' : 'ghost'}" data-mk="${i}" data-v="-1" title="Tulisanku berbeda">✗ beda</button></div></li>`).join('')}
        ${!done ? `<li class="mx-line hidden"><div class="mx-ln">${shown + 1}</div><div class="mx-lc muted">Baris ${shown + 1} dari ${C.lines.length} masih tertutup. Tulis versimu dulu.</div></li>` : ''}</ol>
      ${done && C.ans ? `<div class="mx-ans"><b>Jadi,</b> ${rich(C.ans)}</div>` : ''}
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${!done ? `<button class="btn teal" data-act="next">${shown ? 'Buka baris berikutnya ▾' : 'Sudah kutulis, buka baris 1 ▾'}</button><button class="btn ghost" data-act="all">Tampilkan semua</button>` : `<button class="btn ghost sm" data-act="reset">↺ Tutup lagi, latih ulang</button>`}</div>
      ${done ? `<div class="mx-sum">${marks.some((m) => m) ? (diff >= 0 ? `🐱 Kamu sama di ${same} baris. Belokan pertama di <b>baris ${diff + 1}</b>: baca catatan abu-abunya lagi, lalu tutup dan coba ulang besok.` : `🐱 Semua baris yang kamu tandai sama. Mantap, kru! Coba versi tanpa contoh di Latihan.`) : '🐱 Tandai ✓ atau ✗ di tiap baris supaya Miu tahu di mana kamu tergelincir.'}</div>` : ''}`;
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'next') { shown++; if (shown >= C.lines.length) save(true); }
    else if (b.dataset.act === 'all') { shown = C.lines.length; save(true, false); }
    else if (b.dataset.act === 'reset') { shown = 0; marks.length = 0; }
    else if (b.dataset.mk != null) { const i = Number(b.dataset.mk), v = Number(b.dataset.v); marks[i] = marks[i] === v ? 0 : v; save(shown >= C.lines.length); }
    else return;
    draw();
  });
  draw();
}

// ---------------- Latihan ----------------
function latihanView(body, app, B, starFilter) {
  const sf = starFilter == null || starFilter === '' ? null : Number(starFilter);
  const list = B.latihan.filter((L) => sf == null || L.star === sf);
  const st = babStats(app.s, B);
  body.innerHTML = `${mentor(app, 'thinking', `<p style="margin:4px 0 0">Kerjakan di kertas dulu. Bagian yang jawabannya angka atau rumus bisa kamu ketik untuk dinilai otomatis. Bagian lain: tulis jawabanmu, buka kuncinya, lalu tandai sendiri dengan jujur.</p>`)}
    <div class="spread" style="flex-wrap:wrap;gap:10px;margin:12px 0"><nav class="pill-tabs" aria-label="Tingkat"><a href="#/modul?bab=${B.no}&tab=latihan" class="${sf == null ? 'on' : ''}">Semua</a>${[0, 1, 2].filter((k) => B.latihan.some((L) => L.star === k)).map((k) => `<a href="#/modul?bab=${B.no}&tab=latihan&star=${k}" class="${sf === k ? 'on' : ''}">${STARS[k]}</a>`).join('')}</nav>
      <span class="chip">${st.lDone}/${st.lTot} benar</span></div>
    <div id="lats">${list.map((L) => `<div class="card mx-lat" data-n="${L.n}"><div class="spread" style="gap:8px"><h3 style="margin:0">Soal ${L.n} ${L.star ? `<span class="mx-star">${'⋆'.repeat(L.star)}</span>` : ''}</h3>${L.src ? `<span class="chip">${esc(L.src)}</span>` : ''}</div>
      <div class="qstatement" style="margin:8px 0">${rich(L.q)}</div>${L.parts?.length ? L.parts.map((p, i) => partHtml(app, B, `${L.n}${LETTER[i]}`, p, `(${LETTER[i]})`)).join('') : partHtml(app, B, String(L.n), L, '')}</div>`).join('')}</div>
    <div class="row" style="justify-content:space-between;margin-top:14px;flex-wrap:wrap;gap:8px"><a class="btn" href="#/modul?bab=${B.no}">‹ Kembali ke materi</a>${BAB_BY_NO[B.no + 1] ? `<a class="btn primary" href="#/modul?bab=${B.no + 1}">Bab ${B.no + 1} ›</a>` : '<a class="btn primary" href="#/modul?paket=A">⏱️ Paket A ›</a>'}</div>`;
  body.querySelectorAll('[data-plotkey]').forEach((el) => { const L = B.latihan.find((x) => String(x.n) === el.dataset.plotkey); el.innerHTML = plotSvg(L.plot); });
  wireParts(body, app, (key) => { const m = key.match(/^(\d+)([a-h]?)$/); const L = B.latihan.find((x) => x.n === Number(m[1])); return m[2] ? L.parts[LETTER.indexOf(m[2])] : L; }, (key) => `${B.no}:${key}`, B);
}

function partHtml(app, B, key, p, label) {
  const r = rec(app.s).lat[`${B.no}:${key}`];
  const state = r?.ok ? 'ok' : r ? 'tried' : '';
  return `<div class="mx-part ${state}" data-key="${key}">
    ${label ? `<div class="mx-pq"><b>${label}</b> ${rich(p.q)}</div>` : ''}
    ${p.g ? `<div class="row mx-in" style="gap:8px;flex-wrap:wrap"><input class="math-input" autocomplete="off" spellcheck="false" aria-label="Jawaban ${esc(label || 'soal')}" placeholder="${p.g.fmt === 'list' ? 'contoh: -3, 1' : p.g.fmt === 'expr' ? (p.g.constant ? 'contoh: x^3/3 + C' : 'contoh: 2x/(x+1)^2') : 'contoh: 3/2 atau 8pi/3'}"><button class="btn teal sm" data-act="cek">Cek</button></div>` : ''}
    <div class="mx-fb" aria-live="polite">${r?.ok ? '<span class="ok">✔ Sudah benar sebelumnya.</span>' : ''}</div>
    <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn ghost sm" data-act="kunci">🔑 Lihat kunci</button>${!p.g ? `<button class="btn ghost sm" data-act="self" data-v="1">✓ Jawabanku cocok</button><button class="btn ghost sm" data-act="self" data-v="0">✗ Belum cocok</button>` : ''}</div>
    <div class="mx-key" hidden>${rich(p.key)}${p.plot ? `<div class="mx-plot" data-plotkey="${key}"></div>` : ''}</div></div>`;
}

function wireParts(host, app, getPart, recKey, B) {
  const store = (key, ok, extra = {}) => app.handle(app.store.update((s) => {
    const R = MOD(s), k = recKey(key), prev = R.lat[k];
    R.lat[k] = { ok: ok || !!prev?.ok, tries: (prev?.tries || 0) + 1, at: Date.now(), ...extra };
    if (!prev?.ok) logDeepen(s, 'modul', { ok, topic: B ? `modul-b${B.no}` : 'modul-paket' });
  }));
  host.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.mx-part input.math-input')) { e.preventDefault(); e.target.closest('.mx-part').querySelector('[data-act=cek]')?.click(); } });
  host.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const box = b.closest('.mx-part'); if (!box) return;
    const key = box.dataset.key, p = getPart(key), fb = box.querySelector('.mx-fb');
    if (b.dataset.act === 'kunci') { const k = box.querySelector('.mx-key'); k.hidden = !k.hidden; b.textContent = k.hidden ? '🔑 Lihat kunci' : '🙈 Tutup kunci'; if (!k.hidden && p.plot) { const pe = k.querySelector('[data-plotkey]'); if (pe && !pe.innerHTML) pe.innerHTML = plotSvg(p.plot); } return; }
    if (b.dataset.act === 'self') { const ok = b.dataset.v === '1'; store(key, ok, { self: true }); box.classList.toggle('ok', ok); box.classList.toggle('tried', !ok); fb.innerHTML = ok ? '<span class="ok">✔ Dicatat cocok.</span>' : '<span class="no">Dicatat belum cocok. Baca kuncinya baris demi baris, lalu coba lagi besok.</span>'; return; }
    if (b.dataset.act === 'cek') {
      const v = box.querySelector('input').value.trim();
      const res = grade({ topic: 'modul', ...p.g }, v);
      if (res.empty || res.invalid) { fb.innerHTML = `<span class="no">${esc(res.msg || 'Jawaban belum bisa dibaca.')}</span>`; return; }
      store(key, res.correct);
      box.classList.toggle('ok', res.correct); box.classList.toggle('tried', !res.correct);
      fb.innerHTML = res.correct ? `<span class="ok">✔ Benar!${res.info ? ' ' + esc(res.info) : ''}</span>` : `<span class="no">✗ Belum tepat. ${esc(res.msg || 'Cek lagi langkahmu, atau buka kuncinya.')}</span>`;
      if (res.correct) toast('⚓ +4 XP · jawaban benar');
    }
  });
}

// ---------------- Paket simulasi ----------------
function paketPage(root, app, P, mode) {
  const R = rec(app.s), r = R.paket[P.id];
  const run = r?.run && !r.run.done ? r.run : null;
  if (mode === 'bahas' || (r?.run?.done && mode !== 'mulai')) return paketResult(root, app, P);
  if (!run && mode !== 'mulai') {
    root.innerHTML = `<div class="small muted"><a href="#/modul">📘 Modul EAS</a> · Paket simulasi</div><h1>⏱️ Paket ${P.id} <span class="small muted">· ${esc(P.level)}</span></h1>
      ${mentor(app, 'thinking', `<p style="margin:4px 0 0">${esc(PAKET_INFO.miu)}</p>`)}
      <div class="mx-box cepat" style="margin-top:14px"><div class="mx-bh"><span>⚡ Strategi 100 menit</span></div><div class="mx-bx">${rich(PAKET_INFO.strategi)}</div></div>
      <div class="card parch" style="margin-top:14px"><h3 style="margin-top:0">Aturan pelayaran</h3><ul class="small" style="margin:0;padding-left:20px;line-height:1.7">
        <li>Timer 100 menit berjalan terus, juga kalau halaman ditutup.</li><li>Kerjakan di kertas. Bagian yang meminta angka atau rumus bisa kamu ketik untuk dinilai otomatis.</li>
        <li>Setelah dikumpulkan, pembahasan dibuka baris demi baris, dan bagian uraian kamu nilai sendiri.</li></ul>
        ${r?.best != null ? `<p class="small">Skor terbaikmu: <b>${r.best}%</b>. <a href="#/modul?paket=${P.id}&mode=bahas">Lihat pembahasan terakhir</a></p>` : ''}
        <div class="row" style="justify-content:flex-end"><button class="btn primary" id="go">⛵ Mulai Paket ${P.id} (100 menit)</button></div></div>`;
    root.querySelector('#go').addEventListener('click', () => {
      app.handle(app.store.update((s) => { const RR = MOD(s); RR.paket[P.id] = { ...(RR.paket[P.id] || {}), run: { start: Date.now(), ans: {}, done: false } }; }));
      location.hash = `#/modul?paket=${P.id}&mode=jalan`;
    });
    return;
  }
  const cur = rec(app.s).paket[P.id]?.run || { start: Date.now(), ans: {} };
  const end = cur.start + PAKET_INFO.menit * 60000;
  root.innerHTML = `<div class="mx-timer card"><div><b>⏱️ Paket ${P.id}</b> <span class="small muted">· ${esc(P.level)}</span></div><div class="mx-clock" id="clk">--:--</div><button class="btn primary sm" id="submit">Kumpulkan</button></div>
    ${P.soal.map((S) => `<div class="card mx-lat"><h3 style="margin:0 0 6px">Nomor ${S.n}</h3>${S.q ? `<div class="qstatement">${rich(S.q)}</div>` : ''}
      ${S.parts.map((p, i) => `<div class="mx-part" data-key="${S.n}${LETTER[i]}"><div class="mx-pq"><b>(${LETTER[i]})</b> ${rich(p.q)}${p.src ? ` <span class="chip">${esc(p.src)}</span>` : ''}</div>
        ${p.g ? `<input class="math-input" autocomplete="off" spellcheck="false" aria-label="Jawaban ${S.n}${LETTER[i]}" value="${esc(cur.ans[`${S.n}${LETTER[i]}`] || '')}" placeholder="isi jawaban akhir (opsional)">` : '<div class="small muted">✍️ Uraian di kertas, dinilai sendiri setelah dikumpulkan.</div>'}</div>`).join('')}</div>`).join('')}
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="submit2">Kumpulkan dan lihat pembahasan</button></div>`;
  const clk = root.querySelector('#clk');
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    clk.textContent = `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}`;
    clk.classList.toggle('late', left < 5 * 60000);
    if (left <= 0) { clearInterval(paketTimer); toast('⏰ Waktu habis! Jawabanmu dikumpulkan.'); submit(); }
  };
  const saveAns = () => app.store.update((s) => { const run = MOD(s).paket[P.id]?.run; if (run) root.querySelectorAll('.mx-part input').forEach((inp) => { run.ans[inp.closest('.mx-part').dataset.key] = inp.value; }); });
  root.addEventListener('input', () => { clearTimeout(root._sv); root._sv = setTimeout(saveAns, 400); });
  const submit = () => {
    saveAns();
    app.handle(app.store.update((s) => {
      const RR = MOD(s), run = RR.paket[P.id].run;
      run.done = true; run.end = Date.now(); run.auto = {};
      for (const S of P.soal) S.parts.forEach((p, i) => { const k = `${S.n}${LETTER[i]}`; if (p.g) run.auto[k] = grade({ topic: 'modul', ...p.g }, run.ans[k] || '').correct; });
      run.self = {};
    }));
    clearInterval(paketTimer); paketTimer = null;
    location.hash = `#/modul?paket=${P.id}&mode=bahas`;
  };
  root.querySelector('#submit').addEventListener('click', async () => { if (await confirmBox('Kumpulkan sekarang? Timer berhenti dan pembahasan dibuka.', 'Kumpulkan')) submit(); });
  root.querySelector('#submit2').addEventListener('click', async () => { if (await confirmBox('Kumpulkan sekarang? Timer berhenti dan pembahasan dibuka.', 'Kumpulkan')) submit(); });
  tick(); paketTimer = setInterval(tick, 1000);
}

function paketScore(P, run) {
  let got = 0, tot = 0, pending = 0;
  for (const S of P.soal) S.parts.forEach((p, i) => { const k = `${S.n}${LETTER[i]}`; tot++; const v = p.g ? run.auto?.[k] : run.self?.[k]; if (v == null) pending++; else if (v) got++; });
  return { got, tot, pending, pct: Math.round((got / tot) * 100) };
}
function paketResult(root, app, P) {
  const run = rec(app.s).paket[P.id]?.run;
  if (!run?.done) { location.hash = `#/modul?paket=${P.id}`; return; }
  const draw = () => {
    const sc = paketScore(P, run), mins = Math.round(((run.end || Date.now()) - run.start) / 60000);
    root.innerHTML = `<div class="small muted"><a href="#/modul">📘 Modul EAS</a> · Paket ${P.id}</div><h1>⏱️ Pembahasan Paket ${P.id}</h1>
      ${mentor(app, sc.pending ? 'thinking' : sc.pct >= 70 ? 'celebrate' : 'encourage', `<h3 style="margin:2px 0">${sc.got}/${sc.tot} bagian benar${sc.pending ? ` · ${sc.pending} bagian uraian menunggu penilaianmu` : ` · ${sc.pct}%`}</h3><p style="margin:4px 0 0">Waktu: ${mins} menit. Buka pembahasan baris demi baris, bandingkan dengan kertasmu, lalu nilai bagian uraian dengan jujur. ${!sc.pending ? (sc.pct >= 70 ? 'Lautnya bisa kamu taklukkan!' : 'Catat nomor yang tergelincir, ulangi bab terkait, lalu coba paket berikutnya.') : ''}</p>`)}
      <div class="row" style="gap:8px;margin:12px 0;flex-wrap:wrap"><button class="btn ghost" id="again">↺ Ulangi Paket ${P.id}</button>${PAKET[PAKET.indexOf(P) + 1] ? `<a class="btn primary" href="#/modul?paket=${PAKET[PAKET.indexOf(P) + 1].id}">Paket ${PAKET[PAKET.indexOf(P) + 1].id} ›</a>` : '<a class="btn primary" href="#/modul">Kembali ke modul</a>'}</div>
      ${P.soal.map((S) => `<div class="card mx-lat"><h3 style="margin:0 0 6px">Nomor ${S.n}</h3>${S.q ? `<div class="qstatement">${rich(S.q)}</div>` : ''}
        ${S.parts.map((p, i) => { const k = `${S.n}${LETTER[i]}`, v = p.g ? run.auto?.[k] : run.self?.[k]; return `<div class="mx-part ${v === true ? 'ok' : v === false ? 'tried' : ''}" data-key="${k}"><div class="mx-pq"><b>(${LETTER[i]})</b> ${rich(p.q)}</div>
          ${p.g ? `<div class="small">Jawabanmu: <code>${esc(run.ans?.[k] || '(kosong)')}</code> ${v ? '<span class="ok">✔ benar</span>' : '<span class="no">✗ belum tepat</span>'}</div>` : `<div class="row" style="gap:6px;flex-wrap:wrap"><span class="small muted">Nilai sendiri:</span><button class="btn sm ${v === true ? 'teal' : 'ghost'}" data-self="${k}" data-v="1">✓ Benar</button><button class="btn sm ${v === false ? 'coral' : 'ghost'}" data-self="${k}" data-v="0">✗ Belum</button></div>`}
          <div class="mx-contoh mx-bahas card parch" data-bahas="${k}"></div></div>`; }).join('')}</div>`).join('')}`;
    P.soal.forEach((S) => S.parts.forEach((p, i) => {
      const k = `${S.n}${LETTER[i]}`;
      mountContoh(root.querySelector(`[data-bahas="${k}"]`), app, { no: `P${P.id}.${k}`, bahas: true, lines: p.bahas, plot: p.plot });
    }));
    root.querySelector('#again').addEventListener('click', async () => {
      if (!(await confirmBox(`Mulai ulang Paket ${P.id}? Timer 100 menit dimulai dari awal.`, 'Mulai ulang'))) return;
      app.handle(app.store.update((s) => { MOD(s).paket[P.id].run = { start: Date.now(), ans: {}, done: false }; }));
      location.hash = `#/modul?paket=${P.id}&mode=jalan`;
    });
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-self]'); if (!b) return;
    const k = b.dataset.self, v = b.dataset.v === '1';
    app.handle(app.store.update((s) => {
      const RR = MOD(s), rn = RR.paket[P.id].run; rn.self = rn.self || {}; rn.self[k] = v;
      const sc = paketScore(P, rn);
      if (!sc.pending) { RR.paket[P.id].best = Math.max(RR.paket[P.id].best ?? 0, sc.pct); RR.paket[P.id].last = { pct: sc.pct, at: Date.now() }; }
    }));
    Object.assign(run, rec(app.s).paket[P.id].run);
    const y = window.scrollY; draw(); window.scrollTo(0, y);
  });
  // skor terbaik untuk paket tanpa uraian tersisa
  const sc0 = paketScore(P, run);
  if (!sc0.pending && rec(app.s).paket[P.id].best == null) app.handle(app.store.update((s) => { MOD(s).paket[P.id].best = sc0.pct; }));
  draw();
}

// ---------------- Lembar rumus ----------------
function rumusPage(root, app) {
  root.innerHTML = `<div class="small muted"><a href="#/modul">📘 Modul EAS</a></div><h1>📜 Lembar rumus EAS</h1>
    ${mentor(app, 'happy', '<p style="margin:4px 0 0">Satu lembar untuk hari terakhir. Baca bagian terakhirnya dua kali: "kalau lihat bentuk ini, lakukan ini" adalah kompas tercepat saat soal terasa asing.</p>')}
    <div class="mx-rumus">${RUMUS.map((r) => `<div class="mx-box ${r.h.startsWith('Kalau') ? 'cepat' : 'inti'}"><div class="mx-bh"><span>${esc(r.h)}</span></div><div class="mx-bx">${rich(r.x)}</div></div>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn" onclick="window.print()">🖨️ Cetak</button><a class="btn primary" href="#/modul?paket=B">⏱️ Paket B</a></div>`;
}
