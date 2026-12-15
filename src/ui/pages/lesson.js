import { h, clone } from '../dom.js';
import { LESSONS } from '../../content/lessons.js';
import { isUnlocked } from '../../core/progress.js';
import { solved, applyAlg, invertAlg } from '../../core/cube.js';
import { randomScramble } from '../../core/scramble.js';
import { mountPlayer } from '../player.js';
import { EXERCISES } from '../exercises/index.js';
import { renderNet, renderIso } from '../cubeview.js';
import { WALKTHROUGH_STATE, walkthroughSteps } from '../../core/walkthrough.js';
import { letterLabels } from '../../core/speffz.js';

// Contesto passato agli esercizi: leggono e aggiornano i progressi e i contatori della lezione.
export function lessonContext(app, n) {
  const ctx = {
    lesson: n,
    get progress() { return app.progress; },
    commit: (p) => app.commit(p),
    update(fn) { const p = clone(app.progress); fn(p); app.commit(p); },
    bump(key, by = 1) { if (n) ctx.update((p) => { const c = p.lessons[n].counters; c[key] = (c[key] ?? 0) + by; }); },
    setMax(key, v) { if (n) ctx.update((p) => { const c = p.lessons[n].counters; c[key] = Math.max(c[key] ?? 0, v); }); },
  };
  return ctx;
}

// Esempio guidato: lo sviluppo del cubo passo per passo, con il buffer e la destinazione evidenziati.
function mountWalkthrough(card) {
  const steps = walkthroughSteps(WALKTHROUGH_STATE);
  let i = 0;
  const view = h('div', { class: 'walkthrough' });
  const draw = () => {
    const st = steps[i];
    view.replaceChildren(h('p', { class: 'counter' }, `Passo ${Math.min(i + 1, steps.length)} di ${steps.length}`), renderNet(st.state, { highlight: st.highlight, size: 24 }), h('p', {}, st.text),
      h('div', { class: 'row' },
        h('button', { type: 'button', disabled: i === 0, onclick: () => { i--; draw(); } }, '◀ Indietro'),
        h('button', { type: 'button', class: 'primary', disabled: i === steps.length - 1, onclick: () => { i++; draw(); } }, 'Avanti ▶')));
  };
  card.append(view);
  draw();
}

// Lo sviluppo del cubo risolto con la lettera scritta su ogni spigolo o angolo.
export function letterMap(kind) {
  return h('div', { class: 'letter-map' }, renderNet(solved(), { labels: letterLabels(kind), size: 34 }));
}

function startState(section) {
  if (section.start === 'case') return applyAlg(applyAlg(solved(), 'z2'), invertAlg(section.alg));
  return solved();
}

