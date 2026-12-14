import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUGGESTED } from '../src/content/words.js';
import { nextSequenceN, pairsMet, wordFor } from '../src/core/memory.js';
import { defaultProgress } from '../src/core/progress.js';

test('dictionary covers all 552 pairs with distinct non-empty words', () => {
  const keys = Object.keys(SUGGESTED);
  assert.equal(keys.length, 552);
  for (const k of keys) { assert.match(k, /^[A-X]{2}$/); assert.notEqual(k[0], k[1]); assert.ok(SUGGESTED[k].trim()); }
  assert.equal(new Set(Object.values(SUGGESTED).map((w) => w.toLowerCase())).size, 552);
});

test('wordFor prefers the user word', () => {
  const p = defaultProgress();
  assert.equal(wordFor(p, 'MA'), 'mare');
  p.pairWords.MA = 'mamma';
  assert.equal(wordFor(p, 'MA'), 'mamma');
});

test('nextSequenceN adapts gently', () => {
  assert.equal(nextSequenceN(4, 0), 5);
  assert.equal(nextSequenceN(4, 1), 4);
  assert.equal(nextSequenceN(4, 2), 3);
  assert.equal(nextSequenceN(2, 5), 2);
  assert.equal(nextSequenceN(12, 0), 12);
});

test('pairsMet returns traced pairs', () => {
  const p = defaultProgress();
  p.tracedPairs = ['MA', 'GO'];
  assert.deepEqual(pairsMet(p), ['MA', 'GO']);
});
