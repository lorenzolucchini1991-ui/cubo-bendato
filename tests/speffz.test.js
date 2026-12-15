import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EDGE_LETTERS, CORNER_LETTERS, edgeStickerOf, cornerStickerOf, letterOfEdgeSticker, letterOfCornerSticker, EDGE_PIECES, CORNER_PIECES, LETTERS } from '../src/core/speffz.js';

test('24 distinct facelets for edges and for corners', () => {
  assert.equal(new Set(Object.values(EDGE_LETTERS)).size, 24);
  assert.equal(new Set(Object.values(CORNER_LETTERS)).size, 24);
  assert.equal(LETTERS.length, 24);
});

test('buffers: B is U sticker of UR, A is U sticker of ULB', () => {
  assert.equal(edgeStickerOf('B'), 5);
  assert.equal(cornerStickerOf('A'), 0);
  assert.equal(letterOfEdgeSticker(5), 'B');
  assert.equal(letterOfCornerSticker(0), 'A');
});

const samePiece = (pieces, letters) => pieces.some((p) => letters.every((l) => p.includes(l)) && p.length === letters.length);

test('pieces group the right letters', () => {
  assert.ok(samePiece(EDGE_PIECES, ['B', 'M']));
  assert.ok(samePiece(EDGE_PIECES, ['A', 'Q']));
  assert.ok(samePiece(EDGE_PIECES, ['C', 'I']));
  assert.ok(samePiece(EDGE_PIECES, ['U', 'K']));
  assert.ok(samePiece(CORNER_PIECES, ['A', 'E', 'R']));
  assert.ok(samePiece(CORNER_PIECES, ['C', 'M', 'J']));
  assert.ok(samePiece(CORNER_PIECES, ['U', 'G', 'L']));
  assert.equal(EDGE_PIECES.length, 12);
  assert.equal(CORNER_PIECES.length, 8);
  for (const l of LETTERS) {
    assert.equal(EDGE_PIECES.filter((p) => p.includes(l)).length, 1);
    assert.equal(CORNER_PIECES.filter((p) => p.includes(l)).length, 1);
  }
});

test('letterLabels maps every edge/corner sticker to its letter (for the letter map)', async () => {
  const { letterLabels } = await import('../src/core/speffz.js');
  const e = letterLabels('edges'), c = letterLabels('corners');
  assert.equal(Object.keys(e).length, 24);
  assert.equal(Object.keys(c).length, 24);
  assert.equal(e[5], 'B');
  assert.equal(c[0], 'A');
  assert.equal(e[19], 'I'); // spigolo in alto sulla faccia davanti
});
