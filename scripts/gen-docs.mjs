// Menghasilkan docs/curriculum-matrix.md dan ilustrasi SVG mandiri di docs/art dari data aplikasi.
import { writeFileSync, mkdirSync } from 'node:fs';
import { ISLANDS, TOPICS, TOPIC, QUESTIONS, CATEGORIES } from '../src/data/bank.js';
import { LABS } from '../src/labs/index.js';
import { DAYS } from '../src/engine/campaign.js';
import { miuSVG, mapSVG } from '../src/ui/art.js';

mkdirSync('docs/art', { recursive: true });
let md = `# Matriks Kurikulum & Prasyarat\n\nDihasilkan otomatis oleh \`node scripts/gen-docs.mjs\` dari data aplikasi.\n\n`;
md += `> Cakupan diambil dari master prompt (deskripsi RPS & Diktat Kalkulus 1 ITS 2023) dan dicek silang dengan RPS publik ITS. Diktat 2023 tidak tersedia saat pembuatan; isi bab 5–6 diktat tidak diklaim. Semua penjelasan & soal ditulis baru.\n\n`;
md += `| Pulau | Topik | Subbab RPS | Prasyarat | Lab | Soal L1/L2/L3 | Kategori pola |\n|---|---|---|---|---|---|---|\n`;
for (const isl of ISLANDS) for (const tid of isl.topics) {
  const t = TOPIC[tid], qs = QUESTIONS.filter((q) => q.topic === tid);
  const lv = [1, 2, 3].map((l) => qs.filter((q) => q.level === l).length).join('/');
  const cats = [...new Set(qs.map((q) => q.cat))].sort().join(', ');
  md += `| ${isl.no}. ${isl.name} | ${t.name} | ${t.rps} | ${t.prereq.map((p) => TOPIC[p].name).join(', ') || '—'} | ${LABS.find((l) => l.id === t.lab)?.name || ''} | ${lv} | ${cats} |\n`;
}
md += `\n## Ringkasan bank soal\n\n- Soal dasar: **${QUESTIONS.length}** (boss multi-langkah: ${QUESTIONS.filter((q) => q.boss).length}); generator berparameter: **${QUESTIONS.filter((q) => q.gen).length}** (setiap generator diuji 30 benih).\n`;
md += `- Per level: ${[1, 2, 3].map((l) => `L${l} = ${QUESTIONS.filter((q) => q.level === l).length}`).join(', ')}.\n- Per kategori pola: ${Object.keys(CATEGORIES).map((c) => `${c} ${CATEGORIES[c]} = ${QUESTIONS.filter((q) => q.cat === c).length}`).join('; ')}.\n`;
const fm = {}; QUESTIONS.forEach((q) => (fm[q.fmt] = (fm[q.fmt] || 0) + 1));
md += `- Per format: ${Object.entries(fm).map(([k, v]) => `${k} = ${v}`).join(', ')}.\n\n## Kampanye 14 hari\n\n| Hari | Fokus | Topik |\n|---|---|---|\n`;
for (const d of DAYS) md += `| ${d.day} | ${d.title} | ${d.topics.map((t) => TOPIC[t].name).join(', ')} |\n`;
writeFileSync('docs/curriculum-matrix.md', md);
for (const mood of ['idle', 'happy', 'thinking', 'confused', 'encourage', 'celebrate']) writeFileSync(`docs/art/miu-${mood}.svg`, miuSVG(mood, mood === 'celebrate' ? ['coat', 'feather', 'medal'] : [], { id: mood }).replace('<svg ', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" '));
const fakeState = (id) => (['fondasi', 'fungsi'].includes(id) ? 'active' : id === 'limit' ? 'open' : 'locked');
writeFileSync('docs/art/map.svg', mapSVG(ISLANDS, fakeState, (id) => ({ fondasi: 80, fungsi: 35 }[id] || 0), 'limit'));
console.log('docs generated');
