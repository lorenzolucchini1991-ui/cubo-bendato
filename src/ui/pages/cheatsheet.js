// Pagina Promemoria: posizioni, mosse, algoritmi e lettere in un colpo d'occhio.
import { h } from '../dom.js';
import { CHEATSHEET } from '../../content/cheatsheet.js';
import { solved, applyAlg, invertAlg } from '../../core/cube.js';
import { renderIso } from '../cubeview.js';
import { mountPlayer } from '../player.js';
import { letterMap } from './lesson.js';

function orientations() {
  return h('div', { class: 'before-after' },
    h('figure', {}, renderIso(applyAlg(solved(), 'z2'), { size: 20 }), h('figcaption', {}, 'Metodo a strati: giallo sopra')),
    h('figure', {}, renderIso(solved(), { size: 20 }), h('figcaption', {}, 'Metodo bendato: bianco sopra, arancione davanti')));
}

function algRow({ name, alg, note, start }) {
  const box = h('div', { class: 'cheat-alg' });
  const playerSlot = h('div');
  let open = false;
  const btn = h('button', { type: 'button', onclick: () => {
    open = !open;
    btn.textContent = open ? 'Nascondi' : 'Guarda sul cubo virtuale';
    playerSlot.replaceChildren();
    if (open) {
      const from = start === 'case' ? applyAlg(applyAlg(solved(), 'z2'), invertAlg(alg)) : solved();
      mountPlayer(playerSlot, from, alg);
    }
  } }, 'Guarda sul cubo virtuale');
  box.append(h('h3', {}, name), note ? h('p', { class: 'gentle' }, note) : '', h('p', {}, h('span', { class: 'alg' }, alg)), btn, playerSlot);
  return box;
}

export function render(root) {
  root.append(h('h1', {}, 'Promemoria'),
    h('p', { class: 'lead' }, 'Tutto quello che serve ricordare, in una pagina. Aprila quando hai un dubbio.'),
    h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, 'Il quaderno da stampare'),
      h('p', {}, 'Tutto il corso su carta: il percorso con i tempi, le mosse, gli algoritmi, le mappe delle lettere, il cubo vuoto da riempire a matita, un esempio completo e il dizionario delle coppie.'),
      h('a', { class: 'btn primary', style: 'display:inline-block;text-decoration:none', href: 'docs/cubo-bendato.pdf', download: 'cubo-bendato.pdf' }, 'Scarica il quaderno in PDF'),
      h('p', {}, 'Da ritagliare (6 pagine, A4 a colori, scala al 100%): due cubi di carta da piegare, uno con le lettere degli spigoli e uno con quelle degli angoli, e 48 carte con il cubo davanti e la lettera dietro. Sono anche in fondo al quaderno.'),
      h('a', { class: 'btn', style: 'display:inline-block;text-decoration:none', href: 'docs/cubo-da-ritagliare.pdf', download: 'cubo-da-ritagliare.pdf' }, 'Scarica le pagine da ritagliare')));
  for (const s of CHEATSHEET) {
    const card = h('section', { class: 'card' }, h('h2', { style: 'margin-top:0' }, s.title));
    if (s.widget === 'orientations') card.append(orientations());
    if (s.items) card.append(h('ul', {}, ...s.items.map((t) => h('li', {}, t))));
    if (s.widget?.startsWith('letterMap:')) card.append(letterMap(s.widget.split(':')[1]));
    for (const a of s.algs ?? []) card.append(algRow(a));
    root.append(card);
  }
}
