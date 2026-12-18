// Account online con Firebase (Auth email/password + Firestore), solo via REST: nessuna libreria esterna.
// apiKey e projectId sono pubblici per natura; i dati sono protetti dalle regole di Firestore
// (ognuno legge e scrive solo progressi/{il suo uid}).
export const CONFIG = { apiKey: 'AIzaSyDOiGJXgoqBZfza_PDoDrMg9OO3tdP1FwY', projectId: 'cubo-bendato' };
const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts';
const TOKEN = 'https://securetoken.googleapis.com/v1/token';
const docUrl = (uid) => `https://firestore.googleapis.com/v1/projects/${CONFIG.projectId}/databases/(default)/documents/progressi/${uid}`;

const ERRORS = {
  EMAIL_EXISTS: 'Esiste già un account con questa email: premi "Entra".',
  EMAIL_NOT_FOUND: 'Email o password sbagliate.',
  INVALID_PASSWORD: 'Email o password sbagliate.',
  INVALID_LOGIN_CREDENTIALS: 'Email o password sbagliate.',
  INVALID_EMAIL: 'L\'email non sembra scritta bene.',
  MISSING_PASSWORD: 'Scrivi la password.',
  WEAK_PASSWORD: 'La password è troppo corta: usa almeno 6 caratteri.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Troppi tentativi: aspetta qualche minuto e riprova.',
  USER_DISABLED: 'Questo account è stato disattivato.',
};
export const errorText = (code) => ERRORS[String(code).split(' ')[0]] ?? 'Non riesco a collegarmi. Controlla la connessione e riprova.';

async function post(fetchFn, url, body) {
  let res;
  try { res = await fetchFn(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new Error('NETWORK'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message ?? 'NETWORK');
  return data;
}

const toSession = (d, email, now) => ({
  uid: d.localId ?? d.user_id, email: d.email ?? email, idToken: d.idToken ?? d.id_token,
  refreshToken: d.refreshToken ?? d.refresh_token, expiresAt: now + (Number(d.expiresIn ?? d.expires_in ?? 3600) - 60) * 1000,
});

export async function signIn(email, password, { create = false, fetchFn = fetch, now = Date.now() } = {}) {
  const d = await post(fetchFn, `${AUTH}:${create ? 'signUp' : 'signInWithPassword'}?key=${CONFIG.apiKey}`, { email, password, returnSecureToken: true });
  return toSession(d, email, now);
}

export const sendPasswordReset = (email, { fetchFn = fetch } = {}) =>
  post(fetchFn, `${AUTH}:sendOobCode?key=${CONFIG.apiKey}`, { requestType: 'PASSWORD_RESET', email });

// Rinnova il token se è scaduto (dura un'ora).
export async function fresh(session, { fetchFn = fetch, now = Date.now() } = {}) {
  if (session.expiresAt > now) return session;
  const d = await post(fetchFn, `${TOKEN}?key=${CONFIG.apiKey}`, { grant_type: 'refresh_token', refresh_token: session.refreshToken });
  return { ...toSession(d, session.email, now), email: session.email };
}

async function call(fetchFn, url, init) {
  let res;
  try { res = await fetchFn(url, init); } catch { throw new Error('NETWORK'); }
  if (res.status === 404) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.status ?? 'NETWORK');
  return data;
}

// Il salvataggio online è lo stesso testo del file di salvataggio (vedi backup.js).
export async function loadCloud(session, { fetchFn = fetch } = {}) {
  const d = await call(fetchFn, docUrl(session.uid), { headers: { Authorization: `Bearer ${session.idToken}` } });
  return d?.fields?.data?.stringValue ?? null;
}

export function saveCloud(session, text, { fetchFn = fetch } = {}) {
  return call(fetchFn, docUrl(session.uid), {
    method: 'PATCH', headers: { Authorization: `Bearer ${session.idToken}`, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { data: { stringValue: text } } }),
  });
}
