// "Fai e disfa": preparazione e preparazione al contrario, spiegate con la regola dei trampolini.
import { parseAlg, invertAlg } from './cube.js';
import { LETTERS } from './speffz.js';
import { EDGE_SETUPS, CORNER_SETUPS, EDGE_BUFFER, CORNER_BUFFER } from './op.js';

// Ogni preparazione finisce con un "salto" da uno di tre trampolini.
export const TRAMPOLINES = {
  edges: { "l'": { at: 'K', where: 'davanti, in basso' }, l2: { at: 'W', where: 'sotto, verso dietro' }, l: { at: 'Q', where: 'dietro, in alto' } },
  corners: { B: { at: 'O', where: 'a destra, in basso dietro' }, B2: { at: 'X', where: 'sotto, dietro a sinistra' }, "B'": { at: 'E', where: 'a sinistra, in alto dietro' } },
};

const table = (kind) => (kind === 'edges' ? EDGE_SETUPS : CORNER_SETUPS);
const isTurnD = (m) => /^D/.test(m);

// Le lettere di un livello: 1 = preparazioni da una mossa, 2 = fino a due, 3 = tutte.
export function lettersForLevel(kind, level) {
  const buf = kind === 'edges' ? EDGE_BUFFER : CORNER_BUFFER;
  return LETTERS.filter((l) => !buf.includes(l) && table(kind)[l])
    .filter((l) => level >= 3 || parseAlg(table(kind)[l]).length <= level);
}

// Come si dice una mossa a voce: "elle primo", "D due".
const NAMES = { R: 'erre', L: 'elle', U: 'u', D: 'di', F: 'effe', B: 'bi', l: 'elle piccola', d: 'di piccola' };
export const say = (alg) => parseAlg(alg).map((m) => `${NAMES[m[0]]}${m.endsWith("'") ? ' primo' : m.endsWith('2') ? ' due' : ''}`).join(', ');

export function doUndo(kind, letter) {
  const setup = table(kind)[letter];
  const moves = parseAlg(setup);
  const jump = moves[moves.length - 1];
  const t = TRAMPOLINES[kind][jump];
  const before = moves.slice(0, -1);
  const down = before.filter((m) => !isTurnD(m));
  const turn = before.filter(isTurnD);
  const parts = [];
  if (down.length) parts.push(`Scendi: ${down.join(' ')} porta il pezzo nello strato di sotto.`);
  if (turn.length) parts.push(`Gira il fondo: ${turn.join(' ')} lo porta sul trampolino ${t.at} (${t.where}).`);
  if (!down.length && !turn.length) parts.push(`La lettera è già sul trampolino ${t.at} (${t.where}).`);
  parts.push(`Salta: ${jump} lo porta nel posto di scambio.`);
  const undo = invertAlg(setup);
  return { setup, undo, moves: moves.length, trampoline: t.at, jump, parts, saySetup: say(setup), sayUndo: say(undo) };
}
