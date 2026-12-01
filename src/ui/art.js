// Ilustrasi vektor buatan tangan: Kapiten Miu, pulau-pulau, peta, adegan hero.
// Semua SVG dibuat dari kode (tanpa gambar eksternal) agar ringan dan bisa dianimasikan.

const FUR = 'url(#miuFur)';

const EYES = {
  idle: `<g class="m-eyes">
    <ellipse cx="78" cy="94" rx="13" ry="15" fill="#fff"/><ellipse cx="122" cy="94" rx="13" ry="15" fill="#fff"/>
    <circle cx="80" cy="97" r="8.5" fill="#1b2340"/><circle cx="124" cy="97" r="8.5" fill="#1b2340"/>
    <circle cx="83" cy="93" r="3.2" fill="#fff"/><circle cx="127" cy="93" r="3.2" fill="#fff"/>
    <circle cx="77" cy="100" r="1.4" fill="#fff" opacity=".8"/><circle cx="121" cy="100" r="1.4" fill="#fff" opacity=".8"/></g>`,
  happy: `<path d="M65 97 Q78 80 91 97" fill="none" stroke="#1b2340" stroke-width="5" stroke-linecap="round"/>
    <path d="M109 97 Q122 80 135 97" fill="none" stroke="#1b2340" stroke-width="5" stroke-linecap="round"/>`,
  thinking: `<g class="m-eyes">
    <ellipse cx="78" cy="94" rx="13" ry="15" fill="#fff"/><ellipse cx="122" cy="94" rx="13" ry="15" fill="#fff"/>
    <circle cx="84" cy="88" r="8" fill="#1b2340"/><circle cx="128" cy="88" r="8" fill="#1b2340"/>
    <circle cx="86" cy="85" r="2.8" fill="#fff"/><circle cx="130" cy="85" r="2.8" fill="#fff"/></g>
    <path d="M64 74 Q78 68 90 74" fill="none" stroke="#8a4a17" stroke-width="3" stroke-linecap="round"/>
    <path d="M110 70 Q122 64 136 72" fill="none" stroke="#8a4a17" stroke-width="3" stroke-linecap="round"/>`,
  confused: `<g class="m-eyes">
    <ellipse cx="78" cy="95" rx="12" ry="14" fill="#fff"/><circle cx="78" cy="97" r="7.5" fill="#1b2340"/><circle cx="81" cy="93" r="2.6" fill="#fff"/>
    <ellipse cx="122" cy="96" rx="11" ry="9" fill="#fff"/><circle cx="121" cy="97" r="6" fill="#1b2340"/></g>
    <path d="M64 76 L90 70" stroke="#8a4a17" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M110 80 Q122 84 136 78" fill="none" stroke="#8a4a17" stroke-width="3.2" stroke-linecap="round"/>`,
  encourage: `<g class="m-eyes"><ellipse cx="78" cy="94" rx="13" ry="15" fill="#fff"/><circle cx="80" cy="97" r="8.5" fill="#1b2340"/><circle cx="83" cy="93" r="3.2" fill="#fff"/></g>
    <path d="M109 96 Q122 84 135 96" fill="none" stroke="#1b2340" stroke-width="5" stroke-linecap="round"/>`,
  celebrate: `<path d="M78 80 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#f4c542" stroke="#b9791a" stroke-width="1.5"/>
    <path d="M122 80 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#f4c542" stroke="#b9791a" stroke-width="1.5"/>`,
};
const MOUTH = {
  idle: `<path d="M90 115 Q95 121 100 115 Q105 121 110 115" fill="none" stroke="#5a2a1a" stroke-width="2.6" stroke-linecap="round"/>`,
  happy: `<path d="M87 114 Q100 136 113 114 Z" fill="#7a2833"/><path d="M93 124 Q100 131 107 124 Q100 121 93 124Z" fill="#f08a9a"/>`,
  thinking: `<circle cx="104" cy="119" r="3.4" fill="#5a2a1a"/>`,
  confused: `<path d="M89 119 Q94 114 100 119 Q106 124 111 118" fill="none" stroke="#5a2a1a" stroke-width="2.6" stroke-linecap="round"/>`,
  encourage: `<path d="M88 114 Q100 128 112 114" fill="none" stroke="#5a2a1a" stroke-width="3" stroke-linecap="round"/>`,
  celebrate: `<path d="M85 113 Q100 140 115 113 Z" fill="#7a2833"/><path d="M92 126 Q100 134 108 126 Q100 122 92 126Z" fill="#f08a9a"/>`,
};

