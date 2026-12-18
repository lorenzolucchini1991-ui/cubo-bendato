import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultProgress, exportJson, importJson } from '../src/core/progress.js';
import { makeBackup, readBackup, backupFileName } from '../src/core/backup.js';

test('progress keeps resume point and file mode', () => {
  const p = defaultProgress();
  p.resume = { hash: '#/lezione/4', section: 3, title: 'Spezzare il ciclo' };
  p.fileMode = true;
  const back = importJson(exportJson(p)).progress;
  assert.deepEqual(back.resume, p.resume);
  assert.equal(back.fileMode, true);
  const bad = defaultProgress(); bad.resume = { hash: 'javascript:alert(1)', section: 2 };
  assert.equal(importJson(exportJson(bad)).progress.resume, null);
});

test('a backup file carries progress, the guided trial and the save time', () => {
  const p = defaultProgress(); p.lessons[1].forced = true;
  const text = makeBackup(p, '{"level":1}', new Date('2026-12-18T18:42:00'));
  const r = readBackup(text);
  assert.equal(r.error, null);
  assert.equal(r.progress.lessons[1].forced, true);
  assert.equal(r.trial, '{"level":1}');
  assert.equal(r.savedAt, new Date('2026-12-18T18:42:00').toISOString());
  assert.equal(r.progress.fileMode, true, 'chi salva su file resta in modalità file');
});

test('old export files (without wrapper) still load', () => {
  const p = defaultProgress(); p.lessons[2].forced = true;
  const r = readBackup(exportJson(p));
  assert.equal(r.error, null);
  assert.equal(r.progress.lessons[2].forced, true);
  assert.equal(r.trial, null);
});

test('broken files are refused', () => {
  assert.ok(readBackup('ciao').error);
  assert.ok(readBackup('{"kind":"cubo-bendato-salvataggio","progress":{}}').error);
});

test('file names sort by date and time', () => {
  assert.equal(backupFileName(new Date('2026-12-18T09:05:00')), 'cubo-bendato-progressi-2026-12-18-0905.json');
});
