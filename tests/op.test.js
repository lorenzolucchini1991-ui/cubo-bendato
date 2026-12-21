import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lcg } from './helpers.js';
import { solved, applyAlg } from '../src/core/cube.js';
import { randomScramble } from '../src/core/scramble.js';
import { LETTERS, edgeStickerOf, cornerStickerOf, EDGE_LETTERS, CORNER_LETTERS } from '../src/core/speffz.js';
import { PARITY_ALG, J_PERM, EDGE_SETUPS, CORNER_SETUPS, edgeSwapAlg, cornerSwapAlg, referenceMemo, checkMemo, hasParity, normalizeLetters, EDGE_BUFFER, CORNER_BUFFER } from '../src/core/op.js';

const S0 = solved();
// Stato "etichettato": ogni adesivo ha un carattere unico, così si vede anche lo scambio di adesivi dello stesso colore.
const LAB = Array.from({ length: 54 }, (_, i) => String.fromCharCode(0x100 + i)).join('');
const changed = (s, set) => [...set].filter((i) => s[i] !== LAB[i]).sort((a, b) => a - b);
const EDGE_IDX = new Set(Object.values(EDGE_LETTERS));
const CORNER_IDX = new Set(Object.values(CORNER_LETTERS));
const CENTERS = new Set([4, 13, 22, 31, 40, 49]);

test('every edge target has a setup, buffer letters have none', () => {
  for (const l of LETTERS) assert.equal(l in EDGE_SETUPS, !EDGE_BUFFER.includes(l), l);
  for (const l of LETTERS) assert.equal(l in CORNER_SETUPS, !CORNER_BUFFER.includes(l), l);
});

test('edgeSwapAlg swaps buffer B with the target sticker, side effect only on J-perm corners', () => {
  const tCorners = changed(applyAlg(LAB, J_PERM), CORNER_IDX);
  for (const l of LETTERS.filter((x) => !EDGE_BUFFER.includes(x))) {
    const s = applyAlg(LAB, edgeSwapAlg(l));
    assert.equal(s[edgeStickerOf('B')], LAB[edgeStickerOf(l)], l);
    assert.equal(s[edgeStickerOf(l)], LAB[edgeStickerOf('B')], l);
    assert.equal(changed(s, EDGE_IDX).length, 4, l);
    assert.deepEqual(changed(s, CORNER_IDX), tCorners, l);
    assert.deepEqual(changed(s, CENTERS), [], l);
  }
});

test('cornerSwapAlg swaps buffer C with the target sticker, side effect only on J-perm edges', () => {
  const yEdges = changed(applyAlg(LAB, J_PERM), EDGE_IDX);
  for (const l of LETTERS.filter((x) => !CORNER_BUFFER.includes(x))) {
    const s = applyAlg(LAB, cornerSwapAlg(l));
    assert.equal(s[cornerStickerOf('C')], LAB[cornerStickerOf(l)], l);
    assert.equal(s[cornerStickerOf(l)], LAB[cornerStickerOf('C')], l);
    assert.equal(changed(s, CORNER_IDX).length, 6, l);
    assert.deepEqual(changed(s, EDGE_IDX), yEdges, l);
    assert.deepEqual(changed(s, CENTERS), [], l);
  }
});

const scrambles = (() => { const rng = lcg(11); return Array.from({ length: 100 }, () => applyAlg(S0, randomScramble(20, rng))); })();

test('reference memo of 100 scrambles is accepted by the checker', () => {
  for (const s of scrambles) {
    const m = referenceMemo(s);
    const r = checkMemo(s, m.edges, m.corners);
    assert.ok(r.ok, JSON.stringify({ m, r }));
    assert.equal(r.firstWrongEdge, null);
    assert.equal(r.firstWrongCorner, null);
  }
});

test('a valid memo with different cycle breaks is accepted', () => {
  let differing = 0;
  for (const s of scrambles) {
    const a = referenceMemo(s, { breakPreference: 'last' });
    const ref = referenceMemo(s);
    if (a.edges.join('') !== ref.edges.join('') || a.corners.join('') !== ref.corners.join('')) differing++;
    assert.ok(checkMemo(s, a.edges, a.corners).ok);
  }
  assert.ok(differing > 10, `only ${differing} differ`);
});

