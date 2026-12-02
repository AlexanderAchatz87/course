import { useEffect, useMemo, useRef, useState } from 'react';
import type { UebungEingabe, UebungMC, UebungZuordnen } from '../../types';
import { mischen, pruefen } from '../../lib/text';

export interface Antwort {
  ok: boolean;
  meldung?: string;
}

export function MC({ u, onAntwort, gesperrt }: { u: UebungMC; onAntwort: (a: Antwort) => void; gesperrt: boolean }) {
  const [wahl, setWahl] = useState<number | null>(null);
  const waehlen = (i: number) => {
    if (gesperrt || wahl !== null) return;
    setWahl(i);
    onAntwort({ ok: i === u.loesung, meldung: i === u.loesung ? undefined : `Richtig wäre: ${u.optionen[u.loesung]}` });
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= u.optionen.length) waehlen(n - 1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
  return (
    <div className="optionen">
      {u.optionen.map((o, i) => {
        let klasse = 'option';
        if (wahl !== null && i === u.loesung) klasse += ' richtig';
        else if (wahl === i) klasse += ' falsch';
        return (
          <button key={i} className={klasse} onClick={() => waehlen(i)} disabled={wahl !== null}>
            <span className="taste">{i + 1}</span>
            {o}
          </button>
        );
      })}
    </div>
  );
}

export function Eingabe({ u, onAntwort, gesperrt }: { u: UebungEingabe; onAntwort: (a: Antwort) => void; gesperrt: boolean }) {
  const [wert, setWert] = useState('');
  const [status, setStatus] = useState<'offen' | 'richtig' | 'fast' | 'falsch'>('offen');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const pruefenKlick = () => {
    if (gesperrt || status !== 'offen' || !wert.trim()) return;
    const lateinisch = u.sprache === 'la' || u.kategorie === 'grammatik';
    const p = pruefen(wert, u.loesungen, !lateinisch);
    setStatus(p.status);
    if (p.status === 'richtig') onAntwort({ ok: true, meldung: u.loesungen.length > 1 ? `Möglich sind: ${u.loesungen.join(', ')}` : undefined });
    else if (p.status === 'fast') onAntwort({ ok: true, meldung: `Fast! Richtig geschrieben: ${p.treffer}` });
    else onAntwort({ ok: false, meldung: `Lösung: ${u.loesungen.join(', ')}` });
  };
  return (
    <div className="eingabe-zeile">
      <input
        ref={ref}
        className={`eingabe ${status}`}
        value={wert}
        placeholder={u.platzhalter ?? 'Antwort eingeben'}
        onChange={(e) => setWert(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && pruefenKlick()}
        disabled={status !== 'offen'}
        spellCheck={false}
        autoComplete="off"
      />
      <button className="knopf primaer" onClick={pruefenKlick} disabled={status !== 'offen' || !wert.trim()}>Prüfen</button>
    </div>
  );
}

export function Zuordnen({ u, onAntwort }: { u: UebungZuordnen; onAntwort: (a: Antwort) => void }) {
  const links = useMemo(() => mischen(u.paare.map((p) => p[0])), [u]);
  const rechts = useMemo(() => mischen(u.paare.map((p) => p[1])), [u]);
  const [auswahl, setAuswahl] = useState<string | null>(null);
  const [fertig, setFertig] = useState<Set<string>>(new Set());
  const [fehler, setFehler] = useState(0);
  const [blitz, setBlitz] = useState<string | null>(null);
  const ziel = new Map(u.paare);

  const rechtsKlick = (r: string) => {
    if (!auswahl) return;
    if (ziel.get(auswahl) === r) {
      const neu = new Set(fertig).add(auswahl);
      setFertig(neu);
      setAuswahl(null);
      if (neu.size === u.paare.length) onAntwort({ ok: fehler === 0, meldung: fehler ? `${fehler} Fehlversuch${fehler > 1 ? 'e' : ''}` : undefined });
    } else {
      setFehler((f) => f + 1);
      setBlitz(r);
      setTimeout(() => setBlitz(null), 450);
    }
  };
  const rechtsFertig = new Set([...fertig].map((l) => ziel.get(l)));

  return (
    <div className="zuordnen">
      <div className="spalte">
        {links.map((l) => (
          <button key={l} className={`option la ${auswahl === l ? 'aktiv' : ''} ${fertig.has(l) ? 'richtig' : ''}`} disabled={fertig.has(l)} onClick={() => setAuswahl(l)}>{l}</button>
        ))}
      </div>
      <div className="spalte">
        {rechts.map((r) => (
          <button key={r} className={`option ${rechtsFertig.has(r) ? 'richtig' : ''} ${blitz === r ? 'falsch' : ''}`} disabled={rechtsFertig.has(r) || !auswahl} onClick={() => rechtsKlick(r)}>{r}</button>
        ))}
      </div>
    </div>
  );
}
