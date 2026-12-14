# Cubo Bendato Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A free, offline-capable Italian web app that guides one user, at their own pace, from a rusty layer-method solve to a first blindfolded 3x3 solve with Old Pochmann + Speffz, with self-checking exercises and a no-pressure memory gym.

**Architecture:** Static site, no build step: plain ES modules in `src/`, a pure-logic core (`src/core/`: cube model, lettering, tracer, scrambles, progress, repetition) fully unit-tested with `node --test`, and a thin UI layer (`src/ui/`) rendering SVG cube views and hash-routed pages. Lesson text lives in data modules (`src/content/`). PWA via manifest + service worker caching every file.

**Tech Stack:** HTML/CSS, vanilla JS ES modules, SVG, Node 22 `node:test` for unit tests, Playwright (preinstalled) for one end-to-end smoke test. No runtime dependencies.

**Spec:** `docs/2026-12-14-cubo-bendato-design.md`

## Global Constraints

- All UI text and explanations in **Italian**.
- No backend, no API keys, no paid services; deployable as-is to GitHub Pages (relative paths only).
- Works offline after first load (service worker) and on PC + phone (responsive down to 360px wide).
- Progress stored in `localStorage` under the single key `cubo-bendato:v1`; export/import as a JSON file.
- Method: Old Pochmann. Edge buffer **UR** (Speffz sticker B on U), swap algorithm **T-perm** `R U R' U' R' F R2 U' R' U' R U R' F'`. Corner buffer **ULB** (Speffz A on U), swap algorithm **Y-perm** `F R U' R' U' R U R' F' R U R' U' R' F R F'`.
- Orientation shown to the user everywhere: **white on top, green in front** (U=white, F=green, R=red, B=blue, L=orange, D=yellow).
- No pressure mechanics: no streak counters, no "due today" counts, no countdowns, no reminders. Every lesson gate has a "Sblocca comunque" button.
- Physical cube is primary: tracing exercises default to "apply this scramble to your solved cube".

## Review Focus

1. **User mis-applies a scramble** on the physical cube → before checking letters, the app shows the expected net ("Il tuo cubo è così?") so a scramble mistake isn't reported as a tracing mistake. Test in Task 9.
2. **Valid but non-reference memo** (different cycle-break choice, flipped piece handled differently) → must be accepted. Checking is by simulation, not string comparison. Test in Task 4.
3. **Odd number of targets (parity)** → reference memo and checker handle it; checker accepts the memo and reports parity. Test in Task 4.
4. **Corrupt or old JSON import / empty localStorage** → app starts with fresh progress and shows an Italian error message instead of crashing. Test in Task 6.
5. **Lowercase, spaces, commas in typed letters** (`"ab cd,ef"`) → normalized before checking. Test in Task 4.

---

## File Structure

```
index.html                 app shell, loads src/main.js
styles.css
manifest.webmanifest
sw.js                      service worker (cache-first, list of all files)
icons/icon-192.png, icon-512.png
src/main.js                router bootstrap
src/core/cube.js           facelet state + moves + alg parsing
src/core/speffz.js         letter ↔ sticker mapping
src/core/scramble.js       random-move scrambles
src/core/op.js             OP setup tables, swap simulation, reference memo, checker
src/core/progress.js       persisted progress, unlock logic, export/import
src/core/repetition.js     weak-items-first scheduler for the gym
src/ui/cubeview.js         SVG net + isometric view
src/ui/player.js           step-through alg player (state machine + controls)
src/ui/pages/*.js          home, lesson, gym, diary, settings
src/ui/exercises/*.js      letterQuiz, setupDrill, tracing, parityDrill, pairWords, sequenceRecall
src/content/lessons.js     the 8 lessons (Italian text, algs, pass criteria)
src/content/words.js       suggested Italian word per letter pair
tests/*.test.js            node:test unit tests
tests/e2e.smoke.mjs        Playwright smoke
```

---