const ACC = {
  coat: `<path d="M64 206 C60 172 70 150 86 142 L100 176 L114 142 C130 150 140 172 136 206 Z" fill="#1f3170"/>
    <path d="M86 142 L100 176 L114 142" fill="none" stroke="#e9b44c" stroke-width="3"/>
    <rect x="58" y="146" width="22" height="7" rx="3" fill="#e9b44c" transform="rotate(-20 69 150)"/>
    <rect x="120" y="146" width="22" height="7" rx="3" fill="#e9b44c" transform="rotate(20 131 150)"/>
    <circle cx="100" cy="186" r="3" fill="#e9b44c"/><circle cx="100" cy="198" r="3" fill="#e9b44c"/>`,
  scarf: `<path d="M72 138 Q100 152 128 138 L124 148 Q100 160 76 148 Z" fill="#d94b3d"/><path d="M112 148 L126 174 L116 170 L108 178 Z" fill="#c23a2e"/>
    <circle cx="86" cy="146" r="2" fill="#fff" opacity=".8"/><circle cx="100" cy="151" r="2" fill="#fff" opacity=".8"/><circle cx="114" cy="146" r="2" fill="#fff" opacity=".8"/>`,
  medal: `<path d="M94 150 L100 166 L106 150" fill="#2ec4b6"/><circle cx="100" cy="170" r="8" fill="#f4c542" stroke="#b9791a" stroke-width="2"/><path d="M100 165 l1.6 3.4 3.7.4-2.8 2.4.9 3.6-3.4-2-3.4 2 .9-3.6-2.8-2.4 3.7-.4z" fill="#b9791a"/>`,
  earring: `<circle cx="52" cy="80" r="6" fill="none" stroke="#f4c542" stroke-width="3"/>`,
  monocle: `<circle cx="122" cy="94" r="17" fill="none" stroke="#e9b44c" stroke-width="3"/><path d="M138 100 Q148 130 136 150" fill="none" stroke="#e9b44c" stroke-width="1.5"/>`,
  feather: `<path d="M150 46 C176 20 192 8 196 4 C190 20 176 40 156 52 Z" fill="#ef7b62"/><path d="M152 50 C170 34 184 20 194 8" stroke="#a4402c" stroke-width="1.5" fill="none"/>`,
  crown: `<path d="M84 16 L88 2 L95 12 L100 0 L105 12 L112 2 L116 16 Z" fill="#f4c542" stroke="#b9791a" stroke-width="1.5"/><circle cx="100" cy="9" r="2" fill="#ef7b62"/>`,
  lantern: `<g transform="translate(40 168)"><path d="M10 0 Q10 -10 0 -10" stroke="#5b4024" stroke-width="2" fill="none"/><rect x="-8" y="0" width="16" height="22" rx="4" fill="#3a2a1a"/><rect x="-5" y="3" width="10" height="16" rx="3" fill="#ffd36e"/><circle cx="0" cy="11" r="12" fill="#ffd36e" opacity=".25"/></g>`,
};

