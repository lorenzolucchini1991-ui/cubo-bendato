import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lcg } from './helpers.js';
import { record, pickNext } from '../src/core/repetition.js';
import * as rep from '../src/core/repetition.js';

const NOW = 1_700_000_000_000;

test('record is pure and counts', () => {
  const s0 = {};
  const s1 = record(s0, 'A', false, NOW);
  assert.deepEqual(s0, {});
  assert.deepEqual(s1.A, { seen: 1, wrong: 1, lastSeen: NOW });
  assert.deepEqual(record(s1, 'A', true, NOW + 1).A, { seen: 2, wrong: 1, lastSeen: NOW + 1 });
});

test('weak items are picked far more often', () => {
  let s = {};
  for (let i = 0; i < 3; i++) { s = record(s, 'W', false, NOW); s = record(s, 'G', true, NOW); }
  const rng = lcg(5);
  const n = { W: 0, G: 0 };
  for (let i = 0; i < 2000; i++) n[pickNext(s, ['W', 'G'], NOW, rng)]++;
  assert.ok(n.W > 3 * n.G, JSON.stringify(n));
});

test('never-seen items get picked', () => {
  let s = {};
  for (let i = 0; i < 3; i++) s = record(s, 'G', true, NOW);
  const rng = lcg(9);
  const picks = new Set(Array.from({ length: 200 }, () => pickNext(s, ['G', 'N'], NOW, rng)));
  assert.ok(picks.has('N'));
});

test('no due-count API exists', () => {
  assert.deepEqual(Object.keys(rep).sort(), ['pickNext', 'record', 'weight']);
});
