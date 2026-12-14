// Esercizio sulle mosse di preparazione: data una lettera, scrivi la preparazione.
import { h, clone } from '../dom.js';
import { renderNet } from '../cubeview.js';
import { mountPlayer } from '../player.js';
import { solved } from '../../core/cube.js';
import { LETTERS, edgeStickerOf, cornerStickerOf } from '../../core/speffz.js';
import { EDGE_SETUPS, CORNER_SETUPS, EDGE_BUFFER, CORNER_BUFFER, edgeSwapAlg, cornerSwapAlg } from '../../core/op.js';
import { record, pickNext } from '../../core/repetition.js';
import { isValidSetup } from './helpers.js';

export function mount(container, ctx, { kind }) {
  const edges = kind === 'edges';
  const table = edges ? EDGE_SETUPS : CORNER_SETUPS;
  const targets = LETTERS.filter((l) => !(edges ? EDGE_BUFFER : CORNER_BUFFER).includes(l));
  const stickerOf = edges ? edgeStickerOf : cornerStickerOf;
  const spot = edges ? 'D (sopra a sinistra)' : 'C (sopra, davanti a destra)';
  const stage = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, `Le mosse di preparazione (${edges ? 'spigoli' : 'angoli'})`),
    h('p', { class: 'gentle' }, `Porta l'adesivo evidenziato nella posizione ${spot}, senza toccare il buffer. Se non serve nessuna mossa, lascia vuoto. Va bene qualunque preparazione che funziona.`), stage);

  const key = (l) => `setup:${kind}:${l}`;
  function ask() {
    const letter = pickNext(ctx.progress.quizStats, targets.map(key), Date.now()).split(':')[2];
    const input = h('input', { type: 'text', autocomplete: 'off', placeholder: "es. L' oppure D L2", 'aria-label': 'Preparazione' });
    const out = h('div');
    const check = () => {
      const ok = isValidSetup(letter, input.value, kind);
      const p = clone(ctx.progress); p.quizStats = record(p.quizStats, key(letter), ok, Date.now()); ctx.commit(p);
      out.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad') }, ok ? 'Funziona!' : 'Non ancora: prova a seguire l\'adesivo con gli occhi mentre giri.'));
    };
    const show = () => {
      out.replaceChildren(h('p', {}, 'Una preparazione possibile: ', h('span', { class: 'alg' }, table[letter] || '(nessuna)')),
        h('p', { class: 'gentle' }, 'Ecco lo scambio completo (preparazione, ' + (edges ? 'T-perm' : 'Y-perm') + ', preparazione al contrario):'));
      mountPlayer(out, solved(), edges ? edgeSwapAlg(letter) : cornerSwapAlg(letter));
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    stage.replaceChildren(h('p', {}, 'Lettera ', h('b', { class: 'big-letter' }, letter)),
      renderNet(solved(), { highlight: [stickerOf(letter)], size: 24 }),
      h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'primary', onclick: check }, 'Controlla'), h('button', { type: 'button', onclick: show }, 'Mostra'), h('button', { type: 'button', onclick: ask }, 'Prossima')),
      out);
  }
  ask();
}
