// Viste SVG del cubo: sviluppo piatto (6 facce) e vista isometrica (U, F, R).
// Orientamento: bianco sopra, arancione davanti (come nel video del metodo).
const NS = 'http://www.w3.org/2000/svg';
export const COLORS = { U: '#ffffff', F: '#ff8c1a', R: '#1fa34a', B: '#d7263d', L: '#1e5bd8', D: '#ffd60a' };
const FACE_BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

const svg = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

function sticker(state, idx, highlight, attrs) {
  const hl = highlight.includes(idx);
  return svg(attrs.points ? 'polygon' : 'rect', { ...attrs, fill: COLORS[state[idx]] ?? '#888', stroke: hl ? '#000' : '#222', 'stroke-width': hl ? 3.5 : 1, 'data-idx': idx, class: hl ? 'sticker hl' : 'sticker' });
}

export function renderNet(state, { highlight = [], size = 18, labels = {} } = {}) {
  const pos = { U: [3, 0], L: [0, 3], F: [3, 3], R: [6, 3], B: [9, 3], D: [3, 6] };
  const root = svg('svg', { viewBox: `0 0 ${12 * size + 4} ${9 * size + 4}`, class: 'cube-net', role: 'img', 'aria-label': 'Sviluppo del cubo' });
  for (const [f, [cx, cy]] of Object.entries(pos)) {
    for (let i = 0; i < 9; i++) {
      const idx = FACE_BASE[f] + i;
      root.append(sticker(state, idx, highlight, { x: 2 + (cx + (i % 3)) * size, y: 2 + (cy + Math.floor(i / 3)) * size, width: size, height: size, rx: 2 }));
      if (labels[idx]) {
        const t = svg('text', { x: 2 + (cx + (i % 3) + 0.5) * size, y: 2 + (cy + Math.floor(i / 3) + 0.5) * size, 'font-size': size * 0.62, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#111', stroke: '#fff', 'stroke-width': size * 0.12, 'paint-order': 'stroke', class: 'net-label' });
        t.textContent = labels[idx];
        root.append(t);
      }
    }
  }
  return root;
}

// from: 'above' (sopra, davanti, destra) oppure 'below' (davanti, destra, sotto: il cubo visto dal basso).
export function renderIso(state, { highlight = [], size = 30, arrows = [], from = 'above' } = {}) {
  const c = Math.cos(Math.PI / 6) * size;
  const ox = 3 * c + 4, oy = 4;
  const below = from === 'below';
  const P = below
    ? (x, y, z) => [ox + (x - z) * c, oy + 3 * size + (3 - y) * size - (x + z) * 0.5 * size]
    : (x, y, z) => [ox + (x - z) * c, oy + (3 - y) * size + (x + z) * 0.5 * size];
  const poly = (pts) => pts.map((p) => p.join(',')).join(' ');
  const root = svg('svg', { viewBox: `0 0 ${6 * c + 8} ${6 * size + 8}`, class: 'cube-iso', role: 'img', 'aria-label': 'Cubo visto da davanti, destra e sopra' });
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3), k = i % 3;
    if (below) root.append(sticker(state, FACE_BASE.D + i, highlight, { points: poly([P(k, 0, 3 - r), P(k + 1, 0, 3 - r), P(k + 1, 0, 2 - r), P(k, 0, 2 - r)]) }));
    else root.append(sticker(state, FACE_BASE.U + i, highlight, { points: poly([P(k, 3, r), P(k + 1, 3, r), P(k + 1, 3, r + 1), P(k, 3, r + 1)]) }));
    root.append(sticker(state, FACE_BASE.F + i, highlight, { points: poly([P(k, 3 - r, 3), P(k + 1, 3 - r, 3), P(k + 1, 2 - r, 3), P(k, 2 - r, 3)]) }));
    root.append(sticker(state, FACE_BASE.R + i, highlight, { points: poly([P(3, 3 - r, 3 - k), P(3, 3 - r, 2 - k), P(3, 2 - r, 2 - k), P(3, 2 - r, 3 - k)]) }));
  }
  for (const a of arrows) drawArrow(root, P, a, size);
  return root;
}

// Freccia lungo una colonna o una riga della faccia davanti (F) o di quella sopra (U).
function drawArrow(root, P, { face, kind, index, dir, half }, size) {
  const lo = 0.35, hi = 2.65;
  let from, to;
  if (face === 'F' && kind === 'col') { const x = index + 0.5; [from, to] = dir === 'up' ? [P(x, lo, 3), P(x, hi, 3)] : [P(x, hi, 3), P(x, lo, 3)]; }
  else if (face === 'F') { const y = 2.5 - index; [from, to] = dir === 'right' ? [P(lo, y, 3), P(hi, y, 3)] : [P(hi, y, 3), P(lo, y, 3)]; }
  else { const z = index + 0.5; [from, to] = dir === 'right' ? [P(lo, 3, z), P(hi, 3, z)] : [P(hi, 3, z), P(lo, 3, z)]; }
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const head = size * 0.42;
  const tip = to, b1 = [tip[0] - ux * head - uy * head * 0.6, tip[1] - uy * head + ux * head * 0.6], b2 = [tip[0] - ux * head + uy * head * 0.6, tip[1] - uy * head - ux * head * 0.6];
  const shaftEnd = [tip[0] - ux * head * 0.8, tip[1] - uy * head * 0.8];
  const g = svg('g', { class: 'move-arrow' });
  for (const [stroke, w] of [['#fff', size * 0.32], ['#111', size * 0.16]]) {
    g.append(svg('line', { x1: from[0], y1: from[1], x2: shaftEnd[0], y2: shaftEnd[1], stroke, 'stroke-width': w, 'stroke-linecap': 'round' }));
  }
  g.append(svg('polygon', { points: [tip, b1, b2].map((p) => p.join(',')).join(' '), fill: '#111', stroke: '#fff', 'stroke-width': size * 0.06 }));
  if (half) {
    const t = svg('text', { x: from[0] - uy * size * 0.5, y: from[1] + ux * size * 0.5, 'font-size': size * 0.55, 'font-weight': 700, fill: '#111', stroke: '#fff', 'stroke-width': size * 0.08, 'paint-order': 'stroke', 'text-anchor': 'middle' });
    t.textContent = '×2';
    g.append(t);
  }
  root.append(g);
}
