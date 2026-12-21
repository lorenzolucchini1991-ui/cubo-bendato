// Viste 3D per il quiz: da davanti (sopra, davanti, destra), da dietro (sopra, dietro, sinistra), da sotto (davanti, destra, sotto).
import { applyAlg } from './cube.js';

const LAB = Array.from({ length: 54 }, (_, i) => String.fromCharCode(0x100 + i)).join('');
const BACK = applyAlg(LAB, 'y2'); // BACK[j] = adesivo originale che, girando intorno al cubo, si vede in j
const TO_BACK = {};
for (let j = 0; j < 54; j++) TO_BACK[BACK.charCodeAt(j) - 0x100] = j;

export function viewOf(idx) {
  const face = 'URFDLB'[Math.floor(idx / 9)];
  if (face === 'D') return 'below';
  return face === 'B' || face === 'L' ? 'back' : 'front';
}
export const viewState = (state, view) => (view === 'back' ? applyAlg(state, 'y2') : state);
export const viewIndex = (idx, view) => (view === 'back' ? TO_BACK[idx] : idx);
export const originalIndex = (j, view) => (view === 'back' ? BACK.charCodeAt(j) - 0x100 : j);
export const VIEW_LABELS = {
  front: 'Visto da davanti: bianco sopra, arancione davanti.',
  back: 'Visto da dietro: è come se girassi intorno al cubo. Il bianco resta sopra; davanti vedi il rosso e a destra il blu.',
  below: 'Visto da sotto: è come se guardassi il cubo dal basso. Vedi l\'arancione davanti, il verde a destra e sotto il giallo.',
};
