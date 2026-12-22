// Esercizio "Fai e disfa": preparazione e preparazione al contrario sul cubo vero, prima senza J-perm.
import { h, clone } from '../dom.js';
import { renderNet } from '../cubeview.js';
import { mountPlayer } from '../player.js';
import { solved, applyAlg } from '../../core/cube.js';
import { edgeStickerOf, cornerStickerOf } from '../../core/speffz.js';
import { swapAlg } from '../../core/op.js';
import { placeOf } from '../../core/letterFill.js';
import { doUndo, lettersForLevel } from '../../core/doUndo.js';
import { record, pickNext } from '../../core/repetition.js';

const LEVELS = [[1, '1 mossa'], [2, 'Fino a 2 mosse'], [3, 'Tutte']];

export function mount(container, ctx) {
  const opt = { kind: 'edges', level: 1, withJ: false };
  const stage = h('div');
  const bar = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, 'Fai e disfa'),
    h('p', { class: 'gentle' }, 'Allena le mani a fare la preparazione e poi a disfarla. Parti dal cubo risolto, con il bianco sopra e l\'arancione davanti. All\'inizio senza J-perm: dopo "fai" e "disfa" il cubo deve tornare risolto.'),
    bar, stage);

  const btn = (label, active, onclick) => h('button', { type: 'button', class: active ? 'primary' : '', 'aria-pressed': String(active), onclick }, label);
  function drawBar() {
    bar.replaceChildren(
      h('div', { class: 'row' }, btn('Spigoli', opt.kind === 'edges', () => { opt.kind = 'edges'; drawBar(); ask(); }), btn('Angoli', opt.kind === 'corners', () => { opt.kind = 'corners'; drawBar(); ask(); })),
      h('div', { class: 'row' }, ...LEVELS.map(([n, label]) => btn(label, opt.level === n, () => { opt.level = n; drawBar(); ask(); }))),
      h('label', { style: 'display:block;margin:8px 0' }, h('input', { type: 'checkbox', checked: opt.withJ, onchange: (e) => { opt.withJ = e.target.checked; ask(); } }), ' Con la J-perm in mezzo (quando "fai e disfa" ti viene facile)'));
  }

  const key = (l) => `doUndo:${opt.kind}:${l}`;
  function ask() {
    const letters = lettersForLevel(opt.kind, opt.level);
    const letter = pickNext(ctx.progress.quizStats, letters.map(key), Date.now()).split(':')[2];
    const d = doUndo(opt.kind, letter);
    const sticker = (opt.kind === 'edges' ? edgeStickerOf : cornerStickerOf)(letter);
    const out = h('div');
    const answer = (ok) => {
      const p = clone(ctx.progress); p.quizStats = record(p.quizStats, key(letter), ok, Date.now()); ctx.commit(p);
      if (ok) { out.replaceChildren(h('div', { class: 'feedback ok' }, 'Bravo! Rimetti il cubo risolto e passa alla prossima.'), h('button', { type: 'button', class: 'primary', onclick: ask }, 'Prossima lettera ▶')); return; }
      const box = h('div');
      out.replaceChildren(h('div', { class: 'feedback' }, 'Succede! Risolvi il cubo e riprova guardando le mosse qui sotto, una alla volta. Ricorda: il contrario si legge dall\'ultima mossa alla prima, con il verso opposto.'), box,
        h('div', { class: 'row' }, h('button', { type: 'button', onclick: ask }, 'Prossima lettera ▶')));
      mountPlayer(box, solved(), opt.withJ ? swapAlg(opt.kind, letter) : `${d.setup} ${d.undo}`);
    };
    const step3 = () => {
      const final = opt.withJ ? applyAlg(solved(), swapAlg(opt.kind, letter)) : solved();
      out.append(h('h3', {}, '3. Controlla'),
        opt.withJ ? h('div', {}, h('p', {}, 'Il tuo cubo deve essere così: solo pochi pezzi scambiati, sopra.'), renderNet(final, { size: 20 })) : h('p', {}, 'Il tuo cubo è tornato risolto?'),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => answer(true) }, opt.withJ ? 'Sì, è uguale' : 'Sì, è risolto'), h('button', { type: 'button', onclick: () => answer(false) }, 'No')));
    };
    const step2 = () => {
      out.append(h('h3', {}, opt.withJ ? '2. Fai la J-perm, poi disfa' : '2. Ora disfa'),
        h('p', {}, 'Leggi la preparazione al contrario: dall\'ultima mossa alla prima, ognuna con il verso opposto. Prova a pensarla da solo, poi controlla.'),
        h('details', {}, h('summary', {}, 'Mostra come si disfa'), h('p', {}, h('span', { class: 'alg' }, d.undo), '  ·  a voce: "', d.sayUndo, '"')),
        h('button', { type: 'button', class: 'primary', onclick: (e) => { e.target.remove(); step3(); } }, 'Fatto ▶'));
    };
    out.append(h('h3', {}, '1. Fai la preparazione'),
      h('p', {}, h('span', { class: 'alg' }, d.setup), '  ·  dilla a voce: "', d.saySetup, '"'),
      h('ul', {}, ...d.parts.map((t) => h('li', {}, t))),
      h('button', { type: 'button', class: 'primary', onclick: (e) => { e.target.remove(); step2(); } }, 'Fatto ▶'));
    stage.replaceChildren(
      h('p', {}, 'Lettera ', h('b', { class: 'big-letter' }, letter), ` (${opt.kind === 'edges' ? 'spigolo' : 'angolo'}): ${placeOf(opt.kind, letter)}.`),
      renderNet(solved(), { highlight: [sticker], size: 22 }),
      out);
  }
  drawBar();
  ask();
}
