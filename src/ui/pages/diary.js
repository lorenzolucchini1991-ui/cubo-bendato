import { h, clone } from '../dom.js';

export function render(root, app) {
  const list = h('div');
  const success = h('select', { 'aria-label': 'Esito' }, h('option', { value: 'yes' }, 'Riuscito'), h('option', { value: 'no' }, 'Non riuscito'));
  const seconds = h('input', { type: 'number', min: '0', placeholder: 'secondi (facoltativo)', 'aria-label': 'Tempo in secondi', style: 'max-width:12rem' });
  const note = h('input', { type: 'text', placeholder: 'nota (facoltativa): cosa è andato bene o storto?', 'aria-label': 'Nota' });
  const add = () => {
    const p = clone(app.progress);
    p.attempts.unshift({ date: new Date().toISOString().slice(0, 10), success: success.value === 'yes', seconds: seconds.value ? Number(seconds.value) : null, note: note.value.trim() });
    app.commit(p); seconds.value = ''; note.value = ''; draw();
  };
  root.append(h('h1', {}, 'Diario dei tentativi bendato'),
    h('p', { class: 'lead' }, 'Segna ogni tentativo, anche quelli non riusciti: servono a capire dove si inceppa la memoria.'),
    h('section', { class: 'card' }, h('div', { class: 'row' }, success, seconds), h('div', { class: 'row' }, note), h('button', { type: 'button', class: 'primary', onclick: add }, 'Aggiungi tentativo')),
    list);

  function draw() {
    const a = app.progress.attempts;
    if (!a.length) { list.replaceChildren(h('p', { class: 'gentle' }, 'Ancora nessun tentativo. Quando ti senti pronto, la lezione 8 ti guida.')); return; }
    const ok = a.filter((x) => x.success).length;
    list.replaceChildren(h('p', {}, h('b', {}, `Riuscite: ${ok} su ${a.length}`)),
      h('table', { class: 'diary' }, h('tr', {}, h('th', {}, 'Data'), h('th', {}, 'Esito'), h('th', {}, 'Tempo'), h('th', {}, 'Nota'), h('th', {}, '')),
        ...a.map((x, i) => h('tr', {}, h('td', {}, x.date), h('td', {}, x.success ? '✓ riuscito' : '✗'), h('td', {}, x.seconds ? `${x.seconds} s` : ''), h('td', {}, x.note),
          h('td', {}, h('button', { type: 'button', title: 'Elimina', onclick: () => { if (!confirm('Eliminare questo tentativo?')) return; const p = clone(app.progress); p.attempts.splice(i, 1); app.commit(p); draw(); } }, '🗑'))))));
  }
  draw();
}
