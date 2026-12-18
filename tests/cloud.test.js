import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signIn, fresh, loadCloud, saveCloud, errorText } from '../src/core/cloud.js';

const reply = (status, body) => Promise.resolve({ ok: status < 400, status, json: async () => body });

test('sign in returns a session with uid, email and expiry', async () => {
  const calls = [];
  const fetchFn = (url, init) => { calls.push([url, JSON.parse(init.body)]); return reply(200, { localId: 'u1', email: 'a@b.it', idToken: 't', refreshToken: 'r', expiresIn: '3600' }); };
  const s = await signIn('a@b.it', 'segreto', { fetchFn, now: 0 });
  assert.deepEqual(s, { uid: 'u1', email: 'a@b.it', idToken: 't', refreshToken: 'r', expiresAt: 3540000 });
  assert.match(calls[0][0], /signInWithPassword/);
  await signIn('a@b.it', 'segreto', { create: true, fetchFn, now: 0 });
  assert.match(calls[1][0], /signUp/);
});

test('errors become plain Italian messages', async () => {
  const fetchFn = () => reply(400, { error: { message: 'INVALID_LOGIN_CREDENTIALS' } });
  await assert.rejects(signIn('a@b.it', 'x', { fetchFn }), (e) => errorText(e.message) === 'Email o password sbagliate.');
  await assert.rejects(signIn('a@b.it', 'x', { fetchFn: () => Promise.reject(new Error('offline')) }), (e) => /connessione/.test(errorText(e.message)));
  assert.match(errorText('WEAK_PASSWORD : Password should be at least 6 characters'), /6 caratteri/);
});

test('an expired token is refreshed, a valid one is kept', async () => {
  const s = { uid: 'u1', email: 'a@b.it', idToken: 'old', refreshToken: 'r', expiresAt: 1000 };
  assert.equal(await fresh(s, { now: 500, fetchFn: () => assert.fail('non serve') }), s);
  const n = await fresh(s, { now: 2000, fetchFn: () => reply(200, { user_id: 'u1', id_token: 'new', refresh_token: 'r2', expires_in: '3600' }) });
  assert.equal(n.idToken, 'new'); assert.equal(n.email, 'a@b.it'); assert.equal(n.refreshToken, 'r2');
});

test('load returns null for a new account and the saved text otherwise; save sends the text', async () => {
  const s = { uid: 'u1', idToken: 't' };
  assert.equal(await loadCloud(s, { fetchFn: () => reply(404, {}) }), null);
  assert.equal(await loadCloud(s, { fetchFn: () => reply(200, { fields: { data: { stringValue: '{"a":1}' } } }) }), '{"a":1}');
  let sent;
  await saveCloud(s, 'TESTO', { fetchFn: (url, init) => { sent = [url, init]; return reply(200, {}); } });
  assert.match(sent[0], /progressi\/u1$/);
  assert.equal(sent[1].method, 'PATCH');
  assert.equal(sent[1].headers.Authorization, 'Bearer t');
  assert.equal(JSON.parse(sent[1].body).fields.data.stringValue, 'TESTO');
});
