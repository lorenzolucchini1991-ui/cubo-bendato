import { h, clone } from '../dom.js';
import { LESSONS } from '../../content/lessons.js';
import { isUnlocked } from '../../core/progress.js';
import { solved, applyAlg, invertAlg } from '../../core/cube.js';
import { randomScramble } from '../../core/scramble.js';
import { mountPlayer } from '../player.js';
import { EXERCISES } from '../exercises/index.js';
import { renderNet, renderIso } from '../cubeview.js';
import { WALKTHROUGH_STATE, walkthroughSteps } from '../../core/walkthrough.js';
import { letterLabels, edgeStickerOf } from '../../core/speffz.js';
import { setupExample, twistSteps, flipSteps, fullExample, algChanges } from '../../core/examples.js';
import { pairUp } from '../../core/guided.js';
import { wordFor } from '../../core/memory.js';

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

// Esempio passo per passo: lo sviluppo del cubo, con gli adesivi da guardare evidenziati.
function mountStepper(card, steps) {
  let i = 0;
  const view = h('div', { class: 'walkthrough' });
  const draw = () => {
    const st = steps[i];
    view.replaceChildren(h('p', { class: 'counter' }, `Passo ${i + 1} di ${steps.length}`),
      st.state ? renderNet(st.state, { highlight: st.highlight ?? [], size: 24 }) : '',
      st.moves ? h('p', {}, h('span', { class: 'alg' }, st.moves)) : '',
      h('p', {}, st.text), st.extra ?? '',
      h('div', { class: 'row' },
        h('button', { type: 'button', disabled: i === 0, onclick: () => { i--; draw(); } }, '◀ Indietro'),
        h('button', { type: 'button', class: 'primary', disabled: i === steps.length - 1, onclick: () => { i++; draw(); } }, 'Avanti ▶')));
  };
  card.append(view);
  draw();
}

const mountWalkthrough = (card) => mountStepper(card, walkthroughSteps(WALKTHROUGH_STATE));

// L'esempio completo: mescolata, spigoli, parole, angoli, risoluzione.
function fullExampleSteps(progress) {
  const ex = fullExample();
  const words = (letters) => pairUp(letters).map((p) => (p.length === 2 ? `${p} = ${wordFor(progress, p)}` : `${p} (lettera sola)`)).join(' · ');
  const el = ex.edges.map((r) => r.letter), cl = ex.corners.map((r) => r.letter);
  return [
    { state: ex.state, text: `Parti dal cubo risolto (bianco sopra, arancione davanti) ed esegui la mescolata qui sopra. Il tuo cubo deve diventare così. Se è diverso, risolvilo e rifai la mescolata con calma.`, extra: h('p', {}, h('span', { class: 'alg' }, ex.scramble)) },
    { text: 'Prima di iniziare, una cosa importante. Durante la tracciatura il tuo cubo NON si muove: segui gli adesivi solo con gli occhi. Nei disegni che seguono, invece, il cubo cambia a ogni lettera, come se le lettere precedenti fossero già state risolte: così il pezzo da guardare è sempre nel buffer. Sul cubo vero, "il pezzo nel buffer" è quello che si trova nel posto dell\'ultima lettera che hai scritto.' },
    ...ex.edges.map((r, i) => ({ state: r.state, highlight: r.highlight, text: `Spigoli, lettera ${i + 1}: ${r.text} Scrivi ${r.letter}.${r.brk ? ' (Questa lettera conta per la parità come tutte le altre.)' : ''}` })),
    { text: `Lettere degli spigoli: ${el.join(' ')}. Sono ${el.length}: ${el.length % 2 ? 'dispari, quindi servirà la parità' : 'pari, niente parità'}. A coppie, con le tue parole: ${words(el)}. Ora collegale in una storia buffa.` },
    ...ex.corners.map((r, i) => ({ state: r.state, highlight: r.highlight, text: `Angoli, lettera ${i + 1}: ${r.text} Scrivi ${r.letter}.` })),
    { text: `Lettere degli angoli: ${cl.join(' ')}. A coppie: ${words(cl)}. Il ciclo spezzato su O e poi W è l'angolo ruotato al suo posto. Ora puoi bendarti.` },
    { text: 'La risoluzione, una riga alla volta:', extra: h('ol', {}, ...ex.solve.map((s) => h('li', {}, s.kind === 'parity' ? 'Parità: una J-perm a vuoto (le lettere degli angoli erano dispari)' : `${s.letter} (${s.kind === 'edges' ? 'spigolo' : 'angolo'}): `, s.kind === 'parity' ? '' : h('span', { class: 'alg' }, s.display)))) },
    { state: ex.solve.reduce((st, s) => applyAlg(st, s.moves), ex.state), text: 'Togli la benda: il cubo è risolto. Se il tuo non lo è, rileggi gli errori frequenti qui sotto e riprova con calma.' },
  ];
}

