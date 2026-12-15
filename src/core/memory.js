// Logica della palestra della memoria.
import { SUGGESTED } from '../content/words.js';

export const wordFor = (progress, pair) => progress.pairWords[pair] ?? SUGGESTED[pair] ?? '';

// Tutto giusto → una coppia in più; 2 o più errori → una in meno (minimo 2, massimo 12).
export function nextSequenceN(n, wrong) {
  if (wrong === 0) return Math.min(12, n + 1);
  if (wrong >= 2) return Math.max(2, n - 1);
  return n;
}

export const pairsMet = (progress) => progress.tracedPairs;

const FACE_NAME = { U: 'bianca', R: 'rossa', F: 'verde', D: 'gialla', L: 'arancione', B: 'blu' };
const COLOR_SING = { U: 'bianco', R: 'rosso', F: 'verde', D: 'giallo', L: 'arancione', B: 'blu' };
const COLOR_PLURAL = { U: 'bianchi', R: 'rossi', F: 'verdi', D: 'gialli', L: 'arancioni', B: 'blu' };
// La domanda della pausa: quanti quadratini di un colore su una faccia (la risposta cambia ogni volta).
export function distractionQuestion(state, rng = Math.random) {
  const faces = 'URFDLB';
  const face = faces[Math.floor(rng() * 6)];
  const others = faces.replace(face, '');
  const color = others[Math.floor(rng() * 5)];
  const base = faces.indexOf(face) * 9;
  const answer = [...state.slice(base, base + 9)].filter((c) => c === color).length;
  return { face, color, answer, text: `Sulla faccia ${FACE_NAME[face]} (quella con il centro ${COLOR_SING[face]}), quanti quadratini ${COLOR_PLURAL[color]} vedi?` };
}