### Task 1: Cube model

**Files:** Create `src/core/cube.js`, `tests/cube.test.js`, `package.json` (`{"type":"module","scripts":{"test":"node --test tests/"}}`), `.gitignore`.

**Interfaces — Produces:**
- `FACES = ['U','R','F','D','L','B']`; facelet index = `faceIndex*9 + i`, i row-major 0..8 as seen looking at that face (standard Kociemba layout: U seen from above with B at top, F/R/L/B seen from front with U at top, D seen from below with F at top).
- `solved(): string` — 54 chars of face letters, e.g. `'UUUUUUUUURRR…'`.
- `applyMove(state: string, move: string): string` — moves `U D R L F B` with suffix `''`, `'`, `2`.
- `parseAlg(alg: string): string[]` — splits on whitespace, rejects unknown tokens (throws `Error` with the bad token).
- `applyAlg(state: string, alg: string|string[]): string`
- `invertAlg(alg: string): string`
- `isSolved(state: string): boolean`

- [ ] **Step 1: Write failing tests** `tests/cube.test.js`: each of the 18 moves applied 4× (quarter) or 2× (half) returns `solved()`; `applyAlg(solved(), "R U R' U'")` repeated 6 times is solved; `applyAlg(applyAlg(s, a), invertAlg(a))` equals `s` for `a = "R U2 F' L D B2"`; T-perm applied twice is solved; Y-perm applied twice is solved; T-perm once is not solved and leaves every D-face and middle-layer facelet unchanged; `parseAlg("R X")` throws with message containing `X`.
- [ ] **Step 2:** Run `npm test` → FAIL (module missing).
- [ ] **Step 3:** Implement with a table of 4-cycles of facelet indices per face (quarter turn clockwise); `'` = 3×, `2` = 2×.
- [ ] **Step 4:** Run `npm test` → PASS.
- [ ] **Step 5:** `git init` already done; commit `"Modello del cubo"`.

### Task 2: Speffz lettering

**Files:** Create `src/core/speffz.js`, `tests/speffz.test.js`.

**Interfaces — Consumes:** `cube.js` indices. **Produces:**
- `EDGE_LETTERS`, `CORNER_LETTERS`: `Record<letter, faceletIndex>` for A–X. Speffz: on each face, letters run clockwise starting top-left (corners) / top (edges), faces in order U(A–D) L(E–H) F(I–L) R(M–P) B(Q–T) D(U–X).
- `edgeStickerOf(letter)`, `cornerStickerOf(letter)` → facelet index; `letterOfEdgeSticker(index)`, `letterOfCornerSticker(index)` → letter.
- `EDGE_PIECES`: array of 12 arrays of 2 letters (same physical piece, e.g. `['B','M']` for UR); `CORNER_PIECES`: 8 arrays of 3 letters in clockwise order (e.g. `['A','E','R']` for ULB).

- [ ] **Step 1: Failing tests:** 24 distinct facelet indices for edges and 24 for corners; `edgeStickerOf('B')` is the U facelet of UR (index 5), `cornerStickerOf('A')` is the U facelet of ULB (index 0); `EDGE_PIECES` contains `['B','M']` and `['A','Q']`; `CORNER_PIECES` contains A,E,R as one piece and C,M,J as one piece; every letter appears in exactly one piece.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement as static tables. **Step 4:** Run → PASS. **Step 5:** Commit `"Schema di lettere Speffz"`.

### Task 3: Scrambles

**Files:** Create `src/core/scramble.js`, `tests/scramble.test.js`.

**Interfaces — Produces:** `randomScramble(length = 20, rng = Math.random): string` — no move on the same face twice in a row, no `X Y X` where X and Y are opposite faces.

- [ ] **Step 1: Failing tests:** with a seeded rng (simple LCG in the test) output has exactly 20 tokens, all valid per `parseAlg`; no two consecutive tokens share a face; no opposite-face sandwich; 200 scrambles are never solved.
- [ ] **Steps 2–5:** run FAIL → implement → run PASS → commit `"Mescolate"`.

