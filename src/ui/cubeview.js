// Viste SVG del cubo: sviluppo piatto (6 facce) e vista isometrica (U, F, R).
// Orientamento: bianco sopra, verde davanti.
const NS = 'http://www.w3.org/2000/svg';
export const COLORS = { U: '#ffffff', F: '#1fa34a', R: '#d7263d', B: '#1e5bd8', L: '#ff8c1a', D: '#ffd60a' };
const FACE_BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

const svg = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

function sticker(state, idx, highlight, attrs) {
  const hl = highlight.includes(idx);
  return svg(attrs.points ? 'polygon' : 'rect', { ...attrs, fill: COLORS[state[idx]] ?? '#888', stroke: hl ? '#000' : '#222', 'stroke-width': hl ? 3.5 : 1, 'data-idx': idx, class: hl ? 'sticker hl' : 'sticker' });
}

export function renderNet(state, { highlight = [], size = 18 } = {}) {
  const pos = { U: [3, 0], L: [0, 3], F: [3, 3], R: [6, 3], B: [9, 3], D: [3, 6] };
  const root = svg('svg', { viewBox: `0 0 ${12 * size + 4} ${9 * size + 4}`, class: 'cube-net', role: 'img', 'aria-label': 'Sviluppo del cubo' });
  for (const [f, [cx, cy]] of Object.entries(pos)) {
    for (let i = 0; i < 9; i++) {
      const idx = FACE_BASE[f] + i;
      root.append(sticker(state, idx, highlight, { x: 2 + (cx + (i % 3)) * size, y: 2 + (cy + Math.floor(i / 3)) * size, width: size, height: size, rx: 2 }));
    }
  }
  return root;
}

export function renderIso(state, { highlight = [], size = 30 } = {}) {
  const c = Math.cos(Math.PI / 6) * size;
  const ox = 3 * c + 4, oy = 4;
  const P = (x, y, z) => [ox + (x - z) * c, oy + (3 - y) * size + (x + z) * 0.5 * size];
  const poly = (pts) => pts.map((p) => p.join(',')).join(' ');
  const root = svg('svg', { viewBox: `0 0 ${6 * c + 8} ${6 * size + 8}`, class: 'cube-iso', role: 'img', 'aria-label': 'Cubo visto da davanti, destra e sopra' });
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3), k = i % 3;
    root.append(sticker(state, FACE_BASE.U + i, highlight, { points: poly([P(k, 3, r), P(k + 1, 3, r), P(k + 1, 3, r + 1), P(k, 3, r + 1)]) }));
    root.append(sticker(state, FACE_BASE.F + i, highlight, { points: poly([P(k, 3 - r, 3), P(k + 1, 3 - r, 3), P(k + 1, 2 - r, 3), P(k, 2 - r, 3)]) }));
    root.append(sticker(state, FACE_BASE.R + i, highlight, { points: poly([P(3, 3 - r, 3 - k), P(3, 3 - r, 2 - k), P(3, 2 - r, 2 - k), P(3, 2 - r, 3 - k)]) }));
  }
  return root;
}
