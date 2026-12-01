// Katalog miskonsepsi. Label langkah (`tag`) dari soal uraian dan pola diagnosis umum dari
// penilai dipetakan ke "keluarga" miskonsepsi yang dilacak dan diulang secara berjarak.
// topics: topik latihan sasaran (null = lintas topik; dipakai topik tempat kesalahan muncul).

export const MISC = {
  sign: { name: 'Tanda minus hilang atau terbalik', topics: null, fix: 'Tulis setiap tanda minus secara eksplisit dan beri kurung saat substitusi bilangan negatif. Cek tanda hasil dengan estimasi kasar.' },
  'pi-factor': { name: 'Faktor π terlupa', topics: null, fix: 'Volume cakram/cincin dan luas permukaan selalu membawa π (atau 2π). Tulis rumus lengkap sebelum menghitung.' },
  'factor-2': { name: 'Meleset faktor 2', topics: null, fix: 'Sumber umum: du = 2x dx (perlu ½), turunan dalam aturan rantai, atau rumus luas segitiga ½·a·t.' },
  'coef-factor': { name: 'Koefisien pengali salah', topics: null, fix: 'Bentuk sudah benar tetapi koefisien meleset: periksa turunan lapisan dalam, pangkat yang diturunkan, dan faktor substitusi.' },
  'diameter-radius': { name: 'Diameter dipakai sebagai jari-jari', topics: ['disk', 'surface'], fix: 'Jari-jari benda putar adalah jarak kurva ke sumbu putar, bukan lebar daerah dari ujung ke ujung.' },
  reciprocal: { name: 'Pembilang dan penyebut tertukar', topics: null, fix: 'Gradien = Δy/Δx; kebalikan negatif hanya untuk garis tegak lurus. Tulis rumusnya dulu, baru substitusi.' },
  'square-root': { name: 'Lupa mengkuadratkan atau mengakarkan', topics: null, fix: 'Volume memakai R², panjang busur memakai akar. Tandai di mana kuadrat dan akar muncul pada rumus.' },
  decimal: { name: 'Pembulatan desimal terlalu dini', topics: null, fix: 'Simpan bentuk eksak (pecahan, √, π) sampai langkah terakhir.' },
  'constant-term': { name: 'Suku konstanta keliru', topics: null, fix: 'Bandingkan nilai jawabanmu di satu titik (misalnya x = 0) dengan nilai yang diharapkan.' },
  'plus-c': { name: 'Konstanta integrasi dan syarat awal', topics: ['antider', 'subst'], fix: 'Integral tak tentu selalu + C. Jika ada syarat awal, tentukan C segera setelah tiap integrasi.' },
  'ineq-multiply': { name: 'Mengalikan pertidaksamaan tanpa tahu tandanya', topics: ['real', 'abs'], fix: 'Jangan kalikan silang dengan bentuk yang tandanya belum diketahui. Pindahkan semua ke satu ruas, samakan penyebut, lalu uji tanda di garis bilangan.' },
  'domain-exclude': { name: 'Lupa syarat domain atau nilai yang ditolak', topics: ['real', 'func', 'inverse', 'explog'], fix: 'Daftar syarat di awal: penyebut ≠ 0, isi akar ≥ 0, isi logaritma > 0, dan 2ˣ > 0.' },
  'composition-order': { name: 'Urutan komposisi atau invers tertukar', topics: ['func', 'inverse'], fix: '(f∘g)(x) = f(g(x)): kerjakan dari dalam. Invers: tukar x dan y, lalu selesaikan y.' },
  'line-slope': { name: 'Gradien dan persamaan garis', topics: ['line', 'tangent'], fix: 'Ubah ke y = mx + c untuk membaca gradien; tegak lurus berarti m₁·m₂ = −1; gunakan y − y₁ = m(x − x₁).' },
  'circle-complete': { name: 'Melengkapkan kuadrat lingkaran', topics: ['conic'], fix: 'Pusat (−D/2, −E/2) dan r² = h² + k² − F. Tandanya berlawanan dengan koefisien.' },
  'trig-solutions': { name: 'Solusi trigonometri tidak lengkap', topics: ['trig'], fix: 'Setiap nilai sin/cos (selain ±1) memberi dua sudut per periode. Gambar lingkaran satuan untuk cek kuadran.' },
  'zero-over-zero': { name: '0/0 atau ∞ − ∞ dianggap bernilai 0', topics: ['limcalc', 'liminf', 'cont'], fix: 'Bentuk tak tentu berarti "belum selesai". Sederhanakan dulu (faktor atau sekawan) lalu substitusi.' },
  'algebra-simplify': { name: 'Penyederhanaan aljabar (faktor, sekawan)', topics: ['limcalc', 'liminf', 'cont'], fix: 'Cari faktor (x − a) yang membuat 0/0, atau kalikan sekawan untuk bentuk akar.' },
  'continuity-def': { name: 'Kontinu versus terdiferensial', topics: ['cont', 'tangent'], fix: 'Kontinu: limit = nilai fungsi. Terdiferensial: turunan kiri = turunan kanan. Titik sudut kontinu tetapi tidak terdiferensial.' },
  'derivative-def': { name: 'Turunan dengan definisi limit', topics: ['tangent'], fix: 'Jabarkan f(x + h) penuh, kurangi f(x), coret h, baru ambil h → 0.' },
  'chain-rule': { name: 'Aturan rantai dan turunan implisit', topics: ['chain', 'implicit', 'rules', 'ftc'], fix: 'Tulis lapisan luar dan dalam. Setiap suku yang memuat y (turunan implisit) atau batas atas g(x) (TFK) mendapat faktor turunan dalamnya.' },
  'sign-analysis': { name: 'Analisis tanda f′ dan f″', topics: ['mono', 'extrema'], fix: 'Titik stasioner belum tentu ekstrem: lihat apakah f′ berganti tanda. Titik belok: f″ berganti tanda.' },
  'optim-model': { name: 'Memodelkan soal optimasi', topics: ['optim'], fix: 'Tulis kendala, ubah besaran yang dioptimalkan menjadi fungsi satu variabel, cek domain, lalu turunkan.' },
  'subst-bounds': { name: 'Substitusi: batas dan faktor du', topics: ['subst'], fix: 'Ganti batas x dengan batas u, dan sesuaikan faktor (x dx = du/2).' },
  riemann: { name: 'Jumlah Riemann', topics: ['riemann'], fix: 'Δx = (b − a)/n; titik kanan mulai dari i = 1, titik kiri dari i = 0.' },
  ftc: { name: 'Teorema Fundamental Kalkulus', topics: ['ftc'], fix: 'd/dx ∫ₐ^{g(x)} f(t) dt = f(g(x))·g′(x); integral dengan batas sama bernilai 0.' },
  'area-setup': { name: 'Luas: atas − bawah dan titik potong', topics: ['between'], fix: 'Cari titik potong, uji satu titik untuk tahu kurva mana di atas, lalu integralkan atas − bawah.' },
  'volume-setup': { name: 'Cakram/cincin: jari-jari dan kuadrat', topics: ['disk'], fix: 'Cincin: π(R² − r²), bukan π(R − r)². Jari-jari diukur ke sumbu putar.' },
  'arc-surface': { name: 'Panjang busur dan luas permukaan', topics: ['arc', 'surface'], fix: 'Busur: ∫√(1 + (y′)²)dx. Permukaan: ∫2πy√(1 + (y′)²)dx. Kuadratkan y′ sebelum menjumlah.' },
  matrix: { name: 'Determinan dan aturan Cramer', topics: ['det', 'spl'], fix: 'Pola tanda kofaktor + − +; untuk xᵢ ganti kolom ke-i dengan ruas kanan.' },
};

