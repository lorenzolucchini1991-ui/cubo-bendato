import { h, clone } from '../dom.js';
import { LETTERS } from '../../core/speffz.js';
import { SUGGESTED } from '../../content/words.js';

export function render(root, app) {
  let first = 'A';
  let query = '';
  const tabs = h('div', { class: 'tabs' });
  const grid = h('div', { class: 'dict' });
  const search = h('input', { type: 'text', placeholder: 'Cerca una coppia o una parola…', 'aria-label': 'Cerca' });
  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); draw(); });
  root.append(h('h1', {}, 'Dizionario delle coppie'),
    h('p', { class: 'lead' }, 'Una parola per ogni coppia di lettere. Cambia liberamente quelle che non ti dicono niente: le tue sono in grassetto.'),
    search, tabs, grid);

  function setWord(pair, value) {
    const p = clone(app.progress);
    const v = value.trim();
    if (!v || v === SUGGESTED[pair]) delete p.pairWords[pair]; else p.pairWords[pair] = v;
    app.commit(p);
  }

  function draw() {
    tabs.replaceChildren(...LETTERS.map((l) => h('button', { type: 'button', class: l === first && !query ? 'active' : '', onclick: () => { first = l; query = ''; search.value = ''; draw(); } }, l)));
    const pairs = query
      ? Object.keys(SUGGESTED).filter((pr) => pr.toLowerCase().startsWith(query) || (app.progress.pairWords[pr] ?? SUGGESTED[pr]).toLowerCase().includes(query))
      : LETTERS.filter((b) => b !== first).map((b) => first + b);
    grid.replaceChildren(...pairs.map((pair) => {
      const mine = pair in app.progress.pairWords;
      const input = h('input', { type: 'text', value: app.progress.pairWords[pair] ?? SUGGESTED[pair], 'aria-label': `Parola per ${pair}` });
      input.addEventListener('change', () => { setWord(pair, input.value); draw(); });
      return h('label', { class: mine ? 'mine' : '', 'data-pair': pair }, h('b', {}, pair), input,
        mine ? h('button', { type: 'button', title: 'Ripristina il suggerimento', onclick: (e) => { e.preventDefault(); setWord(pair, ''); draw(); } }, '↺') : '');
    }));
  }
  draw();
}
