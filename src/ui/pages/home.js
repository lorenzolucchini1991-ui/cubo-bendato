import { h } from '../dom.js';
import { LESSONS } from '../../content/lessons.js';
import { isUnlocked } from '../../core/progress.js';
import { nextStep } from '../../core/nextStep.js';
import { formatSavedAt } from '../../core/backup.js';

export function render(root, app) {
  const p = app.progress;
  const step = nextStep(p);
  const fresh = JSON.stringify(p.lessons) === JSON.stringify(Object.fromEntries(Object.keys(p.lessons).map((k) => [k, { done: false, forced: false, counters: {} }])))
    && !p.attempts.length && !Object.keys(p.quizStats).length;
  const msg = h('div');
  const file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'File dei progressi', style: 'display:none' });
  file.addEventListener('change', async () => {
    const f = file.files?.[0]; if (!f) return;
    const r = await app.loadFromFile(f);
    if (r.error) msg.replaceChildren(h('div', { class: 'feedback bad' }, r.error));
  });
  const loadBtn = h('button', { type: 'button', class: fresh ? 'primary' : '', onclick: () => file.click() }, '📂 Carica il file dei progressi');
  if (fresh || p.fileMode) {
    root.append(h('section', { class: 'card save-card', 'aria-label': 'Il tuo salvataggio' },
      h('h2', { style: 'margin-top:0' }, fresh ? 'Riprendi il tuo salvataggio' : 'Il tuo salvataggio'),
      fresh
        ? h('p', {}, 'Il tuo browser cancella i dati quando lo chiudi (per esempio Brave)? Carica l\'ultimo file dei progressi che hai salvato e riparti da dove eri. È il file più recente che inizia con "cubo-bendato-progressi", nella cartella Download.')
        : h('p', {}, app.lastSavedAt ? `Ultimo salvataggio nel file: ${formatSavedAt(app.lastSavedAt)}.` : 'Prima di chiudere il browser premi "Salva nel file": scarica un file con tutti i progressi.'),
      h('p', {}, loadBtn, ' ', h('button', { type: 'button', onclick: () => app.saveToFile() }, '💾 Salva nel file')),
      fresh ? h('p', { class: 'meta' }, 'Prima volta? Inizia pure: dal primo salvataggio nel file, il sito ti ricorderà di salvare prima di chiudere.') : '',
      file, msg));
  }
  const r = p.resume;
  if (r && !fresh || r && r.section > 0) {
    const where = r.hash.startsWith('#/lezione/') ? `Lezione ${r.hash.split('/').pop()}` : r.hash.includes('prova') ? 'Prova guidata' : 'Palestra';
    root.append(h('section', { class: 'card resume-card', 'aria-label': 'Riprendi da dove eri' },
      h('p', { class: 'eyebrow' }, 'Riprendi da dove eri'),
      h('h2', {}, r.title ? `${where} · ${r.title}` : where),
      h('button', { type: 'button', class: 'primary', onclick: () => app.resumeTo(r) }, 'Riprendi da qui')));
  }
  root.append(
    h('section', { class: 'card next-step', 'aria-label': 'Il tuo prossimo passo' },
      h('p', { class: 'eyebrow' }, 'Il tuo prossimo passo'),
      h('h2', {}, step.title),
      h('p', { class: 'meta' }, `${step.needsCube ? '🧊 Con il cubo in mano' : '📱 Basta il sito, niente cubo'} · circa ${step.minutes} minuti`),
      h('p', {}, step.text),
      h('p', { class: 'meta' }, step.progress),
      h('a', { href: step.href, class: 'btn primary' }, step.label),
      step.alt ? h('p', { class: 'alt' }, h('a', { href: step.alt.href }, step.alt.text)) : ''),
    h('h1', {}, 'Il tuo percorso'),
    h('p', { class: 'lead' }, 'Otto lezioni, al tuo ritmo. Ognuna si apre quando hai finito la precedente; puoi sempre tornare indietro.'),
    h('ul', { class: 'lesson-list' }, LESSONS.map((l) => {
      const state = p.lessons[l.n];
      const open = isUnlocked(p, l.n);
      const inner = [h('span', { class: 'num' }, state.done ? '✓' : String(l.n)), h('span', {}, l.title)];
      if (!open) return h('li', {}, h('span', { class: 'locked', 'aria-disabled': 'true' }, ...inner, h('span', { class: 'tag' }, 'chiusa')));
      return h('li', { class: state.done ? 'done' : '' }, h('a', { href: `#/lezione/${l.n}` }, ...inner, h('span', { class: 'tag' }, state.done ? 'superata' : '')));
    })),
    h('div', { class: 'card' },
      h('h2', { style: 'margin-top:0' }, 'Palestra della memoria'),
      h('p', {}, 'Esercizi brevi da fare quando vuoi: parole per le coppie di lettere, sequenze da ricordare, ripasso delle lettere.'),
      h('a', { href: '#/palestra', class: 'btn primary' }, 'Vai alla palestra')),
  );
}
