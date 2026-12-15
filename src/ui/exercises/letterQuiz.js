// Quiz delle lettere Speffz: adesivo evidenziato → lettera, oppure lettera → clic sull'adesivo.
import { h, clone } from '../dom.js';
import { renderNet, renderIso } from '../cubeview.js';
import { viewOf, viewState, viewIndex, originalIndex, VIEW_LABELS } from '../../core/views.js';
import { solved } from '../../core/cube.js';
import { LETTERS, edgeStickerOf, cornerStickerOf, letterOfEdgeSticker, letterOfCornerSticker } from '../../core/speffz.js';
import { record, pickNext } from '../../core/repetition.js';
import { letterLabels } from '../../core/speffz.js';
import { quizKeys } from '../../core/letterFill.js';

const VIEW_KEY = 'cubo-bendato:vista-quiz';
const getView = () => { try { return localStorage.getItem(VIEW_KEY) === 'net' ? 'net' : '3d'; } catch { return '3d'; } };
const setView = (v) => { try { localStorage.setItem(VIEW_KEY, v); } catch { /* niente */ } };

// Il cubo per una domanda: in 3D dal lato in cui l'adesivo si vede, oppure aperto.
function cubeFor(idx, highlight, mode) {
  if (mode === 'net') return { svg: renderNet(solved(), { highlight: highlight ? [idx] : [], size: 26 }), toOriginal: (j) => j, caption: null };
  const v = viewOf(idx);
  const svg = renderIso(viewState(solved(), v), { highlight: highlight ? [viewIndex(idx, v)] : [], size: 34, from: v === 'below' ? 'below' : 'above' });
  return { svg, toOriginal: (j) => originalIndex(j, v), caption: VIEW_LABELS[v] };
}

const GROUPS = [['Sopra', 0], ['Sinistra', 4], ['Davanti', 8], ['Destra', 12], ['Dietro', 16], ['Sotto', 20]];
const SESSION = 24;

