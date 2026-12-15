import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRIAL_KEY, saveTrial, loadTrial, clearTrial } from '../src/core/trialStore.js';
import { newTrial } from '../src/core/guided.js';
import { lcg } from './helpers.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };

test('round trip and clear', () => {
  const s = mem();
  const t = newTrial(3, lcg(1));
  t.letters.edges.push('C');
  assert.equal(saveTrial(s, t), true);
  assert.deepEqual(loadTrial(s), t);
  clearTrial(s);
  assert.equal(loadTrial(s), null);
});

test('broken or old saved trials are dropped', () => {
  const good = newTrial(1, lcg(2));
  const bad = ['{rotto', JSON.stringify({ ...good, v: 2 }), JSON.stringify({ ...good, level: 4 }), JSON.stringify({ ...good, phase: 'boh' }),
    JSON.stringify({ ...good, letters: { edges: 'AB', corners: [] } }), JSON.stringify({ ...good, scramble: 'Q W E' }), JSON.stringify({ ...good, step: -1 }), 'null'];
  for (const text of bad) {
    const s = mem();
    s.setItem(TRIAL_KEY, text);
    assert.equal(loadTrial(s), null, text);
  }
});

test('storage that throws never breaks the page', () => {
  const s = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() { throw new Error('no'); } };
  assert.equal(saveTrial(s, newTrial(1, lcg(3))), false);
  assert.equal(loadTrial(s), null);
  assert.doesNotThrow(() => clearTrial(s));
});

test('trials saved before solveIndex was removed still load', () => {
  const s = mem();
  const t = { ...newTrial(2, lcg(4)), solveIndex: 0 };
  s.setItem(TRIAL_KEY, JSON.stringify(t));
  assert.equal(loadTrial(s).level, 2);
});
