// Fase 2: trovare le lettere una alla volta, con aiuti a gradini.
import { h, clone } from '../dom.js';
import { LEVELS, traceStatus, acceptLetter, hints, pairUp, trialState, hasParityTrial, wrongReason } from '../../core/guided.js';
import { placeOf } from '../../core/letterFill.js';
import { EDGE_LETTERS, CORNER_LETTERS } from '../../core/speffz.js';
import { record } from '../../core/repetition.js';
import { renderNet } from '../cubeview.js';
import { letterMap } from '../pages/lesson.js';
import { navRow } from '../pages/guided.js';

const NAME = { edges: 'spigoli', corners: 'angoli' };
const ONE = { edges: 'spigolo', corners: 'angolo' };
const MAP = { edges: EDGE_LETTERS, corners: CORNER_LETTERS };
const ALG = { edges: 'J-perm', corners: 'J-perm' };

export const lastStep = (trial) => LEVELS[trial.level].kinds.length * 3 - 1;

const chips = (letters) => h('div', { class: 'pair-chips' }, ...pairUp(letters).map((p) => h('span', { class: 'chip' }, p)));

export function mount(c, ctx, api) {
  const t = api.trial;
  const kinds = LEVELS[t.level].kinds;
  const step = Math.min(t.step, lastStep(t));
  const kind = kinds[Math.floor(step / 3)];
  const sub = step % 3;
  const lastKind = kind === kinds[kinds.length - 1];

  if (sub === 0) {
    const st = traceStatus(t, kind);
    c.append(h('h2', { style: 'margin-top:0' }, `Le lettere degli ${NAME[kind]}`),
      h('p', {}, `Ora troviamo le lettere degli ${NAME[kind]}. Il cubo non si muove: lo guardi e basta, sempre con il bianco sopra e l'arancione davanti.`),
      h('ol', {},
        h('li', {}, `Si parte dal buffer: ${kind === 'edges' ? 'lo spigolo sopra, a destra del centro della faccia bianca (lettera B)' : 'l\'angolo sopra, in basso a destra della faccia bianca, cioè sopra davanti a destra (lettera C)'}.`),
        h('li', {}, 'Guardi l\'adesivo che c\'è lì e ti chiedi: sul cubo risolto, in quale posto va questo adesivo? La lettera di quel posto è la prima lettera.'),
        h('li', {}, 'Poi guardi il posto di quella lettera e ripeti: l\'adesivo che trovi lì ti dà la lettera successiva.'),
        h('li', {}, 'Ti dico io dove guardare a ogni passo e, se serve, ti aiuto.')),
      t.paper ? h('p', { class: 'feedback' }, `📝 Scrivi sul foglio "${NAME[kind].toUpperCase()}:" e poi ogni lettera appena la trovi, una dopo l'altra.`) : '',
      st.done ? h('p', { class: 'feedback ok' }, `In questa mescolata gli ${NAME[kind]} sono già tutti a posto: non c'è niente da scrivere!`) : '',
      navRow(api, { next: st.done ? 'Avanti ▶' : 'Cominciamo ▶', onNext: () => { if (st.done) t.step += 1; api.next(); } }));
    return;
  }

  if (sub === 2) {
    const letters = t.letters[kind];
    c.append(h('h2', { style: 'margin-top:0' }, `Lettere degli ${NAME[kind]}: fatto!`),
      letters.length ? h('p', {}, `Ecco la tua sequenza, divisa a coppie (${letters.length} lettere):`) : h('p', {}, 'Nessuna lettera da ricordare.'),
      letters.length ? chips(letters) : '',
      letters.length % 2 === 1 ? h('p', {}, 'Il numero di lettere è dispari: l\'ultima lettera resta da sola. Va benissimo.') : '',
      kind === 'corners' && hasParityTrial(t) ? h('div', { class: 'feedback' }, h('b', {}, 'Parità. '), 'Con un numero dispari di lettere degli angoli serve la parità: dopo gli angoli farai una J-perm in più, poi gli spigoli. Te lo ricorderò io al momento giusto.') : '',
      navRow(api, { onNext: () => (lastKind ? api.goPhase('words') : api.next()), back: true }));
    return;
  }

  // sub === 1: una lettera alla volta.
  let hintLevel = 0;
  const st = traceStatus(t, kind);
  const letters = t.letters[kind];
  const head = h('div');
  const box = h('div');
  const help = h('div');
  const feedback = h('div');
  c.append(head, box, feedback, help);

  head.append(h('h2', { style: 'margin-top:0' }, `Lettere degli ${NAME[kind]} · lettera ${letters.length + 1}`),
    letters.length ? h('div', { class: 'row gentle' }, 'Finora: ', chips(letters)) : '');

  const removeLast = () => { if (t.letters[kind].length) { t.letters[kind].pop(); api.save(); api.redraw(); } else api.back(); };
  if (st.done) {
    box.append(h('p', { class: 'feedback ok' }, `Hai trovato tutte le lettere degli ${NAME[kind]}. Bravo!`),
      h('div', { class: 'row guided-nav' },
        h('button', { type: 'button', onclick: removeLast }, '◀ Togli l\'ultima lettera'),
        h('button', { type: 'button', class: 'primary', onclick: () => api.next() }, 'Avanti ▶')));
    return;
  }

  const where = letters.length === 0
    ? `Guarda il buffer: ${placeOf(kind, st.lookAt)} (il posto con il bordo nero).`
    : `Guarda il posto ${st.lookAt}: ${placeOf(kind, st.lookAt)} (il bordo nero).`;
  box.append(h('div', { class: 'guided-figure' }, renderNet(trialState(t), { highlight: [MAP[kind][st.lookAt]], size: 26 })));
  if (st.isBreak) {
    box.append(h('div', { class: 'feedback' }, h('b', {}, 'Il ciclo si è chiuso. '),
      `Nel buffer è tornato il suo stesso pezzo (${st.colors.join('-')}), ma ci sono ancora ${NAME[kind]} fuori posto. Si "spezza il ciclo": scegli un ${ONE[kind]} che non è al suo posto e scrivi la lettera di uno dei suoi adesivi. Poi si continua da lì.`));
  } else {
    box.append(h('p', {}, where),
      h('p', {}, `Di che colori è il pezzo? L'adesivo che vedi in quel posto, sul cubo risolto, dove starebbe? Scrivi la lettera di quel posto.`));
  }
  const backBtn = h('button', { type: 'button', onclick: removeLast }, letters.length ? '◀ Togli l\'ultima lettera' : '◀ Indietro');
  const input = h('input', { type: 'text', maxlength: '1', autocomplete: 'off', autocapitalize: 'characters', 'aria-label': 'Lettera trovata', class: 'guided-input' });
  const answer = () => {
    const v = input.value.trim().toUpperCase();
    if (!v) return;
    const ok = acceptLetter(t, kind, v);
    if (!st.isBreak) { const p = clone(ctx.progress); p.quizStats = record(p.quizStats, `${kind}:${st.expected}`, ok, Date.now()); ctx.commit(p); }
    if (ok) {
      t.letters[kind].push(v);
      api.save();
      const why = st.isBreak
        ? `Giusto: hai spezzato il ciclo con ${v}. Ora si continua guardando il posto ${v}.`
        : `Giusto! L'adesivo ${st.stickerColor} del pezzo ${st.colors.join('-')} va nel posto ${v}. Ora guarderai il posto ${v}.`;
      input.disabled = true;
      backBtn.textContent = '◀ Togli l\'ultima lettera';
      feedback.replaceChildren(h('div', { class: 'feedback ok' }, why), navRow(api, { back: false, next: 'Prossima lettera ▶', onNext: () => api.redraw() }));
      feedback.querySelector('button.primary')?.focus();
    } else {
      const reason = wrongReason(t, kind, v);
      const why = reason === 'buffer'
        ? ` ${v} è una lettera del buffer: il pezzo del buffer non si scrive mai, perché è il pezzo con cui fai gli scambi.`
        : reason === 'solved' ? ` Il pezzo con la lettera ${v} è già al suo posto: non serve toccarlo.` : '';
      feedback.replaceChildren(h('div', { class: 'feedback bad' }, `${v} non è la lettera giusta.${why} Nessun problema: ecco un aiuto.`));
      input.select();
      showHint();
    }
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); answer(); } });
  const showHint = () => {
    const hs = hints(t, kind);
    hintLevel = Math.min(hintLevel + 1, 3);
    help.replaceChildren(...hs.slice(0, hintLevel).map((text, i) => h('div', { class: 'hint' }, h('b', {}, `Aiuto ${i + 1}: `), text)));
    if (hintLevel >= 2) help.append(letterMap(kind));
    if (hintLevel >= 3) help.append(h('p', {}, 'Scrivi questa lettera: ', h('b', { class: 'big-letter hint-answer' }, st.suggestion)));
  };
  box.append(h('div', { class: 'row' }, input,
    h('button', { type: 'button', class: 'primary', onclick: answer }, 'Rispondi'),
    h('button', { type: 'button', onclick: showHint }, 'Aiuto')));
  c.append(h('div', { class: 'row guided-nav' },
    backBtn,
    h('span', { class: 'gentle' }, `Ricorda: dopo ogni lettera guardi il posto di quella lettera. Le lettere diventano scambi con la ${ALG[kind]}.`)));
  input.focus({ preventScroll: true });
}