export function mount(container, ctx, { kind }) {
  const stickerOfKind = (k) => (k === 'edges' ? edgeStickerOf : cornerStickerOf);
  const letterOfKind = (k) => (k === 'edges' ? letterOfEdgeSticker : letterOfCornerSticker);
  const mixed = kind === 'mixed';
  const SESSION_N = mixed ? 48 : SESSION;
  let group = null; // null = tutte
  let session = null; // { asked, right } solo in modalità "tutte"
  let current = null;

  const tabs = h('div', { class: 'tabs' });
  const mapBox = h('div');
  let mapOpen = false;
  const mapBtn = h('button', { type: 'button', onclick: () => {
    mapOpen = !mapOpen;
    mapBtn.textContent = mapOpen ? 'Nascondi la mappa' : 'Mostra la mappa delle lettere';
    const maps = (mixed ? ['edges', 'corners'] : [kind]).map((k) => h('div', { class: 'letter-map' }, mixed ? h('p', { class: 'gentle' }, k === 'edges' ? 'Spigoli' : 'Angoli') : '', renderNet(solved(), { labels: letterLabels(k), size: 30 })));
    mapBox.replaceChildren(h('div', { class: 'row' }, mapBtn, viewBtn), ...(mapOpen ? maps : []));
  } }, 'Mostra la mappa delle lettere');
  let mode = getView();
  const viewBtn = h('button', { type: 'button', onclick: () => { mode = mode === '3d' ? 'net' : '3d'; setView(mode); viewBtn.textContent = mode === '3d' ? 'Usa il cubo aperto' : 'Usa il cubo 3D'; if (current) { current.answered = false; ask(current.key, current.reverse); } } }, mode === '3d' ? 'Usa il cubo aperto' : 'Usa il cubo 3D');
  mapBox.append(h('div', { class: 'row' }, mapBtn, viewBtn));
  const stage = h('div');
  const feedback = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, mixed ? 'Quiz misto: spigoli e angoli insieme' : `Quiz: le lettere degli ${kind === 'edges' ? 'spigoli' : 'angoli'}`),
    h('p', { class: 'gentle' }, mixed
      ? 'Le domande saltano a caso tra spigoli e angoli, come quando tracci un cubo vero. Scegli una faccia (8 lettere) oppure "Tutte" per una sessione di 48 domande. Nessun tempo limite.'
      : 'Scegli una faccia per imparare 4 lettere alla volta, oppure "Tutte" per una sessione completa di 24 domande. Nessun tempo limite.'),
    tabs, mapBox, stage, feedback);


  function drawTabs() {
    tabs.replaceChildren(...GROUPS.map(([label, start]) => h('button', { type: 'button', class: group === start ? 'active' : '', onclick: () => { group = start; session = null; ask(); drawTabs(); } }, `${label} (${LETTERS[start]}–${LETTERS[start + 3]})`)),
      h('button', { type: 'button', class: group === null ? 'active' : '', onclick: () => { group = null; session = { asked: 0, right: 0 }; ask(); drawTabs(); } }, mixed ? 'Tutte (48 domande)' : 'Tutte (24 domande)'));
  }

  function answer(correct, shown) {
    if (current.answered) return; // una sola risposta per domanda (doppio Invio o doppio clic)
    current.answered = true;
    const stats = ctx.progress.quizStats;
    const p = clone(ctx.progress);
    p.quizStats = record(stats, current.key, correct, Date.now());
    ctx.commit(p);
    feedback.replaceChildren(h('div', { class: 'feedback ' + (correct ? 'ok' : 'bad') }, correct ? 'Giusto!' : `Era ${shown}.`));
    if (session) {
      session.asked++; if (correct) session.right++;
      if (session.asked >= SESSION_N) {
        ctx.setMax('quizBest', session.right);
        stage.replaceChildren(h('p', { class: 'big-letter' }, `${session.right} / ${SESSION_N}`),
          h('p', {}, session.right >= SESSION_N - 2 ? 'Ottimo lavoro!' : 'Va benissimo così: ripeti quando vuoi, le lettere arrivano con il tempo.'),
          h('button', { type: 'button', class: 'primary', onclick: () => { session = { asked: 0, right: 0 }; feedback.replaceChildren(); ask(); } }, 'Nuova sessione'));
        return;
      }
    }
    setTimeout(() => { if (container.isConnected) ask(); }, correct ? 600 : 1600);
  }

  function ask(sameKey, sameReverse) {
    const key = sameKey ?? pickNext(ctx.progress.quizStats, quizKeys(kind, group), Date.now());
    const [k, letter] = key.split(':');
    const stickerOf = stickerOfKind(k), letterOf = letterOfKind(k);
    const what = k === 'edges' ? 'spigolo' : 'angolo';
    const reverse = sameReverse ?? Math.random() < 0.4;
    current = { key, letter, reverse, answered: false };
    const progressLine = session ? h('p', { class: 'counter' }, `Domanda ${session.asked + 1} di ${SESSION_N}`) : null;
    if (!reverse) {
      const input = h('input', { type: 'text', maxlength: '1', autocomplete: 'off', 'aria-label': 'Lettera', style: 'max-width:5rem;text-transform:uppercase' });
      const submit = () => { const v = input.value.trim().toUpperCase(); if (v) answer(v === letter, letter); };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      const cube = cubeFor(stickerOf(letter), true, mode);
      stage.replaceChildren(progressLine ?? '', h('p', {}, `Che lettera ha l'adesivo con il bordo nero? (è ${what === 'spigolo' ? 'uno spigolo' : 'un angolo'})`), h('div', { class: 'quiz-cube' }, cube.svg), cube.caption ? h('p', { class: 'gentle' }, cube.caption) : '',
        h('div', { class: 'row' }, input, h('button', { type: 'button', class: 'primary', onclick: submit }, 'Rispondi')));
      input.focus({ preventScroll: true });
    } else {
      const cube = cubeFor(stickerOf(letter), false, mode);
      const net = cube.svg;
      net.style.cursor = 'pointer';
      net.addEventListener('click', (e) => {
        const idx = e.target.getAttribute?.('data-idx');
        if (idx === null || idx === undefined) return;
        const picked = letterOf(cube.toOriginal(Number(idx)));
        answer(picked === letter, 'l\'adesivo con il bordo nero ora');
        if (picked !== letter) stage.querySelector('svg')?.replaceWith(cubeFor(stickerOf(letter), true, mode).svg);
      });
      stage.replaceChildren(progressLine ?? '', h('p', {}, `Tocca l'adesivo ${what === 'spigolo' ? 'dello spigolo' : 'dell\'angolo'} con la lettera `, h('b', { class: 'big-letter' }, letter)), h('div', { class: 'quiz-cube' }, net), cube.caption ? h('p', { class: 'gentle' }, cube.caption) : '');
    }
  }

  group = 0; drawTabs(); ask();
}
