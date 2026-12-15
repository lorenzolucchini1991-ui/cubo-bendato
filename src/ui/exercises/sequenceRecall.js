// Sequenza da ricordare: guarda le coppie, una breve pausa con una distrazione, poi riscrivile.
import { h, clone } from '../dom.js';
import { renderNet } from '../cubeview.js';
import { solved, applyAlg } from '../../core/cube.js';
import { randomScramble } from '../../core/scramble.js';
import { LETTERS } from '../../core/speffz.js';
import { normalizeLetters } from '../../core/op.js';
import { wordFor, nextSequenceN } from '../../core/memory.js';
import { pairsOf } from './helpers.js';

const randomPair = () => { const a = LETTERS[Math.floor(Math.random() * 24)]; let b; do b = LETTERS[Math.floor(Math.random() * 24)]; while (b === a); return a + b; };

export function mount(container, ctx) {
  const lessonMode = ctx.lesson === 7;
  const pause = lessonMode ? 60 : 30;
  const stage = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, 'Sequenza da ricordare'),
    h('p', { class: 'gentle' }, `Ti mostro alcune coppie di lettere con la tua parola: crea una piccola storia. Poi una pausa di ${pause} secondi con una domanda per distrarti, e alla fine le riscrivi.` + (lessonMode ? ' Per superare la lezione: 10 coppie tutte giuste.' : '')), stage);

  let timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  function start() {
    clear();
    const n = ctx.progress.gym.sequenceN;
    const nInput = h('input', { type: 'number', min: '2', max: '12', value: String(n), style: 'max-width:5rem', 'aria-label': 'Numero di coppie' });
    stage.replaceChildren(h('div', { class: 'row' }, h('label', {}, 'Coppie: '), nInput,
      h('button', { type: 'button', class: 'primary', onclick: () => {
        const v = Math.max(2, Math.min(12, Number(nInput.value) || n));
        if (v !== ctx.progress.gym.sequenceN) { const p = clone(ctx.progress); p.gym.sequenceN = v; ctx.commit(p); }
        show(v);
      } }, 'Inizia')));
  }

  function show(n) {
    const pairs = Array.from({ length: n }, randomPair);
    stage.replaceChildren(h('p', { class: 'pairs' }, pairs.join(' ')),
      h('p', { class: 'gentle' }, pairs.map((p) => wordFor(ctx.progress, p)).join(' · ')),
      h('p', { class: 'gentle' }, 'Prenditi tutto il tempo che ti serve.'),
      h('button', { type: 'button', class: 'primary', onclick: () => distraction(pairs) }, 'Le ho memorizzate'));
  }

  function distraction(pairs) {
    clear();
    const s = applyAlg(solved(), randomScramble());
    const red = [...s].filter((c, i) => c === 'R' && i % 9 !== 4).length;
    const input = h('input', { type: 'number', 'aria-label': 'Quadratini rossi', style: 'max-width:6rem' });
    const out = h('div');
    const go = h('button', { type: 'button', class: 'primary', disabled: true, onclick: () => recall(pairs) }, 'Ora riscrivi le coppie');
    stage.replaceChildren(h('p', {}, 'Pausa! Intanto: quanti quadratini rossi vedi (centri esclusi)?'), renderNet(s, { size: 22 }),
      h('div', { class: 'row' }, input, h('button', { type: 'button', onclick: () => { out.replaceChildren(h('div', { class: 'feedback ' + (Number(input.value) === red ? 'ok' : 'bad') }, `Erano ${red}.`)); } }, 'Controlla')),
      out, h('p', { class: 'gentle' }, 'Il pulsante si attiva al termine della pausa.'), go);
    timers.push(setTimeout(() => { if (container.isConnected) go.disabled = false; }, pause * 1000));
  }

  function recall(pairs) {
    const input = h('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Coppie ricordate', placeholder: 'es. MA GO TE' });
    const check = () => {
      const typed = pairsOf(normalizeLetters(input.value));
      const wrong = pairs.reduce((w, p, i) => w + (typed[i] === p ? 0 : 1), 0);
      const next = nextSequenceN(pairs.length, wrong);
      const p = clone(ctx.progress); p.gym.sequenceN = next; ctx.commit(p);
      if (lessonMode && wrong === 0 && pairs.length >= 10) ctx.bump('recall10');
      stage.replaceChildren(h('div', { class: 'feedback ' + (wrong === 0 ? 'ok' : 'bad') }, wrong === 0 ? 'Tutte giuste!' : `${pairs.length - wrong} giuste su ${pairs.length}.`),
        h('p', {}, 'Erano: ', h('span', { class: 'alg' }, pairs.join(' '))),
        h('p', { class: 'gentle' }, `La prossima volta: ${next} coppie.`),
        h('button', { type: 'button', class: 'primary', onclick: start }, 'Ancora'));
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    stage.replaceChildren(h('p', {}, 'Scrivi le coppie nell\'ordine:'), h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'primary', onclick: check }, 'Controlla')));
    input.focus({ preventScroll: true });
  }

  start();
}
