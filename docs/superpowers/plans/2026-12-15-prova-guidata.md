# Prova guidata — piano di costruzione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una pagina "Prova guidata" che accompagna l'utente in una prova completa (prepara → lettere → parole → risolvi) su una mescolata nuova, a tre livelli.

**Architecture:** La logica sta in `src/core/guided.js` (pura, testata in Node) e usa il motore esistente di `op.js`. L'interfaccia è una pagina a passi (`src/ui/pages/guided.js`) con un modulo per fase in `src/ui/guided/`. La prova in corso si salva in localStorage con una chiave propria.

**Tech Stack:** moduli ES senza build, `node --test`, Playwright per la prova nel browser.

**Spec:** `docs/superpowers/specs/2026-12-15-prova-guidata-design.md`

## Global Constraints

- Testi in italiano, semplici e brevi; dettagli dietro "Perché?" / "Aiuto".
- Orientamento sempre bianco sopra, verde davanti.
- Niente tempi, punteggi, penalità; nessun livello bloccato ("consigliato dopo la lezione N").
- Ogni nuovo file sotto `src/` va in `sw.js`; la cache passa a `cubo-bendato-v7`.
- Test: `npm test` (unitari) e `npm run e2e` (deve stampare `e2e: tutto ok`).

## Review Focus

- La prova salvata è rovinata o di una versione vecchia → il sito la scarta e propone una prova nuova, senza bloccarsi (test in Task 3).
- L'utente spezza il ciclo con un pezzo diverso dal suggerito, anche un pezzo capovolto/girato → accettato, e le fasi 3–4 usano le sue lettere (test in Task 2).
- Memoria con numero dispari di lettere → l'ultima lettera da sola nelle coppie, e (livello 3) la parità nella risoluzione (test in Task 2).
- Livello 2 con mescolata che avrebbe la parità → mai generata (test in Task 2).
- Una mescolata in cui gli spigoli (o gli angoli) sono già tutti risolti → la fase lettere lo dice e passa oltre (test in Task 2).

---

### Task 1: Esportare dal motore le funzioni per il tracciamento passo passo

**Files:**
- Modify: `src/core/op.js`
- Test: `tests/op.test.js`

**Interfaces:**
- Produces:
  - `targetLetter(state, kind: 'edges'|'corners') → string` — la lettera dove va l'adesivo che ora è nel buffer (B per gli spigoli, A per gli angoli).
  - `isValidNext(state, kind, letter) → boolean` — stessa regola di `letterIsValid`.
  - `unsolvedLetters(state, kind) → string[]` — lettere (non del buffer) dei pezzi non risolti, in ordine alfabetico.
  - `pieceInPlace(state, kind, letter) → boolean` — il pezzo giusto è in quella posizione ma girato.
  - `swapAlg(kind, letter) → string` (= `edgeSwapAlg`/`cornerSwapAlg`).

- [ ] **Step 1: test** `tracing helpers agree with referenceMemo`: per 100 mescolate (lcg), partendo dallo stato, ripeti: se `targetLetter` non è del buffer usala, altrimenti `unsolvedLetters(...)[0]`; applica `swapAlg`. Le lettere ottenute sono uguali a `referenceMemo(state).edges` (e `.corners` partendo dallo stato con parità applicata se dispari). Ogni lettera scelta soddisfa `isValidNext`.
- [ ] **Step 2: test** `pieceInPlace detects a flipped edge`: lo stato `applyAlg(solved(), invertAlg(edgeSwapAlg('C') + ' ' + edgeSwapAlg('I')))` ha lo spigolo C/I capovolto al suo posto: `pieceInPlace(state,'edges','C') === true`, `pieceInPlace(solved(),'edges','C') === false`.
- [ ] **Step 3:** esegui `npm test` → falliscono.
- [ ] **Step 4:** implementa esportando wrapper sopra `KINDS`, `homeLetterAt`, `letterIsValid`, `pieceSolved`.
- [ ] **Step 5:** `npm test` → tutto passa. Commit "Motore: funzioni per il tracciamento passo passo".

