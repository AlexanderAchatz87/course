import { useEffect, useState } from 'react';
import type { Vokabel } from '../types';
import { BezugLegende, VokabelKopf, VokabelRueckseite } from './VokabelDetails';

export function VokabelSchritt({ vokabeln, onFertig }: { vokabeln: Vokabel[]; onFertig: () => void }) {
  const [modus, setModus] = useState<'karten' | 'liste'>('karten');
  const [i, setI] = useState(0);
  const [offen, setOffen] = useState(false);
  const [gesehen, setGesehen] = useState<Set<number>>(new Set([0]));
  const v = vokabeln[i];

  const gehe = (n: number) => {
    const ziel = Math.max(0, Math.min(vokabeln.length - 1, n));
    setI(ziel);
    setOffen(false);
    setGesehen((g) => new Set(g).add(ziel));
  };

  useEffect(() => {
    if (modus !== 'karten') return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') gehe(i + 1);
      else if (e.key === 'ArrowLeft') gehe(i - 1);
      else if (e.key === ' ') { e.preventDefault(); setOffen((o) => !o); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const alleGesehen = gesehen.size === vokabeln.length;

  return (
    <div>
      <p className="ueberzeile">Vokabeln</p>
      <h1>{vokabeln.length} neue Wörter</h1>
      <p className="einleitung">
        Präge dir zuerst das lateinische Wort ein und überlege, welche deutschen oder englischen Wörter dir einfallen. Dann deckst du die Karte auf.
      </p>
      <BezugLegende />
      <div className="umschalter">
        <button className={modus === 'karten' ? 'aktiv' : ''} onClick={() => setModus('karten')}>Lernkarten</button>
        <button className={modus === 'liste' ? 'aktiv' : ''} onClick={() => setModus('liste')}>Übersicht</button>
      </div>

      {modus === 'karten' ? (
        <>
          <div className={`lernkarte ${offen ? 'offen' : ''}`}>
            <div className="karten-zaehler">{i + 1} / {vokabeln.length}</div>
            <VokabelKopf v={v} />
            {offen ? (
              <VokabelRueckseite v={v} />
            ) : (
              <button className="knopf aufdecken" onClick={() => setOffen(true)}>Aufdecken <span className="kbd">Leertaste</span></button>
            )}
          </div>
          <div className="karten-navigation">
            <button className="knopf" onClick={() => gehe(i - 1)} disabled={i === 0}>← Zurück</button>
            <div className="punkte">{vokabeln.map((_, j) => <span key={j} className={`punkt ${j === i ? 'aktiv' : gesehen.has(j) ? 'gesehen' : ''}`} />)}</div>
            <button className="knopf" onClick={() => gehe(i + 1)} disabled={i === vokabeln.length - 1}>Weiter →</button>
          </div>
        </>
      ) : (
        <div className="vokabel-liste">
          {vokabeln.map((v) => (
            <div className="vokabel-eintrag" key={v.id}>
              <VokabelKopf v={v} />
              <VokabelRueckseite v={v} />
            </div>
          ))}
        </div>
      )}

      <div className="knopf-reihe">
        {!alleGesehen && modus === 'karten' && <span className="hinweis-text">Noch {vokabeln.length - gesehen.size} Karten offen</span>}
        <button className="knopf primaer" onClick={onFertig} disabled={!alleGesehen && modus === 'karten'}>
          In die Wiederholung aufnehmen & weiter →
        </button>
      </div>
    </div>
  );
}
