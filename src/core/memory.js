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