### Task 2: La logica della prova (`src/core/guided.js`)

**Files:**
- Create: `src/core/guided.js`
- Test: `tests/guided.test.js`

**Interfaces:**
- Consumes: Task 1, `randomScramble`, `applyAlg`, `invertAlg`, `referenceMemo`, `PARITY_ALG`, `EDGE_SETUPS`, `CORNER_SETUPS`, `EDGE_LETTERS`/`CORNER_LETTERS`.
- Produces:
  - `LEVELS = { 1: { kinds: ['edges'], words: true, after: 4 }, 2: { kinds: ['corners'], words: true, after: 5 }, 3: { kinds: ['edges','corners'], words: true, after: 7 } }`
  - `newTrial(level, rng = Math.random) → { v: 1, level, scramble, phase: 'prepare', step: 0, letters: { edges: [], corners: [] }, words: {}, solveIndex: 0 }`
  - `trialState(trial) → string` (stato dopo la mescolata)
  - `scrambleChunks(scramble, size = 4) → string[]`
  - `traceStatus(trial, kind) → { done, lookAt, expected, isBreak, suggestion, colors: string[], stickerColor: string, inPlace: boolean }` — `lookAt` = lettera della posizione da guardare sul cubo mescolato (il buffer se non ci sono ancora lettere, altrimenti l'ultima lettera scritta); `expected` = lettera giusta se non è un ciclo chiuso, altrimenti `null`; `suggestion` = `expected` o la prima di `unsolvedLetters`; `colors` = nomi italiani dei colori del pezzo nel buffer; `stickerColor` = colore dell'adesivo del buffer da leggere; `inPlace` = il suggerimento è un pezzo al suo posto ma girato. Gli angoli si tracciano sempre sullo stato della mescolata (la parità riporta gli angoli come erano).
  - `acceptLetter(trial, kind, letter) → boolean` — `isValidNext` sullo stato simulato.
  - `hints(trial, kind) → [string, string, string]` — aiuto 1 (colori e faccia), aiuto 2 (posizione, per la mappa), aiuto 3 (la risposta con il perché).
  - `pairUp(letters) → string[]` (`['AB','CD','E']`)
  - `hasParityTrial(trial) → boolean` (livello 3: lettere degli spigoli dispari)
  - `solveSteps(trial) → Array<{ kind: 'edges'|'parity'|'corners', letter: string|null, setup: string, alg: string, display: string, before: string, after: string }>` — `display` es. `"L' · T-perm · L"`, `"T-perm"`, `"Parità"`.
  - `COLOR_NAMES = { U: 'bianco', F: 'verde', R: 'rosso', B: 'blu', L: 'arancione', D: 'giallo' }` (spostato qui da `walkthrough.js`, che lo importa).

- [ ] **Step 1: test** `level 2 never needs parity`: 100 `newTrial(2, lcg)` → `referenceMemo(trialState(t)).parity === false`.
- [ ] **Step 2: test** `following the suggestions reproduces referenceMemo`: per 50 prove di livello 3, aggiungi a `trial.letters[kind]` `traceStatus(...).suggestion` finché `done`; le lettere sono uguali a `referenceMemo` e ogni lettera passa `acceptLetter`.
- [ ] **Step 3: test** `first lookAt is the buffer, then the last letter`: su una prova, `traceStatus(...,'edges').lookAt === 'B'`; dopo aver aggiunto la lettera X, `lookAt === X`. Per gli angoli il primo è `'A'`.
- [ ] **Step 4: test** `a different cycle break is accepted and used`: trova una prova (livello 3, lcg) in cui a un certo punto `isBreak`; scegli l'ultima di `unsolvedLetters` invece della prima; `acceptLetter` è vero; completa con i suggerimenti; `solveSteps` applicati in ordine a `trialState` danno `isSolved`.
- [ ] **Step 5: test** `solveSteps solve the trained part`: per 50 prove per livello, con le lettere suggerite: livello 3 → `isSolved`; livello 1 → spigoli risolti; livello 2 → angoli risolti e spigoli come nella mescolata. Il passo `'parity'` compare solo se le lettere degli spigoli sono dispari (livello 3). Ogni passo ha `after === applyAlg(before, alg)` e il `before` del passo seguente è l'`after` del precedente.
- [ ] **Step 6: test** `pairUp and chunks`: `pairUp(['A','B','C']) → ['AB','C']`; `scrambleChunks("R U F D L B R'", 4) → ["R U F D", "L B R'"]`.
- [ ] **Step 7: test** `already solved kind`: costruisci a mano la prova `{ ...newTrial(3), scramble: "M2 U2 M2 U2" }` (muove solo spigoli): `traceStatus(t,'corners').done === true` e nessun passo `'corners'`.
- [ ] **Step 8: test** `hints are Italian and progressive`: per il primo passo di una prova, `hints` ha 3 stringhe; la prima contiene i colori di `colors`; la terza contiene la lettera `suggestion`.
- [ ] **Step 9:** `npm test` → falliscono. Implementa. `npm test` → passano. Commit "Logica della prova guidata".

### Task 3: Salvare la prova in corso

**Files:**
- Create: `src/core/trialStore.js`
- Test: `tests/trialStore.test.js`

**Interfaces:**
- Produces: `TRIAL_KEY = 'cubo-bendato:prova'`; `saveTrial(storage, trial) → boolean`; `loadTrial(storage) → trial|null`; `clearTrial(storage)`. `storage` ha `getItem/setItem/removeItem`; ogni eccezione → `false`/`null`.

- [ ] **Step 1: test** round-trip con un finto storage; `loadTrial` restituisce `null` per JSON rotto, `v !== 1`, `level` fuori da 1–3, `phase` sconosciuta, lettere non array; storage che lancia eccezioni → `saveTrial` false, `loadTrial` null.
- [ ] **Step 2:** implementa; `npm test` passa. Commit.

### Task 4: Pagina, scelta del livello, barra delle fasi, fase "Prepara"

**Files:**
- Create: `src/ui/pages/guided.js`, `src/ui/guided/prepare.js`
- Modify: `src/main.js` (rotte `#/prova` e `#/prova/livello/N`), `index.html` (voce di menu "Prova guidata" dopo "Palestra"), `styles.css`, `sw.js`

**Interfaces:**
- Consumes: Task 2, Task 3, `renderNet`, `renderIso`, `mountPlayer`, `lessonContext`.
- Produces: ogni modulo di fase esporta `mount(container, ctx, api)` dove `api = { trial, save(trial), next(), back(), restart(sameScramble: boolean), goPhase(phase) }`. Fasi in ordine: `prepare`, `letters`, `words`, `solve`, `end`.

- [ ] **Step 1:** pagina: senza prova salvata mostra i 3 livelli (titolo, cosa si allena, "consigliato dopo la lezione N", pulsante "Inizia"); con prova salvata mostra "Riprendi la prova" e "Nuova prova".
- [ ] **Step 2:** barra delle fasi (Prepara · Lettere · Parole · Risolvi) con la fase attuale evidenziata; link "Promemoria" che apre `#/promemoria` in una nuova scheda (`target="_blank"`), così la prova non si perde.
- [ ] **Step 3:** fase Prepara: passo 0 come tenere il cubo (disegno iso bianco sopra) e "parti dal cubo risolto"; un passo per ogni gruppo di 4 mosse (testo grande + player sul gruppo, partendo dallo stato dopo i gruppi precedenti); passo finale "Il tuo cubo ora deve essere così" (net) con "Il mio cubo è diverso" → spiegazione + "Ricomincia con la stessa mescolata".
- [ ] **Step 4:** route, menu, `sw.js` (v7), stili. `npm test` passa (incluso il test che ogni file di `src/` è in `sw.js`). Commit.

### Task 5: Fase "Lettere"

**Files:**
- Create: `src/ui/guided/letters.js`

- [ ] **Step 1:** per ogni tipo della prova (spigoli poi angoli): breve introduzione ("Ora troviamo le lettere degli spigoli. Il cubo non si muove: guardi e basta."); se `done` subito → "Sono già tutti a posto" e avanti.
- [ ] **Step 2:** passo lettera: net della mescolata con `lookAt` evidenziato; frase "Guarda …" (posizione a parole con `placeOf`); campo "Che lettera è?" + "Rispondi" + "Aiuto". Giusto → conferma col perché, registra `quizStats` (`record`), aggiunge la lettera, salva. Sbagliato o "Aiuto" → mostra l'aiuto successivo (1, 2 con la mappa delle lettere `letterMap`, 3 con la risposta). Ciclo chiuso → spiega "spezzare il ciclo" e suggerisce `suggestion`; se `inPlace`, spiega il pezzo girato.
- [ ] **Step 3:** "◀ Indietro" toglie l'ultima lettera. Fine tipo: elenco lettere diviso in coppie; livello 3 dopo gli spigoli: se dispari, spiega la parità in due frasi.
- [ ] **Step 4:** `npm test` passa. Commit.

### Task 6: Fase "Parole"

**Files:**
- Create: `src/ui/guided/words.js`

- [ ] **Step 1:** spiegazione (coppie → parole → storia). Per ogni coppia: parola (`wordFor`), campo per cambiarla (salva in `pairWords` come il Dizionario); lettera sola → spiegazione.
- [ ] **Step 2:** storia: scene di due parole con il consiglio, campo facoltativo per scrivere la scena (salvato in `trial.words`).
- [ ] **Step 3:** ripasso: "Ripercorri la storia", poi coppie nascoste, campo per riscriverle (`normalizeLetters`), correzione con le coppie sbagliate; "Riprova" o "Avanti". Livello 3: spigoli, poi angoli.
- [ ] **Step 4:** `npm test` passa. Commit.

### Task 7: Fase "Risolvi" e fine

**Files:**
- Create: `src/ui/guided/solve.js`

- [ ] **Step 1:** un passo per ogni `solveSteps`: "Lettera L: preparazione L', poi T-perm, poi L" (o T-perm/Y-perm senza preparazione, o la parità con due frasi di perché); player da `before`; "Fatto" → "Il tuo cubo ora deve essere così" (iso di `after`) → passo seguente. Opzione "Nascondi le lettere" (mostra solo "Passo N" finché non si preme "Mostra").
- [ ] **Step 2:** fine: livello 3 "Il cubo è risolto!"; livelli 1/2 "Gli spigoli/angoli sono a posto; il resto resta mescolato, è normale". Incoraggiamento, "Nuova prova" (cancella la prova salvata), link alla lezione successiva consigliata.
- [ ] **Step 3:** `npm test` passa. Commit.

### Task 8: Collegamenti, prova nel browser, pubblicazione

**Files:**
- Modify: `src/content/lessons.js` (campo `guided: 1|2|3` nelle lezioni 4, 5, 7, 8), `src/ui/pages/lesson.js` (riquadro "Fai una prova guidata" con link `#/prova/livello/N` → la pagina preseleziona quel livello), `tests/lessons.test.js`, `tests/e2e.smoke.mjs`

- [ ] **Step 1: test** `lessons 4,5,7,8 link a guided level`: `LESSONS[3].guided === 1`, `[4] === 2`, `[6] === 3`, `[7] === 3`.
- [ ] **Step 2:** e2e: apri `#/prova`, livello 1, completa Prepara; nella fase Lettere scrivi una lettera sbagliata (compare l'aiuto 1), poi per ogni lettera premi "Aiuto" fino all'aiuto 3 e scrivi la lettera che mostra (elemento `.hint-answer`); Parole: avanti fino al ripasso, scrivi le coppie mostrate; Risolvi: "Fatto" fino alla fine; vedi "Gli spigoli sono a posto". Ricarica a metà prova e verifica "Riprendi la prova".
- [ ] **Step 3:** `npm test` e `npm run e2e` → `e2e: tutto ok`. Commit, push, controlla che il sito pubblicato abbia `cubo-bendato-v7`.
