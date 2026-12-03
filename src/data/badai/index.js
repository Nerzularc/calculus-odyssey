// Simulasi Badai: 100 soal sulit Limit & Turunan (bank latihan dari pengguna), masing-masing dengan animasi,
// langkah tebak-dulu, dan jawaban akhir yang dinilai otomatis. Kunci dihitung dan diverifikasi numerik (tests/badai.test.mjs).
import { PART1 } from './part1.js';
import { PART2 } from './part2.js';
import { PART3 } from './part3.js';

export const BADAI = [...PART1, ...PART2, ...PART3].sort((a, b) => a.n - b.n);
export const BADAI_BY_N = Object.fromEntries(BADAI.map((p) => [p.n, p]));

export const PARTS = [
  { id: 1, name: 'Konsep Dasar Limit & Bentuk Tak Tentu', range: [1, 20], icon: '🌊', blurb: 'Pemfaktoran, bentuk sekawan, limit sepihak, dan limit di tak hingga.' },
  { id: 2, name: 'Limit Trigonometri & Kekontinuan', range: [21, 36], icon: '🌀', blurb: 'Bentuk baku sin x / x, identitas, substitusi, dan fungsi sepotong-sepotong.' },
  { id: 3, name: 'Definisi Turunan & Keterdiferensialan', range: [37, 48], icon: '⚡', blurb: 'Turunan dari definisi limit, titik sudut, garis singgung, dan garis normal.' },
  { id: 4, name: 'Teknik Penurunan, Rantai & Implisit', range: [49, 76], icon: '⛓️', blurb: 'Aturan perkalian, hasil bagi, rantai berlapis, implisit, dan turunan tingkat tinggi.' },
  { id: 5, name: 'Aplikasi Turunan & Jembatan Antiturunan', range: [77, 100], icon: '🧭', blurb: 'Laju terkait, analisis grafik, optimasi, L\'Hôpital, dan masalah nilai awal.' },
];
export const partOf = (n) => PARTS.find((p) => n >= p.range[0] && n <= p.range[1]);
