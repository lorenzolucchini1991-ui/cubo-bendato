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
  root.append(accountCard(app));
  if (!app.session && (fresh || p.fileMode)) {
    root.append(h('section', { class: 'card save-card', 'aria-label': 'Il tuo salvataggio' },
      h('h2', { style: 'margin-top:0' }, fresh ? 'Oppure: il file di salvataggio' : 'Il tuo salvataggio su file'),
      fresh
        ? h('p', {}, 'Senza account puoi salvare i progressi in un file: carica l\'ultimo che hai salvato (il più recente che inizia con "cubo-bendato-progressi", nella cartella Download).')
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

// "Il tuo account": entra o crea l'account; i progressi si salvano da soli online.
function accountCard(app) {
  const card = h('section', { class: 'card account-card', 'aria-label': 'Il tuo account' });
  if (app.session) {
    card.append(h('h2', { style: 'margin-top:0' }, 'Il tuo account'),
      h('p', {}, `Sei dentro come ${app.session.email}. I progressi si salvano online da soli, a ogni passo.`),
      app.cloud.at ? h('p', { class: 'meta' }, `Ultimo salvataggio online: ${formatSavedAt(app.cloud.at)}.`) : '',
      h('button', { type: 'button', onclick: () => app.logout() }, 'Esci'));
    return card;
  }
  const email = h('input', { type: 'email', autocomplete: 'username', 'aria-label': 'Email', placeholder: 'La tua email' });
  const pass = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': 'Password', placeholder: 'Password (almeno 6 caratteri)' });
  const msg = h('div');
  const busy = (on) => card.querySelectorAll('button').forEach((b) => { b.disabled = on; });
  const go = async (create) => {
    if (!email.value.trim() || !pass.value) { msg.replaceChildren(h('div', { class: 'feedback bad' }, 'Scrivi email e password.')); return; }
    busy(true); msg.replaceChildren(h('p', { class: 'meta' }, 'Un momento…'));
    const err = await app.login(email.value, pass.value, create);
    if (err) { busy(false); msg.replaceChildren(h('div', { class: 'feedback bad' }, err)); }
  };
  const reset = async () => {
    if (!email.value.trim()) { msg.replaceChildren(h('div', { class: 'feedback bad' }, 'Scrivi prima la tua email.')); return; }
    const err = await app.resetPassword(email.value);
    msg.replaceChildren(h('div', { class: err ? 'feedback bad' : 'feedback ok' }, err ?? 'Ti ho mandato un\'email per scegliere una nuova password (guarda anche nello spam).'));
  };
  const form = h('form', { class: 'account-form' }, email, pass,
    h('p', {}, h('button', { type: 'submit', class: 'primary' }, 'Entra'), ' ', h('button', { type: 'button', onclick: () => go(true) }, 'Crea account')),
    h('p', { class: 'meta' }, h('a', { href: '#/', onclick: (e) => { e.preventDefault(); reset(); } }, 'Password dimenticata?')));
  form.addEventListener('submit', (e) => { e.preventDefault(); go(false); });
  card.append(h('h2', { style: 'margin-top:0' }, 'Entra nel tuo account'),
    h('p', {}, 'Con l\'account i progressi si salvano online da soli: anche se il browser cancella tutto alla chiusura, entri e riprendi da dove eri. La prima volta premi "Crea account".'),
    form, msg);
  return card;
}
