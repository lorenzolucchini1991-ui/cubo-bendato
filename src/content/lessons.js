// Le 8 lezioni del corso. Testi brevi, in italiano. Nessuna scadenza.
const c = (p, n) => p.lessons[n].counters;
const atLeast = (p, n, key, v) => (c(p, n)[key] ?? 0) >= v;

export const LESSONS = [
  {
    n: 1,
    title: 'Ripasso del metodo a strati',
    intro: 'Prima di bendarci, rimettiamo in moto le mani. Per questo ripasso tieni il bianco sotto e il giallo sopra, come nel metodo a strati classico. Guarda ogni passo sul cubo virtuale, poi provalo sul tuo cubo.',
    sections: [
      { title: '1. La croce bianca', text: 'Forma una croce bianca sotto, con i colori laterali allineati ai centri. Qui non servono algoritmi: ragiona un pezzo alla volta. Se ti blocchi, porta lo spigolo sopra e poi giralo giù con due mosse.' },
      { title: '2. Gli angoli bianchi', text: 'Metti l\'angolo bianco sopra, proprio sopra il suo posto. Ripeti la sequenza finché l\'angolo scende al suo posto con il bianco sotto (da 1 a 5 volte).', alg: "R U R' U'", start: 'case' },
      { title: '3. Secondo strato, spigolo a destra', text: 'Trova sopra uno spigolo senza giallo. Allinealo con il suo centro davanti: se deve andare a destra usa questa.', alg: "U R U' R' U' F' U F", start: 'case' },
      { title: '3b. Secondo strato, spigolo a sinistra', text: 'Se invece deve andare a sinistra usa questa, che è lo specchio della precedente.', alg: "U' L' U L U F U' F'", start: 'case' },
      { title: '4. La croce gialla', text: 'Sopra vedi un punto, una "L" o una linea. Esegui la sequenza tenendo la "L" in alto a sinistra o la linea orizzontale; ripeti finché compare la croce.', alg: "F R U R' U' F'", start: 'case' },
      { title: '5. Gli spigoli gialli al posto giusto', text: 'Gira U finché almeno due spigoli sono allineati ai loro centri. Se servono, usa questa sequenza per ruotare tre spigoli.', alg: "R U' R U R U R U' R' U' R2", start: 'case' },
      { title: '6. Gli angoli gialli al posto giusto', text: 'Trova un angolo già nella sua posizione (anche se girato), tienilo davanti a destra ed esegui: gli altri tre ruotano. Ripeti se serve.', alg: "U R U' L' U R' U' L", start: 'case' },
      { title: '7. Girare gli angoli gialli', text: 'Tieni l\'angolo da girare davanti a destra e ripeti questa coppia di mosse finché il giallo è sopra. Poi gira solo U per portare il prossimo angolo nello stesso punto. Il cubo sembra rompersi a metà: è normale, alla fine torna a posto.', alg: "R' D' R D", start: 'case' },
    ],
    exercises: [],
    declarations: [{ key: 'solves', label: 'Ho risolto una mescolata del sito', target: 3 }],
    scrambleForDeclarations: true,
    pass: { description: 'Risolvi 3 mescolate del sito (lo dichiari tu).', check: (p) => atLeast(p, 1, 'solves', 3) },
  },
  {
    n: 2,
    title: 'T-perm e Y-perm',
    intro: 'Da qui in poi tieni sempre il cubo con il bianco sopra e il verde davanti. Le due sequenze di questa lezione scambiano pochi pezzi della faccia superiore e lasciano tutto il resto com\'era: sono il cuore del metodo bendato.',
    sections: [
      { title: 'La T-perm (per gli spigoli)', text: 'Scambia lo spigolo a destra con quello a sinistra della faccia sopra, e due angoli a destra. I pezzi che si muovono formano una "T". Eseguila due volte sul cubo risolto: deve tornare risolto. È il test che stai leggendo bene le mosse.', alg: "R U R' U' R' F R2 U' R' U' R U R' F'", start: 'solved' },
      { title: 'La Y-perm (per gli angoli)', text: 'Scambia l\'angolo dietro a sinistra con quello davanti a destra della faccia sopra, più due spigoli. Anche questa, eseguita due volte, riporta il cubo risolto.', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", start: 'solved' },
      { title: 'Un consiglio', text: 'Non cercare di impararle in un giorno. Dividile in pezzetti: la T-perm è "R U R\' U\'" + "R\' F R2 U\' R\'" + "U\' R U R\' F\'". Ripetile lentamente; la velocità arriva da sola.' },
    ],
    exercises: [],
    declarations: [
      { key: 'tperm', label: 'T-perm eseguita giusta (due volte, cubo tornato risolto)', target: 5 },
      { key: 'yperm', label: 'Y-perm eseguita giusta (due volte, cubo tornato risolto)', target: 5 },
    ],
    pass: { description: '5 esecuzioni corrette di ciascuna (le dichiari tu).', check: (p) => atLeast(p, 2, 'tperm', 5) && atLeast(p, 2, 'yperm', 5) },
  },
  {
    n: 3,
    title: 'Le lettere degli spigoli',
    intro: 'Ogni adesivo del cubo ha una lettera. Sugli spigoli: sopra A B C D, poi sinistra E F G H, davanti I J K L, destra M N O P, dietro Q R S T, sotto U V W X. Su ogni faccia si parte dall\'alto e si gira in senso orario.',
    sections: [
      { title: 'Come leggere una faccia', text: 'Guardando la faccia di fronte: lato in alto = prima lettera, poi destra, basso, sinistra. Le facce laterali si guardano con il bianco in alto; la faccia sotto si guarda inclinando il cubo verso di te, con il verde in alto.' },
      { title: 'Un gruppo alla volta', text: 'Il quiz ti propone una faccia alla volta (4 lettere). Quando le sai, passa alla successiva. Pochi minuti al giorno bastano.' },
    ],
    exercises: ['letterQuiz:edges'],
    declarations: [],
    pass: { description: 'Almeno 22 risposte giuste su 24 in una sessione completa del quiz.', check: (p) => atLeast(p, 3, 'quizBest', 22) },
  },
  {
    n: 4,
    title: 'Gli spigoli a occhi aperti',
    intro: 'Il "buffer" degli spigoli è lo spigolo sopra a destra (lettera B). Guardi che pezzo c\'è nel buffer, leggi dove deve andare (una lettera), lo porti a sinistra sopra con una breve preparazione, fai la T-perm e annulli la preparazione. Ripeti finché il buffer contiene il suo pezzo.',
    sections: [
      { title: 'Lo scambio con la lettera D', text: 'La lettera D (sopra a sinistra) non ha preparazione: basta la T-perm.', alg: "R U R' U' R' F R2 U' R' U' R U R' F'", start: 'solved' },
      { title: 'Un esempio di preparazione: lettera L', text: 'Per la lettera L la preparazione è L\'. Quindi: L\', T-perm, L. Le preparazioni non si imparano a memoria: si ragionano, e l\'esercizio ti aiuta.', alg: "L' R U R' U' R' F R2 U' R' U' R U R' F' L", start: 'solved' },
      { title: 'Quando il buffer torna a casa', text: 'Se nel buffer arriva il suo stesso pezzo ma restano spigoli da sistemare, scegli uno spigolo non risolto e "spara" lì (si chiama spezzare il ciclo). Uno spigolo al suo posto ma capovolto si sistema così: due lettere dello stesso pezzo.' },
    ],
    exercises: ['setupDrill:edges', 'tracing:edges'],
    declarations: [{ key: 'edgeSolves', label: 'Ho risolto tutti gli spigoli di una mescolata, guardando', target: 3 }],
    pass: { description: '3 tracciamenti degli spigoli giusti (li controlla il sito) e 3 risoluzioni degli spigoli (le dichiari tu).', check: (p) => atLeast(p, 4, 'tracingOk', 3) && atLeast(p, 4, 'edgeSolves', 3) },
  },
  {
    n: 5,
    title: 'Gli angoli',
    intro: 'Stessa idea degli spigoli. Il buffer degli angoli è l\'angolo sopra, dietro a sinistra (lettera A); lo scambio avviene con l\'angolo davanti a destra (lettera C) grazie alla Y-perm. Le lettere degli angoli: su ogni faccia si parte dall\'angolo in alto a sinistra e si gira in senso orario.',
    sections: [
      { title: 'Lo scambio con la lettera C', text: 'La lettera C non ha preparazione: basta la Y-perm.', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", start: 'solved' },
      { title: 'Un esempio: lettera P', text: 'Per la lettera P la preparazione è F\'. Quindi: F\', Y-perm, F.', alg: "F' F R U' R' U' R U R' F' R U R' U' R' F R F' F", start: 'solved' },
      { title: 'Angoli girati', text: 'Un angolo al suo posto ma girato si sistema come lo spigolo capovolto: si spezza il ciclo su di lui.' },
    ],
    exercises: ['letterQuiz:corners', 'setupDrill:corners', 'tracing:corners'],
    declarations: [{ key: 'cornerSolves', label: 'Ho risolto tutti gli angoli di una mescolata, guardando', target: 3 }],
    pass: { description: '22/24 nel quiz delle lettere degli angoli, 3 tracciamenti giusti e 3 risoluzioni degli angoli.', check: (p) => atLeast(p, 5, 'quizBest', 22) && atLeast(p, 5, 'tracingOk', 3) && atLeast(p, 5, 'cornerSolves', 3) },
  },
  {
    n: 6,
    title: 'La parità',
    intro: 'Se il numero di lettere degli spigoli è dispari, dopo gli spigoli esegui questa sequenza prima di passare agli angoli. Tutto qui: si conta, e se è dispari si aggiunge un passaggio.',
    sections: [
      { title: 'L\'algoritmo di parità', text: 'Scambia due angoli della faccia sopra (davanti a destra e dietro a destra) e due spigoli (a sinistra e dietro). Rimette a posto gli angoli che un numero dispari di T-perm ha lasciato scambiati, così gli angoli si risolvono come li hai tracciati. Imparala come le altre: a pezzetti, con calma.', alg: "R U' R' U' R U R D R' U' R D' R' U2 R' U'", start: 'solved' },
    ],
    exercises: ['parityDrill', 'tracing:full'],
    declarations: [{ key: 'fullSolves', label: 'Ho risolto un cubo intero con il metodo bendato, guardando', target: 2 }],
    pass: { description: 'Almeno 8 su 10 nel riconoscere la parità e 2 risoluzioni complete a occhi aperti.', check: (p) => atLeast(p, 6, 'parityBest', 8) && atLeast(p, 6, 'fullSolves', 2) },
  },
  {
    n: 7,
    title: 'La memoria',
    intro: 'Una risoluzione bendato ha circa 20 lettere. Le raggruppi a coppie e ogni coppia diventa una parola: MA = mare, GO = gomma. Poi colleghi le parole in una piccola storia buffa. Le ricordi per due minuti e poi le dimentichi.',
    sections: [
      { title: 'Il tuo dizionario', text: 'Nella pagina Dizionario trovi una parola suggerita per ogni coppia. Cambiale liberamente: le parole che scegli tu si ricordano molto meglio.' },
      { title: 'La storia', text: 'Immagina le scene in modo esagerato, buffo, con movimento: "al MARE una GOMMA gigante rimbalza sul TETTO". Prima gli spigoli, poi gli angoli (per gli angoli puoi usare un\'altra storia o ripeterli a voce).' },
    ],
    exercises: ['pairWords', 'sequenceRecall'],
    declarations: [],
    pass: { description: 'Allenati su almeno 20 coppie nell\'esercizio "Coppie → parole" e ricorda una sequenza di 10 coppie dopo 1 minuto.', check: (p) => atLeast(p, 7, 'recall10', 1) && atLeast(p, 7, 'wordsPracticed', 20) },
  },
  {
    n: 8,
    title: 'Prima risoluzione bendato',
    intro: 'Ci siamo. Mescola il cubo, memorizza con calma tutto il tempo che vuoi, poi bendati (o chiudi gli occhi) e risolvi. Segna ogni tentativo nel diario, riuscito o no: anche i tentativi falliti insegnano.',
    sections: [
      { title: 'La procedura', text: '1) Mescola. 2) Traccia gli spigoli e crea le parole. 3) Traccia gli angoli. 4) Ripassa la storia una volta. 5) Benda. 6) Spigoli, eventuale parità, angoli. 7) Togli la benda!' },
      { title: 'Per esibirti davanti agli altri', text: 'Quando riesci 3 volte su 5, sei pronto per farlo davanti a qualcuno. Prenditi tutto il tempo per memorizzare: nessuno guarda il cronometro.' },
    ],
    exercises: [],
    declarations: [],
    diaryLink: true,
    pass: { description: 'Un tentativo riuscito segnato nel diario.', check: (p) => p.attempts.some((a) => a.success) },
  },
];
