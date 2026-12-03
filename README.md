# Lingua Latina

Ein Lateinkurs für Erwachsene im Selbststudium – mit Fokus auf Vokabeln, die Spuren im Deutschen und Englischen hinterlassen haben.
Desktop-Programm auf Basis von Electron, React und TypeScript.

## Starten (macOS)

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```bash
npm install
npm run dev
```

`npm run dev` öffnet das Programmfenster und lädt Änderungen am Code sofort neu.

Weitere Befehle:

| Befehl | Zweck |
|---|---|
| `npm run web` | Oberfläche ohne Electron im Browser öffnen (http://localhost:5173) |
| `npm run check-content` | Lektionsdateien auf Fehler prüfen |
| `npm run build` | Typprüfung und Produktions-Build |
| `npm run dist:mac` | Installationsdatei (`.dmg`) im Ordner `release` bauen |

## Als Mac-App installieren (Start per Doppelklick)

Einmalig im Projektordner ausführen:

```bash
npm run dist:mac
```

Danach liegt im Ordner `release` eine Datei `Lingua Latina-….dmg`. Doppelklick darauf öffnen und
**Lingua Latina** in den Ordner **Programme** ziehen. Ab dann startet der Kurs wie jede andere App
(Launchpad, Spotlight oder Dock). Nach einem Kurs-Update diese Schritte wiederholen; der Lernfortschritt bleibt erhalten.

Der Lernfortschritt liegt in `~/Library/Application Support/Lingua Latina/fortschritt.json`.

## Web-Version (GitHub Pages)

Bei jedem Push auf `main` baut GitHub die Web-Version und veröffentlicht sie unter
https://alexanderachatz87.github.io/course/ (Workflow `.github/workflows/pages.yml`).
Einmalig nötig: im Repository unter **Settings → Pages → Source** „GitHub Actions“ auswählen.
In der Web-Version speichert der Browser den Lernfortschritt (pro Gerät und Browser).

## Aufbau

```
electron/            Hauptprozess (Fenster, Speichern des Fortschritts)
src/content/         Kursinhalte
  kurs.ts            Kursplan: 4 Stufen, 40 Lektionen
  lektionNN.json     je Lektion: Vokabeln, Geschichte, Grammatik, Lesetext, Übungen
src/lib/             Lernlogik: Antwortprüfung, Wiederholungsplan (SM-2), Übungsgenerator
src/components/      Oberfläche
scripts/             Entwicklungsserver, Inhaltsprüfung
```

## Eine Lektion

1. **Einstieg** – geschichtlicher Hintergrund
2. **Vokabeln** – Lernkarten mit Bezügen zu Deutsch und Englisch
3. **Vokabeltraining** – Zuordnen, Auswählen, Eintippen, Herkunft (automatisch aus den Vokabeldaten erzeugt)
4. **Grammatik** – Erklärungen, Tabellen, Beispiele
5. **Grammatiktraining** – Formen bilden, Sätze verstehen, falsche Freunde
6. **Lesetext** – lateinischer Text mit Hilfen beim Überfahren mit der Maus, Übersetzung, Verständnisfragen
7. **Abschlusstest** – bestanden ab 80 %

Gelernte Vokabeln wandern in die **Wiederholung** (Karteikarten mit wachsenden Abständen).
Das **Lexikon** findet die lateinische Wurzel zu deutschen und englischen Wörtern.

## Bezugsarten

- **verwandt** – gemeinsamer indogermanischer Vorfahr (*videre* – *wissen* – *wit*)
- **Lehnwort** – früh übernommen und eingedeutscht (*vinum* → *Wein*)
- **Fremdwort** – später übernommen, noch erkennbar (*aqua* → *Aquarium*)

Für Englisch werden nur *verwandt* und *Lehnwort* unterschieden.

## Neue Lektion hinzufügen

1. `src/content/lektionNN.json` nach dem Muster von Lektion 1 anlegen.
2. In `src/content/kurs.ts` importieren und in `LEKTIONEN` eintragen.
3. `npm run check-content` ausführen.