test('parity cases exist, are detected and still check ok', () => {
  const odd = scrambles.filter((s) => referenceMemo(s).parity);
  assert.ok(odd.length > 10);
  for (const s of scrambles) {
    const m = referenceMemo(s);
    assert.equal(hasParity(s), m.parity);
    assert.equal(m.parity, m.edges.length % 2 === 1);
    assert.equal(checkMemo(s, m.edges, m.corners).parity, m.parity);
  }
});

test('swapping the first two letters is reported at index 0', () => {
  const s = scrambles.find((x) => { const m = referenceMemo(x); return x[5] !== 'U' && m.edges[0] !== m.edges[1] && m.corners[0] !== m.corners[1] && x[0] !== 'U'; });
  const m = referenceMemo(s);
  const e = [m.edges[1], m.edges[0], ...m.edges.slice(2)];
  const r = checkMemo(s, e, m.corners);
  assert.equal(r.ok, false);
  assert.equal(r.edgesOk, false);
  assert.equal(r.firstWrongEdge, 0);
  const c = [m.corners[1], m.corners[0], ...m.corners.slice(2)];
  const r2 = checkMemo(s, m.edges, c);
  assert.equal(r2.cornersOk, false);
  assert.equal(r2.firstWrongCorner, 0);
});

test('missing letters are reported at the end index', () => {
  const s = scrambles[0];
  const m = referenceMemo(s);
  const r = checkMemo(s, m.edges.slice(0, -1), m.corners);
  assert.equal(r.edgesOk, false);
  assert.equal(r.firstWrongEdge, m.edges.length - 1);
});

test('solved cube: empty memo is ok', () => {
  assert.deepEqual(referenceMemo(S0), { edges: [], corners: [], parity: false });
  assert.ok(checkMemo(S0, [], []).ok);
});

test('normalizeLetters', () => {
  assert.deepEqual(normalizeLetters('ab cd,ef'), ['A', 'B', 'C', 'D', 'E', 'F']);
  assert.deepEqual(normalizeLetters('az'), ['A']);
  assert.deepEqual(normalizeLetters(' m-a.g '), ['M', 'A', 'G']);
});

test('full pipeline (corners, parity, edges) really solves the cube', async () => {
  const { isSolved } = await import('../src/core/cube.js');
  for (const s of scrambles) {
    const m = referenceMemo(s);
    assert.equal(m.parity, m.corners.length % 2 === 1);
    let st = s;
    for (const l of m.corners) st = applyAlg(st, cornerSwapAlg(l));
    if (m.parity) st = applyAlg(st, PARITY_ALG);
    for (const l of m.edges) st = applyAlg(st, edgeSwapAlg(l));
    assert.ok(isSolved(st), `non risolto, parità=${m.parity}`);
  }
});

test('edges are traced on the scrambled cube as the user sees it', () => {
  for (const s of scrambles) {
    const m = referenceMemo(s);
    let st = s;
    for (const l of m.corners) st = applyAlg(st, cornerSwapAlg(l));
    if (m.parity) st = applyAlg(st, PARITY_ALG);
    for (const i of EDGE_IDX) assert.equal(st[i], s[i], `spigolo ${i} cambiato prima della fase spigoli`);
  }
});

test('edge walkthrough example: short, even memo, every step explained, ends with edges solved', async () => {
  const { WALKTHROUGH_STATE, walkthroughSteps } = await import('../src/core/walkthrough.js');
  const steps = walkthroughSteps(WALKTHROUGH_STATE);
  const memo = referenceMemo(WALKTHROUGH_STATE).edges;
  assert.ok(memo.length >= 4 && memo.length <= 6 && memo.length % 2 === 0, memo.join(''));
  assert.equal(steps.length, memo.length + 1);
  steps.slice(0, -1).forEach((st, i) => { assert.equal(st.letter, memo[i]); assert.match(st.text, /buffer/); });
  const last = steps[steps.length - 1];
  assert.equal(last.letter, null);
  for (const idx of Object.values(EDGE_LETTERS)) assert.equal(last.state[idx], S0[idx]);
});
