// Esempio guidato di tracciamento degli spigoli (lezione 4).
import { solved, applyAlg, invertAlg } from './cube.js';
import { edgeSwapAlg, EDGE_SETUPS, referenceMemo } from './op.js';
import { EDGE_LETTERS } from './speffz.js';
import { COLOR_NAMES as COLOR } from './guided.js';

// Uno stato costruito apposta: 4 spigoli, preparazioni semplici (l', l, l2, nessuna).
const EXAMPLE_MEMO = ['K', 'Q', 'W', 'C'];
export const WALKTHROUGH_STATE = applyAlg(solved(), invertAlg(EXAMPLE_MEMO.map(edgeSwapAlg).join(' ')));


export function walkthroughSteps(state) {
  const memo = referenceMemo(state).edges;
  const steps = [];
  memo.forEach((letter, i) => {
    const top = COLOR[state[EDGE_LETTERS.B]], side = COLOR[state[EDGE_LETTERS.M]];
    const setup = EDGE_SETUPS[letter];
    steps.push({
      state, letter, highlight: [EDGE_LETTERS.B, EDGE_LETTERS[letter]],
      text: `Passo ${i + 1}. Nel buffer (lo spigolo sopra, a destra) c'è il pezzo ${top}-${side}. Il suo adesivo di sopra (${top}) appartiene alla posizione ${letter}: scrivi ${letter}. ` +
        (setup ? `Preparazione ${setup}, poi J-perm, poi ${invertAlg(setup)}.` : 'Nessuna preparazione: basta la J-perm.'),
    });
    state = applyAlg(state, edgeSwapAlg(letter));
  });
  steps.push({ state, letter: null, highlight: [EDGE_LETTERS.B], text: `Il buffer ha di nuovo il suo pezzo (bianco-verde) e tutti gli spigoli sono a posto. La memoria di questa mescolata era: ${memo.join(' ')}. Due coppie: ${memo.slice(0, 2).join('')} e ${memo.slice(2, 4).join('')}.` });
  return steps;
}
