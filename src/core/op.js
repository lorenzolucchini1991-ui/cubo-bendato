// Motore del metodo con la sola J-perm (variante di Old Pochmann): preparazioni, scambi, tracciamento di riferimento e verifica per simulazione.
import { solved, applyAlg, invertAlg } from './cube.js';
import { LETTERS, EDGE_LETTERS, CORNER_LETTERS, EDGE_PIECES, CORNER_PIECES, edgePieceOf, cornerPieceOf } from './speffz.js';

// Unico algoritmo: la J-perm. Scambia lo spigolo sopra a destra (UR) con quello sopra davanti (UF)
// e l'angolo sopra davanti a destra (UFR) con quello sopra dietro a destra (UBR).
export const J_PERM = "R U2 R' U' R U2 L' U R' U' L";
// Parità: se gli angoli sono un numero dispari, una J-perm "a vuoto" tra angoli e spigoli.
export const PARITY_ALG = J_PERM;
export const EDGE_BUFFER = ['B', 'M'];
export const CORNER_BUFFER = ['C', 'J', 'M'];
export const EDGE_TARGET = 'C';
export const CORNER_TARGET = 'B';

// Tabelle generate da tools/gen-setups.mjs (ricerca in ampiezza, verificate dai test).
export const EDGE_SETUPS = {
  A: "l' D2 l'",
  C: "",
  D: "L2 D' l2",
  E: "L2 D l'",
  F: "L D l'",
  G: "D l'",
  H: "L' D l'",
  I: "l D2 l2",
  J: "d' L D l'",
  K: "l'",
  L: "L D' l2",
  N: "d L' D' l2",
  O: "D' l'",
  P: "d' L D' l2",
  Q: "l",
  R: "L' D' l2",
  S: "D2 l'",
  T: "d L' D l'",
  U: "D2 l2",
  V: "D l2",
  W: "l2",
  X: "D' l2",
};

export const CORNER_SETUPS = {
  A: "L' D' B",
  B: "",
  D: "L2 B2",
  E: "B'",
  F: "L' B'",
  G: "D2 B",
  H: "L B'",
  I: "L D' B2",
  K: "D B",
  L: "L B2",
  N: "B' D B2",
  O: "B",
  P: "D' L B2",
  Q: "B L' B2",
  R: "L' B2",
  S: "D' B",
  T: "D L B'",
  U: "D' B2",
  V: "D2 B2",
  W: "D B2",
  X: "B2",
};

const join = (...parts) => parts.filter(Boolean).join(' ');
export const edgeSwapAlg = (l) => join(EDGE_SETUPS[l], J_PERM, EDGE_SETUPS[l] && invertAlg(EDGE_SETUPS[l]));
export const cornerSwapAlg = (l) => join(CORNER_SETUPS[l], J_PERM, CORNER_SETUPS[l] && invertAlg(CORNER_SETUPS[l]));

export function normalizeLetters(text) {
  return [...String(text).toUpperCase()].filter((c) => c >= 'A' && c <= 'X');
}

const HOME = solved();
const KINDS = {
  edges: { map: EDGE_LETTERS, pieces: EDGE_PIECES, pieceOf: edgePieceOf, buffer: EDGE_BUFFER, swap: edgeSwapAlg },
  corners: { map: CORNER_LETTERS, pieces: CORNER_PIECES, pieceOf: cornerPieceOf, buffer: CORNER_BUFFER, swap: cornerSwapAlg },
};

// Lettera "di casa" dell'adesivo che si trova ora nella posizione `letter`.
function homeLetterAt(state, kind, letter) {
  const piece = kind.pieceOf(letter);
  const colors = piece.map((l) => state[kind.map[l]]);
  const home = kind.pieces.find((p) => p.length === colors.length && p.every((l) => colors.includes(HOME[kind.map[l]])));
  const color = state[kind.map[letter]];
  return home.find((l) => HOME[kind.map[l]] === color);
}

