// Riproduttore di algoritmi mossa per mossa.
import { applyMove, parseAlg } from '../core/cube.js';
import { renderIso, renderNet } from './cubeview.js';
import { moveArrows, describeMove } from './moveinfo.js';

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
    get nextMove() { return p.index < moves.length ? moves[p.index] : null; },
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
  let slow = true; // si parte lenti: si fa sempre in tempo ad accelerare
  const stage = el('div', { class: 'player-stage' });
  const big = el('div', { class: 'move-big', 'aria-live': 'polite' });
  const desc = el('div', { class: 'move-desc' });
  const list = el('div', { class: 'player-moves', 'aria-label': 'Mosse' });
  const tokens = p.moves.map((m) => el('span', { class: 'move' }, m));
  list.append(...tokens);
  const delay = () => (slow ? 1600 : 800);
  const stop = () => { clearTimeout(timer); timer = null; playBtn.textContent = '⏵ Riproduci'; };
  const draw = () => {
    const next = p.nextMove;
    const arrows = next ? moveArrows(next) : [];
    stage.replaceChildren(view === 'net' ? renderNet(p.state) : view === 'below' ? renderIso(p.state, { from: 'below' }) : renderIso(p.state, { arrows }));
    big.textContent = next ? `Prossima mossa: ${next}` : (p.total ? 'Fatto!' : '');
    desc.textContent = next ? describeMove(next) : (p.total ? 'Hai eseguito tutta la sequenza. Premi ↺ per rivederla.' : '');
    tokens.forEach((t, i) => { t.classList.toggle('current', i === p.index); t.classList.toggle('done', i < p.index); });
  };
  const tick = () => {
    if (!container.isConnected) return stop();
    p.next(); draw();
    if (p.index === p.total) return stop();
    timer = setTimeout(tick, delay());
  };
  const playBtn = el('button', { type: 'button', onclick: () => {
    if (timer) return stop();
    if (p.index === p.total) p.reset();
    playBtn.textContent = '⏸ Pausa';
    draw();
    timer = setTimeout(tick, delay());
  } }, '⏵ Riproduci');
  const speedBtn = el('button', { type: 'button', title: 'Velocità', onclick: () => { slow = !slow; speedBtn.textContent = slow ? 'Velocità: lenta' : 'Velocità: normale'; } }, 'Velocità: lenta');
  const controls = el('div', { class: 'player-controls' },
    el('button', { type: 'button', title: 'Mossa precedente', onclick: () => { stop(); p.prev(); draw(); } }, '◀'),
    playBtn,
    el('button', { type: 'button', title: 'Mossa successiva', onclick: () => { stop(); p.next(); draw(); } }, '▶'),
    el('button', { type: 'button', title: 'Ricomincia', onclick: () => { stop(); p.reset(); draw(); } }, '↺'),
    speedBtn,
  );
  container.append(el('div', { class: 'player' }, stage, big, desc, list, controls));
  draw();
  return p;
}
