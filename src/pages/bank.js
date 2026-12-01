// Bank Soal Kontribusi: tulis soal sendiri (mahasiswa, asisten, dosen), lihat pratinjau langsung,
// validasi otomatis tanpa AI, lalu pakai di latihan atau bagikan sebagai berkas JSON.
import { TOPICS, TOPIC, LEVELS, CATEGORIES, registerCustom, QUESTION } from '../data/bank.js';
import { validateQuestion, normalizeCustom, AUTHOR_FORMATS, VERIFY_KINDS } from '../engine/validate.js';
import { mountQuestion } from '../ui/question.js';
import { practiceQuestion } from '../ui/practice.js';
import { esc, on, toast, confirmBox, modal } from '../ui/dom.js';
import { rich } from '../math/tex.js';

const BLANK = { fmt: 'num', level: 1, cat: 'C', topic: 'chain', hints: ['', '', ''], sol: [['', '']], wrong: [['', '']], choices: ['', '', '', ''], ans: '', verify: { k: 'none' } };
const SAMPLE = {
  topic: 'chain', level: 2, cat: 'C', fmt: 'expr', obj: 'Aturan rantai untuk pangkat fungsi linear.',
  q: 'Turunan dari $f(x)=(3x-1)^5$ adalah…', ans: '15(3x-1)^4',
  wrong: [['5(3x-1)^4', 'Turunan dalam (3) belum dikalikan.']],
  hints: ['Lapisan luar u⁵, lapisan dalam u = 3x − 1.', "d(u⁵)/du = 5u⁴ dan u′ = 3.", 'Kalikan keduanya.'],
  sol: [['$5(3x-1)^4\\cdot3$', 'Aturan rantai.'], ['$15(3x-1)^4$', 'Sederhanakan.']],
  verify: { k: 'deriv', f: '(3x-1)^5' },
};

