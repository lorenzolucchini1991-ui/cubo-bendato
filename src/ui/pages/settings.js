import { h } from '../dom.js';
import { defaultProgress } from '../../core/progress.js';

export function render(root, app) {
  const msg = h('div');
  const file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'File dei progressi' });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    const r = await app.loadFromFile(f);
    msg.replaceChildren(h('div', { class: r.error ? 'feedback bad' : 'feedback ok' }, r.error ?? 'Progressi caricati.'));
  });
  const download = () => app.saveToFile();
  const reset = () => {
    if (!confirm('Vuoi davvero cancellare tutti i progressi? Conviene prima esportarli.')) return;
    app.commit(defaultProgress());
    msg.replaceChildren(h('div', { class: 'feedback ok' }, 'Progressi azzerati.'));
  };
  root.append(h('h1', {}, 'Impostazioni'),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Salva i progressi in un file'),
      h('p', {}, 'Se il browser cancella i dati alla chiusura (per esempio Brave), salva qui i progressi prima di chiudere e ricaricali la volta dopo. Serve anche per passare dal PC al telefono.'),
      h('button', { type: 'button', class: 'primary', onclick: download }, '💾 Salva nel file')),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Carica il file dei progressi'), file),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Ricomincia da zero'), h('button', { type: 'button', onclick: reset }, 'Azzera i progressi')),
    msg);
}
