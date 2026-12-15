// Esempio guidato di tracciamento degli spigoli (lezione 4).
import { solved, applyAlg, invertAlg } from './cube.js';
import { edgeSwapAlg, EDGE_SETUPS, referenceMemo } from './op.js';
import { EDGE_LETTERS } from './speffz.js';

// Uno stato costruito apposta: 4 spigoli sul lato sinistro, preparazioni semplici (L', L2, L, nessuna).
const EXAMPLE_MEMO = ['L', 'X', 'R', 'D'];
export const WALKTHROUGH_STATE = applyAlg(solved(), invertAlg(EXAMPLE_MEMO.map(edgeSwapAlg).join(' ')));

const COLOR = { U: 'bianco', F: 'verde', R: 'rosso', B: 'blu', L: 'arancione', D: 'giallo' };

export function walkthroughSteps(state) {
  const memo = referenceMemo(state).edges;
  const steps = [];
  memo.forEach((letter, i) => {
    const top = COLOR[state[EDGE_LETTERS.B]], side = COLOR[state[EDGE_LETTERS.M]];
    const setup = EDGE_SETUPS[letter];
    steps.push({
      state, letter, highlight: [EDGE_LETTERS.B, EDGE_LETTERS[letter]],
      text: `Passo ${i + 1}. Nel buffer (lo spigolo sopra, a destra) c'è il pezzo ${top}-${side}. Il suo adesivo di sopra (${top}) appartiene alla posizione ${letter}: scrivi ${letter}. ` +
        (setup ? `Preparazione ${setup}, poi T-perm, poi ${invertAlg(setup)}.` : 'Nessuna preparazione: basta la T-perm.'),
    });
    state = applyAlg(state, edgeSwapAlg(letter));
  });
  steps.push({ state, letter: null, highlight: [EDGE_LETTERS.B], text: `Il buffer ha di nuovo il suo pezzo (bianco-rosso) e tutti gli spigoli sono a posto. La memoria di questa mescolata era: ${memo.join(' ')}. Due coppie: ${memo.slice(0, 2).join('')} e ${memo.slice(2, 4).join('')}.` });
  return steps;
}