const pieceSolved = (state, kind, piece) => piece.every((l) => state[kind.map[l]] === HOME[kind.map[l]]);
const allSolved = (state, kind) => kind.pieces.every((p) => pieceSolved(state, kind, p));

// Una lettera è giusta se è il bersaglio del pezzo nel buffer, oppure (se nel buffer c'è il pezzo buffer)
// una qualunque lettera di un pezzo non ancora risolto.
function letterIsValid(state, kind, letter) {
  if (kind.buffer.includes(letter) || !(letter in kind.map)) return false;
  const target = homeLetterAt(state, kind, kind.buffer[0]);
  if (!kind.buffer.includes(target)) return letter === target;
  return !pieceSolved(state, kind, kind.pieceOf(letter));
}

function runPhase(state, kind, letters) {
  let firstWrong = null;
  letters.forEach((l, i) => {
    if (firstWrong === null && !letterIsValid(state, kind, l)) firstWrong = i;
    if (!kind.buffer.includes(l) && l in kind.map) state = applyAlg(state, kind.swap(l));
  });
  const ok = allSolved(state, kind);
  if (!ok && firstWrong === null) firstWrong = letters.length;
  return { state, ok, firstWrong: ok ? null : firstWrong };
}

// Ordine di esecuzione: angoli, poi (se gli angoli sono dispari) una J-perm a vuoto, poi spigoli.
export function checkMemo(state, edgeLetters, cornerLetters) {
  const c = runPhase(state, KINDS.corners, cornerLetters);
  const parity = cornerLetters.length % 2 === 1;
  const e = runPhase(parity ? applyAlg(c.state, PARITY_ALG) : c.state, KINDS.edges, edgeLetters);
  return { ok: e.ok && c.ok, edgesOk: e.ok, cornersOk: c.ok, parity, firstWrongEdge: e.firstWrong, firstWrongCorner: c.firstWrong };
}

function tracePhase(state, kind, breakPreference) {
  const letters = [];
  for (let guard = 0; guard < 40 && !allSolved(state, kind); guard++) {
    let target = homeLetterAt(state, kind, kind.buffer[0]);
    if (kind.buffer.includes(target)) {
      const candidates = LETTERS.filter((l) => !kind.buffer.includes(l) && !pieceSolved(state, kind, kind.pieceOf(l)));
      target = breakPreference === 'last' ? candidates[candidates.length - 1] : candidates[0];
    }
    letters.push(target);
    state = applyAlg(state, kind.swap(target));
  }
  return { letters, state };
}

export function referenceMemo(state, { breakPreference = 'first' } = {}) {
  const c = tracePhase(state, KINDS.corners, breakPreference);
  const parity = c.letters.length % 2 === 1;
  const e = tracePhase(parity ? applyAlg(c.state, PARITY_ALG) : c.state, KINDS.edges, breakPreference);
  return { edges: e.letters, corners: c.letters, parity };
}

export const hasParity = (state) => referenceMemo(state).parity;

// Per la prova guidata: il tracciamento una lettera alla volta.
export const swapAlg = (kind, letter) => KINDS[kind].swap(letter);
export const targetLetter = (state, kind) => homeLetterAt(state, KINDS[kind], KINDS[kind].buffer[0]);
export const isValidNext = (state, kind, letter) => letterIsValid(state, KINDS[kind], letter);
export const unsolvedLetters = (state, kind) => {
  const k = KINDS[kind];
  return LETTERS.filter((l) => l in k.map && !k.buffer.includes(l) && !pieceSolved(state, k, k.pieceOf(l)));
};
// Il pezzo giusto è nella sua posizione, ma girato (spigolo capovolto o angolo ruotato).
export const pieceInPlace = (state, kind, letter) => {
  const k = KINDS[kind];
  const piece = k.pieceOf(letter);
  return !pieceSolved(state, k, piece) && homeLetterAt(state, k, letter) !== undefined && piece.includes(homeLetterAt(state, k, letter));
};
