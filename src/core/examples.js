// Esempi disegnati, condivisi da lezioni e quaderno PDF: preparazioni, angolo ruotato, cubo completo.
import { solved, applyAlg, invertAlg } from './cube.js';
import { T_PERM, Y_PERM, PARITY_ALG, EDGE_SETUPS, CORNER_SETUPS, EDGE_BUFFER, CORNER_BUFFER, referenceMemo, targetLetter, swapAlg } from './op.js';
import { edgeStickerOf as E, cornerStickerOf as C } from './speffz.js';
import { COLOR_NAMES } from './guided.js';

const S0 = solved();
const col = (state, idx) => COLOR_NAMES[state[idx]];

// Gli adesivi che un algoritmo cambia, partendo dal cubo risolto.
export const algChanges = (a) => { const s = applyAlg(S0, a); return [...s].map((c, i) => (c !== S0[i] ? i : -1)).filter((i) => i >= 0); };

// Una preparazione in 4 disegni: il cubo ha un solo pezzo scambiato con il buffer.
export function setupExample(kind, l) {
  const edges = kind === 'edges';
  const sticker = edges ? E : C;
  const buf = edges ? 'B' : 'A', dest = edges ? 'D' : 'C';
  const setup = (edges ? EDGE_SETUPS : CORNER_SETUPS)[l];
  const name = edges ? 'T-perm' : 'Y-perm';
  const s0 = applyAlg(S0, invertAlg(swapAlg(kind, l)));
  const s1 = applyAlg(s0, setup);
  const s2 = applyAlg(s1, edges ? T_PERM : Y_PERM);
  const s3 = applyAlg(s2, invertAlg(setup));
  const c = col(s0, sticker(buf));
  return [
    { state: s0, highlight: [sticker(buf), sticker(l)], text: `1. Il buffer (${buf}) ha l'adesivo ${c}: deve andare nel posto ${l} (bordo nero).` },
    { state: s1, highlight: [sticker(buf), sticker(dest)], moves: setup, text: `2. Preparazione ${setup}: il posto ${l} ora è dove di solito c'è ${dest}. Il buffer non si è mosso.` },
    { state: s2, highlight: [sticker(dest)], moves: edges ? T_PERM : Y_PERM, text: `3. ${name}: l'adesivo ${c} passa dal buffer al posto ${dest}.` },
    { state: s3, highlight: [sticker(l)], moves: invertAlg(setup), text: `4. Al contrario, ${invertAlg(setup)}: tutto torna com'era e il pezzo è nel suo posto ${l}. Cubo risolto.` },
  ];
}

// Due angoli ruotati al loro posto: il buffer e quello sotto, dietro a destra.
export const TWIST_STATE = applyAlg(S0, invertAlg(`${swapAlg('corners', 'O')} ${swapAlg('corners', 'W')}`));
export function twistSteps() {
  const afterO = applyAlg(TWIST_STATE, swapAlg('corners', 'O'));
  return [
    { state: TWIST_STATE, highlight: ['A', 'E', 'R', 'O', 'T', 'W'].map(C), text: 'Due angoli sono nel loro posto ma ruotati: il buffer (A, E, R) e quello sotto, dietro a destra (O, T, W). Un angolo non si può mai ruotare da solo: i pezzi ruotati sono sempre almeno due.' },
    { state: TWIST_STATE, highlight: [C('A'), C('O')], letter: 'O', text: 'Il buffer contiene il suo pezzo (anche se ruotato), quindi non ti dà nessuna lettera: il ciclo è già finito. Lo spezzi scrivendo una lettera dell\'altro angolo ruotato: O.' },
    { state: afterO, highlight: [C('A'), C('W')], letter: 'W', text: `Ora quel pezzo è nel buffer: l'adesivo nella posizione A è il ${col(afterO, C('A'))}, che appartiene al posto W. Scrivi W.` },
    { state: applyAlg(afterO, swapAlg('corners', 'W')), highlight: [], text: 'Lettere: O W. Due lettere dello stesso pezzo: è il modo per ruotare un angolo al suo posto. Ora tutti gli angoli sono girati giusti.' },
  ];
}

