import { h } from '../dom.js';
import { exportJson, importJson, defaultProgress } from '../../core/progress.js';

export function render(root, app) {
  const msg = h('div');
  const file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'File dei progressi' });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    const { progress, error } = importJson(await f.text());
    if (error) { msg.replaceChildren(h('div', { class: 'feedback bad' }, error)); return; }
    app.commit(progress);
    msg.replaceChildren(h('div', { class: 'feedback ok' }, 'Progressi importati.'));
  });
  const download = () => {
    const blob = new Blob([exportJson(app.progress)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'cubo-bendato-progressi.json' });
    document.body.append(a); a.click(); a.remove();
  };
  const reset = () => {
    if (!confirm('Vuoi davvero cancellare tutti i progressi? Conviene prima esportarli.')) return;
    app.commit(defaultProgress());
    msg.replaceChildren(h('div', { class: 'feedback ok' }, 'Progressi azzerati.'));
  };
  root.append(h('h1', {}, 'Impostazioni'),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Salva una copia dei progressi'),
      h('p', {}, 'I progressi restano in questo browser. Scarica un file di backup, per esempio per passare dal PC al telefono.'),
      h('button', { type: 'button', class: 'primary', onclick: download }, 'Esporta i progressi')),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Importa un backup'), file),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Ricomincia da zero'), h('button', { type: 'button', onclick: reset }, 'Azzera i progressi')),
    msg);
}
