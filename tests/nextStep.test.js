import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultProgress } from '../src/core/progress.js';
import { nextStep, currentLesson } from '../src/core/nextStep.js';

const withCounters = (p, n, c) => { Object.assign(p.lessons[n].counters, c); return p; };

test('a new user starts from lesson 1, with the cube in hand', () => {
  const p = defaultProgress();
  assert.equal(currentLesson(p), 1);
  const s = nextStep(p);
  assert.equal(s.lesson, 1);
  assert.equal(s.href, '#/lezione/1');
  assert.ok(s.needsCube);
  assert.match(s.progress, /0 su 3/);
  assert.ok(s.minutes > 0);
});

test('the current lesson is the furthest open one not yet passed', () => {
  const p = defaultProgress();
  p.lessons[1].forced = true; // saltata con "Sblocca comunque"
  assert.equal(currentLesson(p), 2);
  p.lessons[2].done = true;
  assert.equal(currentLesson(p), 3);
});

test('lesson 2 asks for the T-perm first, then the Y-perm', () => {
  const p = defaultProgress();
  p.lessons[1].done = true;
  assert.match(nextStep(p).title, /T-perm/);
  withCounters(p, 2, { tperm: 5 });
  assert.match(nextStep(p).title, /Y-perm/);
  withCounters(p, 2, { yperm: 2 });
  assert.match(nextStep(p).progress, /2 su 5/);
});

test('lesson 5 goes quiz → tracing → solves as each part is done', () => {
  const p = defaultProgress();
  for (const n of [1, 2, 3, 4]) p.lessons[n].done = true;
  assert.match(nextStep(p).title, /lettere degli angoli/i);
  assert.equal(nextStep(p).needsCube, false);
  withCounters(p, 5, { quizBest: 22 });
  assert.match(nextStep(p).title, /tracc/i);
  withCounters(p, 5, { tracingOk: 3 });
  assert.match(nextStep(p).title, /risolvi/i);
  assert.ok(nextStep(p).needsCube);
});

test('when the step needs a cube there is a cube-free alternative', () => {
  const p = defaultProgress();
  const s = nextStep(p);
  assert.ok(s.alt);
  assert.match(s.alt.text, /spigoli/);
  withCounters(p, 3, { quizBest: 22 });
  assert.match(nextStep(p).alt.text, /angoli/);
  withCounters(p, 5, { quizBest: 23 });
  assert.match(nextStep(p).alt.text, /coppie/i);
});

test('every lesson and every part gives a complete step', () => {
  const p = defaultProgress();
  for (let n = 1; n <= 8; n++) {
    const s = nextStep(p);
    assert.equal(s.lesson, n);
    for (const k of ['title', 'text', 'href', 'label', 'progress']) assert.ok(typeof s[k] === 'string' && s[k].length > 0, `${n} ${k}`);
    p.lessons[n].done = true;
  }
  const end = nextStep(p);
  assert.equal(end.lesson, null);
  assert.match(end.title, /complet|esibir|mantenere/i);
});

test('lesson 8 counts successful attempts in the diary', () => {
  const p = defaultProgress();
  for (let n = 1; n <= 7; n++) p.lessons[n].done = true;
  assert.equal(nextStep(p).lesson, 8);
  p.attempts.push({ success: false });
  assert.match(nextStep(p).progress, /1 tentativ/);
});
