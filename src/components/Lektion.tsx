import { useMemo, useState } from 'react';
import type { Abschnitt, Lektion as LektionT } from '../types';
import { useFortschritt } from '../lib/fortschritt';
import { Text } from '../lib/format';
import { abschlusstest, vokabeltraining } from '../lib/uebungen';
import { Ablauf } from './uebungen/Ablauf';
import { VokabelSchritt } from './VokabelSchritt';
import { Lesetext } from './Lesetext';

export const SCHRITTE = [
  { id: 'einstieg', titel: 'Einstieg', info: 'Geschichte & Hintergrund' },
  { id: 'vokabeln', titel: 'Vokabeln', info: 'mit Bezügen zu Deutsch & Englisch' },
  { id: 'vokabeltraining', titel: 'Vokabeltraining', info: 'Zuordnen, Auswählen, Eintippen' },
  { id: 'grammatik', titel: 'Grammatik', info: 'Erklärungen & Tabellen' },
  { id: 'grammatiktraining', titel: 'Grammatiktraining', info: 'Formen bilden, Sätze verstehen' },
  { id: 'lesetext', titel: 'Lesetext', info: 'Latein im Zusammenhang' },
  { id: 'test', titel: 'Abschlusstest', info: 'ab 80 % bestanden' },
] as const;

type SchrittId = (typeof SCHRITTE)[number]['id'];