const FAMILY = {
  'ineq-critical': 'ineq-multiply', 'ineq-sign': 'ineq-multiply', 'abs-sign': 'ineq-multiply', 'abs-square': 'ineq-multiply',
  'ineq-denominator': 'domain-exclude', 'comp-domain': 'domain-exclude', 'inverse-domain': 'domain-exclude', 'explog-reject': 'domain-exclude',
  'comp-order': 'composition-order', 'comp-eval': 'composition-order', 'inverse-swap': 'composition-order', 'inverse-eval': 'composition-order', 'explog-subst': 'composition-order', 'explog-solve': 'composition-order',
  'line-slope': 'line-slope', 'line-perp': 'line-slope', 'line-eq': 'line-slope', 'line-distance': 'line-slope', 'tangent-line': 'line-slope',
  'circle-center': 'circle-complete', 'circle-radius': 'circle-complete', 'circle-position': 'circle-complete',
  'trig-subst': 'trig-solutions', 'trig-quadrant': 'trig-solutions',
  'lim-indeterminate': 'zero-over-zero', 'lim-value': 'zero-over-zero', 'liminf-form': 'zero-over-zero', 'liminf-value': 'zero-over-zero', 'cont-limit': 'zero-over-zero',
  'lim-conjugate': 'algebra-simplify', 'liminf-conjugate': 'algebra-simplify', 'cont-factor': 'algebra-simplify',
  'cont-k': 'continuity-def', 'cont-type': 'continuity-def', 'diff-vs-cont': 'continuity-def', 'abs-onesided': 'continuity-def',
  'def-quotient': 'derivative-def', 'def-limit': 'derivative-def',
  'chain-forgot-inner': 'chain-rule', 'chain-eval': 'chain-rule', 'quotient-rule': 'chain-rule', 'deriv-power': 'chain-rule', 'implicit-product': 'chain-rule', 'implicit-eval': 'chain-rule',
  'related-chain': 'chain-rule', 'related-solve': 'chain-rule', 'related-second': 'chain-rule', 'ftc-chain': 'chain-rule',
  'mono-sign': 'sign-analysis', stationary: 'sign-analysis', 'stationary-type': 'sign-analysis', inflection: 'sign-analysis', 'extrema-value': 'sign-analysis', 'asymptote-oblique': 'sign-analysis',
  'optim-constraint': 'optim-model', 'optim-model': 'optim-model', 'optim-critical': 'optim-model', 'optim-value': 'optim-model', 'optim-geometry': 'optim-model',
  'ivp-constant': 'plus-c',
  'subst-choice': 'subst-bounds', 'subst-bounds': 'subst-bounds', 'subst-factor': 'subst-bounds',
  'riemann-dx': 'riemann', 'riemann-endpoint': 'riemann', 'riemann-exact': 'riemann',
  'ftc-eval': 'ftc', 'ftc-equal-bounds': 'ftc',
  'area-intersect': 'area-setup', 'area-topbottom': 'area-setup', 'area-value': 'area-setup',
  'disk-bounds': 'volume-setup', 'disk-radius': 'volume-setup', 'disk-square': 'volume-setup', 'washer-outer': 'volume-setup', 'washer-inner': 'volume-setup', 'washer-square': 'volume-setup',
  'arc-deriv': 'arc-surface', 'arc-formula': 'arc-surface', 'arc-value': 'arc-surface', 'surface-deriv': 'arc-surface', 'surface-formula': 'arc-surface', 'surface-value': 'arc-surface',
  'det-cofactor': 'matrix', cramer: 'matrix',
};

/** Keluarga miskonsepsi untuk sebuah label; label yang tidak dikenal diabaikan (null). */
export function familyOf(tag) {
  if (!tag) return null;
  if (MISC[tag]) return tag;
  return FAMILY[tag] || null;
}
export const STEP_TAGS = Object.keys(FAMILY);
