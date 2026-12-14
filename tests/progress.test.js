import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultProgress, load, save, isUnlocked, exportJson, importJson, STORAGE_KEY } from '../src/core/progress.js';

const fakeStorage = (init = {}) => { const d = { ...init }; return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; }, d }; };

test('empty storage gives default progress with only lesson 1 unlocked', () => {
  const { progress, error } = load(fakeStorage());
  assert.equal(error, null);
  assert.equal(STORAGE_KEY, 'cubo-bendato:v1');
  assert.ok(isUnlocked(progress, 1));
  for (let n = 2; n <= 8; n++) assert.ok(!isUnlocked(progress, n));
  assert.deepEqual(progress.tracedPairs, []);
  assert.equal(progress.gym.sequenceN, 4);
});

test('corrupt storage gives default + Italian error', () => {
  const { progress, error } = load(fakeStorage({ 'cubo-bendato:v1': '{oops' }));
  assert.deepEqual(progress, defaultProgress());
  assert.equal(error, 'Non sono riuscito a leggere i progressi salvati: riparto da zero.');
  const r2 = load(fakeStorage({ 'cubo-bendato:v1': '{"version":99}' }));
  assert.equal(r2.error, 'Non sono riuscito a leggere i progressi salvati: riparto da zero.');
});

test('save/load round trip', () => {
  const st = fakeStorage();
  const p = defaultProgress();
  p.lessons[1].done = true;
  p.pairWords.MA = 'mare';
  save(p, st);
  const { progress } = load(st);
  assert.deepEqual(progress, p);
  assert.ok(isUnlocked(progress, 2));
});

test('forced unlocks the next lesson', () => {
  const p = defaultProgress();
  p.lessons[1].forced = true;
  assert.ok(isUnlocked(p, 2));
  assert.ok(!isUnlocked(p, 3));
});

test('import rejects bad files without touching progress', () => {
  for (const bad of ['{}', 'garbage', '{"version":1}']) {
    const r = importJson(bad);
    assert.equal(r.progress, null);
    assert.equal(r.error, 'File non valido: i progressi attuali non sono stati toccati.');
  }
  const ok = importJson(exportJson(defaultProgress()));
  assert.equal(ok.error, null);
  assert.deepEqual(ok.progress, defaultProgress());
});

test('blocked storage does not crash: default progress, Italian message, save reports failure', async () => {
  const { load: ld, save: sv } = await import('../src/core/progress.js');
  const broken = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceeded'); } };
  const r = ld(broken);
  assert.deepEqual(r.progress, defaultProgress());
  assert.equal(r.error, 'Questo browser non permette di salvare i progressi: puoi usare il sito, ma all\'uscita si perderanno.');
  assert.equal(sv(defaultProgress(), broken), false);
  assert.equal(sv(defaultProgress(), fakeStorage()), true);
});

test('imported attempts that are not objects are dropped', () => {
  const p = defaultProgress();
  const raw = JSON.parse(exportJson(p));
  raw.attempts = [null, 5, { date: '2026-12-14', success: true, seconds: null, note: '' }];
  const r = importJson(JSON.stringify(raw));
  assert.equal(r.progress.attempts.length, 1);
});
