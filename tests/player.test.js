import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../src/ui/player.js';
import { solved, applyAlg } from '../src/core/cube.js';

const T = "R U R' U' R' F R2 U' R' U' R U R' F'";

test('stepping forward reaches the end state', () => {
  const p = createPlayer(solved(), T);
  assert.equal(p.total, 14);
  assert.equal(p.currentMove, null);
  for (let i = 0; i < 14; i++) p.next();
  assert.equal(p.index, 14);
  assert.equal(p.state, applyAlg(solved(), T));
  assert.equal(p.currentMove, "F'");
  p.next();
  assert.equal(p.index, 14);
});

test('prev at start stays at start; prev undoes', () => {
  const p = createPlayer(solved(), T);
  p.prev();
  assert.equal(p.index, 0);
  p.next(); p.next(); p.prev();
  assert.equal(p.index, 1);
  assert.equal(p.state, applyAlg(solved(), 'R'));
  assert.equal(p.currentMove, 'R');
});

test('reset and toEnd', () => {
  const p = createPlayer(solved(), T);
  p.toEnd();
  assert.equal(p.state, applyAlg(solved(), T));
  p.reset();
  assert.equal(p.state, solved());
  assert.equal(p.index, 0);
});
