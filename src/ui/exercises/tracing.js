// Esercizio di tracciamento: mescola (sul cubo vero o sullo schermo), scrivi le lettere, il sito controlla.
import { h, clone } from '../dom.js';
import { renderNet } from '../cubeview.js';
import { solved, applyAlg } from '../../core/cube.js';
import { randomScramble } from '../../core/scramble.js';
import { referenceMemo, checkMemo, normalizeLetters } from '../../core/op.js';
import { createTracingFlow, pairsOf, mergePairs } from './helpers.js';

const TITLES = { edges: 'Tracciamento degli spigoli', corners: 'Tracciamento degli angoli', full: 'Tracciamento completo' };

export function mount(container, ctx, { kind }) {
  const wantEdges = kind !== 'corners';
  const wantCorners = kind !== 'edges';
  const flow = createTracingFlow({ scramble: randomScramble(), mode: 'hand' });
  const modeRow = h('div', { class: 'row' });
  const stage = h('div');
  container.append(h('h2', { style: 'margin-top:0' }, TITLES[kind]),
    h('p', { class: 'gentle' }, 'Tieni il cubo con il bianco sopra e l\'arancione davanti. Scrivi le lettere nell\'ordine in cui le trovi; spazi e virgole non contano.'),
    modeRow, stage);

  const state = () => applyAlg(solved(), flow.scramble);

  function drawMode() {
    modeRow.replaceChildren(
      h('button', { type: 'button', class: flow.mode === 'hand' ? 'primary' : '', onclick: () => { flow.setMode('hand'); draw(); drawMode(); } }, 'Con il cubo in mano'),
      h('button', { type: 'button', class: flow.mode === 'screen' ? 'primary' : '', onclick: () => { flow.setMode('screen'); draw(); drawMode(); } }, 'Dallo schermo'));
  }

  function draw() {
    const s = state();
    if (flow.step === 'scramble') {
      stage.replaceChildren(h('p', {}, 'Parti dal cubo risolto ed esegui:'), h('div', { class: 'scramble' }, flow.scramble),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => { flow.scrambled(); draw(); } }, 'Ho mescolato')));
    } else if (flow.step === 'confirmNet') {
      stage.replaceChildren(h('p', {}, h('b', {}, 'Il tuo cubo è così?'), ' (le facce sono aperte come una croce: sopra il bianco, al centro l\'arancione)'), renderNet(s, { size: 24 }),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'primary', onclick: () => { flow.confirm(true); draw(); } }, 'Sì'),
          h('button', { type: 'button', onclick: () => { flow.confirm(false); draw(); } }, 'No, risolvo e rimescolo')));
    } else if (flow.step === 'input') {
      const eIn = h('input', { type: 'text', autocomplete: 'off', placeholder: 'es. MA GO TE', 'aria-label': 'Lettere degli spigoli' });
      const cIn = h('input', { type: 'text', autocomplete: 'off', placeholder: 'es. PU LI', 'aria-label': 'Lettere degli angoli' });
      const submit = () => { flow.submit(evaluate(s, normalizeLetters(eIn.value), normalizeLetters(cIn.value))); draw(); };
      stage.replaceChildren(
        flow.mode === 'screen' ? renderNet(s, { size: 24 }) : h('p', { class: 'gentle' }, 'Guarda il tuo cubo e scrivi le lettere.'),
        wantEdges ? h('label', {}, 'Spigoli', h('br'), eIn) : '',
        wantCorners ? h('label', {}, h('br'), 'Angoli', h('br'), cIn) : '',
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: submit }, 'Controlla')));
      (wantEdges ? eIn : cIn).focus({ preventScroll: true });
    } else {
      stage.replaceChildren(...resultView(flow.result), h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => { flow.again(randomScramble()); draw(); } }, 'Nuova mescolata')));
    }
  }

  function evaluate(s, edges, corners) {
    const ref = referenceMemo(s);
    // Se l'esercizio riguarda un solo tipo di pezzo, l'altro si completa con il riferimento.
    const r = checkMemo(s, wantEdges ? edges : ref.edges, wantCorners ? corners : ref.corners);
    const ok = (!wantEdges || r.edgesOk) && (!wantCorners || r.cornersOk);
    if (ok) {
      const p = clone(ctx.progress);
      p.tracedPairs = mergePairs(p.tracedPairs, [...(wantEdges ? pairsOf(edges) : []), ...(wantCorners ? pairsOf(corners) : [])]);
      ctx.commit(p);
      ctx.bump('tracingOk');
    }
    return { ok, r, ref, edges, corners };
  }

  function wrongLine(label, letters, idx, refLetters) {
    if (idx === null) return h('p', {}, `${label}: giusti ✓`);
    const where = idx >= letters.length ? 'mancano delle lettere alla fine' : `la lettera n. ${idx + 1} (${letters[idx]}) non va bene`;
    return h('p', {}, `${label}: ${where}. Una soluzione possibile: `, h('span', { class: 'alg' }, pairsOf(refLetters).join(' ') + (refLetters.length % 2 ? ' ' + refLetters[refLetters.length - 1] : '')));
  }

  function resultView({ ok, r, ref, edges, corners }) {
    const out = [h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad') }, ok ? 'Perfetto, il tracciamento è giusto!' : 'Quasi: guarda qui sotto dove si è inceppato.')];
    if (wantEdges) out.push(wrongLine('Spigoli', edges, r.firstWrongEdge, ref.edges));
    if (wantCorners) out.push(wrongLine('Angoli', corners, r.firstWrongCorner, ref.corners));
    if (wantEdges && wantCorners) out.push(h('p', { class: 'gentle' }, ref.parity ? 'Questa mescolata ha la parità (spigoli dispari).' : 'Niente parità in questa mescolata.'));
    return out;
  }

  drawMode(); draw();
}
