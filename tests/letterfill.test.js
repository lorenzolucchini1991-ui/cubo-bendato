import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillTargets, checkFill } from '../src/core/letterFill.js';
import { edgeStickerOf, cornerStickerOf } from '../src/core/speffz.js';

test('fillTargets lists the 24 stickers to fill, or 4 for one face', () => {
  assert.equal(fillTargets('edges').length, 24);
  assert.equal(fillTargets('corners').length, 24);
  const white = fillTargets('edges', 0);
  assert.deepEqual(white.map((t) => t.letter), ['A', 'B', 'C', 'D']);
  assert.equal(white[1].idx, edgeStickerOf('B'));
  assert.deepEqual(fillTargets('corners', 8).map((t) => t.letter), ['I', 'J', 'K', 'L']);
});

test('checkFill marks each answer right or wrong, ignoring case and spaces', () => {
  const b = edgeStickerOf('B'), i = edgeStickerOf('I'), a = edgeStickerOf('A');
  const r = checkFill('edges', { [b]: ' b ', [i]: 'J', [a]: '' });
  assert.equal(r[b], true);
  assert.equal(r[i], false);
  assert.equal(r[a], false);
  const c = cornerStickerOf('R');
  assert.equal(checkFill('corners', { [c]: 'r' })[c], true);
});

test('placeOf describes where a letter is, in words', async () => {
  const { placeOf } = await import('../src/core/letterFill.js');
  assert.equal(placeOf('edges', 'D'), 'faccia bianca, a sinistra del centro');
  assert.equal(placeOf('edges', 'I'), 'faccia arancione, sopra il centro');
  assert.equal(placeOf('corners', 'C'), 'faccia bianca, angolo in basso a destra');
  assert.equal(placeOf('corners', 'X'), 'faccia gialla, angolo in basso a sinistra');
});

test('randomFace picks another face, or keeps "all"', async () => {
  const { randomFace } = await import('../src/core/letterFill.js');
  const { lcg } = await import('./helpers.js');
  const rng = lcg(3);
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const f = randomFace(8, rng);
    assert.ok([0, 4, 12, 16, 20].includes(f), String(f));
    seen.add(f);
  }
  assert.equal(seen.size, 5, 'tutte le altre facce prima o poi');
  assert.equal(randomFace(null, rng), null);
});

test('quizKeys mixes edges and corners when asked', async () => {
  const { quizKeys } = await import('../src/core/letterFill.js');
  assert.deepEqual(quizKeys('edges', 0), ['edges:A', 'edges:B', 'edges:C', 'edges:D']);
  assert.deepEqual(quizKeys('mixed', 4), ['edges:E', 'edges:F', 'edges:G', 'edges:H', 'corners:E', 'corners:F', 'corners:G', 'corners:H']);
  assert.equal(quizKeys('mixed', null).length, 48);
  assert.equal(quizKeys('corners', null).length, 24);
});
