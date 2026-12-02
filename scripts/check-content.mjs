// Prüft alle Lektionsdateien auf typische Fehler (fehlende Verweise, ungültige Lösungen …).
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/content/', import.meta.url);
const TYPEN = new Set(['verwandt', 'Lehnwort', 'Fremdwort']);
let fehler = 0;
const melde = (datei, text) => { fehler++; console.error(`✗ ${datei}: ${text}`); };

for (const datei of readdirSync(dir).filter((f) => /^lektion\d+\.json$/.test(f))) {
  const l = JSON.parse(readFileSync(new URL(datei, dir), 'utf8'));
  const ids = new Set();
  for (const v of l.vokabeln) {
    if (ids.has(v.id)) melde(datei, `doppelte Vokabel-ID ${v.id}`);
    ids.add(v.id);
    if (!v.bedeutung?.length) melde(datei, `${v.id}: keine Bedeutung`);
    if (!v.betonung) melde(datei, `${v.id}: keine Betonung`);
    for (const b of [...v.deutsch, ...v.englisch]) if (!TYPEN.has(b.typ)) melde(datei, `${v.id}: ungültiger Bezugstyp „${b.typ}“`);
  }
  for (const [form, id] of Object.entries(l.lesetext.formen)) if (!ids.has(id)) melde(datei, `Lesetext-Form „${form}“ verweist auf unbekannte Vokabel ${id}`);
  const uebungen = [...l.grammatikuebungen, ...l.lesetext.fragen];
  uebungen.forEach((u, i) => {
    if (u.typ === 'mc' && !(u.loesung >= 0 && u.loesung < u.optionen.length)) melde(datei, `Übung ${i}: Lösungsindex außerhalb`);
    if (u.typ === 'mc' && new Set(u.optionen).size !== u.optionen.length) melde(datei, `Übung ${i}: doppelte Optionen`);
    if (u.typ === 'eingabe' && !u.loesungen?.length) melde(datei, `Übung ${i}: keine Lösung`);
  });
  if (l.lesetext.absaetze.length !== l.lesetext.uebersetzung.length) melde(datei, 'Anzahl Absätze ≠ Anzahl Übersetzungen');
  console.log(`${datei}: ${l.vokabeln.length} Vokabeln, ${uebungen.length} feste Übungen geprüft`);
}
if (fehler) { console.error(`${fehler} Fehler gefunden`); process.exit(1); }
console.log('Alles in Ordnung.');
