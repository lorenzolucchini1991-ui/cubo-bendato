// Avvio dell'app: carica i progressi, gestisce le rotte e il salvataggio.
import { load, save } from './core/progress.js';

const root = document.getElementById('app');
const notice = document.getElementById('notice');

const loaded = load();
const listeners = new Set();
export const app = {
  progress: loaded.progress,
  commit(next) {
    app.progress = next;
    if (!save(next) && !app.warned) { app.warned = true; app.notify('Non riesco a salvare i progressi in questo browser: esportali dalle Impostazioni per non perderli.'); }
    listeners.forEach((fn) => fn(next));
  },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  notify(text) { notice.textContent = text; notice.hidden = !text; },
};
if (loaded.error) app.notify(loaded.error);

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
