// "Cubo vuoto": il cubo aperto senza lettere; scrivi tu la lettera su ogni adesivo e controlli.
import { h, clone } from '../dom.js';
import { COLORS } from '../cubeview.js';
import { solved } from '../../core/cube.js';
import { fillTargets, checkFill, placeOf, randomFace } from '../../core/letterFill.js';
import { letterOfEdgeSticker, letterOfCornerSticker } from '../../core/speffz.js';
import { record } from '../../core/repetition.js';

const POS = { U: [3, 0], L: [0, 3], F: [3, 3], R: [6, 3], B: [9, 3], D: [3, 6] };
const BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
const GROUPS = [['Bianca, sopra', 0], ['Blu, sinistra', 4], ['Arancione, davanti', 8], ['Verde, destra', 12], ['Rossa, dietro', 16], ['Gialla, sotto', 20]];

export function mount(container, ctx, { kind }) {
  const name = kind === 'edges' ? 'spigoli' : 'angoli';
  const letterOf = kind === 'edges' ? letterOfEdgeSticker : letterOfCornerSticker;
  const state = solved();
  let group = 0;
  let inputs = {}; // indice adesivo → <input>

  const tabs = h('div', { class: 'tabs' });
  const board = h('div');
  const result = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, `Il cubo vuoto: scrivi le lettere degli ${name}`),
    h('p', { class: 'gentle' }, 'Tieni a mente il cubo con il bianco sopra e l\'arancione davanti. Scrivi in ogni casella bianca la lettera di quell\'adesivo, poi premi "Controlla". Inizia da una faccia sola; quando ti senti sicuro prova "Tutte".'),
    tabs, board, result);

  function drawTabs() {
    tabs.replaceChildren(...GROUPS.map(([label, start]) => h('button', { type: 'button', class: group === start ? 'active' : '', onclick: () => { group = start; drawTabs(); drawBoard(); } }, label)),
      h('button', { type: 'button', class: group === null ? 'active' : '', onclick: () => { group = null; drawTabs(); drawBoard(); } }, 'Tutte (24)'));
  }

  function drawBoard() {
    result.replaceChildren();
    const targets = fillTargets(kind, group);
    const wanted = new Set(targets.map((t) => t.idx));
    const order = targets.map((t) => t.idx);
    inputs = {};
    const grid = h('div', { class: 'fill-net', role: 'group', 'aria-label': 'Cubo aperto da completare' });
    for (const [f, [cx, cy]] of Object.entries(POS)) {
      for (let i = 0; i < 9; i++) {
        const idx = BASE[f] + i;
        const cell = h('div', { class: 'fill-cell' + (i === 4 ? ' center' : ''), style: `grid-column:${cx + (i % 3) + 1};grid-row:${cy + Math.floor(i / 3) + 1};background:${COLORS[state[idx]]}` });
        if (wanted.has(idx)) {
          const input = h('input', { type: 'text', maxlength: '1', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Casella del cubo vuoto', 'data-idx': idx });
          input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
            cell.classList.remove('ok', 'bad');
            if (input.value) inputs[order[order.indexOf(idx) + 1]]?.focus();
          });
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
          inputs[idx] = input;
          cell.append(input);
        }
        grid.append(cell);
      }
    }
    board.replaceChildren(grid, h('div', { class: 'row' },
      h('button', { type: 'button', class: 'primary', onclick: check }, 'Controlla'),
      h('button', { type: 'button', onclick: () => { group = randomFace(group); drawTabs(); drawBoard(); } }, group === null ? 'Ricomincia' : 'Ricomincia con un\'altra faccia a caso')));
  }

  function check() {
    const answers = Object.fromEntries(Object.entries(inputs).map(([idx, inp]) => [idx, inp.value]));
    const marks = checkFill(kind, answers);
    let right = 0;
    const fixes = [];
    let p = clone(ctx.progress);
    for (const [idx, ok] of Object.entries(marks)) {
      const cell = inputs[idx].parentElement;
      cell.classList.toggle('ok', ok);
      cell.classList.toggle('bad', !ok);
      if (ok) right++;
      else {
        const letter = letterOf(Number(idx)), typed = inputs[idx].value.trim();
        fixes.push(h('li', {}, `${placeOf(kind, letter)}: la lettera giusta è `, h('b', {}, letter), typed ? ` (hai scritto ${typed})` : ' (casella vuota)'));
      }
      p.quizStats = record(p.quizStats, `${kind}:${letterOf(Number(idx))}`, ok, Date.now());
    }
    ctx.commit(p);
    const total = Object.keys(marks).length;
    if (right === total) ctx.bump(`fill_${kind}`);
    result.replaceChildren(h('div', { class: 'feedback ' + (right === total ? 'ok' : 'bad') },
      right === total ? `Tutte giuste: ${right} su ${total}!` : `${right} su ${total} giuste. Le caselle rosse sono da correggere:`,
      fixes.length ? h('ul', {}, ...fixes) : '',
      right === total ? '' : h('p', { style: 'margin:.3rem 0 0' }, 'Correggile e premi di nuovo "Controlla".')));
  }

  drawTabs();
  drawBoard();
}
