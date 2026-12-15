# Prova guidata — documento di progetto

Data: 2026-12-15 · Stato: da approvare

## 1. Intento e perché

L'utente trova il metodo bendato "parecchio difficile" e chiede di **essere accompagnato in tutto**: prove complete sul sito in cui gli viene spiegato **cosa fare passo per passo**, compresa la creazione delle parole, con **spiegazioni semplici e complete**.

Oggi il sito ha i pezzi separati: l'esempio guidato della lezione 4 (solo spigoli, sempre la stessa mescolata, solo da leggere), il tracciamento (controlla soltanto il risultato finale), "Coppie → parole" (una coppia alla volta, non legata a una mescolata vera). Manca una prova che li unisca dall'inizio alla fine e aiuti l'utente **mentre** la fa.

Lo scopo è che l'utente si alleni da solo con la sensazione di avere qualcuno accanto, finché i passaggi diventano naturali e può provare bendato.

## 2. Obiettivi

- Una pagina **"Prova guidata"** nel menu, con tre livelli:
  1. **Solo spigoli** (consigliato dopo la lezione 4);
  2. **Solo angoli** (dopo la lezione 5);
  3. **Cubo completo, con le parole** (dopo la lezione 7).
- Ogni prova usa una **mescolata nuova** e accompagna l'utente in quattro fasi: preparare il cubo, trovare le lettere, creare le parole, risolvere.
- A ogni passo il sito dice **cosa fare, dove guardare e perché**, con il cubo disegnato e la posizione evidenziata.
- Aiuti a gradini quando l'utente sbaglia o si blocca.

## 3. Non obiettivi e anti-obiettivi

