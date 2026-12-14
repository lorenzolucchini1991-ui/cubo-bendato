import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidSetup, createTracingFlow, pairsOf, mergePairs } from '../src/ui/exercises/helpers.js';
import { EDGE_SETUPS, CORNER_SETUPS } from '../src/core/op.js';

test('isValidSetup accepts the table setup', () => {
  assert.ok(isValidSetup('L', EDGE_SETUPS.L, 'edges'));
  assert.ok(isValidSetup('P', CORNER_SETUPS.P, 'corners'));
  assert.ok(isValidSetup('D', '', 'edges'));
});

test('isValidSetup accepts an alternative working setup', () => {
  assert.ok(isValidSetup('X', "L2", 'edges'));
  assert.ok(isValidSetup('X', "L' L'", 'edges')); // stessa preparazione scritta diversamente
  assert.ok(isValidSetup('U', "D' L2", 'edges'));
  assert.ok(isValidSetup('U', "D D D L L", 'edges'));
});

test('isValidSetup rejects a setup that moves the buffer or misses the target', () => {
  assert.equal(isValidSetup('L', 'R', 'edges'), false);
  assert.equal(isValidSetup('L', 'U', 'edges'), false);
  assert.equal(isValidSetup('L', 'L', 'edges'), false);
  assert.equal(isValidSetup('L', 'boh', 'edges'), false);
});

test('tracing flow with cube in hand', () => {
  const f = createTracingFlow({ scramble: "R U F", mode: 'hand' });
  assert.equal(f.step, 'scramble');
  f.scrambled();
  assert.equal(f.step, 'confirmNet');
  f.confirm(false);
  assert.equal(f.step, 'scramble');
  assert.equal(f.scramble, 'R U F');
  f.scrambled(); f.confirm(true);
  assert.equal(f.step, 'input');
  f.submit({ ok: true });
  assert.equal(f.step, 'result');
  f.again('D L');
  assert.equal(f.step, 'scramble');
  assert.equal(f.scramble, 'D L');
});

test('tracing flow from screen starts at input', () => {
  const f = createTracingFlow({ scramble: 'R', mode: 'screen' });
  assert.equal(f.step, 'input');
  f.submit({ ok: false });
  f.again('U');
  assert.equal(f.step, 'input');
});

test('pairsOf and mergePairs', () => {
  assert.deepEqual(pairsOf(['M', 'A', 'G', 'O', 'T']), ['MA', 'GO']);
  assert.deepEqual(mergePairs(['MA'], ['MA', 'GO']), ['MA', 'GO']);
});
