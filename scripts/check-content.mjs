// Prüft alle Lektionsdateien auf typische Fehler (fehlende Verweise, ungültige Lösungen …).
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/content/', import.meta.url);
const TYPEN = new Set(['verwandt', 'Lehnwort', 'Fremdwort']);
let fehler = 0;
const melde = (datei, text) => { fehler++; console.error(`✗ ${datei}: ${text}`); };
const ohneZeichen = (s) => s.normalize('NFD').replace(/[́̄̆]/g, '').normalize('NFC').toLowerCase();

const dateien = readdirSync(dir).filter((f) => /^lektion\d+\.json$/.test(f)).sort();
const lektionen = dateien.map((datei) => ({ datei, l: JSON.parse(readFileSync(new URL(datei, dir), 'utf8')) }));

// Vokabel-IDs müssen über alle Lektionen eindeutig sein: Lesetexte und Wiederholung verweisen lektionsübergreifend darauf.
const alleIds = new Map();
for (const { datei, l } of lektionen) {
  for (const v of l.vokabeln) {
    if (alleIds.has(v.id)) melde(datei, `Vokabel-ID ${v.id} gibt es schon in ${alleIds.get(v.id)}`);
    alleIds.set(v.id, datei);
  }
}

for (const { datei, l } of lektionen) {
  for (const v of l.vokabeln) {
    if (!v.bedeutung?.length) melde(datei, `${v.id}: keine Bedeutung`);
    if (!v.betonung) melde(datei, `${v.id}: keine Betonung`);
    for (const b of [...v.deutsch, ...v.englisch]) if (!TYPEN.has(b.typ)) melde(datei, `${v.id}: ungültiger Bezugstyp „${b.typ}“`);
  }
  const t = l.lesetext;
  for (const [form, id] of Object.entries(t.formen)) if (!alleIds.has(id)) melde(datei, `Lesetext-Form „${form}“ verweist auf unbekannte Vokabel ${id}`);
  // Jedes Wort im Lesetext braucht eine Hilfe: Verweis auf eine Vokabel oder eine Glosse.
  const woerter = [t.titel, ...t.absaetze].join(' ').match(/[A-Za-zĀĒĪŌŪāēīōū]+/g) ?? [];
  const ohneHilfe = [...new Set(woerter.map(ohneZeichen))].filter((w) => !t.formen[w] && !t.glossen[w]);
  if (ohneHilfe.length) melde(datei, `Wörter im Lesetext ohne Hilfe: ${ohneHilfe.join(', ')}`);
  if (t.absaetze.length !== t.uebersetzung.length) melde(datei, 'Anzahl Absätze ≠ Anzahl Übersetzungen');

  const uebungen = [...l.grammatikuebungen, ...t.fragen];
  uebungen.forEach((u, i) => {
    if (u.typ === 'mc' && !(u.loesung >= 0 && u.loesung < u.optionen.length)) melde(datei, `Übung ${i}: Lösungsindex außerhalb`);
    if (u.typ === 'mc' && new Set(u.optionen).size !== u.optionen.length) melde(datei, `Übung ${i}: doppelte Optionen`);
    if (u.typ === 'eingabe' && !u.loesungen?.length) melde(datei, `Übung ${i}: keine Lösung`);
  });
  for (const k of ['grammatik', 'uebersetzung', 'falscherFreund']) {
    if (!l.grammatikuebungen.some((u) => u.kategorie === k)) melde(datei, `keine Übung der Kategorie ${k} (für den Abschlusstest nötig)`);
  }
  console.log(`${datei}: ${l.vokabeln.length} Vokabeln, ${uebungen.length} feste Übungen geprüft`);
}
console.log(`Gesamt: ${alleIds.size} Vokabeln in ${lektionen.length} Lektionen`);
if (fehler) { console.error(`${fehler} Fehler gefunden`); process.exit(1); }
console.log('Alles in Ordnung.');
