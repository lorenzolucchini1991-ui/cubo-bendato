// Progressi salvati nel browser, con esportazione/importazione in un file JSON.
export const STORAGE_KEY = 'cubo-bendato:v1';
const LOAD_ERROR = 'Non sono riuscito a leggere i progressi salvati: riparto da zero.';
const STORAGE_ERROR = 'Questo browser non permette di salvare i progressi: puoi usare il sito, ma all\'uscita si perderanno.';
const IMPORT_ERROR = 'File non valido: i progressi attuali non sono stati toccati.';

export function defaultProgress() {
  const lessons = {};
  for (let n = 1; n <= 8; n++) lessons[n] = { done: false, forced: false, counters: {} };
  return { version: 1, lessons, quizStats: {}, pairWords: {}, tracedPairs: [], gym: { sequenceN: 4 }, attempts: [], resume: null, fileMode: false };
}

// Accetta solo dati versione 1 con la struttura delle lezioni; i campi mancanti prendono il valore predefinito.
function parse(text) {
  let data;
  try { data = JSON.parse(text); } catch { return null; }
  if (!data || data.version !== 1 || typeof data.lessons !== 'object' || data.lessons === null) return null;
  const base = defaultProgress();
  for (let n = 1; n <= 8; n++) {
    const l = data.lessons[n];
    if (!l || typeof l !== 'object') return null;
    base.lessons[n] = { done: !!l.done, forced: !!l.forced, counters: { ...(l.counters || {}) } };
  }
  if (data.quizStats && typeof data.quizStats === 'object') base.quizStats = data.quizStats;
  if (data.pairWords && typeof data.pairWords === 'object') base.pairWords = data.pairWords;
  if (Array.isArray(data.tracedPairs)) base.tracedPairs = data.tracedPairs;
  if (data.gym && Number.isInteger(data.gym.sequenceN)) base.gym.sequenceN = data.gym.sequenceN;
  const r = data.resume;
  if (r && typeof r === 'object' && typeof r.hash === 'string' && /^#\/[a-z0-9/]*$/.test(r.hash)) {
    base.resume = { hash: r.hash, section: Number.isInteger(r.section) ? r.section : 0, title: typeof r.title === 'string' ? r.title.slice(0, 120) : '' };
  }
  base.fileMode = data.fileMode === true;
  if (Array.isArray(data.attempts)) base.attempts = data.attempts.filter((a) => a && typeof a === 'object' && typeof a.success === 'boolean');
  return base;
}

export function load(storage = safeLocalStorage()) {
  let raw;
  try { raw = storage.getItem(STORAGE_KEY); } catch { return { progress: defaultProgress(), error: STORAGE_ERROR }; }
  if (raw === null) return { progress: defaultProgress(), error: null };
  const p = parse(raw);
  return p ? { progress: p, error: null } : { progress: defaultProgress(), error: LOAD_ERROR };
}

function safeLocalStorage() {
  try { return globalThis.localStorage ?? { getItem() { throw new Error('no storage'); }, setItem() { throw new Error('no storage'); } }; } catch { return { getItem() { throw new Error('no storage'); }, setItem() { throw new Error('no storage'); } }; }
}

// Restituisce false se il browser non permette di salvare (spazio pieno, archiviazione bloccata).
export function save(progress, storage = safeLocalStorage()) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(progress)); return true; } catch { return false; }
}

export function isUnlocked(progress, n) {
  if (n <= 1) return true;
  const prev = progress.lessons[n - 1];
  return !!(prev && (prev.done || prev.forced));
}

export const exportJson = (progress) => JSON.stringify(progress, null, 2);

export function importJson(text) {
  const p = parse(text);
  return p ? { progress: p, error: null } : { progress: null, error: IMPORT_ERROR };
}
