import { h } from '../dom.js';
import { EXERCISES } from '../exercises/index.js';
import { lessonContext } from './lesson.js';

// Palestra: niente contatori né serie di giorni. Si apre quando si vuole.
export function render(root, app) {
  const ctx = lessonContext(app, null);
  root.append(h('h1', {}, 'Palestra della memoria'),
    h('p', { class: 'lead' }, 'Pochi minuti quando ti va. Ti propongo per primi i punti dove sbagli di più.'),
    h('p', {}, h('a', { href: '#/dizionario' }, 'Apri il dizionario delle coppie →')));
  const cards = [['doUndo'], ['pairWords'], ['sequenceRecall']];
  for (const [id] of cards) {
    const slot = h('section', { class: 'card exercise', 'data-exercise': id });
    root.append(slot);
    EXERCISES[id]().then((mount) => mount(slot, ctx));
  }
  const review = h('section', { class: 'card exercise', 'data-exercise': 'review' });
  const inner = h('div');
  const pick = (id) => { inner.replaceChildren(); EXERCISES[id]().then((mount) => mount(inner, ctx)); };
  review.append(h('h2', { style: 'margin-top:0' }, 'Ripasso lettere'),
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => pick('letterQuiz:edges') }, 'Quiz spigoli'), h('button', { type: 'button', onclick: () => pick('letterQuiz:corners') }, 'Quiz angoli'), h('button', { type: 'button', onclick: () => pick('letterQuiz:mixed') }, 'Quiz misto: spigoli e angoli'),
      h('button', { type: 'button', onclick: () => pick('letterFill:edges') }, 'Cubo vuoto: spigoli'), h('button', { type: 'button', onclick: () => pick('letterFill:corners') }, 'Cubo vuoto: angoli')), inner);
  root.append(review);
  pick('letterQuiz:edges');
}
