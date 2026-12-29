// Prova end-to-end: node tests/e2e.smoke.mjs (avvia un server locale sulla porta 8123).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = new URL('..', import.meta.url).pathname;
const server = spawn('python3', ['-m', 'http.server', '8123'], { cwd: root, stdio: 'ignore' });
const URL_ = 'http://localhost:8123/';
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(URL_);
  await page.waitForSelector('.lesson-list');
  // Il prossimo passo: all'inizio è la lezione 1, con un'alternativa senza cubo.
  const next = page.getByRole('region', { name: 'Il tuo prossimo passo' });
  assert.match(await next.textContent(), /metodo a strati/);
  assert.equal(await next.getByRole('link', { name: 'Vai alla lezione 1' }).getAttribute('href'), '#/lezione/1');
  assert.match(await next.textContent(), /Senza cubo/);
  assert.equal(await page.locator('.lesson-list li').count(), 8);
  assert.equal(await page.locator('.lesson-list .locked').count(), 7);

  await page.click('a[href="#/lezione/1"]');
  await page.getByRole('button', { name: 'Sblocca comunque la prossima lezione' }).click();
  await page.click('a.brand');
  await page.waitForSelector('.lesson-list');
  assert.equal(await page.locator('.lesson-list .locked').count(), 6);
  // Lezione 1 saltata: il prossimo passo diventa la J-perm della lezione 2.
  assert.match(await page.getByRole('region', { name: 'Il tuo prossimo passo' }).textContent(), /J-perm/);

  await page.click('a[href="#/lezione/2"]');
  const player = page.locator('.player').first();
  assert.equal(await player.locator('.move-big').textContent(), 'Prossima mossa: R');
  assert.match(await player.locator('.move-desc').textContent(), /faccia destra/);
  assert.equal(await player.locator('.move-arrow').count(), 1);
  for (let i = 0; i < 11; i++) await player.getByTitle('Mossa successiva').click();
  assert.equal(await player.locator('.move-big').textContent(), 'Fatto!');
  assert.equal(await player.locator('.move.done').count(), 11);
  assert.equal(await page.locator('.before-after').count(), await page.locator('.player').count());

  // Lezione 3: mappa delle lettere con 24 lettere sugli spigoli.
  await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('cubo-bendato:v1')); p.lessons[2].forced = true; localStorage.setItem('cubo-bendato:v1', JSON.stringify(p)); });
  await page.goto(URL_ + '#/lezione/3');
  await page.reload();
  await page.waitForSelector('.letter-map');
  assert.equal(await page.locator('.letter-map .net-label').count(), 24);

  // Cubo vuoto: faccia bianca, una lettera sbagliata, poi corretta.
  const fill = page.locator('[data-exercise="letterFill:edges"]');
  await fill.locator('.fill-cell input').first().waitFor();
  assert.equal(await fill.locator('.fill-cell input').count(), 4);
  const cells = fill.locator('.fill-cell input');
  for (const [i, l] of ['A', 'D', 'B', 'X'].entries()) await cells.nth(i).fill(l);
  await fill.getByRole('button', { name: 'Controlla' }).click();
  assert.equal(await fill.locator('.fill-cell.ok').count(), 3);
  assert.match(await fill.locator('.feedback').textContent(), /faccia bianca, sotto il centro: la lettera giusta è C \(hai scritto X\)/);
  await cells.nth(3).fill('C');
  await fill.getByRole('button', { name: 'Controlla' }).click();
  assert.match(await fill.locator('.feedback').textContent(), /Tutte giuste: 4 su 4/);
  await fill.getByRole('button', { name: 'Ricomincia con un\'altra faccia a caso' }).click();
  const active = await fill.locator('.tabs button.active').textContent();
  assert.notEqual(active, 'Bianca, sopra', 'ricomincia su un\'altra faccia');
  assert.equal(await fill.locator('.fill-cell input').count(), 4);
  await fill.getByRole('button', { name: 'Tutte (24)' }).click();
  assert.equal(await fill.locator('.fill-cell input').count(), 24);

  // Lezione 4: esempio guidato passo per passo.
  await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('cubo-bendato:v1')); for (let n = 1; n <= 3; n++) p.lessons[n].forced = true; localStorage.setItem('cubo-bendato:v1', JSON.stringify(p)); });
  await page.goto(URL_ + '#/lezione/4');
  await page.reload();
  await page.waitForSelector('.walkthrough');
  for (let i = 0; i < 4; i++) await page.locator('section.card', { hasText: 'Un esempio guidato' }).locator('.walkthrough').getByRole('button', { name: 'Avanti ▶' }).click();
  assert.match(await page.locator('section.card', { hasText: 'Un esempio guidato' }).locator('.walkthrough').textContent(), /K Q W C/);
  const setupL = page.locator('section.card', { hasText: 'Esempio disegnato: lettera K' });
  for (let i = 0; i < 3; i++) await setupL.getByRole('button', { name: 'Avanti ▶' }).click();
  assert.match(await setupL.textContent(), /Cubo risolto/, 'esempio di preparazione disegnato');

  await page.goto(URL_ + '#/palestra');
  await page.waitForSelector('[data-exercise="review"] svg');
  // Lezione 4: l'ascensore.
  await page.goto(URL_ + '#/lezione/4');
  const lift = page.locator('section.card', { hasText: 'L\'ascensore' });
  await lift.getByRole('button', { name: "Guarda l'" }).click();
  assert.equal(await lift.locator('.player').count(), 1);
  await page.goto(URL_ + '#/palestra');
  await page.waitForSelector('[data-exercise="doUndo"]');
  assert.equal(await page.locator('.exercise').count(), 4);
  // Fai e disfa: preparazione, disfa, controllo.
  const du = page.locator('[data-exercise="doUndo"]');
  await du.getByRole('button', { name: 'Fatto ▶' }).click();
  await du.getByText('Mostra come si disfa').click();
  assert.match(await du.textContent(), /a voce/);
  await du.getByRole('button', { name: 'Fatto ▶' }).click();
  await du.getByRole('button', { name: 'Sì, è risolto' }).click();
  await du.getByRole('button', { name: 'Prossima lettera ▶' }).click();
  await du.getByRole('button', { name: 'Angoli' }).click();
  assert.match(await du.textContent(), /\(angolo\)/);
  await du.getByRole('checkbox').check();
  await du.getByRole('button', { name: 'Fatto ▶' }).click();
  await du.getByRole('button', { name: 'Fatto ▶' }).click();
  await du.getByRole('button', { name: 'No', exact: true }).click();
  assert.equal(await du.locator('.player').count(), 1);

  // Prova guidata, livello 1: dall'inizio alla fine, con gli aiuti.
  await page.goto(URL_ + '#/lezione/4');
  await page.getByRole('link', { name: 'Apri la prova guidata (livello 1)' }).click();
  assert.ok(await page.locator('#paper-mode').isChecked(), 'il foglio è attivo all\'inizio');
  await page.locator('#paper-mode').uncheck();
  await page.locator('.guided-level.suggested').getByRole('button', { name: 'Inizia' }).click();
  await page.getByRole('button', { name: 'Ho il cubo in mano ▶' }).click();
  await page.getByRole('button', { name: 'Fatto ▶' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Riprendi la prova' }).click();
  assert.match(await page.locator('.guided-step h2').textContent(), /gruppo 2 di/);
  while (await page.getByRole('button', { name: 'Fatto ▶' }).count()) { await page.getByRole('button', { name: 'Fatto ▶' }).click(); await page.waitForTimeout(80); }
  await page.getByRole('button', { name: 'È uguale, andiamo avanti ▶' }).click();
  // Indietro all'inizio di una fase, poi ricarica: la prova non si perde.
  await page.getByRole('button', { name: '◀ Indietro' }).click();
  await page.getByText('Controlla il tuo cubo').waitFor();
  await page.reload();
  await page.getByRole('button', { name: 'Riprendi la prova' }).click();
  await page.getByText('Controlla il tuo cubo').waitFor();
  await page.getByRole('button', { name: 'È uguale, andiamo avanti ▶' }).click();
  await page.getByRole('button', { name: 'Cominciamo ▶' }).click();
  let first = true;
  for (let g = 0; g < 40; g++) {
    await page.waitForTimeout(80);
    if (await page.getByText('Hai trovato tutte').count()) break;
    const inp = page.getByLabel('Lettera trovata');
    if (first) {
      await inp.fill('B'); await inp.press('Enter'); assert.equal(await page.locator('.hint').count(), 1); first = false;
      assert.ok(await inp.evaluate((el) => el.selectionStart === 0 && el.selectionEnd === 1), 'dopo un errore la lettera è selezionata, così si riscrive subito');
      assert.match(await page.locator('.feedback.bad').textContent(), /buffer/, 'spiega perché la lettera del buffer non va');
      var checkLabel = true;
    }
    while (!(await page.locator('.hint-answer').count())) await page.getByRole('button', { name: 'Aiuto' }).click();
    await inp.fill(await page.locator('.hint-answer').textContent());
    await inp.press('Enter');
    assert.match(await page.locator('.feedback.ok').textContent(), /Giusto/);
    if (checkLabel) { assert.equal(await page.getByRole('button', { name: '◀ Togli l\'ultima lettera' }).count(), 1); checkLabel = false; }
    await page.getByRole('button', { name: 'Prossima lettera ▶' }).click();
  }
  await page.getByRole('button', { name: 'Avanti ▶' }).click();
  await page.getByRole('button', { name: 'Avanti ▶' }).click();
  for (let g = 0; g < 20 && !(await page.getByRole('button', { name: /Iniziamo/ }).count()); g++) { await page.locator('.guided-nav button.primary').last().click(); await page.waitForTimeout(80); }
  await page.getByRole('button', { name: /Iniziamo/ }).click();
  // "Rifai" chiede conferma: annullando, la prova resta dov'era.
  await page.getByRole('button', { name: 'Fatto ▶' }).click();
  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: 'Rifai con la stessa mescolata' }).click();
  await page.waitForTimeout(150);
  assert.match(await page.locator('.guided-step h2').textContent(), /Passo 1 di/);
  await page.getByRole('button', { name: '◀ Indietro' }).click();
  await page.getByRole('button', { name: /Iniziamo/ }).click();
  for (let g = 0; g < 30; g++) {
    await page.getByRole('button', { name: 'Fatto ▶' }).click();
    if (await page.getByRole('button', { name: 'Ho finito ▶' }).count()) { await page.getByRole('button', { name: 'Ho finito ▶' }).click(); break; }
    await page.getByRole('button', { name: 'È uguale, prossimo passo ▶' }).click();
  }
  await page.getByText('Gli spigoli sono a posto').waitFor();

  // Promemoria: link al quaderno PDF, che esiste.
  await page.goto(URL_ + '#/promemoria');
  const pdfHref = await page.getByRole('link', { name: 'Scarica il quaderno in PDF' }).getAttribute('href');
  const pdfRes = await page.request.get(URL_ + pdfHref);
  assert.equal(pdfRes.status(), 200);
  assert.equal(pdfRes.headers()['content-type'], 'application/pdf');
  const cutHref = await page.getByRole('link', { name: 'Scarica le pagine da ritagliare' }).getAttribute('href');
  const cutRes = await page.request.get(URL_ + cutHref);
  assert.equal(cutRes.status(), 200);
  assert.equal(cutRes.headers()['content-type'], 'application/pdf');
  // Promemoria: posizioni, algoritmi con cubo virtuale, mappe delle lettere.
  await page.goto(URL_ + '#/promemoria');
  await page.waitForSelector('.cheat-alg');
  assert.equal(await page.locator('.letter-map').count(), 2);
  await page.locator('.cheat-alg').first().getByRole('button', { name: 'Guarda sul cubo virtuale' }).click();
  assert.equal(await page.locator('.cheat-alg .player').count(), 1);

  await page.goto(URL_ + '#/dizionario');
  await page.waitForSelector('.dict label');
  assert.equal(await page.locator('.dict label').count(), 23);
  await page.getByLabel('Parola per AB').fill('abat-jour');
  await page.getByLabel('Parola per AB').press('Tab');
  await page.reload();
  await page.waitForSelector('.dict label');
  assert.equal(await page.getByLabel('Parola per AB').inputValue(), 'abat-jour');

  await page.setViewportSize({ width: 360, height: 740 });
  for (const route of ['#/', '#/lezione/2', '#/palestra', '#/prova', '#/promemoria', '#/dizionario']) {
    await page.goto(URL_ + route);
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 0, `scroll orizzontale su ${route}: ${overflow}px`);
  }

  // Quiz delle lettere: premere Invio due volte non deve contare due risposte.
  const quiz = await browser.newPage();
  quiz.on('pageerror', (e) => errors.push(e.message));
  await quiz.addInitScript(() => { Math.random = () => 0.9; });
  await quiz.goto(URL_);
  await quiz.evaluate(() => { const l = {}; for (let n = 1; n <= 8; n++) l[n] = { done: n < 3, forced: false, counters: {} }; localStorage.setItem('cubo-bendato:v1', JSON.stringify({ version: 1, lessons: l, quizStats: {}, pairWords: {}, tracedPairs: [], gym: { sequenceN: 4 }, attempts: [] })); });
  await quiz.goto(URL_ + '#/lezione/3');
  await quiz.reload();
  // Il quiz parte con il cubo 3D; si può passare al cubo aperto.
  const q3 = quiz.locator('[data-exercise="letterQuiz:edges"]');
  await q3.locator('.quiz-cube .cube-iso').waitFor();
  assert.match(await q3.textContent(), /Visto da davanti/);
  await q3.getByRole('button', { name: 'Usa il cubo aperto' }).click();
  await q3.locator('.quiz-cube .cube-net').waitFor();
  await q3.getByRole('button', { name: 'Usa il cubo 3D' }).click();
  await q3.locator('.quiz-cube .cube-iso').waitFor();
  const answer = quiz.getByLabel('Lettera');
  await answer.fill('X');
  await answer.press('Enter');
  await answer.press('Enter');
  await quiz.waitForTimeout(100);
  const seen = await quiz.evaluate(() => Object.values(JSON.parse(localStorage.getItem('cubo-bendato:v1')).quizStats).reduce((a, s) => a + s.seen, 0));
  assert.equal(seen, 1, 'risposta contata due volte');
  await quiz.close();

  // Quiz misto: domande sia sugli spigoli sia sugli angoli.
  const mix = await browser.newPage();
  mix.on('pageerror', (e) => errors.push(e.message));
  await mix.goto(URL_ + '#/palestra');
  const rev = mix.locator('[data-exercise="review"]');
  await rev.getByRole('button', { name: 'Quiz misto: spigoli e angoli' }).click();
  await rev.getByText('Quiz misto: spigoli e angoli insieme').waitFor();
  const kinds = new Set();
  for (let i = 0; i < 12; i++) {
    const t = await rev.textContent();
    if (/uno spigolo|dello spigolo/.test(t)) kinds.add('spigolo');
    if (/un angolo|dell'angolo/.test(t)) kinds.add('angolo');
    const inp = rev.getByLabel('Lettera');
    if (await inp.count()) { await inp.fill('X'); await inp.press('Enter'); }
    else await rev.locator('.quiz-cube [data-idx]').first().click();
    await mix.waitForTimeout(1700);
  }
  assert.equal(kinds.size, 2, 'il quiz misto chiede sia spigoli sia angoli');
  await mix.close();

  // Sequenza da ricordare: quattro passi spiegati, pausa con il conto alla rovescia, domanda che cambia.
  const seq = await browser.newPage();
  seq.on('pageerror', (e) => errors.push(e.message));
  await seq.clock.install();
  await seq.goto(URL_ + '#/palestra');
  const box = seq.locator('[data-exercise="sequenceRecall"]');
  await box.getByRole('button', { name: 'Inizia' }).click();
  assert.match(await box.textContent(), /Passo 1 di 4/);
  const pairs = (await box.locator('.seq-list .chip').allTextContents());
  assert.equal(pairs.length, 4);
  await box.getByRole('button', { name: 'Le ho memorizzate' }).click();
  assert.match(await box.textContent(), /Passo 2 di 4/);
  assert.match(await box.textContent(), /Sulla faccia \w+/);
  assert.match(await box.textContent(), /Ancora 30 secondi/);
  await seq.clock.runFor(31000);
  await box.getByRole('button', { name: 'Ora riscrivi le lettere' }).click();
  assert.match(await box.textContent(), /Passo 3 di 4/);
  await box.getByLabel('Coppie ricordate').fill(pairs.join(' '));
  await box.getByLabel('Coppie ricordate').press('Enter');
  assert.match(await box.textContent(), /Passo 4 di 4.*Tutte giuste/s);
  await seq.close();

  const sw = await page.evaluate(() => navigator.serviceWorker.ready.then((r) => !!r.active));
  assert.ok(sw, 'service worker attivo');
  await page.goto(URL_);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  // Lezioni 5 e 8: esempi passo per passo (angolo ruotato, cubo completo).
  const ex = await browser.newPage();
  ex.on('pageerror', (e) => errors.push(e.message));
  await ex.goto(URL_);
  await ex.evaluate(() => {
    const lessons = {};
    for (let n = 1; n <= 8; n++) lessons[n] = { done: false, forced: n < 8, counters: {} };
    localStorage.setItem('cubo-bendato:v1', JSON.stringify({ version: 1, lessons, quizStats: {}, pairWords: {}, tracedPairs: [], gym: { sequenceN: 4 }, attempts: [] }));
  });
  await ex.goto(URL_ + '#/lezione/5');
  await ex.reload();
  const tw = ex.locator('section.card', { hasText: 'Angoli ruotati al loro posto' });
  for (let i = 0; i < 3; i++) await tw.getByRole('button', { name: 'Avanti ▶' }).click();
  assert.match(await tw.textContent(), /Passo 4 di 4/);
  assert.match(await tw.textContent(), /Lettere: O W/);
  const pe = ex.locator('section.card', { hasText: 'Esempio disegnato: lettera O' });
  assert.equal(await pe.locator('svg').count(), 1);
  await ex.goto(URL_ + '#/lezione/8');
  const full = ex.locator('section.card', { hasText: 'Un cubo completo' });
  const fwd = full.getByRole('button', { name: 'Avanti ▶' });
  while (await fwd.isEnabled()) await fwd.click();
  assert.match(await full.textContent(), /il cubo è risolto/);
  await ex.close();

  // Prova guidata con il foglio: niente fase Parole, e il foglio in vista durante la risoluzione.
  const pp = await browser.newPage();
  pp.on('pageerror', (e) => errors.push(e.message));
  await pp.goto(URL_ + '#/prova/livello/1');
  await pp.locator('#paper-mode').check();
  await pp.locator('.guided-level.suggested').getByRole('button', { name: 'Inizia' }).click();
  await pp.waitForSelector('.phase-bar');
  assert.match(await pp.locator('h1').first().textContent(), /con il foglio/);
  assert.equal(await pp.locator('.phase-bar li').count(), 3);
  await pp.evaluate(() => { const t = JSON.parse(localStorage.getItem('cubo-bendato:prova')); t.phase = 'solve'; t.step = 1; t.letters.edges = ['K', 'W']; localStorage.setItem('cubo-bendato:prova', JSON.stringify(t)); });
  await pp.reload();
  await pp.getByRole('button', { name: 'Riprendi la prova' }).click();
  await pp.waitForSelector('.paper-strip');
  await pp.close();
  assert.deepEqual(errors, []);
  // Salvataggio su file e "riprendi da dove eri" (browser che cancella tutto alla chiusura).
  const c1 = await browser.newContext({ acceptDownloads: true });
  const s1 = await c1.newPage();
  await s1.goto(URL_ + '#/');
  await s1.getByRole('region', { name: 'Il tuo salvataggio' }).waitFor();
  for (const n of [1, 2, 3]) {
    await s1.goto(URL_ + `#/lezione/${n}`);
    await s1.getByRole('button', { name: 'Sblocca comunque la prossima lezione' }).click();
  }
  await s1.goto(URL_ + '#/lezione/4');
  await s1.getByRole('heading', { name: 'Spigoli al loro posto ma girati' }).scrollIntoViewIfNeeded();
  await s1.getByRole('heading', { name: 'Spigoli al loro posto ma girati' }).locator('xpath=..').getByRole('button', { name: /Avanti/ }).first().click();
  await s1.waitForTimeout(300);
  const [dl] = await Promise.all([s1.waitForEvent('download'), s1.evaluate(() => import('./src/main.js').then((m) => m.app.saveToFile()))]);
  assert.match(dl.suggestedFilename(), /^cubo-bendato-progressi-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
  const saved = join(tmpdir(), `cubo-e2e-${Date.now()}.json`);
  await dl.saveAs(saved);
  await s1.goto(URL_ + '#/');
  await s1.locator('.savebar.ok').waitFor();
  await c1.close();
  const c2 = await browser.newContext();
  const s2 = await c2.newPage();
  await s2.goto(URL_ + '#/');
  await s2.locator('input[type=file][aria-label="File dei progressi"]').setInputFiles(saved);
  const resume = s2.getByRole('region', { name: 'Riprendi da dove eri' });
  await resume.waitFor();
  assert.match(await resume.innerText(), /Lezione 4/);
  assert.match(await resume.innerText(), /girati|Esempio|ciclo|Ricorda/);
  await resume.getByRole('button', { name: 'Riprendi da qui' }).click();
  await s2.getByRole('heading', { name: /Lezione 4/ }).waitFor();
  await s2.waitForFunction(() => window.scrollY > 300, null, { timeout: 5000 });
  await s2.goto(URL_ + '#/lezione/2');
  await s2.getByRole('heading', { name: /Lezione 2/ }).waitFor();
  await s2.locator('.savebar.warn').waitFor();
  await c2.close();

  // Account online (Firebase finto): crea account, i progressi si salvano da soli; da un browser vuoto si rientra e si riprende.
  const cloudDb = {};
  const fakeCloud = async (ctx) => {
    await ctx.route(/identitytoolkit\.googleapis\.com/, async (r) => {
      const body = JSON.parse(r.request().postData());
      if (/signInWithPassword/.test(r.request().url()) && body.password !== 'segreto1') return r.fulfill({ status: 400, json: { error: { message: 'INVALID_LOGIN_CREDENTIALS' } } });
      return r.fulfill({ json: { localId: 'u1', email: body.email, idToken: 'tok', refreshToken: 'ref', expiresIn: '3600' } });
    });
    await ctx.route(/firestore\.googleapis\.com/, async (r) => {
      assert.equal(r.request().headers().authorization, 'Bearer tok');
      if (r.request().method() === 'PATCH') { cloudDb.u1 = JSON.parse(r.request().postData()); return r.fulfill({ json: cloudDb.u1 }); }
      return cloudDb.u1 ? r.fulfill({ json: cloudDb.u1 }) : r.fulfill({ status: 404, json: {} });
    });
  };
  const a1 = await browser.newContext(); await fakeCloud(a1);
  const p1 = await a1.newPage();
  await p1.goto(URL_ + '#/');
  const acc = p1.getByRole('region', { name: 'Il tuo account' });
  await acc.getByLabel('Email').fill('io@esempio.it');
  await acc.getByLabel('Password').fill('segreto1');
  await acc.getByRole('button', { name: 'Crea account' }).click();
  await p1.getByText('Sei dentro come io@esempio.it').waitFor();
  assert.ok(cloudDb.u1, 'al primo accesso carica i progressi del browser');
  await p1.goto(URL_ + '#/lezione/1');
  await p1.getByRole('button', { name: 'Sblocca comunque la prossima lezione' }).click();
  for (let i = 0; i < 40 && !/"forced": true/.test(cloudDb.u1.fields.data.stringValue); i++) await p1.waitForTimeout(250);
  assert.match(cloudDb.u1.fields.data.stringValue, /"forced": true/, 'salvato online da solo');
  await p1.locator('.savebar.ok', { hasText: 'Salvato online' }).waitFor({ timeout: 3000 });
  await a1.close();
  const a2 = await browser.newContext(); await fakeCloud(a2);
  const p2 = await a2.newPage();
  await p2.goto(URL_ + '#/');
  const acc2 = p2.getByRole('region', { name: 'Il tuo account' });
  await acc2.getByLabel('Email').fill('io@esempio.it');
  await acc2.getByLabel('Password').fill('sbagliata');
  await acc2.getByRole('button', { name: 'Entra' }).click();
  await acc2.getByText('Email o password sbagliate.').waitFor();
  await acc2.getByLabel('Password').fill('segreto1');
  await acc2.getByRole('button', { name: 'Entra' }).click();
  await p2.getByText('Sei dentro come io@esempio.it').waitFor();
  await p2.getByRole('region', { name: 'Riprendi da dove eri' }).waitFor();
  assert.equal(await p2.evaluate(() => JSON.parse(localStorage.getItem('cubo-bendato:v1')).lessons[1].forced), true);
  await p2.getByRole('button', { name: 'Esci' }).click();
  await p2.getByRole('region', { name: 'Il tuo account' }).getByRole('button', { name: 'Entra' }).waitFor();
  await a2.close();

  console.log('e2e: tutto ok');
} finally {
  await browser.close();
  server.kill();
}
