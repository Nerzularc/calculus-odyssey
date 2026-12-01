// Penyimpanan progres di localStorage + migrasi skema + ekspor/impor JSON.
export const STORAGE_KEY = 'calculus-odyssey:save';
export const SCHEMA = 1;
export const DAY_MS = 86400000;

export function dayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function dayDiff(a, b) {
  const pa = new Date(a + 'T00:00:00'), pb = new Date(b + 'T00:00:00');
  return Math.round((pb - pa) / DAY_MS);
}

export function defaultState(now = Date.now()) {
  return {
    schema: SCHEMA,
    createdAt: now,
    started: false,
    profile: {
      name: '', exam: 'eas', examDate: '', dailyMinutes: 150, practiceTarget: 10, freeRoam: false,
      reducedMotion: false, sound: false, examConfig: {}, matrixWeight: 15, mathKeyboard: 'auto',
    },
    xp: 0,
    awarded: {},
    topics: {},
    totals: { att: 0, ok: 0, hintFree: 0, streakNoHint: 0, fixed: 0, reviews: 0 },
    log: {},
    lessons: {},
    mistakes: [],
    islands: {},
    achievements: {},
    equipped: [],
    labs: {},
    exams: [],
    activeExam: null,
    campaign: { start: null, diagnostic: null },
    seen: {},
    claimed: {},
    misc: {},
    events: [],
    research: { consent: false, pre: null, post: null },
    custom: [],
    crew: null,
    cloud: null,
    updatedAt: now,
  };
}

const MIGRATIONS = {
  // contoh: 1: (s) => { ...; s.schema = 2; return s; }
};

export function migrate(raw) {
  let s = raw;
  while (s.schema < SCHEMA && MIGRATIONS[s.schema]) s = MIGRATIONS[s.schema](s);
  const base = defaultState(s.createdAt || Date.now());
  // isi kunci yang hilang tanpa menimpa data lama
  for (const k of Object.keys(base)) if (s[k] === undefined) s[k] = base[k];
  for (const k of Object.keys(base.profile)) if (s.profile[k] === undefined) s.profile[k] = base.profile[k];
  for (const k of Object.keys(base.totals)) if (s.totals[k] === undefined) s.totals[k] = base.totals[k];
  return s;
}

export function validateState(s) {
  return !!s && typeof s === 'object' && typeof s.schema === 'number' && typeof s.xp === 'number' && s.topics && typeof s.topics === 'object' && Array.isArray(s.mistakes);
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const txt = storage?.getItem(STORAGE_KEY);
    if (!txt) return defaultState();
    const s = JSON.parse(txt);
    if (!validateState(s)) throw new Error('invalid');
    return migrate(s);
  } catch (e) {
    try {
      const txt = storage?.getItem(STORAGE_KEY);
      if (txt) storage.setItem(`${STORAGE_KEY}:corrupt-${Date.now()}`, txt);
    } catch (e2) { /* abaikan */ }
    return defaultState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false; // QuotaExceeded / mode privat
  }
}

export function exportJSON(state) {
  return JSON.stringify({ app: 'calculus-odyssey', exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importJSON(text) {
  const obj = JSON.parse(text);
  const s = obj && obj.app === 'calculus-odyssey' ? obj.state : obj;
  if (!validateState(s)) throw new Error('Berkas bukan data progres Calculus Odyssey yang valid.');
  return migrate(s);
}

/** Store reaktif kecil dengan penyimpanan tertunda (debounce). */
export function createStore(storage = globalThis.localStorage) {
  let state = loadState(storage);
  const subs = new Set();
  let timer = null;
  const flush = () => { clearTimeout(timer); timer = null; saveState(state, storage); };
  if (typeof window !== 'undefined') window.addEventListener('pagehide', flush);
  return {
    get: () => state,
    update(fn, opts = {}) {
      const r = fn(state);
      if (opts.touch !== false) state.updatedAt = Date.now();
      clearTimeout(timer);
      timer = setTimeout(flush, 400);
      subs.forEach((cb) => cb(state, opts));
      return r;
    },
    replace(next, opts = {}) { state = next; flush(); subs.forEach((cb) => cb(state, { ...opts, replaced: true })); },
    subscribe(cb) { subs.add(cb); return () => subs.delete(cb); },
    flush,
  };
}
