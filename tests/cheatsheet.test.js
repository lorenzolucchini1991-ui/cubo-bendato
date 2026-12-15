import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHEATSHEET } from '../src/content/cheatsheet.js';
import { parseAlg } from '../src/core/cube.js';

test('cheatsheet covers positions, notation, algorithms and letters', () => {
  const titles = CHEATSHEET.map((s) => s.title).join(' | ');
  for (const w of ['Come tenere il cubo', 'mosse', 'Algoritmi', 'lettere']) assert.match(titles, new RegExp(w, 'i'));
});

test('every cheatsheet algorithm parses', () => {
  for (const s of CHEATSHEET) for (const a of s.algs ?? []) assert.doesNotThrow(() => parseAlg(a.alg), a.name);
});
