// "Il tuo prossimo passo": dai progressi, una sola cosa da fare oggi.
import { isUnlocked } from './progress.js';

// La lezione su cui sei: la più avanzata tra quelle aperte e non ancora superate.
export function currentLesson(p) {
  let cur = null;
  for (let n = 1; n <= 8; n++) if (isUnlocked(p, n) && !p.lessons[n].done) cur = n;
  return cur;
}

const c = (p, n, key) => p.lessons[n].counters[key] ?? 0;
const of = (done, target, what) => `${Math.min(done, target)} su ${target} ${what}`;

// Ogni parte di una lezione: quando è finita, si passa alla successiva.
const PARTS = {
  1: [{ key: 'solves', target: 3, cube: true, minutes: 15, what: 'risoluzioni',
    title: 'Risolvi un cubo con il metodo a strati',
    text: 'Mescola il cubo e risolvilo con calma, seguendo la lezione 1 un passo alla volta (giallo sopra). Quando hai finito, segnalo nella lezione.' }],
  2: [{ key: 'tperm', target: 5, cube: true, minutes: 10, what: 'esecuzioni',
    title: 'Impara la T-perm',
    text: 'Parti dal primo pezzetto (R U R\' U\'), poi aggiungi gli altri. Sul cubo risolto falla due volte: se torna risolto, è giusta. Segna ogni esecuzione corretta.' },
  { key: 'yperm', target: 5, cube: true, minutes: 10, what: 'esecuzioni',
    title: 'Impara la Y-perm',
    text: 'In 4 pezzetti (li trovi nella lezione 2): F R U\' R\' U\' · R U R\' F\' · R U R\' U\' · R\' F R F\'. Uno alla volta, piano, dicendo le mosse a voce. Fatta due volte sul cubo risolto, lo riporta risolto.' }],
  3: [{ key: 'quizBest', target: 22, cube: false, minutes: 5, what: 'risposte giuste (il tuo record su 24)',
    title: 'Le lettere degli spigoli',
    text: 'Fai il quiz una faccia alla volta, con la mappa accesa se ti serve. Quando ti senti sicuro, prova "Tutte (24 domande)".' }],
  4: [{ key: 'tracingOk', target: 3, cube: false, minutes: 15, what: 'tracciamenti giusti',
    title: 'Traccia gli spigoli',
    text: 'Rileggi l\'esempio guidato della lezione 4, poi fai l\'esercizio di tracciamento: scrivi le lettere e il sito le controlla.' },
  { key: 'edgeSolves', target: 3, cube: true, minutes: 15, what: 'risoluzioni',
    title: 'Risolvi gli spigoli guardando il cubo',
    text: 'Una lettera alla volta: preparazione, T-perm, preparazione al contrario. Se ti blocchi, la Prova guidata (livello 1) ti accompagna passo per passo.' }],
  5: [{ key: 'quizBest', target: 22, cube: false, minutes: 5, what: 'risposte giuste (il tuo record su 24)',
    title: 'Le lettere degli angoli',
    text: 'Fai il quiz degli angoli una faccia alla volta: si parte dall\'angolo in alto a sinistra e si gira in senso orario.' },
  { key: 'tracingOk', target: 3, cube: false, minutes: 15, what: 'tracciamenti giusti',
    title: 'Traccia gli angoli',
    text: 'Come per gli spigoli, ma partendo dal buffer degli angoli. Il sito controlla le tue lettere.' },
  { key: 'cornerSolves', target: 3, cube: true, minutes: 15, what: 'risoluzioni',
    title: 'Risolvi gli angoli guardando il cubo',
    text: 'Preparazione, Y-perm, preparazione al contrario. Se ti blocchi, usa la Prova guidata (livello 2).' }],
  6: [{ key: 'parityBest', target: 8, cube: false, minutes: 5, what: 'risposte giuste (il tuo record su 10)',
    title: 'Riconosci la parità',
    text: 'Regola semplice: lettere degli spigoli dispari = serve la parità. Fai l\'esercizio della lezione 6.' },
  { key: 'fullSolves', target: 2, cube: true, minutes: 20, what: 'risoluzioni complete',
    title: 'Risolvi il cubo intero a occhi aperti',
    text: 'Spigoli, parità se serve, angoli. Prenditi tutto il tempo: conta solo arrivare in fondo senza errori.' }],
  7: [{ key: 'wordsPracticed', target: 20, cube: false, minutes: 10, what: 'coppie allenate',
    title: 'Trasforma le coppie in parole',
    text: 'Nell\'esercizio "Coppie → parole" scrivi la tua parola per ogni coppia. Le parole scelte da te si ricordano meglio.' },
  { key: 'recall10', target: 1, cube: false, minutes: 10, what: 'sequenze da 10 coppie ricordate',
    title: 'Ricorda una sequenza lunga',
    text: 'Nella "Sequenza da ricordare" collega le parole in una storia buffa. Arriva a 10 coppie, con calma.' }],
};

function altFor(p) {
  if (c(p, 3, 'quizBest') < 22) return { text: 'Senza cubo a portata di mano? Ripassa le lettere degli spigoli (5 minuti).', href: '#/palestra' };
  if (c(p, 5, 'quizBest') < 22) return { text: 'Senza cubo a portata di mano? Ripassa le lettere degli angoli (5 minuti).', href: '#/palestra' };
  return { text: 'Senza cubo a portata di mano? Allena le coppie → parole nella palestra (5 minuti).', href: '#/palestra' };
}

export function nextStep(p) {
  const n = currentLesson(p);
  if (n === null) {
    return { lesson: null, needsCube: true, minutes: 15, title: 'Percorso completato: ora tieniti allenato',
      text: 'Fai ogni tanto una risoluzione bendato completa e segnala nel diario. Prima di esibirti, prova un paio di volte da solo.',
      progress: `Tentativi riusciti nel diario: ${p.attempts.filter((a) => a.success).length}`, href: '#/diario', label: 'Apri il diario', alt: altFor(p) };
  }
  if (n === 8) {
    const tries = p.attempts.length;
    return { lesson: 8, needsCube: true, minutes: 20, title: 'Il primo cubo bendato, a gradini',
      text: 'Gradino 1: memorizza e risolvi a occhi aperti senza rileggere. Gradino 2: bendato solo per gli spigoli. Gradino 3: il cubo intero. Segna ogni tentativo nel diario, anche quelli non riusciti.',
      progress: `${tries} ${tries === 1 ? 'tentativo segnato' : 'tentativi segnati'} nel diario`, href: '#/lezione/8', label: 'Vai alla lezione 8', alt: altFor(p) };
  }
  const parts = PARTS[n];
  const part = parts.find((x) => c(p, n, x.key) < x.target) ?? parts[parts.length - 1];
  return {
    lesson: n, needsCube: part.cube, minutes: part.minutes, title: part.title, text: part.text,
    progress: `Lezione ${n}: ${of(c(p, n, part.key), part.target, part.what)}`,
    href: `#/lezione/${n}`, label: `Vai alla lezione ${n}`,
    alt: part.cube ? altFor(p) : null,
  };
}