// Lo sviluppo del cubo risolto con la lettera scritta su ogni spigolo o angolo.
export function letterMap(kind) {
  return h('div', { class: 'letter-map' }, renderNet(solved(), { labels: letterLabels(kind), size: 34 }));
}

function startState(section) {
  if (section.startAlg) return applyAlg(solved(), section.startAlg);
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

  const sectionCards = [];
  lesson.sections.forEach((s, si) => {
    const card = h('section', { class: 'card', 'data-section': String(si) }, h('h2', { style: 'margin-top:0' }, s.title), h('p', {}, s.text));
    sectionCards.push([card, s.title]);
    if (s.widget === 'edgeWalkthrough') mountWalkthrough(card);
    if (s.widget?.startsWith('setupExample:')) { const [, kind, l] = s.widget.split(':'); mountStepper(card, setupExample(kind, l)); }
    if (s.widget === 'elevator') card.append(elevator());
    if (s.widget === 'twistExample') mountStepper(card, twistSteps());
    if (s.widget === 'flipExample') mountStepper(card, flipSteps());
    if (s.widget === 'fullExample') mountStepper(card, fullExampleSteps(app.progress));
    if (s.widget?.startsWith('letterMap:')) card.append(letterMap(s.widget.split(':')[1]));
    if (s.alg) {
      const before = startState(s);
      card.append(h('div', { class: 'before-after' },
        h('figure', {}, renderIso(before, { size: 20, from: s.view === 'below' ? 'below' : 'above' }), h('figcaption', {}, s.start === 'case' || s.startAlg ? `Prima: cosa vedi sul cubo${s.view === 'below' ? ' (visto da sotto)' : ''}` : 'Prima')),
        h('span', { class: 'ba-arrow', 'aria-hidden': 'true' }, '→'),
        h('figure', {}, renderIso(applyAlg(before, s.alg), { size: 20, highlight: s.showChanges ? algChanges(s.alg) : [], from: s.view === 'below' ? 'below' : 'above' }), h('figcaption', {}, s.showChanges ? 'Dopo una volta (bordo nero: cosa è cambiato)' : 'Dopo l\'algoritmo'))));
      card.append(h('p', {}, h('span', { class: 'alg' }, s.display ?? s.alg)));
      mountPlayer(card, before, s.alg, { view: s.view === 'below' ? 'below' : 'iso' });
    }
    root.append(card);
  });
  trackResume(app, n, sectionCards);

  if (lesson.scrambleForDeclarations) {
    const box = h('div', { class: 'scramble' });
    const roll = () => { box.textContent = randomScramble(); };
    roll();
    root.append(h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Una mescolata per te'),
      h('p', {}, 'Parti dal cubo risolto, con il bianco sopra e l\'arancione davanti, ed esegui queste mosse.'), box,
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

// Ricorda la sezione che stai leggendo, così alla prossima visita puoi riprendere da lì.
function trackResume(app, n, sectionCards) {
  const hash = `#/lezione/${n}`;
  app.remember({ hash, section: 0, title: sectionCards[0]?.[1] ?? '' });
  const want = app.takePendingSection?.(hash);
  if (want != null && sectionCards[want]) setTimeout(() => sectionCards[want][0].scrollIntoView({ block: 'start' }), 60);
  if (typeof IntersectionObserver !== 'function') return;
  const obs = new IntersectionObserver((entries) => {
    if (!document.contains(sectionCards[0]?.[0])) { obs.disconnect(); return; }
    const seen = entries.filter((e) => e.isIntersecting).map((e) => Number(e.target.dataset.section));
    if (!seen.length) return;
    const si = Math.min(...seen);
    app.remember({ hash, section: si, title: sectionCards[si][1] });
  }, { rootMargin: '0px 0px -60% 0px' });
  sectionCards.forEach(([card]) => obs.observe(card));
}

// L'ascensore degli spigoli: la colonna di mezzo porta su in C dai tre piani K, W e Q.
function elevator() {
  const spots = ['C', 'K', 'W', 'Q'];
  const labels = Object.fromEntries(spots.map((l) => [edgeStickerOf(l), l]));
  const box = h('div');
  const show = (alg) => { box.replaceChildren(h('p', { class: 'gentle' }, `Guarda la colonna di mezzo mentre fai ${alg}:`)); mountPlayer(box, solved(), alg); };
  return h('div', {},
    renderNet(solved(), { highlight: spots.map(edgeStickerOf), labels, size: 22 }),
    h('ul', {},
      h('li', {}, h('b', {}, 'K'), ' (davanti, in basso) → sale in C con ', h('span', { class: 'alg' }, "l'")),
      h('li', {}, h('b', {}, 'W'), ' (sotto, verso dietro) → sale in C con ', h('span', { class: 'alg' }, 'l2')),
      h('li', {}, h('b', {}, 'Q'), ' (dietro, in alto) → sale in C con ', h('span', { class: 'alg' }, 'l'))),
    h('div', { class: 'row' }, ...["l'", 'l2', 'l'].map((a) => h('button', { type: 'button', onclick: () => show(a) }, `Guarda ${a}`))),
    box);
}