// Due spigoli al loro posto ma girati: il buffer e quello davanti sopra.
export const FLIP_STATE = applyAlg(S0, invertAlg(`${swapAlg('edges', 'C')} ${swapAlg('edges', 'I')}`));
export function flipSteps() {
  const afterC = applyAlg(FLIP_STATE, swapAlg('edges', 'C'));
  return [
    { state: FLIP_STATE, highlight: ['B', 'M', 'C', 'I'].map(E), text: 'Due spigoli sono nel loro posto ma girati, con i colori invertiti: il buffer (B, M) e quello sopra, davanti (C, I). Uno spigolo non si può mai girare da solo: quelli girati sono sempre almeno due.' },
    { state: FLIP_STATE, highlight: [E('B'), E('C')], letter: 'C', text: 'Il buffer contiene il suo pezzo (anche se girato), quindi non ti dà nessuna lettera: il ciclo è già finito. Lo spezzi scrivendo una lettera dell\'altro spigolo girato: C.' },
    { state: afterC, highlight: [E('B'), E('I')], letter: 'I', text: `Ora quel pezzo è nel buffer: l'adesivo nella posizione B è il ${col(afterC, E('B'))}, che appartiene al posto I. Scrivi I.` },
    { state: applyAlg(afterC, swapAlg('edges', 'I')), highlight: [], text: 'Lettere: C I. Le due lettere dello stesso spigolo, una dopo l\'altra: è il modo per girare uno spigolo al suo posto. Contano tutte e due per la parità.' },
  ];
}

// Un cubo completo: ciclo spezzato negli spigoli, parità, angolo ruotato.
export const FULL_SCRAMBLE = "F R' L F' D' U R' D R D' R' F' D2 B2 D' R2 L2 U R' F2";
function traceRows(kind, start, letters) {
  let st = start; const buf = kind === 'edges' ? EDGE_BUFFER : CORNER_BUFFER;
  return letters.map((letter) => {
    const brk = buf.includes(targetLetter(st, kind));
    const piece = kind === 'edges' ? `${col(st, E('B'))}-${col(st, E('M'))}` : `${col(st, C('A'))}-${col(st, C('E'))}-${col(st, C('R'))}`;
    const top = kind === 'edges' ? col(st, E('B')) : col(st, C('A'));
    const text = brk
      ? `Nel buffer è tornato il suo pezzo (${piece}): il ciclo è finito, ma restano pezzi fuori posto. Ciclo spezzato: scegli un pezzo non risolto e scrivi ${letter}.`
      : `Nel buffer c'è il pezzo ${piece}. L'adesivo di sopra (${top}) va nel posto ${letter}.`;
    const row = { letter, brk, text, state: st, highlight: kind === 'edges' ? [E('B'), E(letter)] : [C('A'), C(letter)] };
    st = applyAlg(st, swapAlg(kind, letter));
    return row;
  });
}
export function fullExample() {
  const state = applyAlg(S0, FULL_SCRAMBLE);
  const m = referenceMemo(state);
  let st = state; for (const l of m.edges) st = applyAlg(st, swapAlg('edges', l));
  const cornerStart = m.parity ? applyAlg(st, PARITY_ALG) : st;
  const step = (kind, l) => {
    const setups = kind === 'edges' ? EDGE_SETUPS : CORNER_SETUPS; const name = kind === 'edges' ? 'T-perm' : 'Y-perm';
    return { kind, letter: l, moves: swapAlg(kind, l), display: setups[l] ? `${setups[l]} · ${name} · ${invertAlg(setups[l])}` : name };
  };
  return {
    scramble: FULL_SCRAMBLE, state, parity: m.parity,
    edges: traceRows('edges', state, m.edges),
    corners: traceRows('corners', cornerStart, m.corners),
    solve: [...m.edges.map((l) => step('edges', l)), ...(m.parity ? [{ kind: 'parity', letter: null, moves: PARITY_ALG, display: 'Parità' }] : []), ...m.corners.map((l) => step('corners', l))],
  };
}