- Niente tempi, punteggi, serie di giorni o penalità (scelta già fatta dall'utente per tutto il sito).
- Nessun livello bloccato: c'è solo l'indicazione "consigliato dopo la lezione N", come il pulsante "Sblocca comunque" delle lezioni.
- **Anti-obiettivo:** muri di testo. Ogni passo mostra poche frasi; il dettaglio in più sta dietro un pulsante "Perché?" o "Aiuto".
- **Anti-obiettivo:** spiegazioni diverse da quelle delle lezioni (stesse parole: buffer, preparazione, spezzare il ciclo, ecc.).

## 4. Vincoli

- Stesso sito: moduli ES senza build, GitHub Pages, funziona senza connessione (aggiornare `sw.js` e la versione della cache), interfaccia in italiano, uso da telefono e da PC.
- Orientamento sempre **bianco sopra, verde davanti**.
- Riutilizzare il motore esistente: `referenceMemo`, `letterIsValid`/`checkMemo` (accettano qualsiasi modo valido di spezzare un ciclo), `EDGE_SETUPS`/`CORNER_SETUPS`, `edgeSwapAlg`/`cornerSwapAlg`, `PARITY_ALG`, il player e le viste del cubo, il dizionario delle coppie (`wordFor`, `pairWords`).

## 5. Approcci considerati

- **A. Pagina nuova "Prova guidata" (scelto).** Una pagina a passi, che usa il motore esistente. Pro: un solo posto dove fare la prova completa, rifattibile quando si vuole. Contro: è la parte più grande da costruire finora.
- B. Allargare l'esempio della lezione 4 a tutte le lezioni. Scartato: resterebbe "da leggere", con mescolate fisse, mentre l'utente vuole fare lui la prova ed essere aiutato.
- C. Aggiungere aiuti dentro l'esercizio di tracciamento esistente. Scartato: copre solo le lettere, non le parole né la risoluzione.

L'utente ha scelto la prova guidata **sul sito** (non in chat).

## 6. Come funziona una prova

In alto c'è sempre una barra con le fasi (Prepara · Lettere · Parole · Risolvi) e il passo attuale. Ogni passo ha **◀ Indietro** e **Avanti ▶**. La prova in corso si salva nel browser: se chiudi la pagina, riprendi da dove eri.

### Fase 1 — Prepara il cubo
1. Come tenere il cubo: bianco sopra, verde davanti (con il disegno). "Parti dal cubo risolto."
2. La mescolata, **a gruppi di 4 mosse**: l'utente esegue un gruppo e preme "Fatto"; il cubo virtuale mostra lo stesso gruppo.
3. "Il tuo cubo ora deve essere così": il cubo aperto della mescolata. Se non torna, pulsante "Il mio cubo è diverso" → spiega come rifare (risolvi e riesegui la mescolata) e permette di ricominciare con la stessa mescolata.

### Fase 2 — Trova le lettere (una alla volta)
Per ogni lettera:
1. Il sito evidenzia sul cubo aperto **dove guardare** (all'inizio il buffer, poi la posizione dell'ultima lettera scritta) e lo dice a parole: "Guarda lo spigolo sopra, a destra del centro (è il buffer)."
2. Chiede: "Che lettera è?" con un campo di testo.
3. Se la risposta è giusta: breve conferma e il perché ("È il pezzo bianco-verde: il suo adesivo bianco va nel posto C"), poi il passo successivo.
4. Se è sbagliata o l'utente preme "Aiuto": **aiuto 1** = i colori del pezzo e su quale faccia va il colore che guardi; **aiuto 2** = la posizione evidenziata sul cubo aperto con la mappa delle lettere; **aiuto 3** = la risposta, con la spiegazione.
5. Casi speciali spiegati quando capitano, non prima:
   - **il buffer torna a casa** con pezzi ancora da sistemare → "spezza il ciclo": si accetta qualsiasi pezzo non risolto; il sito suggerisce il primo e spiega perché;
   - **pezzo al suo posto ma girato** (spigolo capovolto, angolo ruotato) → come si scrive;
   - **pezzo già risolto** → si salta.
6. Alla fine: la sequenza completa, divisa in coppie, e (livello 3) se c'è la **parità** e perché (numero dispari di lettere degli spigoli).

Per il livello 3 si fanno prima tutti gli spigoli, poi tutti gli angoli.

### Fase 3 — Crea le parole (livelli 1, 2 e 3)
1. Spiegazione breve: le lettere si leggono a due a due; ogni coppia diventa una parola; le parole formano una storia.
2. Per ogni coppia: la parola del dizionario personale (o quella suggerita), con la possibilità di cambiarla (salvata nel dizionario). Se l'ultima lettera è da sola, si spiega cosa fare (si ricorda la lettera da sola o con una parola che inizia così).
3. **La storia, scena per scena:** il sito mostra due parole alla volta e un consiglio ("Immagina la prima parola che fa qualcosa di esagerato alla seconda"). Un campo facoltativo per scrivere la propria scena.
4. **Ripasso:** "Ripercorri la storia nella tua testa", poi le coppie si nascondono e l'utente le riscrive; il sito corregge e mostra quelle sbagliate. Si può ripetere.
5. Livello 3: prima la storia degli spigoli, poi quella degli angoli.

### Fase 4 — Risolvi
1. Per ogni lettera, nell'ordine: "Lettera L: preparazione L', poi T-perm, poi L." con il cubo virtuale che parte dallo **stato attuale** della prova, così il cubo sullo schermo è uguale a quello in mano.
2. L'utente lo fa sul suo cubo e preme "Fatto". Il sito mostra "Il tuo cubo ora deve essere così".
3. Livello 3: dopo gli spigoli, se serve, la **parità** con la spiegazione; poi gli angoli con la Y-perm.
4. Fine: il cubo risolto (livello 3) o la parte risolta (livelli 1 e 2: "gli angoli/spigoli restano mescolati, è normale"). Messaggio di incoraggiamento e "Nuova prova".
5. Opzione per i livelli più avanzati: "Prova a risolvere senza guardare le lettere" (le lettere della fase 4 restano nascoste finché non si preme "Mostra").

## 7. Regole importanti

- Le mescolate dei livelli 1 e 2 non devono richiedere la parità per risolvere la parte allenata: per il livello 2 si scelgono mescolate con un numero pari di lettere degli spigoli (così le Y-perm lasciano gli spigoli come prima). Il livello 1 accetta qualsiasi mescolata (gli angoli non si risolvono comunque).
- Il controllo di una lettera usa la stessa regola del tracciamento: giusta se è il bersaglio del pezzo nel buffer, oppure, se il buffer è a casa, una lettera qualsiasi di un pezzo non risolto.
- Le lettere date dall'utente (anche se spezza il ciclo in modo diverso dal suggerimento) sono quelle usate nelle fasi 3 e 4.
- Gli errori ripetuti sulle lettere si registrano come nel quiz (`quizStats`), così la Palestra propone poi quelle lettere.

## 8. Collegamenti con il resto del sito

- Lezioni 4, 5, 7 e 8: un riquadro "Fai una prova guidata" con il livello adatto.
- Il Promemoria resta raggiungibile da ogni passo (link "Apri il Promemoria" che si apre senza perdere la prova).
- Il diario non cambia: registra solo i tentativi bendato della lezione 8.

## 9. Lasciato a chi costruisce

- La forma esatta dei testi dei passi (semplici, brevi, nello stile delle lezioni).
- Come dividere il codice tra logica (testabile in Node) e interfaccia.
- L'aspetto della barra delle fasi e degli aiuti, coerente con il resto del sito.
- Test: la logica dei passi (lettere, aiuti, cicli, parità, stato dopo ogni scambio) con test automatici su molte mescolate; una prova completa nel browser.
