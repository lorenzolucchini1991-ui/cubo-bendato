// Prova guidata: scelta del livello, barra delle fasi e passi di ogni fase.
import { h } from '../dom.js';
import { LEVELS, newTrial, phasesOf, prevPhase } from '../../core/guided.js';
import { loadTrial, saveTrial, clearTrial } from '../../core/trialStore.js';
import { lessonContext } from './lesson.js';

const PHASE_LABELS = { prepare: 'Prepara', letters: 'Lettere', words: 'Parole', solve: 'Risolvi' };
const MODULES = {
  prepare: () => import('../guided/prepare.js'),
  letters: () => import('../guided/letters.js'),
  words: () => import('../guided/words.js'),
  solve: () => import('../guided/solve.js'),
  end: () => import('../guided/solve.js'),
};
const store = () => { try { return window.localStorage; } catch { return null; } };
const PAPER_KEY = 'cubo-bendato:foglio';
const paperPref = (s) => { try { return s?.getItem(PAPER_KEY) !== 'no'; } catch { return true; } };

export function render(root, app, levelStr) {
  const ctx = lessonContext(app, null);
  const storage = store();
  let trial = storage ? loadTrial(storage) : null;
  const persist = () => { if (storage) saveTrial(storage, trial); app.touch?.(); };

  function chooser(suggested) {
    root.replaceChildren(h('h1', {}, 'Prova guidata'),
      h('p', { class: 'lead' }, 'Una prova completa, passo per passo: prepari il cubo, trovi le lettere, crei le parole e risolvi. Ti accompagno in tutto, con aiuti quando ti servono. Nessun tempo e nessun punteggio.'));
    if (trial) {
      root.append(h('section', { class: 'card guided-resume' }, h('h2', { style: 'margin-top:0' }, 'Hai una prova in corso'),
        h('p', {}, `Livello ${trial.level} · ${LEVELS[trial.level].title} · fase: ${PHASE_LABELS[trial.phase] ?? 'Fine'}.`),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'primary', onclick: () => run() }, 'Riprendi la prova'),
          h('button', { type: 'button', onclick: () => { trial = null; if (storage) clearTrial(storage); chooser(suggested); } }, 'Nuova prova'))));
      return;
    }
    const paper = h('input', { type: 'checkbox', id: 'paper-mode' });
    paper.checked = paperPref(storage);
    paper.addEventListener('change', () => { try { storage?.setItem(PAPER_KEY, paper.checked ? 'si' : 'no'); } catch { /* niente */ } });
    root.append(h('section', { class: 'card guided-paper' }, h('h2', { style: 'margin-top:0' }, '📝 Modalità con il foglio'),
      h('p', {}, 'Consigliata finché impari: tieni accanto un foglio e una penna. Scrivi ogni lettera appena la trovi, poi risolvi leggendo il foglio. Così alleni solo le mani, senza dover anche ricordare. La fase delle parole si salta.'),
      h('label', { for: 'paper-mode', style: 'display:block' }, paper, ' Usa il foglio')));
    for (const [n, lv] of Object.entries(LEVELS)) {
      root.append(h('section', { class: 'card guided-level' + (Number(n) === suggested ? ' suggested' : '') },
        h('h2', { style: 'margin-top:0' }, `Livello ${n} · ${lv.title}`),
        h('p', {}, lv.what),
        h('p', { class: 'gentle' }, `Consigliato dopo la lezione ${lv.after}.`),
        h('button', { type: 'button', class: 'primary', onclick: () => { trial = { ...newTrial(Number(n)), paper: paper.checked }; persist(); run(); } }, 'Inizia')));
    }
  }

  const api = {
    get trial() { return trial; },
    ctx,
    save() { persist(); },
    redraw() { run(); },
    next() { trial.step++; persist(); run(); },
    async back() {
      if (trial.step > 0) { trial.step--; persist(); return run(); }
      const prev = prevPhase(trial, trial.phase);
      if (!prev) return;
      trial.phase = prev;
      trial.step = (await MODULES[trial.phase]()).lastStep(trial);
      persist();
      run();
    },
    goPhase(phase) { trial.phase = phase === 'words' && trial.paper ? 'solve' : phase; trial.step = 0; persist(); run(); },
    restart(same) {
      const lose = trial.letters.edges.length + trial.letters.corners.length > 0;
      if (lose && !window.confirm('Vuoi ricominciare la prova da capo? Le lettere e le scene di questa prova si perdono.')) return;
      trial = { ...newTrial(trial.level), paper: !!trial.paper, ...(same ? { scramble: trial.scramble } : {}) };
      persist(); run();
    },
    newTrial() { trial = null; if (storage) clearTrial(storage); chooser(); },
  };

  async function run() {
    const phase = trial.phase;
    const mod = await MODULES[phase]();
    const ps = phasesOf(trial);
    const bar = h('ol', { class: 'phase-bar' }, ...Object.entries(PHASE_LABELS).filter(([p]) => ps.includes(p)).map(([p, label]) =>
      h('li', { class: p === phase ? 'current' : ps.indexOf(p) < ps.indexOf(phase) ? 'done' : '' }, label)));
    const body = h('section', { class: 'card guided-step' });
    root.replaceChildren(
      h('div', { class: 'row guided-top' }, h('h1', { style: 'margin:0' }, `Prova guidata · livello ${trial.level}${trial.paper ? ' · con il foglio' : ''}`)),
      bar, body,
      h('div', { class: 'row gentle' },
        h('a', { href: '#/promemoria', target: '_blank', rel: 'noopener' }, 'Apri il Promemoria'),
        h('span', {}, '·'),
        h('a', { href: '#/prova', onclick: (e) => { e.preventDefault(); chooser(); } }, 'Esci (la prova resta salvata)')));
    mod.mount(body, ctx, api);
    window.scrollTo(0, 0);
  }

  if (trial && !levelStr) run();
  else chooser(levelStr ? Number(levelStr) : undefined);
}

// Barra di navigazione comune ai passi.
export function navRow(api, { next = 'Avanti ▶', onNext, back = true, extra = [] } = {}) {
  return h('div', { class: 'row guided-nav' },
    back ? h('button', { type: 'button', onclick: () => api.back() }, '◀ Indietro') : '',
    ...extra,
    next ? h('button', { type: 'button', class: 'primary', onclick: onNext ?? (() => api.next()) }, next) : '');
}
