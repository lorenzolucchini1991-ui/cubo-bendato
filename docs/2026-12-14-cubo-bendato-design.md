# Cubo Bendato — documento di progetto

Data: 2026-12-14 · Stato: bozza da approvare

## 1. Intento e perché

L'utente sa risolvere il cubo di Rubik 3x3 con il metodo a strati, ma è arrugginito: deve ripassare gli algoritmi. Vuole imparare a risolverlo **a occhi chiusi** per dimostrare agli altri di saper fare qualcosa di straordinario.

Quindi conta l'**affidabilità** (riuscirci davanti agli altri), non la velocità. L'utente vuole essere guidato **con calma, senza scadenze**: si va avanti solo quando si sente pronto.

Conosce la notazione base (R, R', 2 ecc.). Non sapeva cosa fossero T-perm e Y-perm. Teme di dover imparare troppo a memoria, e gradisce esercizi che allenino la memoria.

## 2. Obiettivi

- Un corso guidato a **lezioni sbloccabili in sequenza** che porta da zero alla prima risoluzione bendato con il metodo **Old Pochmann** (spigoli con T-perm, angoli con Y-perm, parità con un algoritmo dedicato) e lo schema di lettere **Speffz**.
- **Il cubo fisico è lo strumento principale.** Il sito dà mescolate, spiegazioni, dimostrazioni e corregge gli esercizi. Il lavoro si fa con le mani.
- Un **cubo virtuale** che esegue algoritmi mossa per mossa (avanti, indietro, pausa) per dimostrazioni e verifiche.
- **Esercizi che si correggono da soli**: quiz sulle lettere, mosse di preparazione, tracciamento (il sito mescola, l'utente scrive la sequenza di lettere, il sito verifica e mostra gli errori).
- **Palestra della memoria**: esercizi quotidiani brevi che allenano la memoria (vedi §6).
- **Diario dei progressi**: lezioni completate, risultati degli esercizi, tentativi bendato (riuscito/fallito, tempo, eventuale nota).

## 3. Non-obiettivi

- Metodi avanzati (M2/R2, 3-Style), cubi più grandi, multi-blind: forse in futuro, non ora.
- Classifiche, account, funzioni sociali.
- Cronometraggio competitivo o statistiche da gara (un tempo semplice nel diario basta).
- Esportazione verso Obsidian: possibile estensione futura (approccio C), non ora.

## 4. Anti-obiettivi (fallimento anche se "funziona")

- Pressione o scadenze: niente conti alla rovescia per le lezioni, niente "sei in ritardo".
- Troppa memoria tutta insieme: le lettere si imparano a piccoli gruppi.
- Dipendenza da abbonamenti o servizi a pagamento.
- Sito che sostituisce il cubo fisico invece di accompagnarlo.

## 5. Vincoli

- **Gratuito e indipendente da fornitori**: sito statico su GitHub Pages, nessun backend, nessuna chiave API. È una preferenza già espressa dall'utente per un altro progetto.
- **Interfaccia e spiegazioni in italiano.**
- Funziona da PC (uso principale) e da telefono; installabile come PWA e utilizzabile offline.
- Progressi salvati nel browser (localStorage o IndexedDB), con esporta/importa in un file JSON come backup.
- Nessun esercizio basato su stampa o foto.

## 6. Contenuto del corso

Ogni lezione contiene: una spiegazione breve, una dimostrazione sul cubo virtuale, un esercizio con il cubo fisico e un criterio di superamento. Le lezioni si sbloccano in sequenza. Quelle già completate restano sempre riapribili.

1. **Ripasso del metodo a strati** — croce, angoli del primo strato, secondo strato, ultimo strato (croce gialla, orientamento e permutazione). Per ogni passo: algoritmo, animazione, consigli. Superamento: l'utente dichiara di aver risolto 3 mescolate del sito.
2. **T-perm e Y-perm** — cosa fanno, animazione, esecuzione sul cubo risolto (eseguita due volte riporta il cubo risolto: è il test della lettura corretta). Superamento: 5 esecuzioni corrette di fila per ciascuna (autodichiarate).
3. **Le lettere degli spigoli (Speffz)** — quiz: il sito evidenzia un adesivo di spigolo, l'utente scrive la lettera, e viceversa. Gruppi di 4 lettere (una faccia alla volta). Superamento: 90% di risposte giuste su 24.
4. **Spigoli a occhi aperti** — buffer, mosse di preparazione per ogni bersaglio (spiegate e animate), cicli e "pezzo già al suo posto/capovolto". Esercizi: mosse di preparazione (data una lettera, scrivi le mosse) e tracciamento degli spigoli. Poi risoluzione dei soli spigoli sul cubo fisico guardando. Superamento: 3 tracciamenti spigoli corretti su 5 (verificati dal sito) + l'utente dichiara 3 risoluzioni dei soli spigoli riuscite.
5. **Angoli** — lettere degli angoli (quiz come la 3), mosse di preparazione, tracciamento e risoluzione dei soli angoli a occhi aperti. Superamento: 90% nel quiz lettere angoli, 3 tracciamenti angoli corretti su 5, 3 risoluzioni dei soli angoli (autodichiarate).
6. **Parità** — quando si verifica (numero dispari di bersagli negli spigoli/angoli) e l'algoritmo dedicato. Esercizio: riconoscere se una mescolata ha parità. Superamento: 8 giuste su 10, poi 2 risoluzioni complete a occhi aperti (autodichiarate).
7. **La memoria** — coppie di lettere trasformate in parole/immagini italiane (es. "MA" → mare), storia o percorso mentale. Esercizi della Palestra (sotto). Superamento: dizionario di coppie compilato almeno per le coppie usate negli esercizi, e una sequenza di 10 coppie ricordata correttamente dopo 1 minuto.
8. **Prima risoluzione bendato** — procedura completa: memorizza, benda, esegui. Il diario registra i tentativi. Superamento: prima risoluzione riuscita. Dopo: obiettivo "3 riuscite su 5" per essere pronti a esibirsi.

### Palestra della memoria (disponibile dalla lezione 3, consigliata ogni giorno, 5-10 min)

- **Coppie → parole**: il sito mostra una coppia di lettere, l'utente scrive la sua parola. Le parole scelte dall'utente vengono salvate come suo dizionario personale (con suggerimenti iniziali modificabili). Si esercita la velocità del richiamo.
- **Sequenza da ricordare**: il sito mostra N coppie di lettere per un tempo dato, poi le nasconde. Dopo una pausa (anche con una piccola distrazione) l'utente le riscrive. N cresce quando si ha successo e cala quando si sbaglia.
- **Ripasso veloce delle lettere** (richiesta dell'utente): quiz lettere spigoli/angoli disponibile in palestra in qualsiasi momento, anche dopo le lezioni 3 e 5, con i punti deboli proposti per primi.
- **Dizionario completo delle coppie** (richiesta dell'utente): una parola italiana suggerita per **ogni** coppia di lettere A–X (le 552 coppie di lettere diverse), consultabile e modificabile in una pagina "Dizionario". Le parole dell'utente sostituiscono quelle suggerite. Regola per i suggerimenti: parola che inizia con le due lettere; se non esiste in italiano, parola che inizia con la prima lettera e contiene la seconda il prima possibile, oppure un nome o un'immagine facile da visualizzare.
- **Ripetizione dilazionata**: le lettere, le coppie e le mosse di preparazione sbagliate tornano più spesso.
- **Niente pressione (decisione dell'utente)**: nessun contatore di giorni di fila, nessun numero di "esercizi da fare oggi", nessun promemoria. La palestra si apre quando si vuole e propone per primi i punti deboli. I progressi sono visibili solo nel diario, quando l'utente lo apre.

### Criteri di superamento (scelta dell'assistente)

Regola generale: ciò che si fa sul sito è verificato dal sito; ciò che si fa sul cubo fisico è autodichiarato con un pulsante. Nessun limite di tempo. Le soglie si possono ripetere all'infinito, senza penalità, e l'utente può sempre scegliere "sblocca comunque" (con un avviso gentile), per non creare blocchi frustranti.

### Esercizio di tracciamento (scelta dell'assistente)

Si legge dal **cubo fisico**: il sito mostra la mescolata, l'utente la esegue sul suo cubo (orientamento dichiarato) e scrive la sequenza di lettere. Prima della verifica, il sito mostra lo sviluppo piatto (6 facce) atteso, per un controllo "il tuo cubo è così?". In questo modo un errore di mescolata non viene confuso con un errore di tracciamento. In alternativa, da telefono o senza cubo a portata di mano, si può tracciare dallo sviluppo piatto virtuale.

## 7. Approcci considerati

- **A. Sito web statico gratuito (PWA su GitHub Pages)** con cubo virtuale, esercizi auto-correttivi e diario. **Scelto dall'utente.** Perché: gli esercizi che si correggono da soli (tracciamento, memoria) sono il cuore del metodo e solo un sito li permette, gratis e offline.
- B. Note in Obsidian + plugin di schede: semplice, ma niente cubo virtuale e niente correzione automatica del tracciamento. Scartato.
- C. A + esportazione verso Obsidian: rimandato a dopo, se servirà.

## 8. Decisioni prese con l'utente

- Approccio A.
- Metodo Old Pochmann, schema Speffz (proposti dall'assistente, accettati dall'utente).
- Cubo fisico come strumento principale. Il sito guida e corregge.
- Ritmo libero: nessuna scadenza, sblocco sequenziale.
- Esercizi di memoria inclusi.
- Ripasso lettere in palestra e dizionario completo delle coppie.
- Palestra senza contatori né serie di giorni: si propongono prima i punti deboli.

## 9. Lasciato a chi costruisce

- Tecnologie (framework o JS puro; libreria del cubo virtuale come `cubing.js`/twisty-player oppure motore proprio). Serve un modello dello stato del cubo per generare mescolate e verificare il tracciamento.
- Generatore di mescolate (casuali, con mosse; non serve uno stato casuale certificato WCA).
- Algoritmi precisi del metodo a strati da mostrare (una versione standard per principianti) e algoritmo di parità.
- Buffer standard OP: spigolo UR (B), angolo ULB (A); orientamento del cubo: bianco sopra e verde davanti (oppure giallo sopra, standard Speffz), da dichiarare chiaramente nella lezione.
- Grafica, layout e struttura del dizionario di parole suggerito.
