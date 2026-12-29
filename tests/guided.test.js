import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lcg } from './helpers.js';
import { solved, applyAlg, isSolved } from '../src/core/cube.js';
import { referenceMemo, unsolvedLetters } from '../src/core/op.js';
import { EDGE_LETTERS, CORNER_LETTERS } from '../src/core/speffz.js';
import { LEVELS, newTrial, trialState, scrambleChunks, traceStatus, acceptLetter, hints, pairUp, solveSteps, hasParityTrial } from '../src/core/guided.js';

const fill = (t, kind) => { for (let g = 0; g < 40 && !traceStatus(t, kind).done; g++) t.letters[kind].push(traceStatus(t, kind).suggestion); };
const fillAll = (t) => { for (const k of LEVELS[t.level].kinds) fill(t, k); return t; };
const solvedSet = (state, map) => Object.values(map).every((i) => state[i] === solved()[i]);

test('level 2 never needs parity', () => {
  const rng = lcg(3);
  for (let i = 0; i < 100; i++) assert.equal(referenceMemo(trialState(newTrial(2, rng))).parity, false);
});

test('newTrial starts in the prepare phase', () => {
  const t = newTrial(1, lcg(1));
  assert.deepEqual({ v: t.v, level: t.level, phase: t.phase, step: t.step, letters: t.letters }, { v: 1, level: 1, phase: 'prepare', step: 0, letters: { edges: [], corners: [] } });
  assert.ok(t.scramble.split(' ').length >= 15);
});

test('following the suggestions reproduces referenceMemo', () => {
  const rng = lcg(11);
  for (let i = 0; i < 50; i++) {
    const t = newTrial(3, rng);
    const ref = referenceMemo(trialState(t));
    for (const k of ['edges', 'corners']) {
      for (let g = 0; g < 40 && !traceStatus(t, k).done; g++) {
        const s = traceStatus(t, k).suggestion;
        assert.ok(acceptLetter(t, k, s));
        t.letters[k].push(s);
      }
    }
    assert.deepEqual(t.letters, { edges: ref.edges, corners: ref.corners });
  }
});

test('first lookAt is the buffer, then the last letter', () => {
  const t = newTrial(3, lcg(5));
  assert.equal(traceStatus(t, 'edges').lookAt, 'B');
  assert.equal(traceStatus(t, 'corners').lookAt, 'C');
  const first = traceStatus(t, 'edges').suggestion;
  t.letters.edges.push(first);
  assert.equal(traceStatus(t, 'edges').lookAt, first);
});

test('a wrong letter is refused', () => {
  const t = newTrial(1, lcg(5));
  const st = traceStatus(t, 'edges');
  const wrong = unsolvedLetters(trialState(t), 'edges').find((l) => l !== st.suggestion && st.expected !== null);
  assert.equal(acceptLetter(t, 'edges', wrong), false);
  assert.equal(acceptLetter(t, 'edges', 'B'), false);
});

test('a different cycle break is accepted and used', () => {
  const rng = lcg(21);
  let checked = 0;
  for (let i = 0; i < 60 && checked < 5; i++) {
    const t = newTrial(3, rng);
    let broke = false;
    for (let g = 0; g < 40 && !traceStatus(t, 'edges').done; g++) {
      const st = traceStatus(t, 'edges');
      let l = st.suggestion;
      if (st.isBreak && !broke) {
        const sim = solveSteps({ ...t, letters: { edges: t.letters.edges, corners: [] } });
        const now = sim.length ? sim[sim.length - 1].after : trialState(t);
        const options = unsolvedLetters(now, 'edges');
        l = options[options.length - 1];
        broke = true;
      }
      assert.ok(acceptLetter(t, 'edges', l), l);
      t.letters.edges.push(l);
    }
    if (!broke) continue;
    fill(t, 'corners');
    const steps = solveSteps(t);
    assert.ok(isSolved(steps[steps.length - 1].after));
    checked++;
  }
  assert.ok(checked >= 3, 'trovate abbastanza prove con un ciclo da spezzare');
});

test('solveSteps solve the trained part, step by step', () => {
  for (const level of [1, 2, 3]) {
    const rng = lcg(100 + level);
    for (let i = 0; i < 50; i++) {
      const t = fillAll(newTrial(level, rng));
      const start = trialState(t);
      const steps = solveSteps(t);
      let prev = start;
      for (const s of steps) {
        assert.equal(s.before, prev);
        assert.equal(s.after, applyAlg(s.before, s.alg));
        prev = s.after;
      }
      const end = prev;
      assert.equal(steps.some((s) => s.kind === 'parity'), level === 3 && t.letters.edges.length % 2 === 1);
      assert.equal(hasParityTrial(t), level === 3 && t.letters.edges.length % 2 === 1);
      if (level === 3) assert.ok(isSolved(end));
      if (level === 1) assert.ok(solvedSet(end, EDGE_LETTERS));
      if (level === 2) {
        assert.ok(solvedSet(end, CORNER_LETTERS));
        assert.ok(Object.values(EDGE_LETTERS).every((idx) => end[idx] === start[idx]));
      }
    }
  }
});

