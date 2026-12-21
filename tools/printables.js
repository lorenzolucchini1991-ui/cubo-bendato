// Pagine da stampare e ritagliare: due cubi di carta da piegare (spigoli, angoli) e le carte delle lettere.
// Usate sia dal quaderno (tools/pdf.html) sia dal PDF separato (tools/stampa.html).
import { solved } from '../src/core/cube.js';
import { renderIso, COLORS } from '../src/ui/cubeview.js';
import { letterLabels, LETTERS, edgeStickerOf, cornerStickerOf } from '../src/core/speffz.js';
import { viewOf, viewState, viewIndex } from '../src/core/views.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
const PLACE = { U: 'SOPRA', F: 'DAVANTI', R: 'DESTRA', L: 'SINISTRA', B: 'DIETRO', D: 'SOTTO' };
const VIEW_SHORT = { front: 'visto da davanti', back: 'visto da dietro', below: 'visto da sotto' };

export const PRINT_CSS = `
  .cut-net { display: block; margin: 2mm auto 0; }
  .cards { display: grid; grid-template-columns: 1fr 1fr; position: relative; }
  .cards .half { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 35mm; }
  .cards .card { border: 0.3mm dashed #888; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 2mm; }
  .cards .card svg { width: 23mm; height: 23mm; }
  .cards .card small { font-size: 7.5pt; color: #555; }
  .cards .card .big { font-size: 34pt; font-weight: 800; line-height: 1; }
  .cards .fold { position: absolute; top: -4mm; bottom: 0; left: 50%; border-left: 0.5mm dashed #c00; }
  .cards .fold span { position: absolute; top: -1mm; left: 1.5mm; font-size: 7pt; color: #c00; white-space: nowrap; }
  .print-steps { margin: 0 0 1mm; padding-left: 5mm; font-size: 9.5pt; }
  .print-steps li { margin: 0.6mm 0; }
`;

