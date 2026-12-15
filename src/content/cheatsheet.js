// Promemoria: tutto quello che serve ricordare, in una pagina sola.
import { LESSONS } from './lessons.js';
import { T_PERM, Y_PERM, PARITY_ALG } from '../core/op.js';

const layerAlgs = LESSONS[0].sections.filter((s) => s.alg).map((s) => ({ name: s.title, alg: s.alg, start: 'case' }));

export const CHEATSHEET = [
  {
    title: 'Come tenere il cubo',
    widget: 'orientations',
    items: [
      'Metodo a strati (lezione 1): giallo sopra, bianco sotto. La faccia bianca è già fatta e resta sotto; lavori sull\'ultimo strato, quello giallo.',
      'Metodo bendato (dalla lezione 2 in poi): bianco sopra, verde davanti. Quindi rosso a destra, arancione a sinistra, blu dietro, giallo sotto.',
      'Nel bendato non girare mai il cubo: le lettere sono legate a questa posizione. Se lo giri, cambiano tutte.',
    ],
  },
  {
    title: 'Le mosse',
    items: [
      'R destra · L sinistra · U sopra · D sotto · F davanti · B dietro.',
      'Lettera sola: un quarto di giro in senso orario, come se guardassi quella faccia di fronte.',
      'Con l\'apostrofo (R\'): un quarto di giro in senso antiorario.',
      'Con il 2 (R2): mezzo giro; il verso non conta.',
      'Minuscola (l, d): giri due strati insieme, la faccia più lo strato di mezzo, nello stesso verso della maiuscola.',
      'Esempio: R fa salire verso l\'alto la colonna destra davanti; L fa scendere la colonna sinistra davanti.',
    ],
  },
  {
    title: 'Algoritmi del metodo bendato',
    algs: [
      { name: 'T-perm (spigoli)', alg: T_PERM, note: 'Scambia lo spigolo sopra a destra (B) con quello sopra a sinistra (D).', start: 'solved' },
      { name: 'Y-perm (angoli)', alg: Y_PERM, note: 'Scambia l\'angolo sopra dietro a sinistra (A) con quello sopra davanti a destra (C).', start: 'solved' },
      { name: 'Parità', alg: PARITY_ALG, note: 'Solo se gli spigoli hanno un numero dispari di lettere: si fa dopo gli spigoli e prima degli angoli.', start: 'solved' },
    ],
  },
  {
    title: 'Buffer e scambio',
    items: [
      'Spigoli: il buffer è lo spigolo sopra a destra (lettera B). Lo scambi con la posizione D (sopra a sinistra) usando la T-perm.',
      'Angoli: il buffer è l\'angolo sopra dietro a sinistra (lettera A). Lo scambi con la posizione C (sopra davanti a destra) usando la Y-perm.',
      'Per ogni lettera: preparazione · algoritmo · preparazione al contrario. La preparazione porta il pezzo nel punto di scambio senza toccare il buffer.',
      'Se nel buffer torna il suo stesso pezzo ma restano pezzi da sistemare, scegli un pezzo non risolto e continua da lì (spezzare il ciclo).',
    ],
  },
  { title: 'Le lettere degli spigoli', widget: 'letterMap:edges', items: ['Su ogni faccia: sopra, destra, sotto, sinistra.', 'Facce in ordine: bianca A–D, arancione E–H, verde I–L, rossa M–P, blu Q–T, gialla U–X.'] },
  { title: 'Le lettere degli angoli', widget: 'letterMap:corners', items: ['Su ogni faccia: si parte dall\'angolo in alto a sinistra e si gira in senso orario.', 'Stesso ordine delle facce degli spigoli.'] },
  {
    title: 'La procedura bendato',
    items: ['1. Mescola.', '2. Traccia gli spigoli e crea le parole.', '3. Traccia gli angoli.', '4. Ripassa la storia una volta.', '5. Benda.', '6. Spigoli, poi la parità se serve, poi gli angoli.', '7. Togli la benda!'],
  },
  { title: 'Algoritmi del metodo a strati (giallo sopra)', algs: layerAlgs },
];
