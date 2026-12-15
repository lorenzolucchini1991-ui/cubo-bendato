// Quiz delle lettere Speffz: adesivo evidenziato → lettera, oppure lettera → clic sull'adesivo.
import { h, clone } from '../dom.js';
import { renderNet, renderIso } from '../cubeview.js';
import { viewOf, viewState, viewIndex, originalIndex, VIEW_LABELS } from '../../core/views.js';
import { solved } from '../../core/cube.js';
import { LETTERS, edgeStickerOf, cornerStickerOf, letterOfEdgeSticker, letterOfCornerSticker } from '../../core/speffz.js';
import { record, pickNext } from '../../core/repetition.js';
import { letterLabels } from '../../core/speffz.js';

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
  const stickerOf = kind === 'edges' ? edgeStickerOf : cornerStickerOf;
  const letterOf = kind === 'edges' ? letterOfEdgeSticker : letterOfCornerSticker;
  const name = kind === 'edges' ? 'spigoli' : 'angoli';
  let group = null; // null = tutte
  let session = null; // { asked, right } solo in modalità "tutte"
  let current = null;

  const tabs = h('div', { class: 'tabs' });
  const mapBox = h('div');
  let mapOpen = false;
  const mapBtn = h('button', { type: 'button', onclick: () => {
    mapOpen = !mapOpen;
    mapBtn.textContent = mapOpen ? 'Nascondi la mappa' : 'Mostra la mappa delle lettere';
    mapBox.replaceChildren(h('div', { class: 'row' }, mapBtn, viewBtn), ...(mapOpen ? [h('div', { class: 'letter-map' }, renderNet(solved(), { labels: letterLabels(kind), size: 30 }))] : []));
  } }, 'Mostra la mappa delle lettere');
  let mode = getView();
  const viewBtn = h('button', { type: 'button', onclick: () => { mode = mode === '3d' ? 'net' : '3d'; setView(mode); viewBtn.textContent = mode === '3d' ? 'Usa il cubo aperto' : 'Usa il cubo 3D'; if (current) { current.answered = false; ask(current.letter, current.reverse); } } }, mode === '3d' ? 'Usa il cubo aperto' : 'Usa il cubo 3D');
  mapBox.append(h('div', { class: 'row' }, mapBtn, viewBtn));
  const stage = h('div');
  const feedback = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, `Quiz: le lettere degli ${name}`),
    h('p', { class: 'gentle' }, 'Scegli una faccia per imparare 4 lettere alla volta, oppure "Tutte" per una sessione completa di 24 domande. Nessun tempo limite.'),
    tabs, mapBox, stage, feedback);

  const pool = () => (group === null ? LETTERS : LETTERS.slice(group, group + 4));
  const statKey = (l) => `${kind}:${l}`;

  function drawTabs() {
    tabs.replaceChildren(...GROUPS.map(([label, start]) => h('button', { type: 'button', class: group === start ? 'active' : '', onclick: () => { group = start; session = null; ask(); drawTabs(); } }, `${label} (${LETTERS[start]}–${LETTERS[start + 3]})`)),
      h('button', { type: 'button', class: group === null ? 'active' : '', onclick: () => { group = null; session = { asked: 0, right: 0 }; ask(); drawTabs(); } }, 'Tutte (24 domande)'));
  }

  function answer(correct, shown) {
    if (current.answered) return; // una sola risposta per domanda (doppio Invio o doppio clic)
    current.answered = true;
    const stats = ctx.progress.quizStats;
    const p = clone(ctx.progress);
    p.quizStats = record(stats, statKey(current.letter), correct, Date.now());
    ctx.commit(p);
    feedback.replaceChildren(h('div', { class: 'feedback ' + (correct ? 'ok' : 'bad') }, correct ? 'Giusto!' : `Era ${shown}.`));
    if (session) {
      session.asked++; if (correct) session.right++;
      if (session.asked >= SESSION) {
        ctx.setMax('quizBest', session.right);
        stage.replaceChildren(h('p', { class: 'big-letter' }, `${session.right} / ${SESSION}`),
          h('p', {}, session.right >= 22 ? 'Ottimo lavoro!' : 'Va benissimo così: ripeti quando vuoi, le lettere arrivano con il tempo.'),
          h('button', { type: 'button', class: 'primary', onclick: () => { session = { asked: 0, right: 0 }; feedback.replaceChildren(); ask(); } }, 'Nuova sessione'));
        return;
      }
    }
    setTimeout(() => { if (container.isConnected) ask(); }, correct ? 600 : 1600);
  }

  function ask(sameLetter, sameReverse) {
    const letter = sameLetter ?? pickNext(ctx.progress.quizStats, pool().map(statKey), Date.now()).split(':')[1];
    const reverse = sameReverse ?? Math.random() < 0.4;
    current = { letter, reverse, answered: false };
    const progressLine = session ? h('p', { class: 'counter' }, `Domanda ${session.asked + 1} di ${SESSION}`) : null;
    if (!reverse) {
      const input = h('input', { type: 'text', maxlength: '1', autocomplete: 'off', 'aria-label': 'Lettera', style: 'max-width:5rem;text-transform:uppercase' });
      const submit = () => { const v = input.value.trim().toUpperCase(); if (v) answer(v === letter, letter); };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      const cube = cubeFor(stickerOf(letter), true, mode);
      stage.replaceChildren(progressLine ?? '', h('p', {}, 'Che lettera ha l\'adesivo con il bordo nero?'), h('div', { class: 'quiz-cube' }, cube.svg), cube.caption ? h('p', { class: 'gentle' }, cube.caption) : '',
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
      stage.replaceChildren(progressLine ?? '', h('p', {}, 'Tocca l\'adesivo con la lettera ', h('b', { class: 'big-letter' }, letter)), h('div', { class: 'quiz-cube' }, net), cube.caption ? h('p', { class: 'gentle' }, cube.caption) : '');
    }
  }

  group = 0; drawTabs(); ask();
}
