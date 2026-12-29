// La prova guidata in corso, salvata nel browser con una chiave propria.
import { PHASES } from './guided.js';
import { parseAlg } from './cube.js';
import { LETTERS } from './speffz.js';

export const TRIAL_KEY = 'cubo-bendato:prova';

const lettersOk = (a) => Array.isArray(a) && a.length <= 40 && a.every((l) => LETTERS.includes(l));

function valid(t) {
  if (!t || typeof t !== 'object' || t.v !== 1 || ![1, 2, 3].includes(t.level) || !PHASES.includes(t.phase)) return false;
  if (!Number.isInteger(t.step) || t.step < 0) return false;
  if (typeof t.scramble !== 'string' || !t.scramble.trim()) return false;
  try { parseAlg(t.scramble); } catch { return false; }
  if (!t.letters || !lettersOk(t.letters.edges) || !lettersOk(t.letters.corners)) return false;
  if (t.paper !== undefined && typeof t.paper !== 'boolean') return false;
  return !!t.words && typeof t.words === 'object';
}

export function saveTrial(storage, trial) {
  try { storage.setItem(TRIAL_KEY, JSON.stringify(trial)); return true; } catch { return false; }
}

export function loadTrial(storage) {
  try {
    const t = JSON.parse(storage.getItem(TRIAL_KEY));
    return valid(t) ? t : null;
  } catch { return null; }
}

export function clearTrial(storage) {
  try { storage.removeItem(TRIAL_KEY); } catch { /* niente da fare */ }
}
