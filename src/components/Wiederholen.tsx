import { useMemo, useState } from 'react';
import { alleVokabeln } from '../content/kurs';
import { useFortschritt } from '../lib/fortschritt';
import { vorschau } from '../lib/srs';
import { pruefen } from '../lib/text';
import { VokabelKopf, VokabelRueckseite } from './VokabelDetails';

export function Wiederholen() {
  const { f, karteBewerten } = useFortschritt();
  const [modus, setModus] = useState<'aufdecken' | 'eintippen'>('aufdecken');
  const [offen, setOffen] = useState(false);
  const [eingabe, setEingabe] = useState('');
  const [status, setStatus] = useState<'richtig' | 'fast' | 'falsch' | null>(null);
  const [erledigt, setErledigt] = useState(0);
  const vokabeln = useMemo(() => alleVokabeln(), []);
  const [jetzt] = useState(() => Date.now());

  const faellig = vokabeln.filter((v) => f.karten[v.id] && f.karten[v.id].faellig <= Math.max(jetzt, Date.now()));
  const v = faellig[0];

  const bewerten = (note: 0 | 1 | 2 | 3) => {
    karteBewerten(v.id, note);
    setOffen(false);
    setEingabe('');
    setStatus(null);
    setErledigt((e) => e + 1);
  };

  if (Object.keys(f.karten).length === 0) {
    return (
      <div className="seite schmal">
        <h1>Wiederholen</h1>
        <p className="einleitung">Noch keine Karten. Sobald du in einer Lektion die Vokabeln durchgehst, landen sie hier – und kommen in wachsenden Abständen wieder, kurz bevor du sie vergessen würdest.</p>
      </div>
    );
  }

  if (!v) {
    const naechste = Math.min(...Object.values(f.karten).map((k) => k.faellig));
    return (
      <div className="seite schmal">
        <h1>Optime! Alles wiederholt.</h1>
        <p className="einleitung">{erledigt > 0 && `${erledigt} Karten in dieser Runde. `}Die nächste Karte ist fällig am {new Date(naechste).toLocaleString('de-AT', { dateStyle: 'medium', timeStyle: 'short' })}.</p>
      </div>
    );
  }

  const k = f.karten[v.id];
  const pruefenKlick = () => {
    if (!eingabe.trim()) return;
    setStatus(pruefen(eingabe, v.bedeutung).status);
    setOffen(true);
  };

  return (
    <div className="seite schmal">
      <p className="ueberzeile">Wiederholen · noch {faellig.length} fällig</p>
      <h1>Kennst du dieses Wort?</h1>
      <div className="umschalter">
        <button className={modus === 'aufdecken' ? 'aktiv' : ''} onClick={() => setModus('aufdecken')}>Aufdecken</button>
        <button className={modus === 'eintippen' ? 'aktiv' : ''} onClick={() => setModus('eintippen')}>Eintippen</button>
      </div>
      <div className={`lernkarte ${offen ? 'offen' : ''}`}>
        <VokabelKopf v={v} />
        {!offen && modus === 'aufdecken' && <button className="knopf aufdecken" onClick={() => setOffen(true)}>Aufdecken</button>}
        {!offen && modus === 'eintippen' && (
          <div className="eingabe-zeile">
            <input className="eingabe" autoFocus value={eingabe} placeholder="Bedeutung eingeben" onChange={(e) => setEingabe(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && pruefenKlick()} />
            <button className="knopf primaer" onClick={pruefenKlick}>Prüfen</button>
          </div>
        )}
        {status && <div className={`rueckmeldung-klein ${status === 'falsch' ? 'schlecht' : 'gut'}`}>{status === 'richtig' ? 'Richtig!' : status === 'fast' ? 'Fast richtig – achte auf die Schreibung.' : 'Leider falsch.'}</div>}
        {offen && <VokabelRueckseite v={v} />}
      </div>
      {offen && (
        <div className="bewertung">
          {([[0, 'Nochmal'], [1, 'Schwer'], [2, 'Gut'], [3, 'Leicht']] as const)
            .filter(([n]) => status !== 'falsch' || n === 0)
            .map(([n, t]) => (
              <button key={n} className={`knopf note-${n}`} onClick={() => bewerten(n)}>
                {t}<span className="vorschau">{vorschau(k, n)}</span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
