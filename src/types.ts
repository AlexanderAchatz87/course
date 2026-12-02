export type BezugTyp = 'verwandt' | 'Lehnwort' | 'Fremdwort';

export interface Bezug {
  wort: string;
  typ: BezugTyp;
  hinweis?: string;
}

export interface Vokabel {
  id: string;
  lemma: string;
  formen: string;
  wortart: 'Substantiv' | 'Verb' | 'Partikel';
  genus?: 'm' | 'f' | 'n';
  /** Betonte Silbe mit Akzent markiert, z. B. „pópulus“ */
  betonung: string;
  /** Nur angegeben, wenn die Schulaussprache vom Schriftbild abweicht */
  aussprache?: string;
  bedeutung: string[];
  deutsch: Bezug[];
  englisch: Bezug[];
  falscherFreund?: string;
  hinweis?: string;
}

export type UebungKategorie = 'grammatik' | 'uebersetzung' | 'falscherFreund' | 'vokabel' | 'herkunft';

interface UebungBasis {
  frage: string;
  zusatz?: string;
  erklaerung?: string;
  kategorie?: UebungKategorie;
}

export interface UebungMC extends UebungBasis {
  typ: 'mc';
  optionen: string[];
  loesung: number;
  /** Reihenfolge der Optionen nicht mischen */
  fest?: boolean;
}

export interface UebungEingabe extends UebungBasis {
  typ: 'eingabe';
  loesungen: string[];
  platzhalter?: string;
  /** Sprache der Antwort; lateinische Antworten werden ohne Tippfehler-Toleranz geprüft. */
  sprache?: 'la' | 'de';
}

export interface UebungZuordnen extends UebungBasis {
  typ: 'zuordnen';
  paare: [string, string][];
}

export type Uebung = UebungMC | UebungEingabe | UebungZuordnen;

export interface Tabelle {
  titel?: string;
  kopf: string[];
  zeilen: string[][];
}

export interface Abschnitt {
  ueberschrift: string;
  text: string;
  tabellen?: Tabelle[];
  beispiele?: { la: string; de: string }[];
}

export interface Lektion {
  id: string;
  nummer: number;
  titel: string;
  untertitel: string;
  einstieg: { titel: string; abschnitte: Abschnitt[]; merkkasten?: { titel: string; text: string } };
  vokabeln: Vokabel[];
  grammatik: { titel: string; abschnitte: Abschnitt[] };
  grammatikuebungen: Uebung[];
  lesetext: {
    titel: string;
    einleitung: string;
    absaetze: string[];
    uebersetzung: string[];
    formen: Record<string, string>;
    glossen: Record<string, string>;
    fragen: Uebung[];
  };
  test: { bestehenAb: number };
}

export interface Karte {
  faellig: number;
  intervall: number;
  leichtigkeit: number;
  wiederholungen: number;
  fehler: number;
}

export interface Fortschritt {
  version: 1;
  xp: number;
  serie: { tage: number; letzterTag: string | null };
  lektionen: Record<string, { schritte: string[]; testBest?: number }>;
  karten: Record<string, Karte>;
  /** Zum Ausprobieren: alle ausgearbeiteten Lektionen ohne Reihenfolge freischalten */
  allesFrei?: boolean;
}
