import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewOf, viewState, viewIndex, originalIndex } from '../src/core/views.js';
import { solved } from '../src/core/cube.js';

const face = (i) => 'URFDLB'[Math.floor(i / 9)];

test('every sticker is visible in its view', () => {
  for (let i = 0; i < 54; i++) {
    const v = viewOf(i);
    const j = viewIndex(i, v);
    assert.ok(v === 'below' ? 'RFD'.includes(face(j)) : 'URF'.includes(face(j)), `${i} ${v} ${j}`);
    assert.equal(originalIndex(j, v), i);
  }
  assert.equal(viewOf(1), 'front');
  assert.equal(viewOf(45), 'back');
  assert.equal(viewOf(40), 'back');
  assert.equal(viewOf(30), 'below');
});

test('the view state keeps each sticker colour at its mapped place', () => {
  const s = solved();
  for (const v of ['front', 'back', 'below']) {
    const vs = viewState(s, v);
    for (let i = 0; i < 54; i++) if (viewOf(i) === v) assert.equal(vs[viewIndex(i, v)], s[i]);
  }
});
