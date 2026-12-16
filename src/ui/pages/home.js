import { h } from '../dom.js';
import { LESSONS } from '../../content/lessons.js';
import { isUnlocked } from '../../core/progress.js';
import { nextStep } from '../../core/nextStep.js';

export function render(root, app) {
  const p = app.progress;
  const step = nextStep(p);
  root.append(
    h('section', { class: 'card next-step', 'aria-label': 'Il tuo prossimo passo' },
      h('p', { class: 'eyebrow' }, 'Il tuo prossimo passo'),
      h('h2', {}, step.title),
      h('p', { class: 'meta' }, `${step.needsCube ? '🧊 Con il cubo in mano' : '📱 Basta il sito, niente cubo'} · circa ${step.minutes} minuti`),
      h('p', {}, step.text),
      h('p', { class: 'meta' }, step.progress),
      h('a', { href: step.href, class: 'btn primary' }, step.label),
      step.alt ? h('p', { class: 'alt' }, h('a', { href: step.alt.href }, step.alt.text)) : ''),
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