export function render(root, app, nStr) {
  const n = Number(nStr);
  const lesson = LESSONS.find((l) => l.n === n);
  if (!lesson) { location.hash = '#/'; return; }
  if (!isUnlocked(app.progress, n)) {
    root.append(h('h1', {}, lesson.title), h('p', {}, 'Questa lezione si apre quando hai finito la precedente.'), h('a', { href: '#/' }, '← Torna alle lezioni'));
    return;
  }
  const ctx = lessonContext(app, n);
  root.append(
    h('p', {}, h('a', { href: '#/' }, '← Lezioni')),
    h('h1', {}, `Lezione ${n} · ${lesson.title}`),
    h('p', { class: 'gentle' }, `Tempo indicativo: ${lesson.estimate}. Nessuna fretta: vai al tuo ritmo.`),
    h('p', { class: 'lead' }, lesson.intro),
  );

  for (const s of lesson.sections) {
    const card = h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, s.title), h('p', {}, s.text));
    if (s.widget === 'edgeWalkthrough') mountWalkthrough(card);
    if (s.widget?.startsWith('letterMap:')) card.append(letterMap(s.widget.split(':')[1]));
    if (s.alg) {
      const before = startState(s);
      card.append(h('div', { class: 'before-after' },
        h('figure', {}, renderIso(before, { size: 20 }), h('figcaption', {}, s.start === 'case' ? 'Prima: cosa vedi sul cubo' : 'Prima')),
        h('span', { class: 'ba-arrow', 'aria-hidden': 'true' }, '→'),
        h('figure', {}, renderIso(applyAlg(before, s.alg), { size: 20 }), h('figcaption', {}, 'Dopo l\'algoritmo'))));
      card.append(h('p', {}, h('span', { class: 'alg' }, s.display ?? s.alg)));
      mountPlayer(card, before, s.alg);
    }
    root.append(card);
  }

  if (lesson.scrambleForDeclarations) {
    const box = h('div', { class: 'scramble' });
    const roll = () => { box.textContent = randomScramble(); };
    roll();
    root.append(h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Una mescolata per te'),
      h('p', {}, 'Parti dal cubo risolto, con il bianco sopra e il verde davanti, ed esegui queste mosse.'), box,
      h('div', { class: 'row' }, h('button', { type: 'button', onclick: roll }, 'Nuova mescolata'))));
  }

  if (lesson.guided) {
    root.append(h('section', { class: 'card guided-link' }, h('h2', { style: 'margin-top:0' }, 'Fai una prova guidata'),
      h('p', {}, 'Una prova completa su una mescolata nuova, passo per passo: ti dico dove guardare, ti aiuto con le lettere e le parole, e ti accompagno nella risoluzione.'),
      h('a', { class: 'btn primary', href: `#/prova/livello/${lesson.guided}` }, `Apri la prova guidata (livello ${lesson.guided})`)));
  }

  for (const id of lesson.exercises) {
    const slot = h('section', { class: 'card exercise', 'data-exercise': id });
    root.append(slot);
    EXERCISES[id]().then((mount) => mount(slot, ctx));
  }

  if (lesson.declarations.length) {
    const decl = h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Con il tuo cubo'),
      h('p', { class: 'gentle' }, 'Premi il pulsante ogni volta che ci riesci. Nessuna fretta.'));
    for (const d of lesson.declarations) {
      const count = h('span', { class: 'counter' });
      const refresh = () => { count.textContent = `${Math.min(app.progress.lessons[n].counters[d.key] ?? 0, d.target)} / ${d.target}`; };
      refresh(); app.onChange(refresh);
      decl.append(h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => ctx.bump(d.key) }, '＋ ' + d.label), count));
    }
    root.append(decl);
  }

  if (lesson.diaryLink) root.append(h('p', {}, h('a', { href: '#/diario', class: 'btn primary' }, 'Apri il diario dei tentativi')));

  const passBox = h('section', { class: 'card pass' });
  root.append(passBox);
  const drawPass = () => {
    const p = app.progress;
    if (!p.lessons[n].done && lesson.pass.check(p)) { const next = clone(p); next.lessons[n].done = true; app.commit(next); return; }
    const st = app.progress.lessons[n];
    passBox.className = 'card pass' + (st.done ? ' done' : '');
    passBox.replaceChildren(h('h2', { style: 'margin-top:0' }, st.done ? 'Lezione superata!' : 'Per superare la lezione'), h('p', {}, lesson.pass.description));
    if (st.done && n < 8) passBox.append(h('a', { href: `#/lezione/${n + 1}`, class: 'btn primary' }, `Vai alla lezione ${n + 1} →`));
    if (!st.done && n < 8) {
      if (st.forced) passBox.append(h('p', { class: 'gentle' }, 'Hai già sbloccato la prossima lezione. Puoi sempre tornare qui quando vuoi.'), h('a', { href: `#/lezione/${n + 1}` }, `Vai alla lezione ${n + 1} →`));
      else passBox.append(h('button', { type: 'button', onclick: () => ctx.update((q) => { q.lessons[n].forced = true; }) }, 'Sblocca comunque la prossima lezione'),
        h('p', { class: 'gentle' }, 'Puoi sempre tornare qui quando vuoi.'));
    }
  };
  drawPass(); app.onChange(drawPass);
}
