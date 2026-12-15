import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveArrows, describeMove } from '../src/ui/moveinfo.js';
import { createPlayer } from '../src/ui/player.js';
import { solved } from '../src/core/cube.js';

const one = (m) => { const a = moveArrows(m); assert.equal(a.length, 1, m); return a[0]; };

test('R / R\' / L / M arrows run along a column of the front face', () => {
  assert.deepEqual(one('R'), { face: 'F', kind: 'col', index: 2, dir: 'up' });
  assert.deepEqual(one("R'"), { face: 'F', kind: 'col', index: 2, dir: 'down' });
  assert.deepEqual(one('L'), { face: 'F', kind: 'col', index: 0, dir: 'down' });
  assert.deepEqual(one('M'), { face: 'F', kind: 'col', index: 1, dir: 'down' });
});

test('U / U\' / D arrows run along a row of the front face', () => {
  assert.deepEqual(one('U'), { face: 'F', kind: 'row', index: 0, dir: 'left' });
  assert.deepEqual(one("U'"), { face: 'F', kind: 'row', index: 0, dir: 'right' });
  assert.deepEqual(one('D'), { face: 'F', kind: 'row', index: 2, dir: 'right' });
});

test('F and B arrows run along a row of the top face', () => {
  assert.deepEqual(one('F'), { face: 'U', kind: 'row', index: 2, dir: 'right' });
  assert.deepEqual(one('B'), { face: 'U', kind: 'row', index: 0, dir: 'left' });
});

test('wide moves show two arrows, half turns are marked', () => {
  assert.equal(moveArrows('r').length, 2);
  assert.equal(moveArrows('d').length, 2);
  assert.equal(moveArrows('R2')[0].half, true);
});

test('describeMove speaks plain Italian', () => {
  assert.match(describeMove('R'), /destra.*sale/);
  assert.match(describeMove("U'"), /sopra.*destra/);
  assert.match(describeMove('R2'), /mezzo giro/);
  assert.match(describeMove('l'), /due strati/i);
  assert.match(describeMove('F'), /lancette/);
});

test('player exposes the next move to perform', () => {
  const p = createPlayer(solved(), "R U");
  assert.equal(p.nextMove, 'R');
  p.next();
  assert.equal(p.nextMove, 'U');
  p.next();
  assert.equal(p.nextMove, null);
});