### Task 4: Old Pochmann engine

**Files:** Create `src/core/op.js`, `tests/op.test.js`, `tools/gen-setups.mjs`.

**Interfaces — Consumes:** cube.js, speffz.js. **Produces:**
- `EDGE_SETUPS: Record<letter, string>` and `CORNER_SETUPS: Record<letter, string>` — setup move per target (buffer piece letters omitted: B, M for edges; A, E, R for corners).
- `edgeSwapAlg(letter)` = `setup + T-perm + invert(setup)`; `cornerSwapAlg(letter)` = `setup + Y-perm + invert(setup)`.
- `PARITY_ALG: string`.
- `normalizeLetters(text: string): string[]` — uppercase, drop spaces/commas/dots/dashes, keep A–X only.
- `referenceMemo(state): {edges: string[], corners: string[], parity: boolean}` — standard tracing: follow the buffer; on cycle completion, break into the first unsolved piece in alphabetical sticker order; flipped/twisted pieces in place are handled by cycle break.
- `checkMemo(state, edgeLetters: string[], cornerLetters: string[]): {ok: boolean, edgesOk: boolean, cornersOk: boolean, parity: boolean, firstWrongEdge: number|null, firstWrongCorner: number|null}` — **by simulation**: apply `edgeSwapAlg` for each edge letter, then (if odd count) `PARITY_ALG`, then `cornerSwapAlg` for each corner letter, and check solved. `firstWrong*` = index of the first letter whose swap doesn't place a piece correctly (compare against the stepwise reference: after letter k, the target sticker's correct piece is in place).
- `hasParity(state): boolean`

`tools/gen-setups.mjs` produces the setup tables by breadth-first search over sequences of up to 3 moves that do not move the buffer piece's stickers or the other swap position's stickers, choosing the shortest such sequence that brings the target sticker into the swap position (edges: UL sticker on U, letter D; corners: the Y-perm partner position, found by simulating Y-perm on a solved cube). Paste the output into `op.js` as literals.

