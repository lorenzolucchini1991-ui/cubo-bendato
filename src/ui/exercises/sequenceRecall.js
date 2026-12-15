// Sequenza da ricordare: guarda le coppie, una breve pausa con una distrazione, poi riscrivile.
import { h, clone } from '../dom.js';
import { renderNet } from '../cubeview.js';
import { solved, applyAlg } from '../../core/cube.js';
import { randomScramble } from '../../core/scramble.js';
import { LETTERS } from '../../core/speffz.js';
import { normalizeLetters } from '../../core/op.js';
import { wordFor, nextSequenceN, distractionQuestion } from '../../core/memory.js';
import { pairsOf } from './helpers.js';

const randomPair = () => { const a = LETTERS[Math.floor(Math.random() * 24)]; let b; do b = LETTERS[Math.floor(Math.random() * 24)]; while (b === a); return a + b; };

export function mount(container, ctx) {
  const lessonMode = ctx.lesson === 7;
  const pause = lessonMode ? 60 : 30;
  const stage = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, 'Sequenza da ricordare'),
    h('p', { class: 'gentle' }, 'Allena il momento prima di bendarti: tenere a mente le lettere per qualche minuto. Quattro passi: guardi le coppie e crei una storia, fai una pausa, riscrivi le lettere, controlli.' + (lessonMode ? ' Per superare la lezione: 10 coppie tutte giuste.' : '')), stage);
  const stepTitle = (n, text) => h('h3', { class: 'seq-step' }, `Passo ${n} di 4 · ${text}`);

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
    const words = pairs.map((p) => wordFor(ctx.progress, p));
    stage.replaceChildren(stepTitle(1, 'Guarda e crea la storia'),
      h('p', {}, 'Ogni coppia di lettere ha la sua parola. Collega le parole in una piccola storia, nell\'ordine, con scene buffe ed esagerate.'),
      h('ol', { class: 'seq-list' }, ...pairs.map((p, i) => h('li', {}, h('span', { class: 'chip' }, p), ' → ', h('b', {}, words[i])))),
      h('div', { class: 'hint' }, h('b', {}, 'Esempio: '), words.length >= 2 ? `"${words[0]}" fa qualcosa di strano con "${words[1]}", poi "${words[1]}" incontra "${words[2] ?? '…'}"…` : `immagina "${words[0]}" in modo esagerato.`),
      h('p', { class: 'gentle' }, 'Prenditi tutto il tempo che ti serve. Quando la storia c\'è, premi il pulsante: le coppie spariscono.'),
      h('button', { type: 'button', class: 'primary', onclick: () => distraction(pairs) }, 'Le ho memorizzate'));
  }

  function distraction(pairs) {
    clear();
    const s = applyAlg(solved(), randomScramble());
    const q = distractionQuestion(s);
    const input = h('input', { type: 'number', min: '0', max: '9', 'aria-label': 'Quanti quadratini', style: 'max-width:6rem' });
    const out = h('div');
    const go = h('button', { type: 'button', class: 'primary', disabled: true, onclick: () => recall(pairs) }, 'Ora riscrivi le lettere');
    const left = h('p', { class: 'gentle', 'aria-live': 'polite' });
    stage.replaceChildren(stepTitle(2, 'Pausa'),
      h('p', {}, 'Le coppie sono sparite. Per non ripeterle a memoria, intanto rispondi a questa domanda. Non conta per il risultato: serve solo a distrarti.'),
      h('p', {}, h('b', {}, q.text)), renderNet(s, { size: 22 }),
      h('div', { class: 'row' }, input, h('button', { type: 'button', onclick: () => { out.replaceChildren(h('div', { class: 'feedback ' + (Number(input.value) === q.answer ? 'ok' : 'bad') }, Number(input.value) === q.answer ? `Giusto, erano ${q.answer}.` : `Erano ${q.answer}.`)); } }, 'Controlla')),
      out, left, go);
    let remaining = pause;
    const tick = () => {
      if (!container.isConnected) return;
      if (remaining <= 0) { left.textContent = 'La pausa è finita: ora ripercorri la storia nella testa e riscrivi le lettere.'; go.disabled = false; return; }
      left.textContent = `Ancora ${remaining} secondi di pausa, poi potrai riscrivere le lettere.`;
      remaining--;
      timers.push(setTimeout(tick, 1000));
    };
    tick();
  }

  function recall(pairs) {
    const input = h('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Coppie ricordate', placeholder: 'es. MA GO TE' });
    const check = () => {
      const typed = pairsOf(normalizeLetters(input.value));
      const wrong = pairs.reduce((w, p, i) => w + (typed[i] === p ? 0 : 1), 0);
      const next = nextSequenceN(pairs.length, wrong);
      const p = clone(ctx.progress); p.gym.sequenceN = next; ctx.commit(p);
      if (lessonMode && wrong === 0 && pairs.length >= 10) ctx.bump('recall10');
      stage.replaceChildren(stepTitle(4, 'Controllo'), h('div', { class: 'feedback ' + (wrong === 0 ? 'ok' : 'bad') }, wrong === 0 ? 'Tutte giuste!' : `${pairs.length - wrong} giuste su ${pairs.length}.`),
        h('ol', { class: 'seq-list' }, ...pairs.map((p, i) => h('li', { class: typed[i] === p ? 'ok' : 'bad' }, h('span', { class: 'chip' }, p), ` → ${wordFor(ctx.progress, p)}`, typed[i] === p ? ' ✓' : ` (hai scritto ${typed[i] ?? 'niente'})`))),
        h('p', { class: 'gentle' }, wrong === 0 ? `Bravo! La prossima volta: ${next} coppie.` : `La prossima volta: ${next} coppie. Ripassare la storia con calma è il modo migliore per migliorare.`),
        h('button', { type: 'button', class: 'primary', onclick: start }, 'Ancora'));
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    stage.replaceChildren(stepTitle(3, 'Ricorda'),
      h('p', {}, 'Ripercorri la storia dall\'inizio. Da ogni parola risali alla sua coppia e scrivi le LETTERE (non le parole), in ordine. Gli spazi non contano: va bene "MA GO TE" o "MAGOTE".'),
      h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'primary', onclick: check }, 'Controlla')));
    input.focus({ preventScroll: true });
  }

  start();
}
