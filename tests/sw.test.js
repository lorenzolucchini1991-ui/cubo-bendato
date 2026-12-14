import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = (d) => readdirSync(join(root, d)).flatMap((f) => (statSync(join(root, d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test('service worker caches every source file (offline use)', () => {
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  for (const f of walk('src')) assert.ok(sw.includes(`'${f}'`), `manca ${f} in sw.js`);
});
