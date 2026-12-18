// Avvio dell'app: carica i progressi, gestisce le rotte e il salvataggio.
import { load, save } from './core/progress.js';
import { makeBackup, readBackup, backupFileName, formatSavedAt } from './core/backup.js';
import { TRIAL_KEY } from './core/trialStore.js';

const root = document.getElementById('app');
const notice = document.getElementById('notice');
const savebar = document.getElementById('savebar');

const loaded = load();
const listeners = new Set();
export const app = {
  progress: loaded.progress,
  dirty: false,
  lastSavedAt: null,
  commit(next) {
    app.progress = next;
    if (!save(next) && !app.warned) { app.warned = true; app.notify('Non riesco a salvare i progressi in questo browser: usa "Salva nel file" per non perderli.'); }
    app.touch(true);
    listeners.forEach((fn) => fn(next));
  },
  // Qualcosa è cambiato (progressi, prova guidata, punto di lettura).
  touch(flash = false) {
    app.dirty = true;
    drawSaveBar(flash);
  },
  // Il punto in cui sei arrivato: si salva senza ridisegnare la pagina.
  remember(resume) {
    const r = app.progress.resume;
    if (r && r.hash === resume.hash && r.section === resume.section) return;
    app.progress = { ...app.progress, resume };
    save(app.progress);
    app.touch();
  },
  pendingSection: null,
  takePendingSection(hash) {
    const p = app.pendingSection; app.pendingSection = null;
    return p && p.hash === hash ? p.section : null;
  },
  resumeTo(resume) {
    app.pendingSection = resume;
    if (location.hash === resume.hash) route(); else location.hash = resume.hash;
  },
  // Salvataggio su file, per i browser che cancellano i dati alla chiusura.
  saveToFile() {
    let trial = null;
    try { trial = localStorage.getItem(TRIAL_KEY); } catch { /* niente */ }
    const now = new Date();
    app.progress = { ...app.progress, fileMode: true };
    save(app.progress);
    const blob = new Blob([makeBackup(app.progress, trial, now)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = backupFileName(now);
    document.body.append(a); a.click(); a.remove();
    app.dirty = false; app.lastSavedAt = now.toISOString();
    drawSaveBar();
  },
  async loadFromFile(file) {
    const r = readBackup(await file.text());
    if (r.error) return r;
    try { if (r.trial) localStorage.setItem(TRIAL_KEY, r.trial); else localStorage.removeItem(TRIAL_KEY); } catch { /* niente */ }
    app.progress = r.progress;
    save(r.progress);
    app.dirty = false; app.lastSavedAt = r.savedAt;
    drawSaveBar();
    route();
    return r;
  },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  notify(text) { notice.textContent = text; notice.hidden = !text; },
};
if (loaded.error) app.notify(loaded.error);

let flashTimer = null;
function drawSaveBar(flash = false) {
  if (!savebar) return;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'primary'; btn.textContent = '💾 Salva nel file';
  btn.onclick = () => app.saveToFile();
  if (app.progress.fileMode && app.dirty) {
    savebar.className = 'savebar warn';
    savebar.replaceChildren(document.createTextNode('Hai progressi non ancora salvati nel file. Salvali prima di chiudere il browser. '), btn);
    savebar.hidden = false;
  } else if (app.progress.fileMode && app.lastSavedAt) {
    savebar.className = 'savebar ok';
    savebar.replaceChildren(document.createTextNode(`✓ Salvato nel file (${formatSavedAt(app.lastSavedAt)}).`));
    savebar.hidden = false;
  } else if (flash && !app.warned) {
    savebar.className = 'savebar ok';
    savebar.replaceChildren(document.createTextNode('✓ Salvato'));
    savebar.hidden = false;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { if (!app.progress.fileMode) savebar.hidden = true; }, 1800);
  } else if (!app.progress.fileMode) savebar.hidden = true;
}
window.addEventListener('beforeunload', (e) => { if (app.progress.fileMode && app.dirty) { e.preventDefault(); e.returnValue = ''; } });
try { navigator.storage?.persist?.(); } catch { /* niente */ }

const ROUTES = [
  [/^#\/?$/, () => import('./ui/pages/home.js')],
  [/^#\/lezione\/(\d)$/, () => import('./ui/pages/lesson.js')],
  [/^#\/palestra$/, () => import('./ui/pages/gym.js')],
  [/^#\/prova$/, () => import('./ui/pages/guided.js')],
  [/^#\/prova\/livello\/([1-3])$/, () => import('./ui/pages/guided.js')],
  [/^#\/promemoria$/, () => import('./ui/pages/cheatsheet.js')],
  [/^#\/dizionario$/, () => import('./ui/pages/dictionary.js')],
  [/^#\/diario$/, () => import('./ui/pages/diary.js')],
  [/^#\/impostazioni$/, () => import('./ui/pages/settings.js')],
];

async function route() {
  const hash = location.hash || '#/';
  listeners.clear();
  const found = ROUTES.find(([re]) => re.test(hash)) ?? ROUTES[0];
  const params = hash.match(found[0])?.slice(1) ?? [];
  const page = await found[1]();
  root.replaceChildren();
  page.render(root, app, ...params);
  document.querySelectorAll('.topbar nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === hash));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
