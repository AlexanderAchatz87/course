import { useEffect, useState } from 'react';
import { LEKTIONEN, alleVokabeln } from './content/kurs';
import { useFortschritt } from './lib/fortschritt';
import { Start } from './components/Start';
import { Lektion } from './components/Lektion';
import { Wiederholen } from './components/Wiederholen';
import { Lexikon } from './components/Lexikon';

type Ansicht = { name: 'start' } | { name: 'lektion'; nummer: number } | { name: 'wiederholen' } | { name: 'lexikon' };

export function App() {
  const { f } = useFortschritt();
  const [ansicht, setAnsicht] = useState<Ansicht>({ name: 'start' });
  const [jetzt, setJetzt] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setJetzt(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const ids = new Set(alleVokabeln().map((v) => v.id));
  const faellig = Object.entries(f.karten).filter(([id, k]) => ids.has(id) && k.faellig <= jetzt).length;

  return (
    <div className="app">
      <nav className="leiste">
        <button className="marke-logo" onClick={() => setAnsicht({ name: 'start' })}>
          <span className="logo">LL</span> Lingua Latina
        </button>
        <div className="navi">
          <button className={ansicht.name === 'start' || ansicht.name === 'lektion' ? 'aktiv' : ''} onClick={() => setAnsicht({ name: 'start' })}>Kurs</button>
          <button className={ansicht.name === 'wiederholen' ? 'aktiv' : ''} onClick={() => setAnsicht({ name: 'wiederholen' })}>
            Wiederholen {faellig > 0 && <span className="zahl">{faellig}</span>}
          </button>
          <button className={ansicht.name === 'lexikon' ? 'aktiv' : ''} onClick={() => setAnsicht({ name: 'lexikon' })}>Lexikon</button>
        </div>
        <div className="statistik">
          <span title="Erfahrungspunkte">{f.xp} XP</span>
          <span title="Lerntage in Folge">{f.serie.tage} {f.serie.tage === 1 ? 'Tag' : 'Tage'} in Folge</span>
        </div>
      </nav>
      {ansicht.name === 'start' && <Start oeffnen={(n) => setAnsicht({ name: 'lektion', nummer: n })} wiederholen={() => setAnsicht({ name: 'wiederholen' })} faellig={faellig} />}
      {ansicht.name === 'lektion' && <Lektion key={ansicht.nummer} l={LEKTIONEN[ansicht.nummer]} zurueck={() => setAnsicht({ name: 'start' })} />}
      {ansicht.name === 'wiederholen' && <Wiederholen />}
      {ansicht.name === 'lexikon' && <Lexikon />}
    </div>
  );
}
