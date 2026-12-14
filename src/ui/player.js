// Riproduttore di algoritmi mossa per mossa.
import { applyMove, parseAlg } from '../core/cube.js';
import { renderIso, renderNet } from './cubeview.js';

export function createPlayer(startState, alg) {
  const moves = Array.isArray(alg) ? alg : parseAlg(alg);
  const states = [startState];
  for (const m of moves) states.push(applyMove(states[states.length - 1], m));
  const p = {
    moves,
    index: 0,
    total: moves.length,
    get state() { return states[p.index]; },
    get currentMove() { return p.index === 0 ? null : moves[p.index - 1]; },
    next() { if (p.index < moves.length) p.index++; },
    prev() { if (p.index > 0) p.index--; },
    reset() { p.index = 0; },
    toEnd() { p.index = moves.length; },
  };
  return p;
}

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
  e.append(...kids);
  return e;
};

export function mountPlayer(container, startState, alg, { view = 'iso' } = {}) {
  const p = createPlayer(startState, alg);
  let timer = null;
  const stage = el('div', { class: 'player-stage' });
  const list = el('div', { class: 'player-moves', 'aria-label': 'Mosse' });
  const tokens = p.moves.map((m) => el('span', { class: 'move' }, m));
  list.append(...tokens);
  const stop = () => { clearInterval(timer); timer = null; playBtn.textContent = '⏵ Riproduci'; };
  const draw = () => {
    stage.replaceChildren(view === 'net' ? renderNet(p.state) : renderIso(p.state));
    tokens.forEach((t, i) => t.classList.toggle('current', i === p.index - 1));
  };
  const playBtn = el('button', { type: 'button', onclick: () => {
    if (timer) return stop();
    if (p.index === p.total) p.reset();
    playBtn.textContent = '⏸ Pausa';
    timer = setInterval(() => { p.next(); draw(); if (p.index === p.total) stop(); }, 700);
    draw();
  } }, '⏵ Riproduci');
  const controls = el('div', { class: 'player-controls' },
    el('button', { type: 'button', title: 'Mossa precedente', onclick: () => { stop(); p.prev(); draw(); } }, '◀'),
    playBtn,
    el('button', { type: 'button', title: 'Mossa successiva', onclick: () => { stop(); p.next(); draw(); } }, '▶'),
    el('button', { type: 'button', title: 'Ricomincia', onclick: () => { stop(); p.reset(); draw(); } }, '↺'),
  );
  container.append(el('div', { class: 'player' }, stage, list, controls));
  draw();
  return p;
}