- [ ] **Step 1: Failing tests:**
  - for every edge target letter L: on a solved cube, `edgeSwapAlg(L)` changes exactly the 4 edge stickers of pieces UR and L's piece plus the 2 corners the T-perm swaps (UFR/UBR), and the sticker at B now carries L's colour. Same check for every corner letter with Y-perm (buffer A gets L's colour).
  - for 100 seeded scrambles: `checkMemo(s, referenceMemo(s).edges, referenceMemo(s).corners).ok === true`.
  - **alternative valid memo accepted:** for a crafted state with a closed 3-cycle of edges plus another unsolved cycle, a memo that breaks into a different piece than the reference is still `ok: true`.
  - **parity:** at least one of the 100 scrambles has `parity === true` and still checks ok; `hasParity` matches `referenceMemo(...).parity`.
  - wrong memo (two letters swapped) → `ok:false`, `firstWrongEdge` equals the index of the first swapped letter.
  - `normalizeLetters("ab cd,ef")` → `['A','B','C','D','E','F']`; `normalizeLetters("az")` → `['A']`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Write `tools/gen-setups.mjs`, run it, paste tables. Implement the rest. For `PARITY_ALG` start with `R U' R' U' R U R D R' U' R D' R' U2 R'`; if the 100-scramble test fails on odd cases, find the correct parity algorithm by simulation (it must fix exactly the edge pair and corner pair left swapped after an odd number of T-perm swaps) and note the change in a code comment.
- [ ] **Step 4:** Run → PASS. **Step 5:** Commit `"Motore Old Pochmann"`.

### Task 5: Repetition scheduler

**Files:** Create `src/core/repetition.js`, `tests/repetition.test.js`.

**Interfaces — Produces:**
- `record(stats: Record<id,{seen:number,wrong:number,lastSeen:number}>, id: string, correct: boolean, now: number) → stats` (pure, returns new object).
- `pickNext(stats, ids: string[], now: number, rng) → string` — weight = `1 + 3*wrongRate + ageBonus` (ageBonus = min(2, days since lastSeen / 3)); never-seen ids weight 2.
- No function exposes a "due" count (by design).

- [ ] **Step 1: Failing tests:** an id answered wrong 3/3 is picked more than 3× as often as an id answered right 3/3 across 2000 seeded picks; `record` doesn't mutate input; never-seen ids get picked.
- [ ] **Steps 2–5:** FAIL → implement → PASS → commit `"Ripetizione: prima i punti deboli"`.

### Task 6: Progress store

**Files:** Create `src/core/progress.js`, `tests/progress.test.js`.

**Interfaces — Consumes:** repetition stats shape. **Produces:**
- `defaultProgress(): Progress` where `Progress = {version:1, lessons: Record<1..8,{done:boolean, forced:boolean, counters:Record<string,number>}>, quizStats, pairWords: Record<pair,string>, tracedPairs: string[] (letter pairs from every checked tracing memo, deduplicated), gym:{sequenceN:number}, attempts: Array<{date:string, success:boolean, seconds:number|null, note:string}>}`.
- `load(storage = localStorage): {progress, error: string|null}` — missing → default, no error; invalid JSON or wrong version → default + error `"Non sono riuscito a leggere i progressi salvati: riparto da zero."`.
- `save(progress, storage)`.
- `isUnlocked(progress, n): boolean` — lesson 1 always; n if lesson n−1 `done || forced`.
- `exportJson(progress): string`; `importJson(text): {progress, error}` with the same error rule (error text: `"File non valido: i progressi attuali non sono stati toccati."`, returns `progress: null`).

- [ ] **Step 1: Failing tests** using an in-memory fake storage: empty storage → default with lesson 1 unlocked only; corrupt string → default + exact error text; save/load round-trip; `forced` unlocks next lesson; import of `"{}"` and `"garbage"` → error, `progress: null`.
- [ ] **Steps 2–5:** FAIL → implement → PASS → commit `"Salvataggio progressi"`.

### Task 7: Cube views and player

**Files:** Create `src/ui/cubeview.js`, `src/ui/player.js`, `tests/player.test.js`.

**Interfaces — Produces:**
- `renderNet(state): SVGElement` (cross layout, 6 faces, colours per Global Constraints, optional `highlight: number[]` facelets outlined) and `renderIso(state, {highlight}): SVGElement` (U, F, R visible).
- `createPlayer(startState, alg) → {index, total, state, next(), prev(), reset(), toEnd(), currentMove}` — pure state machine; `mountPlayer(container, startState, alg)` adds buttons "◀", "▶", "⏵ Riproduci" (one move per 700 ms), "↺" and the move list with the current move highlighted.

- [ ] **Step 1: Failing tests (player only, pure):** `next()` ×n reaches `applyAlg(start, alg)`; `prev()` at 0 stays 0; `next()` at end stays at end; `currentMove` is `null` at 0.
- [ ] **Steps 2–5:** FAIL → implement (SVG via `document.createElementNS`, not unit-tested; covered by e2e) → PASS → commit `"Viste del cubo e riproduttore"`.

### Task 8: App shell, routing, PWA, lesson content

**Files:** Create `index.html`, `styles.css`, `src/main.js`, `src/ui/pages/home.js`, `src/ui/pages/lesson.js`, `src/content/lessons.js`, `manifest.webmanifest`, `sw.js`, `icons/*`.

**Interfaces — Produces:**
- Routes: `#/` home, `#/lezione/N`, `#/palestra`, `#/dizionario`, `#/diario`, `#/impostazioni`.
- `LESSONS: Array<{n, title, intro: string (Italian, short paragraphs), sections: Array<{title, text, alg?: string, startState?: 'solved'|'scrambleForStep'}>, exercises: string[] (exercise ids from Task 9/10), pass: {description: string, check: (progress) => boolean}}>`.

Content (from spec §6), algorithms for lesson 1 (beginner layer method): first-layer corners `R U R' U'` (repeat); second layer right `U R U' R' U' F' U F`, left `U' L' U L U F U' F'`; yellow cross `F R U R' U' F'`; yellow face `R U R' U R U2 R'`; last-layer corners position `U R U' L' U R' U' L`; corner twist `R' D' R D`; edges `R U' R U R U R U' R' U' R2`. Lesson 2: T-perm, Y-perm with "eseguila due volte: torna risolto". Lesson 6: `PARITY_ALG`.

Pass criteria exactly as spec §6 (lesson 1: 3 declared solves; 2: 5 declared correct executions each; 3: ≥90% over 24 edge letters; 4: 3/5 edge tracings + 3 declared edge solves; 5: ≥90% corner letters + 3/5 corner tracings + 3 declared; 6: 8/10 parity recognition + 2 declared full sighted solves; 7: pair words for all pairs used so far + one 10-pair recall after 60 s; 8: one successful blind attempt in the diary). Declarations are buttons that increment `counters`. Every lesson page shows "Sblocca comunque la prossima lezione" (sets `forced`) with the gentle note "Puoi sempre tornare qui quando vuoi."

Home: list of 8 lessons (locked ones greyed, no dates or progress bars with deadlines), links to Palestra and Diario.

`sw.js`: cache-first for a hard-coded list of every file; cache name includes a version string.

- [ ] **Step 1:** Write `tests/lessons.test.js`: 8 lessons, n = 1..8, every `alg` parses, every exercise id exists in the exercise registry (`src/ui/exercises/index.js`, created empty now with ids added in Tasks 9–10), every `pass.check(defaultProgress())` is false.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS; open `python3 -m http.server` and verify home renders. **Step 5:** Commit `"Struttura dell'app e lezioni"`.

### Task 9: Lesson exercises

**Files:** Create `src/ui/exercises/index.js` (registry), `letterQuiz.js`, `setupDrill.js`, `tracing.js`, `parityDrill.js`.

**Interfaces — Consumes:** op.js, speffz.js, repetition.js, progress.js. **Produces** registry ids: `letterQuiz:edges`, `letterQuiz:corners`, `setupDrill:edges`, `setupDrill:corners`, `tracing:edges`, `tracing:corners`, `tracing:full`, `parityDrill`. Each exercise: `mount(container, progress, onProgress(progress))`.

- **letterQuiz:** iso view with one sticker highlighted → type letter; reverse mode (letter → click sticker on net). Groups of 4 letters (one face) unlocked one by one; picks via `pickNext`. Feedback shows the right answer, never a timer.
- **setupDrill:** shows a target letter, user types setup moves; correct if `applyAlg(solved, typed + swap + invert(typed))` performs the same swap as the reference (accept any working setup). "Mostra" plays the reference in the player.
- **tracing:** two modes, toggle "Con il cubo in mano" (default) / "Dallo schermo". Cube-in-hand: show scramble in large text + "Ho mescolato" → step "Il tuo cubo è così?" with the expected net (and buttons "Sì" / "No, rimescolo" which resets to solved and shows the scramble again) → letter input → `checkMemo`. Screen mode: net shown from the start. Feedback: OK, or highlight first wrong letter and show the reference memo.
- **parityDrill:** scramble + net, question "C'è parità?" Sì/No, checked with `hasParity`.

- [ ] **Step 1:** Add `tests/exercises.test.js` for the pure helpers extracted from these files: `isValidSetup(letter, typed, kind)` accepts the table setup and an alternative working one, rejects one that moves the buffer; `tracingFlow` state machine goes `scramble → confirmNet → input → result`, and "No, rimescolo" returns to `scramble` with the same scramble.
- [ ] **Steps 2–4:** FAIL → implement → PASS; manually run each exercise in the browser.
- [ ] **Step 5:** Commit `"Esercizi delle lezioni"`.

### Task 10: Memory gym and diary

**Files:** Create `src/ui/pages/gym.js`, `src/ui/pages/dictionary.js`, `src/ui/pages/diary.js`, `src/ui/pages/settings.js`, `src/ui/exercises/pairWords.js`, `src/ui/exercises/sequenceRecall.js`, `src/content/words.js`.

**Interfaces — Produces** registry ids `pairWords`, `sequenceRecall`.
- `words.js`: `SUGGESTED: Record<pair, string>` with an Italian word for **every** ordered pair of distinct letters A–X (552 entries), following the rule in spec §6 (starts with the pair; else starts with first letter and contains the second early; else an easy-to-picture name/image). Concrete, picturable nouns preferred. No duplicates. User words override.
- **Dizionario page** `src/ui/pages/dictionary.js`, route `#/dizionario`: grid by first letter (A…X tabs), each pair shows the current word (user's or suggested) and is editable inline; "Ripristina suggerimento" per pair; search box.
- **Gym card "Ripasso lettere"**: mounts `letterQuiz:edges` / `letterQuiz:corners` (toggle), all groups available, `pickNext` weak-first.
- **pairWords:** show a pair (picked by `pickNext`, from pairs the user has already met first), user types or confirms their word; saved in `progress.pairWords`.
- **sequenceRecall:** show `gym.sequenceN` pairs (start 4) for `N × 4` seconds, then a 30-second distraction (a simple "conta i quadratini rossi" question on a random net; 60 s in lesson 7's pass attempt), then type them back. All right → N+1; ≥2 wrong → N−1 (min 2). No score history displayed outside the diary.
- `gym.js`: three cards (Coppie → parole, Sequenza da ricordare, Ripasso lettere) plus a link to the Dizionario; no counts, no streaks.
- `diary.js`: add blind attempt (success yes/no, optional seconds, note); list newest first; a small summary "Riuscite: X su Y" visible only here.
- `settings.js`: export (download `cubo-bendato-progressi.json`), import (file picker, shows error text from Task 6), reset with confirmation.

- [ ] **Step 1:** `tests/gym.test.js`: `Object.keys(SUGGESTED).length === 552`, every key is two distinct letters A–X, every value non-empty, no duplicate values; `wordFor(progress, 'MA')` returns user word if set else suggested; `nextSequenceN(n, wrongCount)` → rule above (4,0→5; 4,2→3; 2,5→2); `pairsMet(progress)` returns `progress.tracedPairs`; the tracing exercise (Task 9) appends to it after each check.
- [ ] **Steps 2–4:** FAIL → implement → PASS; manual check in browser.
- [ ] **Step 5:** Commit `"Palestra della memoria e diario"`.

### Task 11: End-to-end smoke, README

**Files:** Create `tests/e2e.smoke.mjs`, `README.md`.

- [ ] **Step 1:** Playwright script (`node tests/e2e.smoke.mjs`): start `python3 -m http.server 8123` from repo root, open `/`, assert 8 lessons listed and lessons 2–8 locked; open lesson 1, press "Sblocca comunque", go home, lesson 2 unlocked; open lesson 2, player "▶" 14 times shows the T-perm end state; open `#/palestra`, all three cards visible; open `#/dizionario`, tab A shows 23 pairs, edit AB, reload, edit persists; set viewport 360×740 and assert no horizontal scroll; service worker registers. Screenshot home at deviceScaleFactor 1 for self-check.
- [ ] **Step 2:** Run → PASS (fix anything failing).
- [ ] **Step 3:** README in Italian: what it is, how to open locally, how to publish on GitHub Pages (Settings → Pages → branch main, root).
- [ ] **Step 4:** `npm test` and the smoke both pass. Commit `"Test end-to-end e README"`.
