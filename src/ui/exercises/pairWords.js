// Coppie → parole: ricordi la tua parola per una coppia di lettere? Puoi anche cambiarla.
import { h, clone } from '../dom.js';
import { LETTERS } from '../../core/speffz.js';
import { record, pickNext } from '../../core/repetition.js';
import { wordFor, pairsMet } from '../../core/memory.js';

const ALL = LETTERS.flatMap((a) => LETTERS.filter((b) => b !== a).map((b) => a + b));

export function mount(container, ctx) {
  const stage = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, 'Coppie → parole'),
    h('p', { class: 'gentle' }, 'Guarda la coppia e pensa alla tua parola, poi controlla. Se una parola non ti dice niente, cambiala: quelle scelte da te si ricordano meglio.'), stage);
  const key = (pair) => `pair:${pair}`;

  function ask() {
    const met = pairsMet(ctx.progress);
    const pool = met.length && Math.random() < 0.7 ? met : ALL;
    const pair = pickNext(ctx.progress.quizStats, pool.map(key), Date.now()).slice(5);
    const reveal = h('div');
    const answer = (knew) => {
      const p = clone(ctx.progress); p.quizStats = record(p.quizStats, key(pair), knew, Date.now()); ctx.commit(p); ctx.bump('wordsPracticed'); ask();
    };
    const showWord = () => {
      const input = h('input', { type: 'text', value: wordFor(ctx.progress, pair), 'aria-label': `Parola per ${pair}` });
      const saveWord = () => { const v = input.value.trim(); if (!v) return; const p = clone(ctx.progress); p.pairWords[pair] = v; ctx.commit(p); };
      input.addEventListener('change', saveWord);
      reveal.replaceChildren(h('div', { class: 'row' }, input, h('button', { type: 'button', onclick: saveWord }, 'Usa questa parola')),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => { saveWord(); answer(true); } }, 'Me la ricordavo'), h('button', { type: 'button', onclick: () => { saveWord(); answer(false); } }, 'Non me la ricordavo')));
    };
    stage.replaceChildren(h('p', { class: 'big-letter' }, pair), reveal);
    reveal.append(h('button', { type: 'button', class: 'primary', onclick: showWord }, 'Mostra la parola'));
  }
  ask();
}
