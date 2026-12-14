// Modello del cubo 3x3: 54 adesivi in ordine U R F D L B (layout Kociemba).
// Ogni faccia è letta riga per riga guardandola di fronte:
// U vista dall'alto con B in alto, R/F/L/B con U in alto, D vista dal basso con F in alto.

export const FACES = ['U', 'R', 'F', 'D', 'L', 'B'];

// Posizione 3D (x destra, y su, z verso chi guarda) e normale di ogni adesivo.
function faceletGeometry(f, r, c) {
  switch (f) {
    case 'U': return { p: [c - 1, 1, r - 1], n: [0, 1, 0] };
    case 'R': return { p: [1, 1 - r, 1 - c], n: [1, 0, 0] };
    case 'F': return { p: [c - 1, 1 - r, 1], n: [0, 0, 1] };
    case 'D': return { p: [c - 1, -1, 1 - r], n: [0, -1, 0] };
    case 'L': return { p: [-1, 1 - r, c - 1], n: [-1, 0, 0] };
    case 'B': return { p: [1 - c, 1 - r, -1], n: [0, 0, -1] };
  }
}

export const GEOMETRY = [];
for (const f of FACES) for (let i = 0; i < 9; i++) GEOMETRY.push(faceletGeometry(f, Math.floor(i / 3), i % 3));

const key = (p, n) => p.join(',') + '|' + n.join(',');
const INDEX_OF = new Map(GEOMETRY.map((g, i) => [key(g.p, g.n), i]));

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Rotazione di -90° attorno all'asse a: senso orario guardando la faccia dall'esterno.
const rot = (a, v) => { const d = dot(a, v), c = cross(a, v); return [a[0] * d - c[0], a[1] * d - c[1], a[2] * d - c[2]]; };

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const neg = (v) => v.map((x) => -x);
// axis: asse "di riferimento" (senso orario guardando da quel lato); layer: quali strati girano.
const MOVE_DEFS = {
  U: [Y, (d) => d === 1], D: [neg(Y), (d) => d === 1],
  R: [X, (d) => d === 1], L: [neg(X), (d) => d === 1],
  F: [Z, (d) => d === 1], B: [neg(Z), (d) => d === 1],
  M: [neg(X), (d) => d === 0], E: [neg(Y), (d) => d === 0], S: [Z, (d) => d === 0],
  r: [X, (d) => d >= 0], l: [neg(X), (d) => d >= 0], u: [Y, (d) => d >= 0],
  d: [neg(Y), (d) => d >= 0], f: [Z, (d) => d >= 0], b: [neg(Z), (d) => d >= 0],
  x: [X, () => true], y: [Y, () => true], z: [Z, () => true],
};

// Per ogni mossa base: perm[i] = indice di destinazione dell'adesivo i.
const PERMS = {};
for (const [m, [axis, inLayer]] of Object.entries(MOVE_DEFS)) {
  PERMS[m] = GEOMETRY.map((g, i) => (inLayer(dot(g.p, axis)) ? INDEX_OF.get(key(rot(axis, g.p), rot(axis, g.n))) : i));
}

const TOKEN = /^([UDRLFBMESrludfbxyz])(2|')?$/;

export function solved() {
  return FACES.map((f) => f.repeat(9)).join('');
}

function applyBase(state, perm) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[perm[i]] = state[i];
  return out.join('');
}

export function applyMove(state, move) {
  const m = TOKEN.exec(move);
  if (!m) throw new Error(`Mossa sconosciuta: ${move}`);
  const times = m[2] === '2' ? 2 : m[2] === "'" ? 3 : 1;
  for (let i = 0; i < times; i++) state = applyBase(state, PERMS[m[1]]);
  return state;
}

export function parseAlg(alg) {
  const tokens = alg.replace(/[’`]/g, "'").trim().split(/\s+/).filter(Boolean);
  for (const t of tokens) if (!TOKEN.test(t)) throw new Error(`Mossa sconosciuta: ${t}`);
  return tokens;
}

export function applyAlg(state, alg) {
  const moves = Array.isArray(alg) ? alg : parseAlg(alg);
  return moves.reduce(applyMove, state);
}

export function invertMove(m) {
  if (m.endsWith('2')) return m;
  if (m.endsWith("'")) return m.slice(0, -1);
  return m + "'";
}

export function invertAlg(alg) {
  const moves = Array.isArray(alg) ? alg : parseAlg(alg);
  return moves.slice().reverse().map(invertMove).join(' ');
}

export function isSolved(state) {
  for (let f = 0; f < 6; f++) {
    const face = state.slice(f * 9, f * 9 + 9);
    if (face !== face[0].repeat(9)) return false;
  }
  return true;
}
