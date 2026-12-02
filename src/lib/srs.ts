import type { Karte } from '../types';

const TAG = 24 * 60 * 60 * 1000;

export function neueKarte(jetzt = Date.now()): Karte {
  return { faellig: jetzt, intervall: 0, leichtigkeit: 2.5, wiederholungen: 0, fehler: 0 };
}

/** Bewertung: 0 = nochmal, 1 = schwer, 2 = gut, 3 = leicht (vereinfachtes SM-2-Verfahren). */
export function bewerten(k: Karte, note: 0 | 1 | 2 | 3, jetzt = Date.now()): Karte {
  let { intervall, leichtigkeit, wiederholungen, fehler } = k;
  if (note === 0) {
    return { faellig: jetzt + 10 * 60 * 1000, intervall: 0, leichtigkeit: Math.max(1.3, leichtigkeit - 0.2), wiederholungen: 0, fehler: fehler + 1 };
  }
  if (note === 1) {
    intervall = Math.max(1, intervall * 1.2);
    leichtigkeit = Math.max(1.3, leichtigkeit - 0.15);
  } else {
    if (wiederholungen === 0) intervall = 1;
    else if (wiederholungen === 1) intervall = 3;
    else intervall = intervall * leichtigkeit;
    if (note === 3) {
      intervall *= 1.3;
      leichtigkeit += 0.15;
    }
  }
  intervall = Math.round(intervall * 10) / 10;
  return { faellig: jetzt + intervall * TAG, intervall, leichtigkeit, wiederholungen: wiederholungen + 1, fehler };
}

export function vorschau(k: Karte, note: 0 | 1 | 2 | 3): string {
  if (note === 0) return '10 Min.';
  const t = bewerten(k, note).intervall;
  return t < 1.5 ? '1 Tag' : `${Math.round(t)} Tage`;
}
