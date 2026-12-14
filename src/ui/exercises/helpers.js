// Logica pura degli esercizi (testabile senza browser).
import { applyAlg, parseAlg, invertAlg } from '../../core/cube.js';
import { T_PERM, Y_PERM, edgeSwapAlg, cornerSwapAlg, EDGE_BUFFER, CORNER_BUFFER } from '../../core/op.js';

const LABELS = Array.from({ length: 54 }, (_, i) => String.fromCharCode(0x100 + i)).join('');

// Una preparazione è valida se "preparazione + scambio + preparazione inversa" fa esattamente
// quello che fa lo scambio di riferimento (stessi adesivi, stessi effetti collaterali).
export function isValidSetup(letter, typed, kind) {
  const buffer = kind === 'edges' ? EDGE_BUFFER : CORNER_BUFFER;
  if (buffer.includes(letter)) return false;
  let moves;
  try { moves = parseAlg(typed ?? ''); } catch { return false; }
  const swap = kind === 'edges' ? T_PERM : Y_PERM;
  const reference = applyAlg(LABELS, kind === 'edges' ? edgeSwapAlg(letter) : cornerSwapAlg(letter));
  const attempt = applyAlg(applyAlg(applyAlg(LABELS, moves), swap), moves.length ? invertAlg(moves) : []);
  return attempt === reference;
}

// Flusso dell'esercizio di tracciamento.
// mano: scramble → confirmNet → input → result; schermo: input → result.
export function createTracingFlow({ scramble, mode = 'hand' }) {
  const first = () => (f.mode === 'hand' ? 'scramble' : 'input');
  const f = {
    mode, scramble, result: null, step: null,
    scrambled() { if (f.step === 'scramble') f.step = 'confirmNet'; },
    confirm(yes) { if (f.step === 'confirmNet') f.step = yes ? 'input' : 'scramble'; },
    submit(result) { if (f.step === 'input') { f.result = result; f.step = 'result'; } },
    again(newScramble) { f.scramble = newScramble; f.result = null; f.step = first(); },
    setMode(m) { f.mode = m; f.result = null; f.step = first(); },
  };
  f.step = first();
  return f;
}

export function pairsOf(letters) {
  const out = [];
  for (let i = 0; i + 1 < letters.length; i += 2) out.push(letters[i] + letters[i + 1]);
  return out;
}

export const mergePairs = (have, add) => [...new Set([...have, ...add])];
