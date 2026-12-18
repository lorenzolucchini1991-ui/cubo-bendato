import { Y_PERM } from '../src/core/op.js';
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

test('every lesson shows a gentle time estimate', () => {
  for (const l of LESSONS) assert.match(l.estimate, /^di solito /, String(l.n));
});

test('lesson 4 teaches the wide moves l and d before they are used', () => {
  const l4 = LESSONS[3];
  const algs = l4.sections.map((s) => s.alg);
  assert.ok(algs.includes('l') && algs.includes('d'));
  const firstWide = l4.sections.findIndex((s) => s.alg === 'l');
  const walk = l4.sections.findIndex((s) => s.widget === 'edgeWalkthrough');
  assert.ok(firstWide >= 0 && walk > firstWide, 'esempio guidato dopo le mosse larghe');
});

test('lesson 8 has stepping stones before the full blind solve', () => {
  const keys = LESSONS[7].declarations.map((d) => d.key);
  assert.deepEqual(keys, ['memoSighted', 'edgesBlind']);
});

test('lessons 4 and 5 show drawn setup examples; 5 the twisted corner; 8 the full example', async () => {
  const { EDGE_SETUPS, CORNER_SETUPS } = await import('../src/core/op.js');
  const widgets = (n) => LESSONS[n - 1].sections.map((x) => x.widget).filter(Boolean);
  const ex = (n, kind) => widgets(n).filter((w) => w.startsWith(`setupExample:${kind}:`)).map((w) => w.split(':')[2]);
  assert.ok(ex(4, 'edges').length >= 3 && ex(4, 'edges').every((l) => EDGE_SETUPS[l]));
  assert.ok(ex(5, 'corners').length >= 2 && ex(5, 'corners').every((l) => CORNER_SETUPS[l]));
  assert.ok(widgets(5).includes('twistExample'));
  assert.ok(widgets(8).includes('fullExample'));
  assert.match(LESSONS[5].sections.map((x) => x.text).join(' '), /cicli spezzati/);
});

test('lesson 2 gives chunks for both T-perm and Y-perm', () => {
  const tip = LESSONS[1].sections.find((x) => x.title === 'Un consiglio').text;
  assert.ok(tip.includes("R U R' U'"));
  const y = LESSONS[1].sections.find((x) => x.title === 'La Y-perm in 4 pezzetti').text;
  const pieces = ["F R U' R' U'", "R U R' F'", "R U R' U'", "R' F R F'"];
  for (const p of pieces) assert.ok(y.includes(p), p);
  assert.equal(pieces.join(' '), Y_PERM, 'i 4 pezzetti in fila sono la Y-perm');
});

test('lessons 3 and 5 open with the letter map', () => {
  assert.ok(LESSONS[2].sections.slice(0, 2).some((s) => s.widget === 'letterMap:edges'), 'mappa subito dopo la posizione del cubo');
  assert.ok(LESSONS[4].sections.some((s) => s.widget === 'letterMap:corners'));
});

test('lessons explain how to hold the cube (yellow up for layers, white up/green front for blindfold)', () => {
  assert.ok(LESSONS[0].sections.some((s) => /giallo sopra/i.test(s.text) && /bianco sotto/i.test(s.text)));
  assert.ok(LESSONS[2].sections.some((s) => /bianco sopra/i.test(s.text) && /verde davanti/i.test(s.text)));
});

test('lessons 3 and 5 offer the empty-cube letter exercise', () => {
  assert.ok(LESSONS[2].exercises.includes('letterFill:edges'));
  assert.ok(LESSONS[4].exercises.includes('letterFill:corners'));
});

test('lessons 4,5,7,8 link a guided level', () => {
  assert.equal(LESSONS[3].guided, 1);
  assert.equal(LESSONS[4].guided, 2);
  assert.equal(LESSONS[6].guided, 3);
  assert.equal(LESSONS[7].guided, 3);
  assert.equal(LESSONS[0].guided, undefined);
});

test('lesson 1 alternatives (Sune, yellow-down sexy move) really work', async () => {
  const { solved, applyAlg, invertAlg, isSolved } = await import('../src/core/cube.js');
  const s = (t) => LESSONS[0].sections.find((x) => x.title.startsWith(t));
  const sune = s('5b');
  assert.match(sune.alg, /^R U R' U R U2 R'/);
  const caseState = applyAlg(applyAlg(solved(), 'z2'), invertAlg(sune.alg));
  assert.equal(applyAlg(caseState, sune.alg), applyAlg(solved(), 'z2'));
  const down = s('7b');
  assert.equal(down.view, 'below');
  assert.ok(!isSolved(applyAlg(solved(), down.startAlg)));
  assert.ok(isSolved(applyAlg(applyAlg(solved(), down.startAlg), down.alg)));
});
