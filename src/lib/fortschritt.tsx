import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fortschritt } from '../types';
import { neueKarte, bewerten } from './srs';
import { heute } from './text';

declare global {
  interface Window {
    latein?: { loadProgress(): Promise<string | null>; saveProgress(d: string): Promise<void> };
  }
}

const SCHLUESSEL = 'lingua-latina-fortschritt';

const leer = (): Fortschritt => ({ version: 1, xp: 0, serie: { tage: 0, letzterTag: null }, lektionen: {}, karten: {} });

async function laden(): Promise<Fortschritt> {
  try {
    const roh = window.latein ? await window.latein.loadProgress() : localStorage.getItem(SCHLUESSEL);
    return roh ? { ...leer(), ...JSON.parse(roh) } : leer();
  } catch {
    return leer();
  }
}

async function speichern(f: Fortschritt) {
  const s = JSON.stringify(f);
  try {
    if (window.latein) await window.latein.saveProgress(s);
    else localStorage.setItem(SCHLUESSEL, s);
  } catch (e) {
    console.error('Speichern fehlgeschlagen', e);
  }
}

function serieAktualisieren(f: Fortschritt): Fortschritt['serie'] {
  const h = heute();
  if (f.serie.letzterTag === h) return f.serie;
  const gestern = heute(new Date(Date.now() - 86400000));
  return { tage: f.serie.letzterTag === gestern ? f.serie.tage + 1 : 1, letzterTag: h };
}

interface Aktionen {
  f: Fortschritt;
  xpDazu(n: number): void;
  schrittFertig(lektion: string, schritt: string): void;
  testErgebnis(lektion: string, anteil: number): void;
  kartenAufnehmen(ids: string[]): void;
  karteBewerten(id: string, note: 0 | 1 | 2 | 3): void;
  zuruecksetzen(): void;
  allesFreiSetzen(wert: boolean): void;
}

const Ctx = createContext<Aktionen | null>(null);

export function FortschrittProvider({ children }: { children: ReactNode }) {
  const [f, setF] = useState<Fortschritt | null>(null);
  const geladen = useRef(false);

  useEffect(() => {
    laden().then((d) => {
      geladen.current = true;
      setF(d);
    });
  }, []);

  useEffect(() => {
    if (!f || !geladen.current) return;
    const t = setTimeout(() => speichern(f), 300);
    return () => clearTimeout(t);
  }, [f]);

  const aendern = useCallback((fn: (f: Fortschritt) => Fortschritt) => setF((alt) => (alt ? fn(alt) : alt)), []);

  if (!f) return <div className="laden">Lade …</div>;

  const aktionen: Aktionen = {
    f,
    xpDazu: (n) => aendern((a) => ({ ...a, xp: a.xp + n, serie: serieAktualisieren(a) })),
    schrittFertig: (l, s) =>
      aendern((a) => {
        const alt = a.lektionen[l] ?? { schritte: [] };
        if (alt.schritte.includes(s)) return a;
        return { ...a, xp: a.xp + 10, serie: serieAktualisieren(a), lektionen: { ...a.lektionen, [l]: { ...alt, schritte: [...alt.schritte, s] } } };
      }),
    testErgebnis: (l, anteil) =>
      aendern((a) => {
        const alt = a.lektionen[l] ?? { schritte: [] };
        return { ...a, lektionen: { ...a.lektionen, [l]: { ...alt, testBest: Math.max(alt.testBest ?? 0, anteil) } } };
      }),
    kartenAufnehmen: (ids) =>
      aendern((a) => {
        const karten = { ...a.karten };
        for (const id of ids) if (!karten[id]) karten[id] = neueKarte();
        return { ...a, karten };
      }),
    karteBewerten: (id, note) =>
      aendern((a) => ({ ...a, xp: a.xp + 1, serie: serieAktualisieren(a), karten: { ...a.karten, [id]: bewerten(a.karten[id], note) } })),
    zuruecksetzen: () => setF(leer()),
    allesFreiSetzen: (wert) => aendern((a) => ({ ...a, allesFrei: wert })),
  };

  return <Ctx.Provider value={aktionen}>{children}</Ctx.Provider>;
}

export function useFortschritt() {
  const c = useContext(Ctx);
  if (!c) throw new Error('FortschrittProvider fehlt');
  return c;
}