export function render(root, { app }) {
  let draft = structuredClone(BLANK), editing = null;
  const saved = () => app.s.custom || [];
  const sync = () => registerCustom(saved().filter((c) => c.active && c.valid).map((c) => c.q));

  const list = () => {
    const items = saved();
    return items.length ? `<table class="tbl"><thead><tr><th>Soal</th><th>Topik</th><th>Status</th><th></th></tr></thead><tbody>${items.map((c, i) => `<tr>
      <td class="small">${rich(c.q.q)}${c.q.author ? `<br><span class="muted">oleh ${esc(c.q.author)}</span>` : ''}</td><td class="small">${esc(TOPIC[c.q.topic]?.name || c.q.topic)}</td>
      <td>${c.valid ? `<label class="small"><input type="checkbox" data-active="${i}" ${c.active ? 'checked' : ''}> aktif di latihan</label>` : '<span class="chip coral">tidak valid</span>'}</td>
      <td class="row"><button class="btn sm" data-try="${i}" ${c.valid ? '' : 'disabled'}>▶ Coba</button><button class="btn sm" data-edit="${i}">✎</button><button class="btn sm" data-del="${i}">🗑</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted small">Belum ada soal kontribusi. Tulis soal pertamamu di formulir atas, atau impor berkas JSON dari teman/asisten.</p>';
  };

  const form = () => {
    const d = draft;
    const fmtOpt = Object.entries(AUTHOR_FORMATS).map(([k, v]) => `<option value="${k}" ${d.fmt === k ? 'selected' : ''}>${v}</option>`).join('');
    return `<form id="qf" class="stack" autocomplete="off">
      <div class="grid g3">
        <label class="ctrl"><span class="small"><b>Topik</b></span><select class="input" name="topic">${TOPICS.map((t) => `<option value="${t.id}" ${d.topic === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
        <label class="ctrl"><span class="small"><b>Level</b></span><select class="input" name="level">${[1, 2, 3].map((l) => `<option value="${l}" ${+d.level === l ? 'selected' : ''}>${l} · ${LEVELS[l]}</option>`).join('')}</select></label>
        <label class="ctrl"><span class="small"><b>Format jawaban</b></span><select class="input" name="fmt">${fmtOpt}</select></label>
      </div>
      <label class="ctrl"><span class="small"><b>Pola soal</b></span><select class="input" name="cat">${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}" ${d.cat === k ? 'selected' : ''}>${k} · ${esc(v)}</option>`).join('')}</select></label>
      <label class="ctrl"><span class="small"><b>Pernyataan soal</b> <span class="muted">(matematika di antara $…$, misalnya $\\int_0^1 x^2\\,dx$)</span></span><textarea class="input" name="q" rows="3">${esc(d.q || '')}</textarea></label>
      <label class="ctrl"><span class="small"><b>Tujuan belajar</b> (apa yang diuji)</span><input class="input" name="obj" value="${esc(d.obj || '')}"></label>
      ${d.fmt === 'mc' ? `<div class="ctrl"><span class="small"><b>Pilihan</b> (centang kunci)</span>${d.choices.map((c, i) => `<label class="row"><input type="radio" name="ans" value="${i}" ${+d.ans === i ? 'checked' : ''}><input class="input" name="choice${i}" value="${esc(c)}" placeholder="Pilihan ${'ABCDEF'[i]}"></label>`).join('')}</div>`
        : `<label class="ctrl"><span class="small"><b>Kunci jawaban</b> <span class="muted">${d.fmt === 'list' ? '(pisahkan koma, misalnya -2, 3)' : d.fmt === 'expr' ? '(dalam x, misalnya 3x^2 - sin(x))' : '(bentuk eksak boleh: 8pi/3, sqrt(2))'}</span></span><input class="input mono" name="ans" value="${esc(Array.isArray(d.ans) ? d.ans.join(', ') : d.ans || '')}"></label>`}
      ${d.fmt === 'expr' ? `<div class="grid g3"><label class="ctrl"><span class="small">Domain uji x dari</span><input class="input" name="dom0" value="${esc(d.dom?.[0] ?? '')}" placeholder="-3"></label><label class="ctrl"><span class="small">sampai</span><input class="input" name="dom1" value="${esc(d.dom?.[1] ?? '')}" placeholder="3"></label><label class="row small" style="align-self:end"><input type="checkbox" name="constant" ${d.constant ? 'checked' : ''}> jawaban + C (integral tak tentu)</label></div>` : ''}
      <fieldset class="ctrl"><legend class="small"><b>Jawaban keliru yang umum + diagnosis</b></legend>${d.wrong.map((w, i) => `<div class="grid g2" style="margin-bottom:6px"><input class="input mono" name="w${i}" value="${esc(w[0] ?? '')}" placeholder="${d.fmt === 'mc' ? 'nomor pilihan (0 = A)' : 'jawaban keliru'}"><input class="input" name="wm${i}" value="${esc(w[1] ?? '')}" placeholder="pesan diagnosis"></div>`).join('')}<button type="button" class="btn sm" data-add="wrong">+ jawaban keliru</button></fieldset>
      <fieldset class="ctrl"><legend class="small"><b>3 petunjuk bertahap</b></legend>${['Konsep', 'Metode/rumus', 'Langkah berikutnya'].map((l, i) => `<input class="input" style="margin-bottom:6px" name="h${i}" value="${esc(d.hints[i] || '')}" placeholder="${l}">`).join('')}</fieldset>
      <fieldset class="ctrl"><legend class="small"><b>Pembahasan</b> (langkah + alasan)</legend>${d.sol.map((s, i) => `<div class="grid g2" style="margin-bottom:6px"><input class="input" name="s${i}" value="${esc(s[0] || '')}" placeholder="langkah, misalnya $u=3x-1$"><input class="input" name="sw${i}" value="${esc(s[1] || '')}" placeholder="mengapa"></div>`).join('')}<button type="button" class="btn sm" data-add="sol">+ langkah</button></fieldset>
      <fieldset class="ctrl"><legend class="small"><b>Verifikasi independen kunci</b> <span class="muted">(dihitung numerik, bukan dari kunci)</span></legend>
        <select class="input" name="vk" style="margin-bottom:6px">${Object.entries(VERIFY_KINDS).map(([k, v]) => `<option value="${k}" ${d.verify?.k === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <div class="grid g3"><input class="input mono" name="vf" value="${esc(d.verify?.f ?? d.verify?.e ?? '')}" placeholder="f(x) atau ekspresi angka"><input class="input" name="va" value="${esc(d.verify?.a ?? '')}" placeholder="a (batas/titik)"><input class="input" name="vb" value="${esc(d.verify?.b ?? '')}" placeholder="b (batas atas)"></div></fieldset>
      <label class="ctrl"><span class="small"><b>Nama penulis</b> (opsional, tampil saat dibagikan)</span><input class="input" name="author" value="${esc(d.author || '')}"></label>
      <div class="row"><button type="button" class="btn teal" id="check">🔍 Validasi & pratinjau</button><button type="button" class="btn primary" id="save">💾 ${editing != null ? 'Simpan perubahan' : 'Simpan ke bank saya'}</button><button type="button" class="btn" id="sample">Isi contoh</button><button type="button" class="btn" id="reset">Kosongkan</button></div>
    </form>`;
  };

  const read = () => {
    const f = root.querySelector('#qf');
    if (!f) return draft;
    const v = (n) => f.elements.namedItem(n)?.value ?? '';
    const d = { ...draft, topic: v('topic'), level: Number(v('level')), fmt: v('fmt'), cat: v('cat'), q: v('q'), obj: v('obj'), author: v('author') };
    if (d.fmt === 'mc') { d.choices = draft.choices.map((_, i) => v(`choice${i}`)); d.ans = Number(f.querySelector('input[name=ans]:checked')?.value || 0); }
    else d.ans = v('ans');
    if (d.fmt === 'expr') { d.dom = v('dom0') !== '' && v('dom1') !== '' ? [Number(v('dom0')), Number(v('dom1'))] : null; d.constant = !!f.elements.namedItem('constant')?.checked; }
    d.wrong = draft.wrong.map((_, i) => [v(`w${i}`), v(`wm${i}`)]);
    d.hints = [0, 1, 2].map((i) => v(`h${i}`));
    d.sol = draft.sol.map((_, i) => [v(`s${i}`), v(`sw${i}`)]);
    const k = v('vk');
    d.verify = k === 'eval' ? { k, e: v('vf') } : k === 'int' || k === 'roots' ? { k, f: v('vf'), a: v('va'), b: v('vb') } : k === 'lim' ? { k, f: v('vf'), a: v('va') } : k === 'none' ? { k } : { k, f: v('vf') };
    if (d.verify.k === 'deriv' || d.verify.k === 'anti') d.verify.dom = d.dom || undefined;
    return d;
  };

  const validate = () => {
    draft = read();
    const q = normalizeCustom({ ...draft, id: editing != null ? saved()[editing].q.id : 'c-pratinjau' });
    const res = validateQuestion(q, { custom: true });
    return { q, res };
  };

  const report = (res) => `<div class="feedback ${res.ok ? 'ok' : 'no'}" style="padding:10px 12px"><b>${res.ok ? '✔ Lolos validasi otomatis' : '✘ Belum lolos validasi'}</b>
    ${res.errors.length ? `<ul>${res.errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
    ${res.warnings.length ? `<div class="small" style="margin-top:6px"><b>Saran:</b><ul>${res.warnings.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}</div>`;

  const draw = () => {
    root.innerHTML = `<h1>✍️ Bank Soal Kontribusi</h1>
      <p class="muted">Tulis soal latihanmu sendiri. Setiap soal diperiksa otomatis: kunci terbaca dan diterima penilai, jawaban keliru benar-benar keliru, matematika terender, tidak duplikat, dan (bila dipilih) kunci dicocokkan dengan perhitungan numerik independen. Soal kontribusi hanya muncul di latihan, tidak di ujian simulasi.</p>
      <div class="grid g2" style="align-items:start">
        <div class="card">${form()}</div>
        <div class="card" style="position:sticky;top:76px"><h3 style="margin-top:0">Hasil validasi & pratinjau</h3><div id="report" class="small muted">Tekan “Validasi & pratinjau”.</div><div id="preview" style="margin-top:10px"></div></div>
      </div>
      <div class="card" style="margin-top:18px"><div class="spread"><h3 style="margin:0">Bank saya (${saved().length})</h3><div class="row"><button class="btn sm teal" id="export" ${saved().length ? '' : 'disabled'}>⬇️ Ekspor JSON</button><label class="btn sm">⬆️ Impor JSON<input type="file" id="import" accept="application/json,.json" hidden></label></div></div><div style="margin-top:10px">${list()}</div></div>`;
  };

  on(root, 'change', 'select[name=fmt]', () => { draft = read(); if (draft.fmt === 'mc' && !Array.isArray(draft.choices)) draft.choices = ['', '', '', '']; draft.ans = draft.fmt === 'mc' ? 0 : ''; draw(); });
  on(root, 'click', '[data-add]', (e, b) => { draft = read(); if (b.dataset.add === 'wrong') draft.wrong.push(['', '']); else draft.sol.push(['', '']); draw(); });
  on(root, 'click', '#sample', () => { draft = { ...structuredClone(BLANK), ...structuredClone(SAMPLE) }; editing = null; draw(); });
  on(root, 'click', '#reset', () => { draft = structuredClone(BLANK); editing = null; draw(); });
  on(root, 'click', '#check', () => {
    const { q, res } = validate();
    root.querySelector('#report').innerHTML = report(res);
    const pv = root.querySelector('#preview');
    if (res.ok) mountQuestion(pv, { ...q, baseId: q.id }, { mode: 'practice', acc: app.acc() });
    else pv.innerHTML = '';
  });
  on(root, 'click', '#save', () => {
    const { q, res } = validate();
    if (!res.ok) { root.querySelector('#report').innerHTML = report(res); toast('Perbaiki galat validasi dulu.'); return; }
    if (q.id === 'c-pratinjau') q.id = normalizeCustom({ ...draft }).id;
    app.store.update((s) => {
      s.custom = s.custom || [];
      const entry = { q, valid: true, active: true, at: Date.now() };
      if (editing != null) s.custom[editing] = { ...s.custom[editing], ...entry }; else s.custom.unshift(entry);
    });
    sync();
    toast('Soal tersimpan dan aktif di latihan.');
    draft = structuredClone(BLANK); editing = null; draw();
  });
  on(root, 'change', '[data-active]', (e, t) => { app.store.update((s) => { s.custom[Number(t.dataset.active)].active = t.checked; }); sync(); });
  on(root, 'click', '[data-del]', async (e, b) => { if (!(await confirmBox('Hapus soal ini dari bank kamu?', 'Hapus'))) return; app.store.update((s) => { s.custom.splice(Number(b.dataset.del), 1); }); sync(); draw(); });
  on(root, 'click', '[data-edit]', (e, b) => {
    editing = Number(b.dataset.edit);
    const q = saved()[editing].q;
    draft = { ...structuredClone(BLANK), ...structuredClone(q), ans: Array.isArray(q.ans) ? q.ans.join(', ') : q.ans, wrong: q.wrong?.length ? q.wrong.map((w) => [String(w[0]), w[1]]) : [['', '']], choices: q.choices || ['', '', '', ''], verify: q.verify || { k: 'none' } };
    draw(); root.querySelector('#qf')?.scrollIntoView({ behavior: 'smooth' });
  });
  on(root, 'click', '[data-try]', (e, b) => {
    const q = QUESTION[saved()[Number(b.dataset.try)].q.id];
    if (!q) { toast('Aktifkan soal dulu.'); return; }
    const m = modal('<div id="trybox"></div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-close>Tutup</button></div>');
    practiceQuestion(m.el.querySelector('#trybox'), { ...q, baseId: q.id }, { app, record: false, onNext: () => m.close() });
  });
  on(root, 'click', '#export', () => {
    const data = { format: 'calculus-odyssey-bank', version: 1, exported: new Date().toISOString(), questions: saved().map((c) => c.q) };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })); a.download = 'bank-soal-kontribusi.json'; a.click();
  });
  on(root, 'change', '#import', async (e, t) => {
    const file = t.files?.[0]; if (!file) return;
    let data;
    try { data = JSON.parse(await file.text()); } catch (err) { toast('Berkas bukan JSON yang valid.'); return; }
    const arr = Array.isArray(data) ? data : data?.questions;
    if (!Array.isArray(arr)) { toast('Format tidak dikenali: butuh daftar "questions".'); return; }
    let ok = 0; const bad = [];
    app.store.update((s) => {
      s.custom = s.custom || [];
      for (const raw of arr.slice(0, 500)) {
        const q = normalizeCustom(raw || {});
        if (s.custom.some((c) => c.q.id === q.id)) q.id = normalizeCustom({ ...raw, id: undefined }).id;
        const res = validateQuestion(q, { custom: true });
        if (res.ok) { s.custom.push({ q, valid: true, active: false, at: Date.now() }); ok++; } else bad.push(`${String(raw?.q || '(tanpa teks)').slice(0, 40)}: ${res.errors[0]}`);
      }
    });
    sync(); draw();
    modal(`<h3>Impor selesai</h3><p>${ok} soal lolos validasi dan ditambahkan (belum aktif; centang “aktif” untuk memakainya). ${bad.length} soal ditolak.</p>${bad.length ? `<ul class="small">${bad.slice(0, 20).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="row" style="justify-content:flex-end"><button class="btn primary" data-close>OK</button></div>`);
  });
  draw();
}
