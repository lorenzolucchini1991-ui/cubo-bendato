// Salvataggio su file: per i browser che cancellano tutto alla chiusura (per esempio Brave).
// Il file contiene i progressi, la prova guidata in corso e l'ora del salvataggio.
import { importJson } from './progress.js';

const KIND = 'cubo-bendato-salvataggio';
const ERROR = 'Questo file non è un salvataggio di Cubo Bendato: i progressi attuali non sono stati toccati.';

export function makeBackup(progress, trialRaw = null, now = new Date()) {
  return JSON.stringify({ kind: KIND, savedAt: now.toISOString(), progress: { ...progress, fileMode: true }, trial: trialRaw }, null, 2);
}

export function readBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { return { error: ERROR }; }
  // I vecchi file esportati dalle Impostazioni contengono solo i progressi.
  const isWrapped = data && data.kind === KIND;
  const { progress } = importJson(JSON.stringify(isWrapped ? data.progress : data));
  if (!progress) return { error: ERROR };
  return { error: null, progress, trial: isWrapped && typeof data.trial === 'string' ? data.trial : null, savedAt: isWrapped ? data.savedAt ?? null : null };
}

const two = (n) => String(n).padStart(2, '0');
export const backupFileName = (d = new Date()) =>
  `cubo-bendato-progressi-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.json`;

export const formatSavedAt = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${two(d.getDate())}/${two(d.getMonth() + 1)} alle ${two(d.getHours())}:${two(d.getMinutes())}`;
};
