// Modul EAS bersama Miu: indeks bab, paket, jadwal, dan lembar rumus.
// Sumber: "Modul Persiapan EAS Matematika 1" karya Athallah Wira Satya (Departemen Sistem Informasi ITS, Desember 2026).
// Penjelasan ditulis ulang dengan suara Kapiten Miu; soal, rumus, dan langkah hitung dipertahankan.
import { BAB0, BAB1 } from './bab01.js';
import { BAB2, BAB3 } from './bab23.js';
import { BAB4 } from './bab4.js';
import { BAB5 } from './bab5.js';
import { BAB6 } from './bab6.js';
export { PAKET, PAKET_INFO, JADWAL, RUMUS, CARA_BACA } from './paket.js';

export const BABS = [BAB0, BAB1, BAB2, BAB3, BAB4, BAB5, BAB6];
export const BAB_BY_NO = Object.fromEntries(BABS.map((b) => [b.no, b]));
export const SOURCE = { title: 'Modul Persiapan EAS Matematika 1', author: 'Athallah Wira Satya', org: 'Departemen Sistem Informasi ITS', date: 'Desember 2026' };

/** Semua contoh dalam satu bab (urut). */
export const contohOf = (bab) => bab.sections.flatMap((s) => s.body.filter((b) => b.t === 'contoh'));
/** Semua bagian latihan yang bisa dicentang: satu entri per bagian (atau per soal kalau tanpa bagian). */
export function latihanItems(bab) {
  const out = [];
  for (const L of bab.latihan) {
    if (L.parts?.length) L.parts.forEach((p, i) => out.push({ key: `${L.n}${'abcdefgh'[i]}`, n: L.n, star: L.star, part: p, idx: i, soal: L }));
    else out.push({ key: String(L.n), n: L.n, star: L.star, part: L, idx: -1, soal: L });
  }
  return out;
}
