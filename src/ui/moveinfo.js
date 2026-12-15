// Spiegazione visiva delle mosse: frecce sul cubo isometrico e descrizione in italiano.
import { applyMove } from '../core/cube.js';

const LABELS = Array.from({ length: 54 }, (_, i) => String.fromCharCode(0x100 + i)).join('');
const FACES = ['U', 'R', 'F', 'D', 'L', 'B'];

// Faccia di arrivo di ogni adesivo dopo la mossa.
function destinations(move) {
  const s = applyMove(LABELS, move);
  const dest = new Array(54);
  for (let j = 0; j < 54; j++) dest[s.charCodeAt(j) - 0x100] = FACES[Math.floor(j / 9)];
  return dest;
}

const DIR = { U: 'up', D: 'down', L: 'left', R: 'right' };

// Frecce: per le mosse che spostano adesivi della faccia davanti, una freccia per colonna/riga coinvolta;
// per le altre (F, B, S…), una freccia sulle righe della faccia sopra.
export function moveArrows(move) {
  const half = move.endsWith('2');
  const quarter = half ? move.slice(0, -1) : move;
  const dest = destinations(quarter);
  const arrows = [];
  const scan = (face, base) => {
    const seen = new Set();
    for (let i = 0; i < 9; i++) {
      const d = dest[base + i];
      if (d === face) continue;
      const vertical = d === 'U' || d === 'D' || d === 'F' || d === 'B';
      const kind = face === 'F' && vertical ? 'col' : 'row';
      const index = kind === 'col' ? i % 3 : Math.floor(i / 3);
      const key = kind + index;
      if (seen.has(key)) continue;
      seen.add(key);
      arrows.push({ face, kind, index, dir: DIR[d], ...(half ? { half: true } : {}) });
    }
  };
  scan('F', 18);
  if (!arrows.length) scan('U', 0);
  return arrows.sort((a, b) => a.index - b.index);
}

const NAMES = {
  R: 'La faccia destra', L: 'La faccia sinistra', U: 'La faccia sopra', D: 'La faccia sotto', F: 'La faccia davanti', B: 'La faccia dietro',
  M: 'Lo strato centrale verticale', E: 'Lo strato centrale orizzontale', S: 'Lo strato centrale tra davanti e dietro',
  r: 'Due strati a destra (faccia destra + strato centrale)', l: 'Due strati a sinistra (faccia sinistra + strato centrale)',
  u: 'Due strati sopra (faccia sopra + strato centrale)', d: 'Due strati sotto (faccia sotto + strato centrale)',
  f: 'Due strati davanti (faccia davanti + strato centrale)', b: 'Due strati dietro (faccia dietro + strato centrale)',
  x: 'Tutto il cubo, come R', y: 'Tutto il cubo, come U', z: 'Tutto il cubo, come F',
};
const PHRASE = {
  F: { up: 'la parte davanti sale verso l\'alto', down: 'la parte davanti scende verso il basso', left: 'la parte davanti va verso sinistra', right: 'la parte davanti va verso destra' },
  U: { right: 'guardando il cubo da davanti, in alto va verso destra (come le lancette)', left: 'guardando il cubo da davanti, in alto va verso sinistra (al contrario delle lancette)' },
};

export function describeMove(move) {
  const a = moveArrows(move)[0];
  const base = `${NAMES[move[0]]}: ${PHRASE[a.face][a.dir]}`;
  return a.half ? `${base}, mezzo giro (due quarti: il verso non conta).` : `${base}, un quarto di giro.`;
}
