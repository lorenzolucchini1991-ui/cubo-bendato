// Fase 4: risolvere lettera per lettera, e la schermata finale.
import { h } from '../dom.js';
import { solveSteps } from '../../core/guided.js';
import { renderIso } from '../cubeview.js';
import { mountPlayer } from '../player.js';
import { navRow } from '../pages/guided.js';

const SPOT = { edges: 'nel posto di scambio (lo spigolo sopra davanti, lettera C)', corners: 'nel posto di scambio (l\'angolo sopra dietro a destra, lettera B)' };
const ALG = { edges: 'J-perm', corners: 'J-perm' };
const NEXT_LESSON = { 1: 5, 2: 6, 3: 8 };

export const lastStep = (trial) => (trial.phase === 'end' ? 0 : solveSteps(trial).length);

export function mount(c, ctx, api) {
  const t = api.trial;
  if (t.phase === 'end') return finish(c, api);
  const steps = solveSteps(t);
  const step = Math.min(t.step, steps.length);

  if (step === 0) {
    const hide = h('input', { type: 'checkbox', id: 'hide-letters' });
    hide.checked = !!t.hideLetters;
    hide.addEventListener('change', () => { t.hideLetters = hide.checked; api.save(); });
    c.append(h('h2', { style: 'margin-top:0' }, 'Risolviamo'),
      h('p', {}, 'Ora risolvi il cubo seguendo le tue lettere, una alla volta e nell\'ordine in cui le hai trovate. Per ogni lettera:'),
      h('ol', {},
        h('li', {}, 'la preparazione (se c\'è): poche mosse che portano il pezzo nel posto di scambio, senza toccare il buffer;'),
        h('li', {}, 'l\'algoritmo: sempre la J-perm;'),
        h('li', {}, 'la preparazione al contrario: rimette a posto quello che avevi spostato.')),
      h('p', {}, 'Dopo ogni lettera ti mostro come deve essere il cubo, così controlli subito.'),
      t.paper ? h('p', { class: 'feedback' }, '📝 Tieni il foglio davanti a te. A ogni passo leggi la prossima lettera dal foglio, falla, e fai una crocetta accanto: così non perdi mai il segno.')
        : h('label', { class: 'row', for: 'hide-letters' }, hide, 'Voglio provare a ricordare le lettere da solo (le mostro solo se le chiedi)'),
      navRow(api, { next: `Iniziamo (${steps.length} passi) ▶` }));
    return;
  }

  const s = steps[step - 1];
  const done = h('div');
  const lastOne = step === steps.length;
  const content = h('div');
  const show = () => {
    content.replaceChildren();
    if (s.kind === 'parity') {
      content.append(h('p', {}, 'Le lettere degli angoli erano dispari, quindi adesso serve la parità: una J-perm in più, a vuoto. Rimette a posto i due spigoli sopra che le J-perm degli angoli hanno lasciato scambiati, così gli spigoli si risolvono esattamente come li hai tracciati.'),
        h('p', {}, h('span', { class: 'alg' }, s.alg)));
    } else if (s.setup) {
      content.append(h('ol', { class: 'solve-recipe' },
        h('li', {}, 'Preparazione: ', h('span', { class: 'alg' }, s.setup), ` — porta il pezzo ${SPOT[s.kind]}.`),
        h('li', {}, `${ALG[s.kind]}.`),
        h('li', {}, 'Preparazione al contrario: ', h('span', { class: 'alg' }, s.display.split(' · ')[2]), '.')));
    } else {
      content.append(h('p', {}, `Il pezzo è già ${SPOT[s.kind]}: basta la ${ALG[s.kind]}.`));
    }
    content.append(h('p', { class: 'gentle' }, 'Se hai un dubbio, guarda tutte le mosse sul cubo virtuale:'));
    mountPlayer(content, s.before, s.alg);
  };
  const title = s.kind === 'parity' ? 'Parità' : `Lettera ${s.letter} (${s.kind === 'edges' ? 'spigolo' : 'angolo'})`;
  const heading = h('h2', { style: 'margin-top:0' }, t.hideLetters && s.kind !== 'parity' ? `Passo ${step} di ${steps.length}` : `Passo ${step} di ${steps.length} · ${title}`);
  c.append(heading);
  if (t.paper) c.append(paperStrip(steps, step));
  if (t.hideLetters && !t.paper && s.kind !== 'parity') {
    content.append(h('p', {}, 'Quale lettera viene adesso? Pensaci, poi eseguila sul cubo.'),
      h('button', { type: 'button', onclick: () => { heading.textContent = `Passo ${step} di ${steps.length} · ${title}`; show(); } }, 'Mostra la lettera e le mosse'));
  } else show();
  const nav = navRow(api, { next: 'Fatto ▶', onNext: () => {
      done.replaceChildren(h('div', { class: 'feedback ok' }, h('p', { style: 'margin-top:0' }, 'Il tuo cubo ora deve essere così:'),
        h('div', { class: 'guided-figure' }, renderIso(s.after, { size: 22 })),
        h('p', { class: 'gentle' }, 'Se è diverso, probabilmente una mossa è andata storta: succede. Puoi rifare la prova con la stessa mescolata.')),
        h('div', { class: 'row guided-nav' },
          h('button', { type: 'button', onclick: () => api.restart(true) }, 'Rifai con la stessa mescolata'),
          h('button', { type: 'button', class: 'primary', onclick: () => (lastOne ? api.goPhase('end') : api.next()) }, lastOne ? 'Ho finito ▶' : 'È uguale, prossimo passo ▶')));
      nav.querySelector('button.primary')?.remove();
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } });
  c.append(content, done, nav);
}

// Il foglio: tutte le lettere in fila, quelle fatte barrate e quella di adesso evidenziata.
function paperStrip(steps, step) {
  return h('div', { class: 'paper-strip', 'aria-label': 'Il tuo foglio' }, h('span', { class: 'gentle' }, '📝 Il tuo foglio: '),
    ...steps.map((s, i) => h('span', { class: 'paper-letter' + (i + 1 < step ? ' done' : i + 1 === step ? ' now' : '') }, s.kind === 'parity' ? 'parità' : s.letter)));
}

function finish(c, api) {
  const t = api.trial;
  const msg = t.level === 3 ? 'Il cubo è risolto!'
    : t.level === 1 ? 'Gli spigoli sono a posto! Gli angoli restano mescolati: è normale, in questo livello si allenano solo gli spigoli.'
      : 'Gli angoli sono a posto! Gli spigoli restano mescolati: è normale, in questo livello si allenano solo gli angoli.';
  c.append(h('h2', { style: 'margin-top:0' }, 'Prova finita'),
    h('p', { class: 'feedback ok' }, msg),
    h('p', {}, 'Ogni prova rende i passaggi un po\' più naturali. Quando ti senti pronto, prova a usare meno aiuti, o a nascondere le lettere nella fase Risolvi.'),
    h('div', { class: 'row' },
      h('button', { type: 'button', class: 'primary', onclick: () => api.restart(false) }, `Un'altra prova (livello ${t.level})`),
      h('button', { type: 'button', onclick: () => api.newTrial() }, 'Scegli un altro livello'),
      h('a', { href: `#/lezione/${NEXT_LESSON[t.level]}` }, `Vai alla lezione ${NEXT_LESSON[t.level]}`)));
}
