import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solved, applyAlg, isSolved } from '../src/core/cube.js';
import { EDGE_SETUPS, CORNER_SETUPS, T_PERM, Y_PERM, PARITY_ALG } from '../src/core/op.js';
import { setupExample, twistSteps, TWIST_STATE, fullExample, algChanges } from '../src/core/examples.js';

test('setupExample: 4 steps for every letter, ending with the cube solved', () => {
  for (const [kind, setups] of [['edges', EDGE_SETUPS], ['corners', CORNER_SETUPS]]) {
    for (const l of Object.keys(setups)) {
      const steps = setupExample(kind, l);
      assert.equal(steps.length, 4, l);
      assert.ok(!isSolved(steps[0].state), `${l} starts scrambled`);
      assert.ok(isSolved(steps[3].state), `${l} ends solved`);
      for (const s of steps) { assert.ok(s.text.length > 20); assert.ok(s.highlight.length >= 1); }
      assert.match(steps[0].text, new RegExp(`posto ${l}\\b`));
    }
  }
});

test('setupExample: the setup never moves the buffer sticker', () => {
  for (const l of Object.keys(EDGE_SETUPS)) {
    const [s0, s1] = setupExample('edges', l);
    assert.deepEqual(s0.highlight[0], s1.highlight[0]);
    assert.equal(s0.state[s0.highlight[0]], s1.state[s1.highlight[0]], l);
  }
});

test('twisted corner example: two twisted corners, letters O then W, ends solved', () => {
  const changed = [...TWIST_STATE].filter((c, i) => c !== solved()[i]).length;
  assert.equal(changed, 6);
  const steps = twistSteps();
  assert.deepEqual(steps.filter((s) => s.letter).map((s) => s.letter), ['O', 'W']);
  assert.ok(isSolved(steps[steps.length - 1].state));
});

test('full example: cycle break, parity and a twisted corner, and the moves really solve it', () => {
  const ex = fullExample();
  assert.ok(ex.edges.some((r) => r.brk), 'edge cycle break');
  assert.ok(ex.corners.some((r) => r.brk), 'corner cycle break');
  assert.equal(ex.parity, ex.edges.length % 2 === 1);
  assert.ok(ex.parity);
  let st = ex.state;
  for (const step of ex.solve) st = applyAlg(st, step.moves);
  assert.ok(isSolved(st));
  assert.ok(ex.solve.some((s) => s.kind === 'parity'));
  for (const r of [...ex.edges, ...ex.corners]) assert.ok(r.text.includes(r.letter));
});

test('algChanges marks exactly the stickers an algorithm moves', () => {
  assert.ok(algChanges(T_PERM).length > 0);
  for (const a of [T_PERM, Y_PERM, PARITY_ALG]) for (const i of algChanges(a)) assert.notEqual(applyAlg(solved(), a)[i], solved()[i]);
});

test('flipped-edge example: two edges flipped in place, letters C I solve them', async () => {
  const { FLIP_STATE, flipSteps } = await import('../src/core/examples.js');
  const { referenceMemo } = await import('../src/core/op.js');
  const { solved } = await import('../src/core/cube.js');
  const S = solved();
  const changed = [...FLIP_STATE].map((x, i) => (x !== S[i] ? i : -1)).filter((i) => i >= 0);
  assert.equal(changed.length, 4, 'solo due spigoli, girati');
  assert.deepEqual(referenceMemo(FLIP_STATE).edges, ['C', 'I']);
  const steps = flipSteps();
  assert.equal(steps.at(-1).state, S);
});
