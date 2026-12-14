import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../src/content/lessons.js';
import { EXERCISE_IDS } from '../src/ui/exercises/index.js';
import { parseAlg } from '../src/core/cube.js';
import { defaultProgress } from '../src/core/progress.js';

test('eight lessons numbered 1..8 with Italian titles', () => {
  assert.deepEqual(LESSONS.map((l) => l.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const l of LESSONS) { assert.ok(l.title.length > 3); assert.ok(l.intro.length > 20); }
});

test('every alg parses', () => {
  for (const l of LESSONS) for (const s of l.sections) if (s.alg) assert.doesNotThrow(() => parseAlg(s.alg), `${l.n} ${s.title}`);
});

test('every exercise id is registered', () => {
  for (const l of LESSONS) for (const id of l.exercises) assert.ok(EXERCISE_IDS.includes(id), id);
});

test('no lesson passes on fresh progress', () => {
  for (const l of LESSONS) assert.equal(l.pass.check(defaultProgress()), false, String(l.n));
});

test('lesson 2 passes after 5+5 declared executions', () => {
  const p = defaultProgress();
  p.lessons[2].counters = { tperm: 5, yperm: 5 };
  assert.ok(LESSONS[1].pass.check(p));
});

test('lesson 8 passes with one successful attempt', () => {
  const p = defaultProgress();
  p.attempts.push({ date: '2026-12-14', success: true, seconds: null, note: '' });
  assert.ok(LESSONS[7].pass.check(p));
});

test('lesson 7 passes with practice even when the user keeps all suggested words', () => {
  const p = defaultProgress();
  p.tracedPairs = ['MA', 'GO', 'TE'];
  p.lessons[7].counters = { recall10: 1, wordsPracticed: 20 };
  assert.ok(LESSONS[6].pass.check(p));
  p.lessons[7].counters = { recall10: 1, wordsPracticed: 19 };
  assert.equal(LESSONS[6].pass.check(p), false);
});
