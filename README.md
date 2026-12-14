# Cubo Bendato

Un piccolo sito, gratuito e utilizzabile anche senza connessione, per imparare a risolvere il cubo di Rubik 3x3 **a occhi chiusi** con il metodo Old Pochmann. Si va con calma e senza scadenze.

- 8 lezioni da sbloccare una alla volta: dal ripasso del metodo a strati fino alla prima risoluzione bendato.
- Un cubo virtuale che mostra gli algoritmi mossa per mossa.
- Esercizi che si correggono da soli: lettere Speffz, mosse di preparazione, tracciamento (con il cubo in mano o dallo schermo) e parità.
- Palestra della memoria: coppie → parole, sequenze da ricordare, ripasso delle lettere.
- Dizionario con una parola per ognuna delle 552 coppie di lettere, modificabile.
- Diario dei tentativi bendato.
- I progressi restano nel browser. Dalle Impostazioni puoi esportarli e importarli.

## Aprirlo sul tuo computer

Serve un piccolo server locale, perché i moduli JavaScript non funzionano aprendo direttamente il file. Dalla cartella del progetto:

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000 nel browser.

## Pubblicarlo su GitHub Pages

1. Crea un repository su GitHub e caricaci questi file.
2. Nel repository vai su **Settings → Pages**.
3. Scegli il branch `main` e la cartella `/ (root)`, poi salva.
4. Dopo un minuto il sito è online all'indirizzo che GitHub ti mostra. Dal telefono puoi "aggiungerlo alla schermata Home".

## Per chi sviluppa

```bash
npm test
```

```bash
npm run e2e
```

Il primo comando esegue i test unitari (Node 22, nessuna dipendenza). Il secondo esegue una prova completa nel browser e richiede Playwright.
