// Ripetizione "prima i punti deboli": nessun conteggio di cose da fare, solo pesi.
const DAY = 86_400_000;

export function record(stats, id, correct, now) {
  const prev = stats[id] ?? { seen: 0, wrong: 0, lastSeen: now };
  return { ...stats, [id]: { seen: prev.seen + 1, wrong: prev.wrong + (correct ? 0 : 1), lastSeen: now } };
}

export function weight(entry, now) {
  if (!entry || !entry.seen) return 2;
  const ageBonus = Math.min(2, (now - entry.lastSeen) / DAY / 3);
  return 1 + 3 * (entry.wrong / entry.seen) + ageBonus;
}

export function pickNext(stats, ids, now, rng = Math.random) {
  const w = ids.map((id) => weight(stats[id], now));
  let r = rng() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) if ((r -= w[i]) < 0) return ids[i];
  return ids[ids.length - 1];
}
