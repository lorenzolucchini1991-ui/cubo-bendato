import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lcg } from './helpers.js';
import { solved, applyAlg, invertAlg } from '../src/core/cube.js';
import { randomScramble } from '../src/core/scramble.js';
import { referenceMemo, PARITY_ALG, edgeSwapAlg, targetLetter, isValidNext, unsolvedLetters, pieceInPlace, swapAlg } from '../src/core/op.js';

const BUF = { edges: ['B', 'M'], corners: ['A', 'E', 'R'] };

function follow(state, kind) {
  const letters = [];
  for (let g = 0; g < 40 && unsolvedLetters(state, kind).length; g++) {
    let t = targetLetter(state, kind);
    if (BUF[kind].includes(t)) t = unsolvedLetters(state, kind)[0];
    assert.ok(isValidNext(state, kind, t), `${kind} ${t}`);
    letters.push(t);
    state = applyAlg(state, swapAlg(kind, t));
  }
  return { letters, state };
}

test('tracing helpers agree with referenceMemo', () => {
  const rng = lcg(7);
  for (let i = 0; i < 100; i++) {
    const s = applyAlg(solved(), randomScramble(20, rng));
    const ref = referenceMemo(s);
    const e = follow(s, 'edges');
    assert.deepEqual(e.letters, ref.edges);
    const c = follow(ref.parity ? applyAlg(e.state, PARITY_ALG) : e.state, 'corners');
    assert.deepEqual(c.letters, ref.corners);
  }
});

test('pieceInPlace detects a flipped edge', () => {
  const s = applyAlg(solved(), invertAlg(edgeSwapAlg('C') + ' ' + edgeSwapAlg('I')));
  assert.equal(pieceInPlace(s, 'edges', 'C'), true);
  assert.equal(pieceInPlace(solved(), 'edges', 'C'), false);
  assert.deepEqual(unsolvedLetters(s, 'edges'), ['C', 'I']);
});
