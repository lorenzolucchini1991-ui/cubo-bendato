// Logica della prova guidata: mescolata, tracciamento una lettera alla volta, aiuti, coppie e passi per risolvere.
import { solved, applyAlg, invertAlg } from './cube.js';
import { randomScramble } from './scramble.js';
import { referenceMemo, PARITY_ALG, EDGE_SETUPS, CORNER_SETUPS, swapAlg, targetLetter, isValidNext, unsolvedLetters, pieceInPlace, EDGE_BUFFER, CORNER_BUFFER } from './op.js';
import { EDGE_LETTERS, CORNER_LETTERS, edgePieceOf, cornerPieceOf } from './speffz.js';
import { placeOf } from './letterFill.js';

export const COLOR_NAMES = { U: 'bianco', F: 'arancione', R: 'verde', B: 'rosso', L: 'blu', D: 'giallo' };
const FACE_NAMES = { U: 'bianca', F: 'arancione', R: 'verde', B: 'rossa', L: 'blu', D: 'gialla' };

export const LEVELS = {
  1: { kinds: ['edges'], words: true, after: 4, title: 'Solo spigoli', what: 'Trovi le lettere degli spigoli, crei le parole e risolvi gli spigoli con la J-perm.' },
  2: { kinds: ['corners'], words: true, after: 5, title: 'Solo angoli', what: 'Trovi le lettere degli angoli, crei le parole e risolvi gli angoli con la J-perm.' },
  3: { kinds: ['corners', 'edges'], words: true, after: 7, title: 'Cubo completo, con le parole', what: 'Angoli, eventuale parità e spigoli: la prova completa, come quando sarai bendato.' },
};
export const PHASES = ['prepare', 'letters', 'words', 'solve', 'end'];
// Con il foglio si scrivono le lettere su carta: la fase delle parole si salta.
export const phasesOf = (trial) => PHASES.filter((p) => !(trial.paper && p === 'words'));
export function nextPhase(trial, phase) { const ps = phasesOf(trial); return ps[Math.min(ps.indexOf(phase) + 1, ps.length - 1)]; }
export function prevPhase(trial, phase) { const ps = phasesOf(trial); const i = ps.indexOf(phase); return i > 0 ? ps[i - 1] : null; }

const K = {
  edges: { map: EDGE_LETTERS, buffer: EDGE_BUFFER, pieceOf: edgePieceOf, setups: EDGE_SETUPS, alg: 'J-perm' },
  corners: { map: CORNER_LETTERS, buffer: CORNER_BUFFER, pieceOf: cornerPieceOf, setups: CORNER_SETUPS, alg: 'J-perm' },
};

export function newTrial(level, rng = Math.random) {
  for (;;) {
    const scramble = randomScramble(20, rng);
    const memo = referenceMemo(applyAlg(solved(), scramble));
    if (level === 2 && memo.parity) continue;
    if (LEVELS[level].kinds.some((k) => memo[k].length === 0)) continue;
    return { v: 1, level, scramble, phase: 'prepare', step: 0, letters: { edges: [], corners: [] }, words: {} };
  }
}

export const trialState = (trial) => applyAlg(solved(), trial.scramble);

export function scrambleChunks(scramble, size = 4) {
  const moves = scramble.trim().split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < moves.length; i += size) out.push(moves.slice(i, i + size).join(' '));
  return out;
}

// Lo stato "simulato": la mescolata con gli scambi delle lettere già scritte (gli angoli si tracciano sulla mescolata).
function simState(trial, kind, letters = trial.letters[kind]) {
  return letters.reduce((s, l) => applyAlg(s, swapAlg(kind, l)), trialState(trial));
}

export function traceStatus(trial, kind) {
  const k = K[kind];
  const sim = simState(trial, kind);
  const letters = trial.letters[kind];
  const unsolved = unsolvedLetters(sim, kind);
  const done = unsolved.length === 0;
  const lookAt = letters.length ? letters[letters.length - 1] : k.buffer[0];
  const target = targetLetter(sim, kind);
  const expected = done || k.buffer.includes(target) ? null : target;
  const suggestion = done ? null : expected ?? unsolved[0];
  const bufPiece = k.pieceOf(k.buffer[0]);
  return {
    done, lookAt, expected, isBreak: !done && expected === null, suggestion,
    colors: bufPiece.map((l) => COLOR_NAMES[sim[k.map[l]]]),
    stickerColor: COLOR_NAMES[sim[k.map[k.buffer[0]]]],
    stickerFace: FACE_NAMES[sim[k.map[k.buffer[0]]]],
    inPlace: !!suggestion && pieceInPlace(sim, kind, suggestion),
  };
}

