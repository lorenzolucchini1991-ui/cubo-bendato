// Fase 1: preparare il cubo ed eseguire la mescolata a gruppi di 4 mosse.
import { h } from '../dom.js';
import { solved, applyAlg } from '../../core/cube.js';
import { scrambleChunks, trialState } from '../../core/guided.js';
import { renderIso, renderNet } from '../cubeview.js';
import { mountPlayer } from '../player.js';
import { navRow } from '../pages/guided.js';

export const lastStep = (trial) => scrambleChunks(trial.scramble).length + 1;

export function mount(c, ctx, api) {
  const t = api.trial;
  const chunks = scrambleChunks(t.scramble);
  const step = Math.min(t.step, lastStep(t));

  if (step === 0) {
    c.append(h('h2', { style: 'margin-top:0' }, 'Passo 1 · Prendi il cubo'),
      h('p', {}, 'Parti dal cubo risolto. Tienilo con il bianco sopra e l\'arancione davanti, come nel disegno: il verde è a destra.'),
      h('div', { class: 'guided-figure' }, renderIso(solved(), { size: 24 })),
      h('p', {}, `Ora eseguiamo la mescolata: ${chunks.length} gruppi di poche mosse. Fai un gruppo alla volta e premi "Fatto". Non girare il cubo tra un gruppo e l'altro.`),
      navRow(api, { back: false, next: 'Ho il cubo in mano ▶' }));
    return;
  }

  if (step <= chunks.length) {
    const before = applyAlg(solved(), chunks.slice(0, step - 1).join(' '));
    c.append(h('h2', { style: 'margin-top:0' }, `Mescolata · gruppo ${step} di ${chunks.length}`),
      h('p', {}, 'Esegui queste mosse sul tuo cubo. Se hai un dubbio su una mossa, guardala qui sotto: la freccia mostra dove gira.'),
      h('div', { class: 'scramble' }, chunks[step - 1]));
    mountPlayer(c, before, chunks[step - 1]);
    c.append(navRow(api, { next: 'Fatto ▶' }));
    return;
  }

  const help = h('div');
  c.append(h('h2', { style: 'margin-top:0' }, 'Controlla il tuo cubo'),
    h('p', {}, 'Il tuo cubo ora deve essere così (il cubo aperto: al centro l\'arancione, sopra il bianco). Confronta almeno la faccia arancione e quella bianca.'),
    h('div', { class: 'guided-figure' }, renderNet(trialState(t), { size: 26 })),
    navRow(api, {
      next: 'È uguale, andiamo avanti ▶',
      onNext: () => api.goPhase('letters'),
      extra: [h('button', { type: 'button', onclick: () => {
        help.replaceChildren(h('div', { class: 'feedback bad' },
          h('p', { style: 'margin-top:0' }, 'Succede a tutti! Di solito è una mossa girata nel verso sbagliato.'),
          h('p', {}, 'Risolvi il cubo (con il metodo a strati, o chiedi aiuto), poi rifai la mescolata dall\'inizio, un gruppo alla volta, guardando le frecce del cubo virtuale.'),
          h('button', { type: 'button', class: 'primary', onclick: () => api.restart(true) }, 'Ricomincia con la stessa mescolata'),
          ' ',
          h('button', { type: 'button', onclick: () => api.restart(false) }, 'Prova con una mescolata nuova')));
      } }, 'Il mio cubo è diverso')],
    }), help);
}