test('solve step display uses separators', () => {
  const t = fillAll(newTrial(3, lcg(9)));
  for (const s of solveSteps(t)) {
    if (s.kind === 'parity') assert.match(s.display, /^Parità/);
    else assert.match(s.display, /J-perm/);
  }
});

test('pairUp and chunks', () => {
  assert.deepEqual(pairUp(['A', 'B', 'C']), ['AB', 'C']);
  assert.deepEqual(pairUp([]), []);
  assert.deepEqual(scrambleChunks("R U F D L B R'", 4), ['R U F D', "L B R'"]);
});

test('already solved kind', () => {
  const t = { ...newTrial(3, lcg(2)), scramble: 'M2 U2 M2 U2' };
  assert.equal(traceStatus(t, 'corners').done, true);
  fillAll(t);
  const steps = solveSteps(t);
  assert.ok(!steps.some((s) => s.kind === 'corners'));
  assert.ok(isSolved(steps[steps.length - 1].after));
});

test('hints are Italian and progressive', () => {
  const t = newTrial(3, lcg(4));
  const st = traceStatus(t, 'edges');
  const hs = hints(t, 'edges');
  assert.equal(hs.length, 3);
  for (const c of st.colors) assert.ok(hs[0].includes(c), c);
  assert.ok(hs[2].includes(st.suggestion));
});

test('hints at a cycle break talk about breaking the cycle', () => {
  const rng = lcg(31);
  for (let i = 0; i < 40; i++) {
    const t = newTrial(3, rng);
    for (let g = 0; g < 40 && !traceStatus(t, 'edges').done; g++) {
      const st = traceStatus(t, 'edges');
      if (st.isBreak) {
        assert.equal(st.expected, null);
        assert.match(hints(t, 'edges')[0], /ciclo/);
        assert.ok(hints(t, 'edges')[2].includes(st.suggestion));
        return;
      }
      t.letters.edges.push(st.suggestion);
    }
  }
  assert.fail('nessun ciclo da spezzare trovato');
});

test('wordSteps: words, one scene per link between words, then recall, for each kind with letters', async () => {
  const { wordSteps } = await import('../src/core/guided.js');
  const t = newTrial(3, lcg(8));
  t.letters = { edges: ['A', 'B', 'C', 'D', 'E'], corners: ['F', 'G'] };
  assert.deepEqual(wordSteps(t).map((s) => `${s.kind}:${s.type}${s.i ?? ''}`),
    ['corners:words', 'corners:scene0', 'corners:recall', 'edges:words', 'edges:scene0', 'edges:scene1', 'edges:recall']);
  t.letters = { edges: [], corners: [] };
  assert.deepEqual(wordSteps(t).map((s) => s.type), ['none']);
  t.level = 1; t.letters = { edges: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], corners: ['X'] };
  assert.equal(wordSteps(t).filter((s) => s.kind === 'corners').length, 0, 'il livello 1 non usa gli angoli');
});

test('wrongReason explains buffer letters and already-solved pieces', async () => {
  const { wrongReason } = await import('../src/core/guided.js');
  const t = newTrial(3, lcg(12));
  assert.equal(wrongReason(t, 'edges', 'B'), 'buffer');
  assert.equal(wrongReason(t, 'edges', 'M'), 'buffer');
  assert.equal(wrongReason(t, 'corners', 'J'), 'buffer');
  assert.equal(wrongReason(t, 'corners', 'R'), null);
  const solvedPiece = ['A', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'].find((l) => !unsolvedLetters(trialState(t), 'edges').includes(l));
  if (solvedPiece) assert.equal(wrongReason(t, 'edges', solvedPiece), 'solved');
  const st = traceStatus(t, 'edges');
  const other = unsolvedLetters(trialState(t), 'edges').find((l) => l !== st.expected);
  assert.equal(wrongReason(t, 'edges', other), null);
});

test('sceneKey depends on the letters, so changed letters do not reuse old scenes', async () => {
  const { sceneKey } = await import('../src/core/guided.js');
  assert.equal(sceneKey('edges', ['AB', 'CD', 'E'], 0), 'edges:AB>CD');
  assert.equal(sceneKey('edges', ['AB', 'CD', 'E'], 1), 'edges:CD>E');
  assert.equal(sceneKey('corners', ['FG'], 0), 'corners:FG>');
  assert.notEqual(sceneKey('edges', ['AB', 'CX'], 0), sceneKey('edges', ['AB', 'CD'], 0));
});

test('newTrial has no unused fields', () => {
  assert.equal('solveIndex' in newTrial(1, lcg(1)), false);
});

test('paper mode skips the words phase, both ways', async () => {
  const { phasesOf, nextPhase, prevPhase } = await import('../src/core/guided.js');
  const t = { ...newTrial(3, lcg(4)), paper: true };
  assert.deepEqual(phasesOf(t), ['prepare', 'letters', 'solve', 'end']);
  assert.equal(nextPhase(t, 'letters'), 'solve');
  assert.equal(prevPhase(t, 'solve'), 'letters');
  assert.equal(prevPhase({ ...t, paper: false }, 'solve'), 'words');
});