export const acceptLetter = (trial, kind, letter) => isValidNext(simState(trial, kind), kind, letter);

export function hints(trial, kind) {
  const st = traceStatus(trial, kind);
  if (st.done) return [];
  const piece = kind === 'edges' ? 'spigolo' : 'angolo';
  if (st.isBreak) {
    return [
      `Nel buffer è tornato il suo stesso pezzo, ma ci sono ancora pezzi fuori posto: il ciclo si è chiuso e devi spezzarlo.`,
      `Scegli un ${piece} che non è ancora al suo posto e scrivi la lettera di uno dei suoi adesivi. Per esempio quello sulla ${placeOf(kind, st.suggestion)}.`,
      `Scrivi ${st.suggestion}. Da lì continui come sempre: guardi il posto ${st.suggestion} e segui l'adesivo che trovi.` +
        (st.inPlace ? ` Questo ${piece} è già al suo posto ma girato: si sistema proprio così, spezzando il ciclo su di lui.` : ''),
    ];
  }
  return [
    `Nel posto evidenziato c'è il pezzo ${st.colors.join('-')}. Segui l'adesivo ${st.stickerColor}: va sulla faccia ${st.stickerFace}, nel punto dove si toccano i colori del pezzo.`,
    `Quell'adesivo va sulla ${placeOf(kind, st.expected)}. Cerca il punto sulla mappa delle lettere qui sotto.`,
    `La lettera è ${st.expected}: l'adesivo ${st.stickerColor} del pezzo ${st.colors.join('-')} va nel posto ${st.expected} (${placeOf(kind, st.expected)}).`,
  ];
}

export function pairUp(letters) {
  const out = [];
  for (let i = 0; i < letters.length; i += 2) out.push(letters.slice(i, i + 2).join(''));
  return out;
}

export const hasParityTrial = (trial) => trial.level === 3 && trial.letters.corners.length % 2 === 1;

export function solveSteps(trial) {
  const steps = [];
  let state = trialState(trial);
  const push = (kind, letter, alg, setup, display) => {
    const after = applyAlg(state, alg);
    steps.push({ kind, letter, setup, alg, display, before: state, after });
    state = after;
  };
  const kinds = LEVELS[trial.level].kinds;
  for (const kind of kinds) {
    for (const l of trial.letters[kind]) {
      const setup = K[kind].setups[l] ?? '';
      push(kind, l, swapAlg(kind, l), setup, setup ? `${setup} · ${K[kind].alg} · ${invertAlg(setup)}` : K[kind].alg);
    }
    if (kind === 'corners' && hasParityTrial(trial)) push('parity', null, PARITY_ALG, '', 'Parità: J-perm a vuoto');
  }
  return steps;
}

// I passi della fase Parole: per ogni tipo con lettere, le parole, una scena per ogni coppia di parole vicine, il ripasso.
export function wordSteps(trial) {
  const steps = [];
  for (const kind of LEVELS[trial.level].kinds) {
    const n = pairUp(trial.letters[kind]).length;
    if (!n) continue;
    steps.push({ kind, type: 'words' });
    for (let i = 0; i < Math.max(1, n - 1); i++) steps.push({ kind, type: 'scene', i });
    steps.push({ kind, type: 'recall' });
  }
  return steps.length ? steps : [{ kind: null, type: 'none' }];
}

// Perché una lettera non va bene: 'buffer' (lettera del pezzo buffer), 'solved' (pezzo già a posto), oppure null.
export function wrongReason(trial, kind, letter) {
  if (K[kind].buffer.includes(letter)) return 'buffer';
  if (!(letter in K[kind].map)) return null;
  return unsolvedLetters(simState(trial, kind), kind).includes(letter) ? null : 'solved';
}

// La chiave di una scena dipende dalle coppie, così se le lettere cambiano non si ripesca una scena vecchia.
export const sceneKey = (kind, pairs, i) => `${kind}:${pairs[i]}>${pairs[i + 1] ?? ''}`;
