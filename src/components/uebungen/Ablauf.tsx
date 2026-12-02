import { useEffect, useRef, useState } from 'react';
import type { Uebung } from '../../types';
import { useFortschritt } from '../../lib/fortschritt';
import { optionenMischen } from '../../lib/uebungen';
import { MC, Eingabe, Zuordnen, type Antwort } from './Uebungen';

interface Eintrag { u: Uebung; key: number; wiederholung: boolean }

export interface Ergebnis { richtig: number; gesamt: number }

interface Props {
  uebungen: Uebung[];
  modus: 'training' | 'test';
  bestehenAb?: number;
  onFertig: (e: Ergebnis) => void;
  onNeustart?: () => void;
  weiterText?: string;
}

export function Ablauf({ uebungen, modus, bestehenAb, onFertig, onNeustart, weiterText = 'Weiter' }: Props) {
  const { xpDazu } = useFortschritt();
  const [queue, setQueue] = useState<Eintrag[]>(() => uebungen.map((u, i) => ({ u: optionenMischen(u), key: i, wiederholung: false })));
  const [pos, setPos] = useState(0);
  const [antwort, setAntwort] = useState<Antwort | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [fertig, setFertig] = useState(false);
  const antwortZeit = useRef(0);
  const aktuell = queue[pos];

  const beantworten = (a: Antwort) => {
    antwortZeit.current = performance.now();
    setAntwort(a);
    if (a.ok) {
      if (!aktuell.wiederholung) setRichtig((r) => r + 1);
      xpDazu(1);
    } else if (modus === 'training' && !aktuell.wiederholung) {
      setQueue((q) => [...q, { u: optionenMischen(aktuell.u), key: q.length + 10000, wiederholung: true }]);
    }
  };

  const weiter = () => {
    setAntwort(null);
    if (pos + 1 >= queue.length) setFertig(true);
    else setPos(pos + 1);
  };

  useEffect(() => {
    if (!antwort) return;
    // Dasselbe Enter, mit dem eine Eingabe geprüft wurde, darf nicht gleich weiterblättern.
    const h = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.timeStamp <= antwortZeit.current) return;
      e.preventDefault();
      weiter();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  if (fertig) {
    const anteil = richtig / uebungen.length;
    const bestanden = bestehenAb === undefined || anteil >= bestehenAb;
    return (
      <div className="ergebnis">
        <div className={`ergebnis-zahl ${bestanden ? 'gut' : 'schlecht'}`}>{Math.round(anteil * 100)} %</div>
        <p>{richtig} von {uebungen.length} Aufgaben beim ersten Versuch richtig.</p>
        {bestehenAb !== undefined && (
          <p className={bestanden ? 'gut' : 'schlecht'}>
            {bestanden ? 'Bestanden – Glückwunsch! Bene fēcistī!' : `Nicht bestanden – nötig sind ${Math.round(bestehenAb * 100)} %. Wiederhole die Vokabeln und versuche es noch einmal.`}
          </p>
        )}
        <div className="knopf-reihe">
          {bestanden && onNeustart && <button className="knopf" onClick={onNeustart}>Noch einmal üben</button>}
          <button className="knopf primaer" onClick={() => onFertig({ richtig, gesamt: uebungen.length })}>{bestanden ? weiterText : 'Neuer Versuch'}</button>
        </div>
      </div>
    );
  }

  const u = aktuell.u;
  const fortschritt = (pos / queue.length) * 100;

  return (
    <div className="ablauf">
      <div className="balken"><div className="balken-fuellung" style={{ width: `${fortschritt}%` }} /></div>
      <div className="ablauf-info">
        Aufgabe {Math.min(pos + 1, queue.length)} von {queue.length}
        {aktuell.wiederholung && <span className="marke">Wiederholung</span>}
      </div>
      <div className="aufgabe" key={aktuell.key}>
        <div className="frage">{u.frage}</div>
        {u.zusatz && <div className="zusatz la">{u.zusatz}</div>}
        {u.typ === 'mc' && <MC u={u} onAntwort={beantworten} gesperrt={!!antwort} />}
        {u.typ === 'eingabe' && <Eingabe u={u} onAntwort={beantworten} gesperrt={!!antwort} />}
        {u.typ === 'zuordnen' && <Zuordnen u={u} onAntwort={beantworten} />}
      </div>
      {antwort && (
        <div className={`rueckmeldung ${antwort.ok ? 'gut' : 'schlecht'}`}>
          <div>
            <strong>{antwort.ok ? 'Richtig!' : 'Leider falsch.'}</strong> {antwort.meldung}
            {u.erklaerung && <div className="erklaerung">{u.erklaerung}</div>}
            {!antwort.ok && modus === 'training' && !aktuell.wiederholung && <div className="erklaerung">Diese Aufgabe kommt am Ende noch einmal.</div>}
          </div>
          <button className="knopf primaer" onClick={weiter}>Weiter ↵</button>
        </div>
      )}
    </div>
  );
}
