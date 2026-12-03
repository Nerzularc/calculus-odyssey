// Perangkat bantu untuk menulis soal Simulasi Badai secara ringkas.
// Setiap langkah ditulis dengan pilihan benar di posisi pertama; urutan tampil diacak saat dirender.
export const T = String.raw;

/** Langkah tebak-dulu: pertanyaan, jawaban benar, pengecoh, alasan, dan (opsional) pekerjaan yang dibuka. */
export const S = (ask, ok, bad, why, work = null, fam = null) => ({ ask, choices: [ok, ...bad], ans: 0, why, work, fam });

export const NUM = (label, ans, extra = {}) => ({ label, fmt: 'num', ans, ...extra });
export const EXPR = (label, ans, dom = [-3, 3], vars = ['x'], extra = {}) => ({ label, fmt: 'expr', ans, dom, vars, ...extra });
export const LIST = (label, ans, extra = {}) => ({ label, fmt: 'list', ans, ...extra });
export const CHOICE = (label, ok, bad) => ({ label, fmt: 'mc', choices: [ok, ...bad], ans: 0 });

export const TECH = {
  factor: 'Faktorkan, lalu coret faktor yang sama',
  conj: 'Kalikan dengan bentuk sekawan',
  frac: 'Samakan penyebut pecahan bertingkat',
  highest: 'Bagi dengan pangkat tertinggi dari penyebut',
  trig: 'Pecah menjadi bentuk baku sin(kx)/x dan tan(kx)/x',
  ident: 'Ubah dulu dengan identitas trigonometri',
  shift: 'Substitusi variabel agar titiknya pindah ke 0',
  lhop: 'Aturan L\'Hôpital (turunkan pembilang dan penyebut)',
};
const techStep = (key, why, others) => S('Teknik yang paling tepat untuk bentuk ini adalah…', TECH[key], others.map((k) => TECH[k]), why);

export const formZero = (a) => S(
  T`Substitusi langsung $x=${a}$ menghasilkan bentuk…`,
  T`$\frac{0}{0}$, bentuk tak tentu`,
  [T`Sebuah bilangan real, jadi limitnya langsung ketemu`, T`$\frac{k}{0}$ dengan $k\ne 0$, jadi limitnya tak hingga`],
  'Pembilang dan penyebut sama-sama 0 di titik itu, jadi bentuknya harus diubah dulu sebelum disubstitusi.',
  null, 'zero-over-zero',
);
export const tech = techStep;