export function miuSVG(mood = 'idle', acc = [], { id = 'm' } = {}) {
  const m = EYES[mood] ? mood : 'idle';
  const has = (a) => acc.includes(a);
  return `<svg viewBox="0 0 200 232" role="img" aria-label="Kapiten Miu (${m})" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="miuFur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#ffc178"/><stop offset=".7" stop-color="#f39436"/><stop offset="1" stop-color="#d9721f"/></radialGradient>
    <linearGradient id="miuHat-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3d75"/><stop offset="1" stop-color="#141d40"/></linearGradient>
    <linearGradient id="miuBrass-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe29a"/><stop offset="1" stop-color="#b9791a"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="224" rx="56" ry="7" fill="#000" opacity=".22"/>
  <g class="m-body">
    <g class="m-tail"><path d="M134 192 C176 196 188 160 176 134 C170 122 158 126 162 138 C170 158 160 178 132 178 Z" fill="${FUR}"/>
      <path d="M170 140 l10 -4 M174 156 l11 -1 M168 172 l9 4" stroke="#c4621a" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M62 218 C54 172 70 142 100 140 C130 142 146 172 138 218 Z" fill="${FUR}"/>
    <path d="M70 160 l12 4 M68 176 l12 2 M130 160 l-12 4 M132 176 l-12 2" stroke="#c4621a" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="190" rx="25" ry="27" fill="#fde6c4"/>
    ${has('coat') ? ACC.coat : ''}
    <ellipse cx="80" cy="218" rx="15" ry="8" fill="#fde6c4"/><ellipse cx="120" cy="218" rx="15" ry="8" fill="#fde6c4"/>
    ${has('scarf') ? ACC.scarf : ''}${has('medal') ? ACC.medal : ''}
    <g transform="rotate(-32 140 168)"><rect x="128" y="160" width="56" height="13" rx="3" fill="url(#miuBrass-${id})" stroke="#8a5a12" stroke-width="1.5"/>
      <rect x="150" y="158" width="4" height="17" fill="#8a5a12"/><rect x="180" y="156" width="10" height="21" rx="3" fill="#5b4024"/><ellipse cx="190" cy="166.5" rx="3" ry="9" fill="#9fe3ff"/></g>
    <circle cx="138" cy="170" r="11" fill="${FUR}"/>
    <ellipse cx="70" cy="182" rx="11" ry="10" fill="${FUR}"/>
    ${has('lantern') ? ACC.lantern : ''}
    <g class="m-head">
      <path d="M48 74 L56 24 L90 54 Z" fill="${FUR}"/><path d="M57 62 L61 36 L80 54 Z" fill="#f6a4b0"/>
      <path d="M152 74 L144 24 L110 54 Z" fill="${FUR}"/><path d="M143 62 L139 36 L120 54 Z" fill="#f6a4b0"/>
      <ellipse cx="100" cy="96" rx="58" ry="50" fill="${FUR}"/>
      <path d="M92 50 l2 12 M100 48 v13 M108 50 l-2 12" stroke="#c4621a" stroke-width="4" stroke-linecap="round"/>
      <path d="M44 96 l12 2 M44 106 l12 -1 M156 96 l-12 2 M156 106 l-12 -1" stroke="#c4621a" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="100" cy="116" rx="27" ry="19" fill="#fde6c4"/>
      <ellipse cx="64" cy="112" rx="9" ry="5.5" fill="#f37a8c" opacity=".45"/><ellipse cx="136" cy="112" rx="9" ry="5.5" fill="#f37a8c" opacity=".45"/>
      ${EYES[m]}
      <path d="M94 106 L106 106 L100 112.5 Z" fill="#e86a7c"/>
      ${MOUTH[m]}
      <path d="M70 114 L40 108 M70 119 L38 122 M130 114 L160 108 M130 119 L162 122" stroke="#7a4a2a" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
      ${has('earring') ? ACC.earring : ''}${has('monocle') ? ACC.monocle : ''}
      <path d="M28 60 Q100 36 172 60 Q162 46 142 45 Q136 12 100 12 Q64 12 58 45 Q38 46 28 60 Z" fill="url(#miuHat-${id})"/>
      <path d="M28 60 Q100 36 172 60" fill="none" stroke="#e9b44c" stroke-width="4" stroke-linecap="round"/>
      <path d="M60 42 Q100 30 140 42" fill="none" stroke="#e9b44c" stroke-width="2" opacity=".7"/>
      <path d="M100 20 l3.5 8 8.5 3.5 -8.5 3.5 -3.5 8 -3.5 -8 -8.5 -3.5 8.5 -3.5z" fill="#fdf1d0"/>
      ${has('feather') ? ACC.feather : ''}${has('crown') ? ACC.crown : ''}
    </g>
  </g>
  ${m === 'celebrate' ? `<g class="m-spark" fill="#f4c542"><path d="M24 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/><path d="M176 70 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z"/><path d="M30 150 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><circle cx="170" cy="30" r="4" fill="#2ec4b6"/><circle cx="16" cy="100" r="3" fill="#ef7b62"/></g>` : ''}
  ${m === 'thinking' ? `<g class="m-q"><circle cx="176" cy="28" r="18" fill="#fdf6e3" stroke="#dcc596" stroke-width="2"/><text x="176" y="36" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="22" fill="#a26a12">?</text></g>` : ''}
  ${m === 'confused' ? `<g class="m-q"><text x="168" y="40" font-family="Outfit, sans-serif" font-weight="800" font-size="26" fill="#ef7b62">!?</text></g>` : ''}
</svg>`;
}

