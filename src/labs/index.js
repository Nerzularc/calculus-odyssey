import { sketchLab } from './sketch.js';
import { transformLab, unitCircleLab, limitLab, continuityLab, derivativeLab, analysisLab, riemannLab, betweenLab, arcLab, matrixLab } from './labs2d.js';
import { diskLab } from './disk3d.js';

export const LABS = [
  { id: 'disk', icon: '🥏', name: 'Metode Cakram 3D', desc: 'Putar daerah, iris cakram/cincin, dan saksikan jumlahnya menjadi integral volume.', mount: diskLab, flagship: true },
  { id: 'sketch', icon: '✏️', name: 'Sketsa Turunan', desc: 'Lihat grafik f, gambar sendiri f′ dengan menyeret titik, lalu periksa.', mount: sketchLab },
  { id: 'derivative', icon: '📐', name: 'Garis Potong → Singgung', desc: 'Geser h menuju 0 dan lihat laju rata-rata menjadi laju sesaat.', mount: derivativeLab },
  { id: 'analysis', icon: '⛰️', name: 'Analisis f, f′, f″', desc: 'Hubungkan tanda turunan dengan naik/turun, kecekungan, dan ekstrem.', mount: analysisLab },
  { id: 'riemann', icon: '🧱', name: 'Jumlah Riemann', desc: 'Kiri, kanan, tengah, trapesium: makin banyak persegi panjang, makin tepat.', mount: riemannLab },
  { id: 'between', icon: '🌗', name: 'Luas Antar Kurva', desc: 'Atas − bawah, titik potong, dan jebakan kurva yang bersilangan.', mount: betweenLab },
  { id: 'arc', icon: '🪢', name: 'Panjang Kurva', desc: 'Poligon ruas garis menuju integral panjang busur.', mount: arcLab },
  { id: 'limit', icon: '🌫️', name: 'Pendekatan Limit', desc: 'Dekati titik dari kiri dan kanan; kapan limit ada?', mount: limitLab },
  { id: 'continuity', icon: '🌉', name: 'Kekontinuan', desc: 'Buat lubang, loncatan, dan asimtot; periksa tiga syarat.', mount: continuityLab },
  { id: 'transform', icon: '🔀', name: 'Transformasi & Invers', desc: 'Geser, regangkan, cerminkan fungsi; lihat invers sebagai cermin y = x.', mount: transformLab },
  { id: 'unitcircle', icon: '🕰️', name: 'Lingkaran Satuan', desc: 'Sudut, sinus, cosinus, dan gelombang yang terbentang.', mount: unitCircleLab },
  { id: 'matrix', icon: '🔢', name: 'Transformasi Matriks', desc: 'Determinan sebagai faktor skala luas.', mount: matrixLab },
];
export const LAB = Object.fromEntries(LABS.map((l) => [l.id, l]));