// Lo sviluppo a croce verticale: SOPRA in alto, poi SINISTRA-DAVANTI-DESTRA, poi SOTTO, poi DIETRO (capovolto,
// così da piegato si legge dritto). Misure in millimetri.
function foldNet(kind, s = 47, t = 9) {
  const labels = letterLabels(kind);
  const W = 3 * s, H = t + 4 * s;
  const root = svg('svg', { width: `${W}mm`, height: `${H}mm`, viewBox: `0 0 ${W} ${H}`, class: 'cut-net' });
  const cells = { U: [1, 0], L: [0, 1], F: [1, 1], R: [2, 1], D: [1, 2], B: [1, 3] };
  // Linguette da incollare: una per ogni coppia di bordi che si toccano da piegato.
  const tab = (x1, y1, x2, y2, nx, ny) => {
    const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), k = t * 0.8;
    const pts = [[x1, y1], [x2, y2], [x2 + nx * t - dx * k, y2 + ny * t - dy * k], [x1 + nx * t + dx * k, y1 + ny * t + dy * k]];
    root.append(svg('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: '#e6e6e6', stroke: '#000', 'stroke-width': 0.5 }));
    const tx = svg('text', { x: (x1 + x2) / 2 + nx * t / 2, y: (y1 + y2) / 2 + ny * t / 2, 'font-size': 3.2, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#555',
      transform: nx ? `rotate(${nx > 0 ? 90 : -90} ${(x1 + x2) / 2 + nx * t / 2} ${(y1 + y2) / 2})` : '' });
    tx.textContent = 'colla';
    root.append(tx);
  };
  const y = (row) => t + row * s;
  tab(s, y(0), 2 * s, y(0), 0, -1);
  tab(s, y(0), s, y(1), -1, 0); tab(2 * s, y(0), 2 * s, y(1), 1, 0);
  tab(s, y(2), s, y(3), -1, 0); tab(2 * s, y(2), 2 * s, y(3), 1, 0);
  tab(s, y(3), s, y(4), -1, 0); tab(2 * s, y(3), 2 * s, y(4), 1, 0);
  const q = s / 3;
  for (const [f, [cx, cy]] of Object.entries(cells)) {
    const flip = f === 'B';
    for (let i = 0; i < 9; i++) {
      let r = Math.floor(i / 3), c = i % 3;
      if (flip) { r = 2 - r; c = 2 - c; }
      const x = cx * s + c * q, yy = y(cy) + r * q, mx = x + q / 2, my = yy + q / 2;
      root.append(svg('rect', { x, y: yy, width: q, height: q, fill: COLORS[f], stroke: '#000', 'stroke-width': 0.35 }));
      const rot = flip ? `rotate(180 ${mx} ${my})` : '';
      const idx = BASE[f] + i;
      if (i === 4) {
        root.append(svg('rect', { x: mx - 7.5, y: my - 2.6, width: 15, height: 5.2, rx: 1, fill: '#fff', stroke: '#000', 'stroke-width': 0.2 }));
        const tx = svg('text', { x: mx, y: my, 'font-size': 2.9, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: rot });
        tx.textContent = PLACE[f];
        root.append(tx);
      } else if (labels[idx]) {
        root.append(svg('circle', { cx: mx, cy: my, r: 5.6, fill: '#fff', stroke: '#000', 'stroke-width': 0.3 }));
        const tx = svg('text', { x: mx, y: my, 'font-size': 8, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: rot });
        tx.textContent = labels[idx];
        root.append(tx);
      }
    }
    root.append(svg('rect', { x: cx * s, y: y(cy), width: s, height: s, fill: 'none', stroke: '#000', 'stroke-width': 0.8 }));
  }
  return root;
}

// Il fronte di una carta: il cubo 3D come nel quiz del sito, con l'adesivo da indovinare segnato da un pallino.
function cardFront(idx) {
  const view = viewOf(idx);
  const j = viewIndex(idx, view);
  const root = renderIso(viewState(solved(), view), { highlight: [j], size: 30, from: view === 'below' ? 'below' : 'above' });
  const poly = root.querySelector(`[data-idx="${j}"]`);
  if (poly) {
    const pts = poly.getAttribute('points').trim().split(/\s+/).map((p) => p.split(',').map(Number));
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    root.append(svg('circle', { cx, cy, r: 7, fill: '#000', stroke: '#fff', 'stroke-width': 2.5 }));
  }
  return { svg: root, view };
}

function cardPage(el, kind, letters, title) {
  const stickerOf = kind === 'edges' ? edgeStickerOf : cornerStickerOf;
  const name = kind === 'edges' ? 'spigolo' : 'angolo';
  const fronts = el('div', { class: 'half' }), backs = el('div', { class: 'half' });
  const rows = Math.ceil(letters.length / 2);
  const back = Array.from({ length: rows * 2 }, () => el('div', { class: 'card' }));
  letters.forEach((l, i) => {
    const { svg: s, view } = cardFront(stickerOf(l));
    fronts.append(el('div', { class: 'card' }, s, el('small', {}, `Che lettera? (${name}, ${VIEW_SHORT[view]})`)));
    // Dietro, a specchio: piegando il foglio a metà la lettera finisce proprio dietro al suo disegno.
    const r = Math.floor(i / 2), c = i % 2;
    back[r * 2 + (1 - c)].append(el('div', { class: 'big' }, l), el('small', {}, name));
  });
  if (letters.length % 2) fronts.append(el('div', { class: 'card' }));
  backs.append(...back);
  return [el('h3', { style: 'margin:0 0 5mm' }, title),
    el('div', { class: 'cards' }, el('div', { class: 'fold' }, el('span', {}, 'piega qui')), fronts, backs)];
}

// page(...kids) crea una pagina; num è il numero della sezione ('' nel PDF separato).
export function buildPrintables({ page, el, num = '' }) {
  const n = num ? `${num}. ` : '';
  const steps = (...items) => el('ol', { class: 'print-steps' }, ...items.map((t) => el('li', {}, t)));
  const how = [
    'Stampa a colori su un normale foglio A4, con la scala al 100% ("dimensioni reali", non "adatta alla pagina").',
    'Per un cubo più robusto: prima di ritagliare, incolla il foglio su un cartone sottile (per esempio una scatola di cereali).',
    'Ritaglia lungo il contorno esterno, linguette grigie comprese. Passa la punta di una penna scarica sulle linee tra le facce: si piegano meglio.',
    'Piega le facce verso l\'interno (i colori restano fuori) e incolla le linguette sotto i bordi che toccano. Va bene anche lo scotch.',
  ];
  page(el('h2', {}, `${n}Da ritagliare: il cubo degli spigoli`),
    steps(...how, 'Tienilo sempre con SOPRA il bianco e DAVANTI l\'arancione. Indica un quadratino, di\' la lettera, controlla.'),
    foldNet('edges'));
  page(el('h2', {}, `${n}Da ritagliare: il cubo degli angoli`),
    steps(...how, 'È un cubo a parte: la A degli angoli e la A degli spigoli sono due adesivi diversi, su un cubo solo si confonderebbero.'),
    foldNet('corners'));
  const cardHow = el('ol', { class: 'print-steps' },
    el('li', {}, 'Piega il foglio a metà lungo la linea rossa, con il disegno fuori, e incolla le due metà tra loro.'),
    el('li', {}, 'Ritaglia lungo le linee tratteggiate grigie: ogni carta ha davanti il cubo e dietro la lettera.'),
    el('li', {}, 'Mescola le carte, guarda il pallino nero e di\' la lettera di quell\'adesivo. Gira la carta per controllare. Metti da parte quelle sbagliate e ripetile.'));
  for (const [kind, label] of [['edges', 'spigoli'], ['corners', 'angoli']]) {
    page(el('h2', {}, `${n}Da ritagliare: le carte degli ${label} (1 di 2)`), cardHow.cloneNode(true),
      ...cardPage(el, kind, LETTERS.slice(0, 12), `Lettere A–L`));
    page(el('h2', {}, `${n}Da ritagliare: le carte degli ${label} (2 di 2)`),
      ...cardPage(el, kind, LETTERS.slice(12), `Lettere M–X`));
  }
}
