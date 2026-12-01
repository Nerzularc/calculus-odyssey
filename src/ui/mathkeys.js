// Papan ketik matematika virtual untuk ponsel/tablet.
// Muncul di bagian bawah layar ketika kolom jawaban matematika (input.math-input) difokuskan.
// Pada mode "auto" papan ini aktif untuk perangkat sentuh (pointer: coarse); keyboard bawaan HP
// ditahan lewat inputmode="none" dan bisa dipanggil lagi dengan tombol ⌨.

const TABS = {
  '123': [
    ['7', '8', '9', ['÷', '/'], ['(', '('], [')', ')']],
    ['4', '5', '6', ['×', '*'], ['xⁿ', '^'], ['√', 'sqrt(']],
    ['1', '2', '3', ['−', '-'], ['x', 'x'], ['π', 'pi']],
    ['0', ['.', '.'], [',', ', '], ['+', '+'], ['←', '#left'], ['→', '#right']],
  ],
  'ƒ': [
    [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['ln', 'ln('], ['log₂', 'log_2('], ['eˣ', 'e^(']],
    [['x²', '^2'], ['x³', '^3'], ['¹⁄ₓ', '1/('], ['|x|', 'abs('], ['∛', 'cbrt('], ['arctan', 'arctan(']],
    [['y', 'y'], ['h', 'h'], ['r', 'r'], ['t', 't'], ['e', 'e'], ['C', 'C']],
    [['( )', '#wrap'], ['sec', 'sec('], ['arcsin', 'arcsin('], [';', '; '], ['←', '#left'], ['→', '#right']],
  ],
};

let panel = null, target = null, tab = '123', mode = 'auto';

const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export function keyboardActive() { return mode === 'on' || (mode === 'auto' && coarse()); }

function build() {
  panel = document.createElement('div');
  panel.className = 'mathkeys';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Papan ketik matematika');
  panel.hidden = true;
  document.body.append(panel);
  // pointerdown + preventDefault: fokus tetap di kolom jawaban
  panel.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !target) return;
    if (b.dataset.tab) { tab = b.dataset.tab; draw(); return; }
    press(b.dataset.k);
  });
  draw();
}

function draw() {
  panel.innerHTML = `<div class="mk-top"><div class="mk-tabs">${Object.keys(TABS).map((t) => `<button type="button" data-tab="${t}" class="${t === tab ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="mk-tabs"><button type="button" data-k="#native" title="Pakai keyboard HP">⌨</button><button type="button" data-k="#back" aria-label="Hapus">⌫</button><button type="button" data-k="#enter" class="mk-enter">Periksa ↵</button><button type="button" data-k="#hide" aria-label="Tutup papan ketik">▾</button></div></div>
    <div class="mk-grid">${TABS[tab].map((row) => row.map((k) => { const [label, ins] = Array.isArray(k) ? k : [k, k]; return `<button type="button" data-k="${ins}">${label}</button>`; }).join('')).join('')}</div>`;
}

function emit() { target.dispatchEvent(new Event('input', { bubbles: true })); }

export function insertAtCursor(inp, text) {
  const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? s;
  // Fungsi otomatis mendapat kurung tutup, kursor di dalamnya.
  const auto = text.endsWith('(');
  const add = auto ? text + ')' : text;
  inp.value = inp.value.slice(0, s) + add + inp.value.slice(e);
  const pos = s + text.length;
  inp.setSelectionRange(pos, pos);
}

function press(k) {
  const inp = target;
  const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? s;
  if (k === '#hide') { hide(); inp.blur(); return; }
  if (k === '#native') { inp.setAttribute('inputmode', 'text'); inp.dataset.native = '1'; hide(); inp.blur(); setTimeout(() => inp.focus(), 30); return; }
  if (k === '#enter') { inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return; }
  if (k === '#left') { const p = Math.max(0, s - 1); inp.setSelectionRange(p, p); return; }
  if (k === '#right') { const p = Math.min(inp.value.length, e + 1); inp.setSelectionRange(p, p); return; }
  if (k === '#back') {
    if (s !== e) inp.value = inp.value.slice(0, s) + inp.value.slice(e);
    else if (s > 0) {
      // hapus pasangan "()" kosong sekaligus
      const pair = inp.value.slice(s - 1, s + 1) === '()';
      inp.value = inp.value.slice(0, s - 1) + inp.value.slice(s + (pair ? 1 : 0));
    }
    const p = s === e ? Math.max(0, s - 1) : s;
    inp.setSelectionRange(p, p); emit(); return;
  }
  if (k === '#wrap') {
    const sel = inp.value.slice(s, e);
    inp.value = inp.value.slice(0, s) + `(${sel})` + inp.value.slice(e);
    const p = sel ? e + 2 : s + 1;
    inp.setSelectionRange(p, p); emit(); return;
  }
  insertAtCursor(inp, k);
  emit();
}

function show(inp) {
  if (!panel) build();
  target = inp;
  panel.hidden = false;
  document.body.classList.add('mk-open'); document.documentElement.classList.add('mk-open');
  // pastikan kolom terlihat di atas papan
  setTimeout(() => inp.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
}
function hide() {
  if (panel) panel.hidden = true;
  document.body.classList.remove('mk-open'); document.documentElement.classList.remove('mk-open');
}

/** Pasang sekali di awal aplikasi. getMode() membaca pengaturan profil ('auto' | 'on' | 'off'). */
export function installMathKeyboard(getMode) {
  const sync = () => { mode = getMode() || 'auto'; };
  sync();
  document.addEventListener('focusin', (e) => {
    sync();
    const inp = e.target.closest?.('input.math-input');
    if (!inp) { if (panel && !e.target.closest?.('.mathkeys')) hide(); return; }
    if (!keyboardActive() || inp.dataset.native) { inp.removeAttribute('inputmode'); hide(); return; }
    inp.setAttribute('inputmode', 'none');
    show(inp);
  });
  document.addEventListener('focusout', (e) => {
    if (!e.target.closest?.('input.math-input')) return;
    setTimeout(() => { const a = document.activeElement; if (!a?.closest?.('input.math-input, .mathkeys')) hide(); }, 120);
  });
  window.addEventListener('hashchange', hide);
}