export function Lektion({ l, zurueck }: { l: LektionT; zurueck: () => void }) {
  const { f, schrittFertig, testErgebnis, kartenAufnehmen } = useFortschritt();
  const erledigt = f.lektionen[l.id]?.schritte ?? [];
  const erster = SCHRITTE.find((s) => !erledigt.includes(s.id))?.id ?? 'einstieg';
  const [schritt, setSchritt] = useState<SchrittId>(erster);
  const [runde, setRunde] = useState(0);

  const freigeschaltet = (id: SchrittId) => {
    const i = SCHRITTE.findIndex((s) => s.id === id);
    return i === 0 || erledigt.includes(SCHRITTE[i - 1].id) || erledigt.includes(id);
  };

  const abschliessen = (id: SchrittId) => {
    schrittFertig(l.id, id);
    const i = SCHRITTE.findIndex((s) => s.id === id);
    const naechster = SCHRITTE[i + 1];
    if (naechster) setSchritt(naechster.id);
    setRunde((r) => r + 1);
    document.querySelector('.inhalt')?.scrollTo(0, 0);
  };

  const wechseln = (id: SchrittId) => {
    setSchritt(id);
    setRunde((r) => r + 1);
    document.querySelector('.inhalt')?.scrollTo(0, 0);
  };

  const training = useMemo(() => vokabeltraining(l), [l, runde]);
  const test = useMemo(() => abschlusstest(l), [l, runde]);

  return (
    <div className="lektion">
      <aside className="schritte">
        <button className="zurueck" onClick={zurueck}>← Kursübersicht</button>
        <div className="lektion-nr">Lektion {l.nummer}</div>
        <h2 className="lektion-titel">{l.titel}</h2>
        <ol>
          {SCHRITTE.map((s, i) => {
            const offen = freigeschaltet(s.id);
            return (
              <li key={s.id}>
                <button className={`schritt ${schritt === s.id ? 'aktiv' : ''} ${erledigt.includes(s.id) ? 'erledigt' : ''}`} disabled={!offen} onClick={() => wechseln(s.id)}>
                  <span className="schritt-nr">{erledigt.includes(s.id) ? '✓' : i + 1}</span>
                  <span>
                    <span className="schritt-titel">{s.titel}</span>
                    <span className="schritt-info">{s.info}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {f.lektionen[l.id]?.testBest !== undefined && (
          <div className="bestwert">Bestes Testergebnis: {Math.round((f.lektionen[l.id].testBest ?? 0) * 100)} %</div>
        )}
      </aside>

      <main className="inhalt">
        <div className="inhalt-innen">
          {schritt === 'einstieg' && (
            <article className="lesetext-artikel">
              <p className="ueberzeile">Einstieg</p>
              <h1>{l.einstieg.titel}</h1>
              {l.einstieg.abschnitte.map((a) => <AbschnittAnzeige key={a.ueberschrift} a={a} />)}
              {l.einstieg.merkkasten && (
                <div className="merkkasten warnung-kasten">
                  <h4>{l.einstieg.merkkasten.titel}</h4>
                  <Text text={l.einstieg.merkkasten.text} />
                </div>
              )}
              <div className="knopf-reihe"><button className="knopf primaer" onClick={() => abschliessen('einstieg')}>Weiter zu den Vokabeln →</button></div>
            </article>
          )}

          {schritt === 'vokabeln' && (
            <VokabelSchritt
              vokabeln={l.vokabeln}
              onFertig={() => {
                kartenAufnehmen(l.vokabeln.map((v) => v.id));
                abschliessen('vokabeln');
              }}
            />
          )}

          {schritt === 'vokabeltraining' && (
            <>
              <p className="ueberzeile">Vokabeltraining</p>
              <h1>Wörter festigen</h1>
              <p className="einleitung">Falsch beantwortete Aufgaben kommen am Ende noch einmal. Tipp: Bei Auswahlaufgaben kannst du die Zifferntasten benutzen.</p>
              <Ablauf key={`vt-${runde}`} uebungen={training} modus="training" onFertig={() => abschliessen('vokabeltraining')} onNeustart={() => setRunde((r) => r + 1)} weiterText="Weiter zur Grammatik →" />
            </>
          )}

          {schritt === 'grammatik' && (
            <article className="lesetext-artikel">
              <p className="ueberzeile">Grammatik</p>
              <h1>{l.grammatik.titel}</h1>
              {l.grammatik.abschnitte.map((a) => <AbschnittAnzeige key={a.ueberschrift} a={a} endungen />)}
              <div className="knopf-reihe"><button className="knopf primaer" onClick={() => abschliessen('grammatik')}>Weiter zum Grammatiktraining →</button></div>
            </article>
          )}

          {schritt === 'grammatiktraining' && (
            <>
              <p className="ueberzeile">Grammatiktraining</p>
              <h1>Formen und Sätze</h1>
              <p className="einleitung">Längenzeichen (ā, ē …) musst du beim Eintippen nicht schreiben.</p>
              <Ablauf key={`gt-${runde}`} uebungen={l.grammatikuebungen} modus="training" onFertig={() => abschliessen('grammatiktraining')} onNeustart={() => setRunde((r) => r + 1)} weiterText="Weiter zum Lesetext →" />
            </>
          )}

          {schritt === 'lesetext' && <Lesetext key={`lt-${runde}`} l={l} onFertig={() => abschliessen('lesetext')} />}

          {schritt === 'test' && (
            <>
              <p className="ueberzeile">Abschlusstest</p>
              <h1>Lektion {l.nummer} – Test</h1>
              <p className="einleitung">Ohne Wiederholung falscher Aufgaben. Bestanden ab {Math.round(l.test.bestehenAb * 100)} %.</p>
              <Ablauf
                key={`t-${runde}`}
                uebungen={test}
                modus="test"
                bestehenAb={l.test.bestehenAb}
                onNeustart={() => setRunde((r) => r + 1)}
                weiterText="Zur Kursübersicht"
                onFertig={(e) => {
                  const anteil = e.richtig / e.gesamt;
                  testErgebnis(l.id, anteil);
                  if (anteil >= l.test.bestehenAb) {
                    schrittFertig(l.id, 'test');
                    zurueck();
                  } else setRunde((r) => r + 1);
                }}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

/** Ein Textabschnitt mit optionalen Tabellen und Beispielsätzen. In Grammatiktabellen werden Endungen hervorgehoben. */
function AbschnittAnzeige({ a, endungen = false }: { a: Abschnitt; endungen?: boolean }) {
  return (
    <section>
      <h3>{a.ueberschrift}</h3>
      <Text text={a.text} />
      {a.tabellen?.map((t, i) => (
        <div className="tabelle-rahmen" key={i}>
          <table className={`tabelle ${endungen ? '' : 'sachtabelle'}`}>
            {t.titel && <caption>{t.titel}</caption>}
            <thead><tr>{t.kopf.map((k, j) => <th key={j}>{k}</th>)}</tr></thead>
            <tbody>
              {t.zeilen.map((z, j) => (
                <tr key={j}>
                  {z.map((c, k) => (k === 0 ? <th key={k}>{c}</th> : <td key={k} className={endungen ? 'la' : ''}>{endungen ? endungHervorheben(c) : c}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {a.beispiele && (
        <ul className="beispiele">
          {a.beispiele.map((b) => <li key={b.la}><span className="la">{b.la}</span><span className="de">{b.de}</span></li>)}
        </ul>
      )}
    </section>
  );
}

/** Zeigt den Teil nach dem Bindestrich (die Endung) hervorgehoben an. */
function endungHervorheben(zelle: string) {
  const i = zelle.lastIndexOf('-');
  if (i < 0) return zelle;
  return <>{zelle.slice(0, i)}<strong className="endung">{zelle.slice(i + 1)}</strong></>;
}