let miuSeq = 0;
export function miuEl(mood = 'idle', acc = [], cls = '') {
  return `<div class="miu ${mood} ${cls}" data-mood="${mood}">${miuSVG(mood, acc, { id: 'q' + ++miuSeq })}</div>`;
}

// ---------------- Pulau ----------------
const BASE = (grass, sand = '#ecd093') => `
  <ellipse cx="0" cy="22" rx="78" ry="20" fill="#bfe9f1" opacity=".25"/>
  <path d="M-66 18 C-64 -8 -32 -20 0 -20 C36 -20 66 -6 68 18 C42 32 -42 32 -66 18Z" fill="${sand}"/>
  <path d="M-54 10 C-50 -10 -22 -17 2 -17 C30 -17 54 -6 56 10 C32 18 -32 18 -54 10Z" fill="${grass}"/>`;
const PALM = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q3 -18 -2 -34" stroke="#7a5230" stroke-width="4" fill="none"/>
  <path d="M-2 -34 Q-18 -40 -26 -30 Q-14 -36 -2 -32 Q-8 -48 -20 -50 Q-6 -46 -1 -34 Q6 -50 20 -48 Q8 -44 1 -33 Q18 -40 24 -28 Q12 -34 -1 -32Z" fill="#3f9d5a"/></g>`;

export const ISLAND_ART = {
  fondasi: () => `${BASE('#7bc67b')}${PALM(-30, 2, 0.8)}
    <path d="M-92 12 h40" stroke="#8a5a2b" stroke-width="7"/><path d="M-88 12 v10 M-76 12 v10 M-64 12 v10" stroke="#6b4420" stroke-width="3"/>
    <rect x="-20" y="-6" width="12" height="10" fill="#b07a3e" stroke="#6b4420"/><rect x="-10" y="-2" width="9" height="7" fill="#c98f4d" stroke="#6b4420"/>
    <g transform="translate(26 4)"><path d="M-9 0 L-6 -52 L6 -52 L9 0Z" fill="#f4f1ea"/><path d="M-8.3 -12 L8.3 -12 L7.6 -22 L-7.6 -22Z M-6.9 -32 L6.9 -32 L6.4 -42 L-6.4 -42Z" fill="#d9483b"/>
      <rect x="-8" y="-62" width="16" height="10" rx="2" fill="#2b3d75"/><rect x="-5" y="-60" width="10" height="7" fill="#ffd36e"/><path d="M-10 -62 L0 -72 L10 -62Z" fill="#d9483b"/>
      <path d="M6 -57 L60 -74 L60 -42Z" fill="#ffd36e" opacity=".25"/></g>`,
  fungsi: () => `<g transform="translate(-34 6) scale(.6)">${BASE('#66c2a5')}</g><g transform="translate(34 6) scale(.6)">${BASE('#66c2a5')}</g>
    <path d="M-30 -2 Q0 -34 30 -2" fill="none" stroke="#8a5a2b" stroke-width="5"/><path d="M-22 -10 v8 M-10 -18 v16 M0 -20 v18 M10 -18 v16 M22 -10 v8" stroke="#8a5a2b" stroke-width="2"/>
    <g transform="translate(40 -6)"><rect x="-7" y="-40" width="14" height="40" fill="#e9dcc0" stroke="#8a7a5a"/><path d="M-9 -40 L0 -52 L9 -40Z" fill="#2b3d75"/><circle cx="0" cy="-30" r="5" fill="#fff" stroke="#2b3d75" stroke-width="1.5"/><path d="M0 -30 v-3 M0 -30 h2.5" stroke="#2b3d75" stroke-width="1.2"/>
      <path d="M0 -52 v-14" stroke="#5b4024" stroke-width="1.5"/><path d="M0 -66 q5 -4 10 0 t10 0 v8 q-5 4 -10 0 t-10 0z" fill="#2ec4b6"/></g>
    ${PALM(-40, -2, 0.6)}`,
  limit: () => `${BASE('#8fb7a0', '#d9cfa6')}${PALM(-14, -4, 0.9)}
    <circle cx="26" cy="-14" r="9" fill="none" stroke="#2b3d75" stroke-width="3" stroke-dasharray="3 3"/>
    <path d="M-40 -6 Q-10 -30 16 -14 T60 -26" fill="none" stroke="#2b3d75" stroke-width="2.5"/>
    <g class="fog" opacity=".75"><ellipse cx="-30" cy="-16" rx="34" ry="9" fill="#eef3fb"/><ellipse cx="22" cy="-30" rx="30" ry="8" fill="#eef3fb"/><ellipse cx="0" cy="6" rx="44" ry="8" fill="#eef3fb" opacity=".8"/></g>`,
  turunan: () => `${BASE('#86b86a')}<path d="M-40 10 L-30 -10 L36 -10 L46 10Z" fill="#9a8a72"/>
    <g fill="#d7cfc0" stroke="#7d7262" stroke-width="1.5"><rect x="-28" y="-44" width="16" height="36"/><rect x="-6" y="-60" width="18" height="52"/><rect x="18" y="-44" width="16" height="36"/>
    <path d="M-28 -44 h4 v-5 h4 v5 h4 v-5 h4 v5 M-6 -60 h4 v-5 h4 v5 h4 v-5 h6 v5 M18 -44 h4 v-5 h4 v5 h4 v-5 h4 v5" fill="none"/></g>
    <rect x="-1" y="-30" width="8" height="14" rx="4" fill="#2b3d75"/>
    <path d="M3 -65 v-16" stroke="#5b4024" stroke-width="1.5"/><path d="M3 -81 l16 5 -16 5z" fill="#ef7b62"/>
    <path d="M-60 -20 L60 -64" stroke="#e9b44c" stroke-width="3" stroke-dasharray="6 4"/>`,
  ekstrem: () => `${BASE('#7fb069')}<path d="M-50 12 L-6 -66 L8 -56 L20 -70 L56 12Z" fill="#8a6a55"/>
    <path d="M-6 -66 L8 -56 L20 -70 L28 -52 L14 -46 L4 -50 L-14 -44Z" fill="#fff"/>
    <path d="M14 -70 q4 -10 -2 -16 q10 4 8 -10" fill="none" stroke="#bfc6d6" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M-30 -14 q8 -6 14 0 q8 -14 18 -4" stroke="#ef7b62" stroke-width="2" fill="none"/>
    <circle cx="-6" cy="-66" r="3.5" fill="#ef7b62"/><circle cx="34" cy="-20" r="3.5" fill="#2ec4b6"/>`,
  integral: () => `<ellipse cx="0" cy="22" rx="78" ry="20" fill="#bfe9f1" opacity=".25"/>
    <path d="M-66 16 C-70 -20 -30 -34 0 -34 C30 -34 70 -20 66 16 C56 22 46 20 40 12 C36 -10 22 -16 0 -16 C-22 -16 -36 -10 -40 12 C-46 20 -56 22 -66 16Z" fill="#ecd093"/>
    <path d="M-60 10 C-62 -16 -28 -28 0 -28 C28 -28 62 -16 60 10 C54 14 48 12 46 6 C40 -14 22 -22 0 -22 C-22 -22 -40 -14 -46 6 C-48 12 -54 14 -60 10Z" fill="#6fbf8f"/>
    <path d="M-38 12 C-34 -8 -20 -14 0 -14 C20 -14 34 -8 38 12Z" fill="#3d9bd1"/>
    <g fill="#e9b44c" stroke="#8a5a12" stroke-width="1"><rect x="-26" y="2" width="8" height="10"/><rect x="-16" y="-4" width="8" height="16"/><rect x="-6" y="-8" width="8" height="20"/><rect x="4" y="-6" width="8" height="18"/><rect x="14" y="0" width="8" height="12"/></g>
    <path d="M-30 4 Q-6 -16 26 4" fill="none" stroke="#fff" stroke-width="2"/>`,
  putar: () => `<g opacity=".8"><ellipse cx="0" cy="16" rx="82" ry="24" fill="none" stroke="#bfe9f1" stroke-width="3" stroke-dasharray="10 8"/><ellipse cx="0" cy="16" rx="60" ry="16" fill="none" stroke="#bfe9f1" stroke-width="2" stroke-dasharray="6 6"/></g>
    <g transform="translate(-48 10) scale(.45)">${BASE('#a28ad6')}</g><g transform="translate(50 12) scale(.45)">${BASE('#a28ad6')}</g>
    <g transform="translate(0 4)"><path d="M-6 -60 C-6 -46 -26 -40 -26 -18 C-26 0 -14 10 0 10 C14 10 26 0 26 -18 C26 -40 6 -46 6 -60Z" fill="#cdbdf0" stroke="#6c55a8" stroke-width="2"/>
      <g fill="none" stroke="#6c55a8" stroke-width="1.6" opacity=".8"><ellipse cx="0" cy="-48" rx="9" ry="2.5"/><ellipse cx="0" cy="-34" rx="18" ry="4"/><ellipse cx="0" cy="-18" rx="26" ry="5"/><ellipse cx="0" cy="-2" rx="21" ry="4.5"/></g>
      <ellipse cx="0" cy="-60" rx="6" ry="2" fill="#6c55a8"/></g>`,
  matriks: () => `${BASE('#94a3a8', '#d2c8a8')}<rect x="-34" y="-50" width="68" height="56" fill="#8d96a8" stroke="#4d5566" stroke-width="2"/>
    <path d="M-34 -50 h8 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8 h2" fill="none" stroke="#4d5566" stroke-width="2"/>
    <rect x="-16" y="-34" width="32" height="40" rx="3" fill="#3a4152"/>
    <g fill="#f4c542">${[0, 1, 2].map((i) => [0, 1, 2].map((j) => `<circle cx="${-8 + j * 8}" cy="${-24 + i * 10}" r="2.6"/>`).join('')).join('')}</g>`,
};

export function islandGroup(isl, status, pct) {
  const [px, py] = isl.pos;
  const x = px * 10, y = py * 6.2;
  const locked = status === 'locked';
  const conquered = status === 'conquered';
  return `<g transform="translate(${x} ${y}) scale(1.18)"><g class="isl ${locked ? 'locked' : ''}" data-island="${isl.id}" tabindex="0" role="button" aria-label="${isl.name}${locked ? ' (terkunci)' : conquered ? ' (ditaklukkan)' : ''}">
    <g>${ISLAND_ART[isl.id]()}</g>
    ${locked ? `<g class="fog"><ellipse cx="-20" cy="-18" rx="44" ry="18" fill="#dfe6f2" opacity=".85"/><ellipse cx="22" cy="-28" rx="40" ry="16" fill="#eef2f9" opacity=".9"/><ellipse cx="0" cy="4" rx="56" ry="14" fill="#e6ecf6" opacity=".8"/></g>
      <g transform="translate(0 -18)"><rect x="-11" y="-4" width="22" height="18" rx="4" fill="#3a4152"/><path d="M-6 -4 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke="#3a4152" stroke-width="3.5"/><circle cx="0" cy="5" r="2.5" fill="#f4c542"/></g>` : ''}
    ${conquered ? `<g transform="translate(48 -30)"><path d="M0 0 v-34" stroke="#5b4024" stroke-width="2.5"/><path d="M0 -34 l22 6 -22 7z" fill="#f4c542" stroke="#b9791a"/></g>` : ''}
    <g transform="translate(0 46)">
      <path d="M-74 -12 h148 l-8 12 8 12 h-148 l8 -12z" fill="${locked ? '#8c8a84' : '#f3e3bd'}" stroke="${locked ? '#5e5c57' : '#a8854b'}" stroke-width="1.5"/>
      <text x="0" y="4" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="13" fill="#3a2a14">${isl.no}. ${isl.name}</text>
    </g>
    ${!locked ? `<g transform="translate(0 70)"><rect x="-34" y="-5" width="68" height="8" rx="4" fill="rgba(0,0,0,.35)"/><rect x="-34" y="-5" width="${(68 * pct) / 100}" height="8" rx="4" fill="${isl.color}"/></g>` : ''}
  </g></g>`;
}

const ROUTES = [['fondasi', 'fungsi'], ['fungsi', 'limit'], ['limit', 'turunan'], ['turunan', 'ekstrem'], ['turunan', 'integral'], ['integral', 'putar']];
export function mapSVG(islands, statusOf, pctOf, shipAt) {
  const P = Object.fromEntries(islands.map((i) => [i.id, [i.pos[0] * 10, i.pos[1] * 6.2]]));
  const route = ([a, b], extra = '') => {
    const [x1, y1] = P[a], [x2, y2] = P[b];
    const mx = (x1 + x2) / 2 + (y2 - y1) * 0.2, my = (y1 + y2) / 2 - (x2 - x1) * 0.15;
    return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" class="route" fill="none" stroke="#f4d58d" stroke-width="3.5" stroke-linecap="round" opacity=".75" ${extra}/>`;
  };
  const ship = shipAt && P[shipAt] ? `<g transform="translate(${P[shipAt][0] - 105} ${P[shipAt][1] + 34})"><g class="ship">${shipSVG()}</g></g>` : '';
  return `<svg viewBox="0 0 1000 620" role="img" aria-label="Peta Kepulauan Kalkulus" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="sea" cx="55%" cy="45%" r="75%"><stop offset="0" stop-color="#2a8fae"/><stop offset=".55" stop-color="#17607f"/><stop offset="1" stop-color="#0b2e4a"/></radialGradient>
    <pattern id="wv" width="60" height="26" patternUnits="userSpaceOnUse"><path d="M0 13 Q15 5 30 13 T60 13" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="2"/></pattern>
    <radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a08" stop-opacity=".55"/></radialGradient>
  </defs>
  <rect width="1000" height="620" fill="url(#sea)"/>
  <g class="wave-anim"><rect x="0" y="0" width="1120" height="620" fill="url(#wv)"/></g>
  <g opacity=".35" fill="none" stroke="#bfe9f1" stroke-width="1.2">
    <path d="M460 120 q20 -14 40 0 q20 14 40 0"/><path d="M180 200 q16 -10 32 0 q16 10 32 0"/><path d="M880 480 q16 -10 32 0 q16 10 32 0"/><path d="M90 580 q16 -10 32 0 q16 10 32 0"/>
  </g>
  <g transform="translate(470 150)" opacity=".85"><path d="M0 0 q14 -24 28 0" fill="none" stroke="#0e3d57" stroke-width="7" stroke-linecap="round"/><path d="M34 4 q14 -26 30 -2" fill="none" stroke="#0e3d57" stroke-width="6" stroke-linecap="round"/><circle cx="64" cy="0" r="3" fill="#bfe9f1"/></g>
  ${ROUTES.map((r) => route(r)).join('')}
  ${route(['fondasi', 'matriks'], 'stroke-dasharray="4 10" stroke="#c5cad6"')}
  ${islands.map((i) => islandGroup(i, statusOf(i.id), pctOf(i.id))).join('')}
  ${ship}
  <g transform="translate(925 548)">${compassSVG(56)}</g>
  <g transform="translate(36 30)"><path d="M0 8 h268 l-10 18 10 18 h-268 l10 -18z" fill="#f3e3bd" stroke="#a8854b" stroke-width="2"/>
    <text x="134" y="33" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="19" fill="#3a2a14">Kepulauan yang Hilang</text></g>
  <rect width="1000" height="620" fill="url(#vig)" pointer-events="none"/>
</svg>`;
}

