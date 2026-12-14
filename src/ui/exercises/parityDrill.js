// Riconoscere la parità: 10 mescolate, "c'è parità?".
import { h } from '../dom.js';
import { renderNet } from '../cubeview.js';
import { solved, applyAlg } from '../../core/cube.js';
import { randomScramble } from '../../core/scramble.js';
import { hasParity, referenceMemo } from '../../core/op.js';

const SESSION = 10;

export function mount(container, ctx) {
  let asked = 0, right = 0;
  const stage = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, 'C\'è parità?'),
    h('p', { class: 'gentle' }, 'Traccia gli spigoli (anche solo contandoli) e decidi: il numero di lettere è dispari? Dieci mescolate per sessione, con calma.'), stage);

  function ask() {
    if (asked >= SESSION) {
      ctx.setMax('parityBest', right);
      stage.replaceChildren(h('p', { class: 'big-letter' }, `${right} / ${SESSION}`),
        h('button', { type: 'button', class: 'primary', onclick: () => { asked = 0; right = 0; ask(); } }, 'Nuova sessione'));
      return;
    }
    const scramble = randomScramble();
    const s = applyAlg(solved(), scramble);
    const answer = (yes) => {
      const truth = hasParity(s);
      asked++; if (yes === truth) right++;
      const n = referenceMemo(s).edges.length;
      stage.replaceChildren(h('div', { class: 'feedback ' + (yes === truth ? 'ok' : 'bad') }, `${yes === truth ? 'Giusto' : 'Non proprio'}: gli spigoli hanno ${n} lettere, quindi ${truth ? 'c\'è' : 'non c\'è'} parità.`),
        h('button', { type: 'button', class: 'primary', onclick: ask }, 'Avanti'));
    };
    stage.replaceChildren(h('p', { class: 'counter' }, `Mescolata ${asked + 1} di ${SESSION}`), h('div', { class: 'scramble' }, scramble), renderNet(s, { size: 24 }),
      h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => answer(true) }, 'Sì, c\'è parità'), h('button', { type: 'button', onclick: () => answer(false) }, 'No')));
  }
  ask();
}
