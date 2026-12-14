import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solved, applyMove, applyAlg, parseAlg, invertAlg, isSolved } from '../src/core/cube.js';

const T = "R U R' U' R' F R2 U' R' U' R U R' F'";
const Y = "F R U' R' U' R U R' F' R U R' U' R' F R F'";

test('solved state has 54 facelets, 9 per face', () => {
  const s = solved();
  assert.equal(s.length, 54);
  assert.equal(s.slice(0, 9), 'UUUUUUUUU');
  assert.ok(isSolved(s));
});

test('every quarter move has order 4 and every half move order 2', () => {
  for (const f of 'UDRLFBMESrludfbxyz') {
    let s = solved();
    for (let i = 0; i < 4; i++) s = applyMove(s, f);
    assert.equal(s, solved(), f);
    assert.notEqual(applyMove(solved(), f), solved(), f + ' changes something');
    let h = applyMove(applyMove(solved(), f + '2'), f + '2');
    assert.equal(h, solved(), f + '2');
    assert.equal(applyMove(applyMove(solved(), f), f + "'"), solved(), f + "'");
  }
});

test('U moves the front row to the left face', () => {
  const s = applyMove(solved(), 'U');
  assert.equal(s.slice(36, 39), 'FFF'); // L top row now has F colour
});

test('sexy move has order 6', () => {
  let s = solved();
  for (let i = 0; i < 6; i++) s = applyAlg(s, "R U R' U'");
  assert.ok(isSolved(s));
});

test('alg followed by its inverse is identity', () => {
  const a = "R U2 F' L D B2 M E' S2";
  const s = applyAlg(solved(), "F2 D L'");
  assert.equal(applyAlg(applyAlg(s, a), invertAlg(a)), s);
});

test('T-perm and Y-perm have order 2', () => {
  assert.ok(isSolved(applyAlg(applyAlg(solved(), T), T)));
  assert.ok(isSolved(applyAlg(applyAlg(solved(), Y), Y)));
  assert.ok(!isSolved(applyAlg(solved(), T)));
});

test('T-perm leaves D face and middle layer untouched', () => {
  const s = applyAlg(solved(), T);
  assert.equal(s.slice(27, 36), 'DDDDDDDDD');
  for (const base of [9, 18, 36, 45]) assert.equal(s.slice(base + 3, base + 9), solved().slice(base + 3, base + 9));
});

test('parseAlg rejects unknown tokens', () => {
  assert.throws(() => parseAlg('R X'), /X/);
  assert.deepEqual(parseAlg('  R  U2 ’F '.replace('’', '')), ['R', 'U2', 'F']);
});
