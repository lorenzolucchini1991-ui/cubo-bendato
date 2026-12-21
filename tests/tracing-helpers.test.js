import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lcg } from './helpers.js';
import { solved, applyAlg, invertAlg } from '../src/core/cube.js';
import { randomScramble } from '../src/core/scramble.js';
import { referenceMemo, PARITY_ALG, edgeSwapAlg, targetLetter, isValidNext, unsolvedLetters, pieceInPlace, swapAlg } from '../src/core/op.js';

const BUF = { edges: ['B', 'M'], corners: ['C', 'J', 'M'] };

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
    const c = follow(s, 'corners');
    assert.deepEqual(c.letters, ref.corners);
    const e = follow(ref.parity ? applyAlg(c.state, PARITY_ALG) : c.state, 'edges');
    assert.deepEqual(e.letters, ref.edges);
  }
});

test('pieceInPlace detects a flipped edge', () => {
  const s = applyAlg(solved(), invertAlg(edgeSwapAlg('C') + ' ' + edgeSwapAlg('I')));
  assert.equal(pieceInPlace(s, 'edges', 'C'), true);
  assert.equal(pieceInPlace(solved(), 'edges', 'C'), false);
  assert.deepEqual(unsolvedLetters(s, 'edges'), ['C', 'I']);
});
