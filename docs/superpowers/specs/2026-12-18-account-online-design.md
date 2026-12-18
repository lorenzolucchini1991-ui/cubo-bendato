# Account online — progetto breve

**Perché:** l'utente usa Brave, che cancella i dati dei siti alla chiusura. Vuole entrare con un account e ritrovare progressi e punto di lettura, senza gestire file.

**Approcci considerati**
- Firebase (Google), Auth email/password + Firestore, chiamati via REST: gratuito, non va in pausa, raggiungibile e provabile da qui. **Scelto** (l'utente ha chiesto la via più pratica ed economica).
- Supabase: simile, ma il progetto gratuito va in pausa dopo una settimana senza uso.
- Accesso con Google: un clic, ma Brave cancella anche la sessione Google; email/password con il gestore password di Brave è più comodo.

**Cosa vede l'utente**
- Nella pagina iniziale una scheda "Il tuo account": email, password, "Entra" e "Crea account". Una volta dentro: "Sei dentro come …", "Esci".
- Entrando, i progressi del cloud sostituiscono quelli del browser (se il cloud è vuoto, si caricano quelli del browser).
- Ogni progresso si salva da solo nel cloud (pochi secondi dopo), con "✓ Salvato online". Con l'account attivo la barra "salva nel file" non compare.
- Il salvataggio su file resta, come riserva.

**Regole**
- Un documento per utente: `progressi/{uid}` con i progressi, la prova guidata in corso e l'ora.
- Regole di sicurezza di Firestore: ognuno legge e scrive solo il proprio documento.
- Nessuna libreria esterna: solo `fetch` verso le API REST di Firebase; il sito resta senza build.
- Se la rete manca, il sito funziona come prima e riprova a salvare più tardi.

**Lasciato al costruttore:** testi degli errori in italiano semplice, rinnovo del token, dettagli della scheda.
