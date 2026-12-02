/** Entfernt Längen- und Betonungszeichen, damit ā = a gilt (Umlaute bleiben erhalten). */
export function ohneZeichen(s: string): string {
  return s.normalize('NFD').replace(/[́̄̆]/g, '').normalize('NFC');
}

const FUELLWOERTER = /^(der|die|das|den|dem|ein|eine|einen|einer|er|es|sie|er\/sie\/es|sich|to|the|a|an)\s+/;

export function normalisieren(s: string): string {
  let t = ohneZeichen(s).toLowerCase().replace(/ß/g, 'ss');
  t = t.replace(/\([^)]*\)/g, ' ');
  t = t.replace(/[.,;:!?„“"'«»_]/g, ' ').replace(/\s+/g, ' ').trim();
  let vorher = '';
  while (vorher !== t) {
    vorher = t;
    t = t.replace(FUELLWOERTER, '');
  }
  return t.replace(/\bsich\b/g, '').replace(/\s+/g, ' ').trim();
}

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

export type Pruefung = { status: 'richtig' | 'fast' | 'falsch'; treffer?: string };

/** Prüft eine Eingabe gegen alle erlaubten Lösungen. Mehrere Antworten (durch Komma getrennt) sind erlaubt. */
/** tolerant = kleine Tippfehler gelten als „fast richtig“. Für lateinische Formen aus, denn dort zählt jede Endung. */
export function pruefen(eingabe: string, loesungen: string[], tolerant = true): Pruefung {
  const teile = eingabe.split(/[,;/]| und /).map(normalisieren).filter(Boolean);
  if (teile.length === 0) return { status: 'falsch' };
  let bestes: Pruefung = { status: 'falsch' };
  for (const l of loesungen) {
    const ziel = normalisieren(l);
    for (const t of teile) {
      if (t === ziel) return { status: 'richtig', treffer: l };
      const toleranz = !tolerant ? 0 : ziel.length >= 8 ? 2 : ziel.length >= 4 ? 1 : 0;
      if (toleranz > 0 && levenshtein(t, ziel) <= toleranz) bestes = { status: 'fast', treffer: l };
    }
  }
  return bestes;
}

export function mischen<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function heute(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
