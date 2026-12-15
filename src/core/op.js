// Motore Old Pochmann: preparazioni, scambi, tracciamento di riferimento e verifica per simulazione.
import { solved, applyAlg, invertAlg } from './cube.js';
import { LETTERS, EDGE_LETTERS, CORNER_LETTERS, EDGE_PIECES, CORNER_PIECES, edgePieceOf, cornerPieceOf } from './speffz.js';

export const T_PERM = "R U R' U' R' F R2 U' R' U' R U R' F'";
export const Y_PERM = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
// Parità: scambia gli angoli UFR/UBR e gli spigoli UL/UB (Ra-perm modificata, con U' finale).
export const PARITY_ALG = "R U' R' U' R U R D R' U' R D' R' U2 R' U'";
export const EDGE_BUFFER = ['B', 'M'];
export const CORNER_BUFFER = ['A', 'E', 'R'];

// Tabelle generate da tools/gen-setups.mjs (ricerca in ampiezza, verificate dai test).
export const EDGE_SETUPS = {
  A: "l2 D' L2",
  C: "l2 D L2",
  D: "",
  E: "L d' L",
  F: "d' L",
  G: "L d L'",
  H: "d L'",
  I: "l D' L2",
  J: "d2 L",
  K: "l D L2",
  L: "L'",
  N: "d L",
  O: "D l' D' L2",
  P: "d' L'",
  Q: "l' D L2",
  R: "L",
  S: "l' D' L2",
  T: "d2 L'",
  U: "D' L2",
  V: "D2 L2",
  W: "D L2",
  X: "L2",
};

export const CORNER_SETUPS = {
  B: "R D' F'",
  C: "",
  D: "F R' F'",
  F: "F",
  G: "D R",
  H: "D2 F'",
  I: "F2 R",
  J: "F R",
  K: "R",
  L: "D F'",
  M: "R' F'",
  N: "R2 F'",
  O: "R F'",
  P: "F'",
  Q: "R'",
  S: "D2 R",
  T: "D' F'",
  U: "F2",
  V: "D R2",
  W: "R2",
  X: "D F2",
};

const join = (...parts) => parts.filter(Boolean).join(' ');
export const edgeSwapAlg = (l) => join(EDGE_SETUPS[l], T_PERM, EDGE_SETUPS[l] && invertAlg(EDGE_SETUPS[l]));
export const cornerSwapAlg = (l) => join(CORNER_SETUPS[l], Y_PERM, CORNER_SETUPS[l] && invertAlg(CORNER_SETUPS[l]));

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

export function checkMemo(state, edgeLetters, cornerLetters) {
  const e = runPhase(state, KINDS.edges, edgeLetters);
  const parity = edgeLetters.length % 2 === 1;
  const afterParity = parity ? applyAlg(e.state, PARITY_ALG) : e.state;
  const c = runPhase(afterParity, KINDS.corners, cornerLetters);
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
  const e = tracePhase(state, KINDS.edges, breakPreference);
  const parity = e.letters.length % 2 === 1;
  const c = tracePhase(parity ? applyAlg(e.state, PARITY_ALG) : e.state, KINDS.corners, breakPreference);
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