export function shipSVG() {
  return `<g><path d="M-30 0 L30 0 L22 14 L-22 14Z" fill="#6b4420" stroke="#3a2412" stroke-width="1.5"/><path d="M-26 4 h52" stroke="#e9b44c" stroke-width="1.5"/>
    <path d="M0 0 v-46" stroke="#3a2412" stroke-width="2.5"/><path d="M2 -44 Q26 -30 2 -8Z" fill="#f6ecd6" stroke="#a8854b"/><path d="M-2 -40 Q-20 -28 -2 -12Z" fill="#efe3c4" stroke="#a8854b"/>
    <path d="M0 -46 l12 3 -12 3z" fill="#ef7b62"/><path d="M-34 16 q10 -5 20 0 q10 5 20 0 q10 -5 20 0 q10 5 20 0" fill="none" stroke="#bfe9f1" stroke-width="2" opacity=".8"/></g>`;
}

export function compassSVG(r = 50) {
  return `<g><circle r="${r}" fill="#f3e3bd" stroke="#a8854b" stroke-width="3" opacity=".95"/><circle r="${r * 0.78}" fill="none" stroke="#a8854b" stroke-width="1"/>
    <path d="M0 ${-r * 0.9} L${r * 0.14} 0 L0 ${r * 0.9} L${-r * 0.14} 0Z" fill="#2b3d75"/><path d="M0 ${-r * 0.9} L${r * 0.14} 0 L${-r * 0.14} 0Z" fill="#d9483b"/>
    <path d="M${-r * 0.9} 0 L0 ${r * 0.14} L${r * 0.9} 0 L0 ${-r * 0.14}Z" fill="#a8854b" opacity=".7"/>
    <text y="${-r * 0.95 - 4}" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="${r * 0.28}" fill="#f3e3bd">U</text></g>`;
}

