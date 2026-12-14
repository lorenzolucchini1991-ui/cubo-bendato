import { h } from '../dom.js';
import { LESSONS } from '../../content/lessons.js';
import { isUnlocked } from '../../core/progress.js';

export function render(root, app) {
  const p = app.progress;
  root.append(
    h('h1', {}, 'Il tuo percorso'),
    h('p', { class: 'lead' }, 'Otto lezioni, al tuo ritmo. Ognuna si apre quando hai finito la precedente; puoi sempre tornare indietro.'),
    h('ul', { class: 'lesson-list' }, LESSONS.map((l) => {
      const state = p.lessons[l.n];
      const open = isUnlocked(p, l.n);
      const inner = [h('span', { class: 'num' }, state.done ? '✓' : String(l.n)), h('span', {}, l.title)];
      if (!open) return h('li', {}, h('span', { class: 'locked', 'aria-disabled': 'true' }, ...inner, h('span', { class: 'tag' }, 'chiusa')));
      return h('li', { class: state.done ? 'done' : '' }, h('a', { href: `#/lezione/${l.n}` }, ...inner, h('span', { class: 'tag' }, state.done ? 'superata' : '')));
    })),
    h('div', { class: 'card' },
      h('h2', { style: 'margin-top:0' }, 'Palestra della memoria'),
      h('p', {}, 'Esercizi brevi da fare quando vuoi: parole per le coppie di lettere, sequenze da ricordare, ripasso delle lettere.'),
      h('a', { href: '#/palestra', class: 'btn primary' }, 'Vai alla palestra')),
  );
}
