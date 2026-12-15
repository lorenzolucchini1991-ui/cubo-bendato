// "Cubo vuoto": quali adesivi riempire con le lettere e come correggerli.
import { LETTERS, edgeStickerOf, cornerStickerOf, letterOfEdgeSticker, letterOfCornerSticker } from './speffz.js';

// faceStart: null = tutte le 24 lettere; 0, 4, 8… = solo le 4 lettere di quella faccia.
export function fillTargets(kind, faceStart = null) {
  const stickerOf = kind === 'edges' ? edgeStickerOf : cornerStickerOf;
  const letters = faceStart === null ? LETTERS : LETTERS.slice(faceStart, faceStart + 4);
  return letters.map((letter) => ({ letter, idx: stickerOf(letter) }));
}

// answers: { indiceAdesivo: testo scritto } → { indiceAdesivo: giusto? }
export function checkFill(kind, answers) {
  const letterOf = kind === 'edges' ? letterOfEdgeSticker : letterOfCornerSticker;
  const out = {};
  for (const [idx, text] of Object.entries(answers)) out[idx] = String(text ?? '').trim().toUpperCase() === letterOf(Number(idx));
  return out;
}

const FACE_NAMES = ['bianca', 'arancione', 'verde', 'rossa', 'blu', 'gialla'];
const EDGE_SPOTS = ['sopra il centro', 'a destra del centro', 'sotto il centro', 'a sinistra del centro'];
const CORNER_SPOTS = ['angolo in alto a sinistra', 'angolo in alto a destra', 'angolo in basso a destra', 'angolo in basso a sinistra'];

// Dove si trova una lettera, a parole: "faccia bianca, a sinistra del centro".
export function placeOf(kind, letter) {
  const i = LETTERS.indexOf(letter);
  return `faccia ${FACE_NAMES[Math.floor(i / 4)]}, ${(kind === 'edges' ? EDGE_SPOTS : CORNER_SPOTS)[i % 4]}`;
}