export function brandMark() {
  return `<svg viewBox="-50 -50 100 100" class="brand-mark" aria-hidden="true">${compassSVG(46)}</svg>`;
}

export function heroScene() {
  const stars = Array.from({ length: 60 }, (_, i) => {
    const x = (i * 157) % 1600, y = (i * 73) % 380, r = (i % 3) * 0.6 + 0.6;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.3 + (i % 5) * 0.12}"/>`;
  }).join('');
  return `<svg viewBox="0 0 1600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1f"/><stop offset=".55" stop-color="#14306a"/><stop offset="1" stop-color="#1b6f8f"/></linearGradient>
    <linearGradient id="seaH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#145a78"/><stop offset="1" stop-color="#08243c"/></linearGradient>
    <radialGradient id="moon" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7d6"/><stop offset=".6" stop-color="#f4d58d"/><stop offset="1" stop-color="#f4d58d" stop-opacity="0"/></radialGradient></defs>
  <rect width="1600" height="760" fill="url(#sky)"/>${stars}
  <circle cx="1240" cy="150" r="120" fill="url(#moon)" opacity=".45"/><circle cx="1240" cy="150" r="58" fill="#fff4cc"/>
  <path d="M0 470 Q200 430 420 462 T900 452 T1600 470 V760 H0Z" fill="#0f3a5a"/>
  <path d="M120 470 Q180 380 260 400 Q300 360 360 410 Q420 400 460 470Z" fill="#0b2a44"/>
  <path d="M1000 470 Q1060 360 1140 380 Q1180 330 1240 360 Q1300 350 1350 470Z" fill="#0b2a44"/>
  <path d="M0 500 Q400 470 800 500 T1600 500 V760 H0Z" fill="url(#seaH)"/>
  <path d="M1170 500 L1240 180 L1250 500Z" fill="#f4d58d" opacity=".08"/>
  <g transform="translate(1470 505) scale(1.7)"><g class="ship">${shipSVG()}</g></g>
  <g stroke="#bfe9f1" stroke-width="2" fill="none" opacity=".25"><path d="M100 560 q30 -12 60 0 q30 12 60 0"/><path d="M1200 600 q30 -12 60 0 q30 12 60 0"/><path d="M600 640 q30 -12 60 0 q30 12 60 0"/><path d="M300 700 q30 -12 60 0 q30 12 60 0"/></g>
</svg>`;
}
