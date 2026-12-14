// Genera le tabelle delle mosse di preparazione per Old Pochmann con una ricerca in ampiezza.
// Uso: node tools/gen-setups.mjs  → stampa i due oggetti da incollare in src/core/op.js
import { solved, applyAlg } from '../src/core/cube.js';
import { LETTERS, EDGE_LETTERS, CORNER_LETTERS } from '../src/core/speffz.js';

const T = "R U R' U' R' F R2 U' R' U' R U R' F'";
const Y = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
const S0 = solved();

// Mappa "da dove viene" ogni adesivo: etichettiamo ogni facelet con un carattere unico.
const LABELS = Array.from({ length: 54 }, (_, i) => String.fromCharCode(0x100 + i)).join('');
const whereGoes = (alg) => { const s = applyAlg(LABELS, alg); const m = {}; for (let i = 0; i < 54; i++) m[s.charCodeAt(i) - 0x100] = i; return m; };
const changedBy = (alg) => { const s = applyAlg(LABELS, alg); return [...s].map((c, i) => (c.charCodeAt(0) - 0x100 !== i ? i : -1)).filter((i) => i >= 0); };

function search({ bufferSticker, swapAlg, moves, kindIndices }) {
  const swapGo = whereGoes(swapAlg);
  const spot = swapGo[bufferSticker]; // dove finisce l'adesivo del buffer: è la posizione di scambio
  // Adesivi che la preparazione non deve toccare: tutto ciò che lo scambio cambia, tranne la posizione di scambio.
  const swapSpotPiece = new Set(changedBy(swapAlg));
  const protectedIdx = [...swapSpotPiece].filter((i) => kindIndices.has(i) ? false : true);
  const bufferPiece = Object.values(kindIndices.letters).filter((i) => sameCubie(i, bufferSticker));
  const forbid = new Set([...protectedIdx, ...bufferPiece]);
  const result = {};
  for (const [letter, idx] of Object.entries(kindIndices.letters)) {
    if (bufferPiece.includes(idx)) continue;
    let frontier = [[]];
    let found = null;
    for (let depth = 0; depth <= 4 && !found; depth++) {
      const next = [];
      for (const seq of frontier) {
        if (seq.length === depth) {
          const alg = seq.join(' ');
          const go = depth ? whereGoes(alg) : Object.fromEntries([...Array(54).keys()].map((i) => [i, i]));
          if (go[idx] === spot && [...forbid].every((f) => go[f] === f)) { found = alg; break; }
          if (depth < 4) for (const m of moves) if (!seq.length || seq[seq.length - 1][0] !== m[0]) next.push([...seq, m]);
        }
      }
      frontier = next;
    }
    if (found === null) throw new Error('nessuna preparazione per ' + letter);
    result[letter] = found;
  }
  return result;
}

import { GEOMETRY } from '../src/core/cube.js';
function sameCubie(a, b) { return GEOMETRY[a].p.join() === GEOMETRY[b].p.join(); }

const withSuffixes = (fs) => fs.flatMap((f) => [f, f + "'", f + '2']);
const edgeSet = new Set(Object.values(EDGE_LETTERS)); edgeSet.letters = EDGE_LETTERS;
const cornerSet = new Set(Object.values(CORNER_LETTERS)); cornerSet.letters = CORNER_LETTERS;

// Le mosse sono in ordine di preferenza (più naturali prima).
const edges = search({ bufferSticker: EDGE_LETTERS.B, swapAlg: T, moves: withSuffixes(['L', 'D', 'l', 'd', 'M', 'E', 'S']), kindIndices: edgeSet });
const corners = search({ bufferSticker: CORNER_LETTERS.A, swapAlg: Y, moves: withSuffixes(['R', 'D', 'F']), kindIndices: cornerSet });
const fmt = (o) => '{\n' + LETTERS.filter((l) => l in o).map((l) => `  ${l}: ${JSON.stringify(o[l])},`).join('\n') + '\n}';
console.log('export const EDGE_SETUPS = ' + fmt(edges) + ';\n');
console.log('export const CORNER_SETUPS = ' + fmt(corners) + ';');
