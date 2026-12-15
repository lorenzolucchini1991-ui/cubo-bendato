// Schema di lettere Speffz: su ogni faccia le lettere vanno in senso orario,
// partendo dall'angolo in alto a sinistra (angoli) o dal lato in alto (spigoli).
// Ordine delle facce: U(A–D) L(E–H) F(I–L) R(M–P) B(Q–T) D(U–X).
import { GEOMETRY } from './cube.js';

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('');

const FACE_BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
const SPEFFZ_FACES = ['U', 'L', 'F', 'R', 'B', 'D'];
const CORNER_OFFSETS = [0, 2, 8, 6]; // alto-sx, alto-dx, basso-dx, basso-sx
const EDGE_OFFSETS = [1, 5, 7, 3]; // alto, destra, basso, sinistra

export const EDGE_LETTERS = {};
export const CORNER_LETTERS = {};
SPEFFZ_FACES.forEach((f, fi) => {
  for (let k = 0; k < 4; k++) {
    const letter = LETTERS[fi * 4 + k];
    CORNER_LETTERS[letter] = FACE_BASE[f] + CORNER_OFFSETS[k];
    EDGE_LETTERS[letter] = FACE_BASE[f] + EDGE_OFFSETS[k];
  }
});

const invert = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k]));
const EDGE_BY_INDEX = invert(EDGE_LETTERS);
const CORNER_BY_INDEX = invert(CORNER_LETTERS);

export const edgeStickerOf = (letter) => EDGE_LETTERS[letter];
export const cornerStickerOf = (letter) => CORNER_LETTERS[letter];
export const letterOfEdgeSticker = (index) => EDGE_BY_INDEX[index];
export const letterOfCornerSticker = (index) => CORNER_BY_INDEX[index];

// Raggruppa gli adesivi per posizione del pezzo; la lettera U/D (se c'è) viene per prima.
function piecesOf(letterMap) {
  const groups = new Map();
  for (const [letter, idx] of Object.entries(letterMap)) {
    const k = GEOMETRY[idx].p.join(',');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(letter);
  }
  const upDown = (l) => (GEOMETRY[letterMap[l]].n[1] !== 0 ? 0 : 1);
  return [...groups.values()].map((p) => p.sort((a, b) => upDown(a) - upDown(b) || a.localeCompare(b)));
}

export const EDGE_PIECES = piecesOf(EDGE_LETTERS);
export const CORNER_PIECES = piecesOf(CORNER_LETTERS);

export const edgePieceOf = (letter) => EDGE_PIECES.find((p) => p.includes(letter));
export const cornerPieceOf = (letter) => CORNER_PIECES.find((p) => p.includes(letter));

// Indice dell'adesivo → lettera, per disegnare la mappa delle lettere.
export const letterLabels = (kind) => (kind === 'edges' ? { ...EDGE_BY_INDEX } : { ...CORNER_BY_INDEX });
