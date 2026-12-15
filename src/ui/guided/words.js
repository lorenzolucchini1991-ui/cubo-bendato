// Fase 3: dalle lettere alle parole, poi la storia e il ripasso.
import { h, clone } from '../dom.js';
import { pairUp, wordSteps, sceneKey } from '../../core/guided.js';
import { wordFor } from '../../core/memory.js';
import { normalizeLetters } from '../../core/op.js';
import { SUGGESTED } from '../../content/words.js';
import { navRow } from '../pages/guided.js';

const NAME = { edges: 'spigoli', corners: 'angoli' };
const TIPS = [
  (a, b) => `Immagina ${a} che fa qualcosa di esagerato a ${b}.`,
  () => 'Rendila buffa o esagerata: enorme, rumorosa, colorata. Le scene strane si ricordano meglio.',
  () => 'Aggiungi un movimento: qualcosa che vola, si rompe, esplode o rimbalza.',
  () => 'Mettiti dentro la scena: cosa senti, che odore c\'è, cosa provi?',
];

export const lastStep = (trial) => wordSteps(trial).length - 1;

const wordsOf = (ctx, letters) => pairUp(letters).map((p) => (p.length === 2 ? wordFor(ctx.progress, p) : `la lettera ${p}`));

export function mount(c, ctx, api) {
  const t = api.trial;
  const steps = wordSteps(t);
  const st = steps[Math.min(t.step, steps.length - 1)];
  const isLast = t.step >= steps.length - 1;
  const forward = () => (isLast ? api.goPhase('solve') : api.next());

  if (st.type === 'none') {
    c.append(h('h2', { style: 'margin-top:0' }, 'Parole'), h('p', {}, 'Non ci sono lettere da ricordare: passiamo alla risoluzione.'), navRow(api, { onNext: forward }));
    return;
  }

  const letters = t.letters[st.kind];
  const pairs = pairUp(letters);

  if (st.type === 'words') {
    c.append(h('h2', { style: 'margin-top:0' }, `Le parole degli ${NAME[st.kind]}`),
      h('p', {}, 'Ricordare tante lettere è difficile; ricordare poche parole è facile. Per questo le lettere si leggono a due a due e ogni coppia diventa una parola.'),
      h('p', {}, 'Qui sotto ci sono le parole del tuo dizionario. Se una non ti dice niente, cambiala: una parola scelta da te si ricorda molto meglio. La modifica resta salvata nel Dizionario.'));
    const list = h('div', { class: 'guided-words' });
    for (const p of pairs) {
      if (p.length === 1) {
        list.append(h('div', { class: 'guided-word' }, h('span', { class: 'chip' }, p),
          h('span', {}, 'Lettera da sola: ricordala così com\'è, oppure pensa a una parola che inizia con ', h('b', {}, p), '.')));
        continue;
      }
      const input = h('input', { type: 'text', value: wordFor(ctx.progress, p), 'aria-label': `Parola per ${p}` });
      input.addEventListener('change', () => {
        const pr = clone(ctx.progress);
        const v = input.value.trim();
        if (!v || v === SUGGESTED[p]) delete pr.pairWords[p]; else pr.pairWords[p] = v;
        ctx.commit(pr);
        if (!v) input.value = wordFor(ctx.progress, p);
      });
      list.append(h('label', { class: 'guided-word' }, h('span', { class: 'chip' }, p), input));
    }
    c.append(list, navRow(api, { onNext: forward }));
    return;
  }

  const words = wordsOf(ctx, letters);

  if (st.type === 'scene') {
    const a = words[st.i], b = words[st.i + 1];
    const key = sceneKey(st.kind, pairs, st.i);
    const total = Math.max(1, words.length - 1);
    c.append(h('h2', { style: 'margin-top:0' }, `La storia degli ${NAME[st.kind]} · scena ${st.i + 1} di ${total}`),
      st.i === 0 ? h('p', {}, 'Ora colleghiamo le parole in una storia, due alla volta. Ogni scena contiene la parola di prima e quella dopo, così una ti porta all\'altra.') : '',
      h('p', { class: 'scene-words' }, h('b', {}, a), ...(b ? [' → ', h('b', {}, b)] : [])),
      h('div', { class: 'hint' }, h('b', {}, 'Consiglio: '), b ? TIPS[st.i % TIPS.length](a, b) : `Immagina ${a} in modo esagerato, buffo, in movimento.`));
    const area = h('textarea', { rows: '2', 'aria-label': 'La tua scena', placeholder: 'Scrivi la tua scena (facoltativo)…' });
    area.value = t.words[key] ?? '';
    area.addEventListener('input', () => { t.words[key] = area.value; api.save(); });
    c.append(h('p', { class: 'gentle' }, 'Puoi scriverla qui sotto, o solo immaginarla. Prenditi il tempo che ti serve.'), area, navRow(api, { onNext: forward }));
    return;
  }

  // Ripasso: la storia completa, poi si nasconde e si riscrivono le coppie.
  const area = h('div');
  const showStory = () => {
    area.replaceChildren(
      h('p', {}, 'Chiudi gli occhi e ripercorri la storia dall\'inizio alla fine, scena per scena. Poi premi il pulsante: le parole si nascondono e provi a riscrivere le lettere.'),
      h('ol', { class: 'story' }, ...words.map((w, i) => h('li', {}, h('b', {}, w), ' ', h('span', { class: 'chip' }, pairs[i]), t.words[sceneKey(st.kind, pairs, i)] ? h('div', { class: 'gentle' }, t.words[sceneKey(st.kind, pairs, i)]) : ''))),
      h('button', { type: 'button', class: 'primary', onclick: ask }, 'Nascondi e prova a ricordare'));
  };
  const ask = () => {
    const input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', 'aria-label': 'Le tue lettere', placeholder: 'Es. AB CD E' });
    const out = h('div');
    const check = () => {
      const got = pairUp(normalizeLetters(input.value));
      const rows = pairs.map((p, i) => h('li', { class: got[i] === p ? 'ok' : 'bad' }, got[i] === p ? `${p} ✓` : `${got[i] ?? '—'} → era ${p} (${words[i]})`));
      const all = got.length === pairs.length && rows.every((r) => r.className === 'ok');
      out.replaceChildren(h('div', { class: 'feedback ' + (all ? 'ok' : 'bad') }, all ? 'Perfetto, te le sei ricordate tutte!' : 'Quasi! Ecco dove ripassare:', h('ul', { class: 'recall-list' }, ...rows)),
        h('div', { class: 'row' }, h('button', { type: 'button', onclick: showStory }, 'Rivedi la storia e riprova')));
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    area.replaceChildren(h('p', {}, `Scrivi le lettere degli ${NAME[st.kind]} in ordine (${letters.length} lettere). Gli spazi non contano.`),
      h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'primary', onclick: check }, 'Controlla')), out);
    input.focus({ preventScroll: true });
  };
  c.append(h('h2', { style: 'margin-top:0' }, `Ripasso degli ${NAME[st.kind]}`), area,
    navRow(api, { onNext: forward, next: isLast ? 'Passiamo a risolvere ▶' : 'Avanti ▶' }));
  showStory();
}
