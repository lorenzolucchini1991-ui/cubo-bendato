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
  assert.equal(placeOf('edges', 'I'), 'faccia verde, sopra il centro');
  assert.equal(placeOf('corners', 'C'), 'faccia bianca, angolo in basso a destra');
  assert.equal(placeOf('corners', 'X'), 'faccia gialla, angolo in basso a sinistra');
});
