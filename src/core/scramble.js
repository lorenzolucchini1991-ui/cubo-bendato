// Mescolate casuali di mosse (stile gara, non stato casuale certificato).
const FACES = ['U', 'D', 'R', 'L', 'F', 'B'];
const OPP = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };
const SUFFIX = ['', "'", '2'];

export function randomScramble(length = 20, rng = Math.random) {
  const moves = [];
  while (moves.length < length) {
    const f = FACES[Math.floor(rng() * 6)];
    const prev = moves[moves.length - 1]?.[0];
    const prev2 = moves[moves.length - 2]?.[0];
    if (f === prev) continue;
    if (f === prev2 && OPP[f] === prev) continue;
    moves.push(f + SUFFIX[Math.floor(rng() * 3)]);
  }
  return moves.join(' ');
}
