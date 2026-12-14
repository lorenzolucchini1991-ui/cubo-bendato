import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lcg } from './helpers.js';
import { randomScramble } from '../src/core/scramble.js';
import { parseAlg, applyAlg, solved, isSolved } from '../src/core/cube.js';

const OPP = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };

test('scramble has 20 valid face moves', () => {
  const t = parseAlg(randomScramble(20, lcg(1)));
  assert.equal(t.length, 20);
  for (const m of t) assert.match(m, /^[UDRLFB](2|')?$/);
});

test('no same face twice in a row and no opposite-face sandwich', () => {
  const rng = lcg(7);
  for (let k = 0; k < 200; k++) {
    const f = parseAlg(randomScramble(20, rng)).map((m) => m[0]);
    for (let i = 1; i < f.length; i++) {
      assert.notEqual(f[i], f[i - 1]);
      if (i >= 2) assert.ok(!(f[i] === f[i - 2] && OPP[f[i]] === f[i - 1]));
    }
  }
});

test('scrambles are never solved', () => {
  const rng = lcg(3);
  for (let k = 0; k < 200; k++) assert.ok(!isSolved(applyAlg(solved(), randomScramble(20, rng))));
});
