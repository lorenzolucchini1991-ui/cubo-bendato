import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAlg, solved, isSolved } from '../src/core/cube.js';
import { doUndo, lettersForLevel, say, TRAMPOLINES } from '../src/core/doUndo.js';

test('every setup ends with a trampoline jump, and setup + undo gives back the solved cube', () => {
  for (const kind of ['edges', 'corners']) {
    for (const l of lettersForLevel(kind, 3)) {
      const d = doUndo(kind, l);
      assert.ok(d.jump in TRAMPOLINES[kind], `${kind} ${l}`);
      assert.ok(isSolved(applyAlg(applyAlg(solved(), d.setup), d.undo)), `${kind} ${l}`);
      assert.ok(d.parts.length >= 2);
    }
  }
});

test('levels grow: 1-move setups first, then 2, then all', () => {
  assert.deepEqual(lettersForLevel('edges', 1), ['K', 'Q', 'W']);
  assert.deepEqual(lettersForLevel('corners', 1), ['E', 'O', 'X']);
  assert.ok(lettersForLevel('edges', 2).length > 3 && lettersForLevel('edges', 2).length < lettersForLevel('edges', 3).length);
  assert.equal(lettersForLevel('edges', 3).length, 21);
  assert.equal(lettersForLevel('corners', 3).length, 20);
});

test('moves are spelled out to say aloud', () => {
  assert.equal(say("D l'"), 'di, elle piccola primo');
  assert.equal(doUndo('edges', 'G').sayUndo, 'elle piccola, di primo');
});
