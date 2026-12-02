import { useState } from 'react';
import type { Lektion } from '../types';
import { ohneZeichen } from '../lib/text';
import { Ablauf } from './uebungen/Ablauf';
import { alleVokabeln } from '../content/kurs';

/** Alle Vokabeln aller Lektionen: Lesetexte dürfen auf früher gelernte Wörter verweisen. */
const VOKABELN = new Map(alleVokabeln().map((v) => [v.id, v]));

function Wort({ wort, l }: { wort: string; l: Lektion }) {
  const schluessel = ohneZeichen(wort).toLowerCase();
  const lemmaId = l.lesetext.formen[schluessel];
  const v = lemmaId ? VOKABELN.get(lemmaId) : undefined;
  if (v) {
    return (
      <span className="wort bekannt" tabIndex={0}>
        {wort}
        <span className="tooltip"><strong className="la">{v.lemma}</strong> · {v.bedeutung.slice(0, 2).join(', ')}</span>
      </span>
    );
  }
  const glosse = l.lesetext.glossen[schluessel];
  if (glosse) {
    return (
      <span className="wort glosse" tabIndex={0}>
        {wort}
        <span className="tooltip">{glosse}</span>
      </span>
    );
  }
  return <>{wort}</>;
}

function Woerter({ text, l }: { text: string; l: Lektion }) {
  const teile = text.split(/([A-Za-zĀĒĪŌŪāēīōū]+)/);
  return <>{teile.map((t, i) => (i % 2 === 1 ? <Wort key={i} wort={t} l={l} /> : t))}</>;
}

export function Lesetext({ l, onFertig }: { l: Lektion; onFertig: () => void }) {
  const [uebersetzung, setUebersetzung] = useState(false);
  const [fragen, setFragen] = useState(false);
  const t = l.lesetext;
  return (
    <div>
      <p className="ueberzeile">Lesetext</p>
      <h1 className="la"><Woerter text={t.titel} l={l} /></h1>
      <p className="einleitung">{t.einleitung}</p>
      <div className="lesetext">
        {t.absaetze.map((a, i) => (
          <div key={i} className="lesetext-absatz">
            <p className="la"><Woerter text={a} l={l} /></p>
            {uebersetzung && <p className="uebersetzung">{t.uebersetzung[i]}</p>}
          </div>
        ))}
      </div>
      <div className="knopf-reihe">
        <button className="knopf" onClick={() => setUebersetzung((u) => !u)}>{uebersetzung ? 'Übersetzung ausblenden' : 'Übersetzung zeigen'}</button>
        {!fragen && <button className="knopf primaer" onClick={() => setFragen(true)}>Verständnisfragen →</button>}
      </div>
      {fragen && (
        <div className="fragen-block">
          <h3>Hast du alles verstanden?</h3>
          <Ablauf uebungen={t.fragen} modus="training" onFertig={onFertig} weiterText="Weiter zum Abschlusstest →" />
        </div>
      )}
    </div>
  );
}
