import type { Lektion, Uebung, Vokabel, Bezug } from '../types';
import { mischen, normalisieren } from './text';

const anzeige = (v: Vokabel) => v.lemma;

function ablenker<T>(pool: T[], ausschluss: (t: T) => boolean, n: number): T[] {
  return mischen(pool.filter((p) => !ausschluss(p))).slice(0, n);
}

export function mcBedeutung(v: Vokabel, alle: Vokabel[]): Uebung {
  const gleicheArt = alle.filter((a) => a.wortart === v.wortart && a.id !== v.id);
  const pool = gleicheArt.length >= 3 ? gleicheArt : alle.filter((a) => a.id !== v.id);
  const falsche = ablenker(pool, (a) => a.bedeutung[0] === v.bedeutung[0], 3).map((a) => a.bedeutung[0]);
  return { typ: 'mc', kategorie: 'vokabel', frage: 'Was bedeutet …', zusatz: anzeige(v), optionen: [v.bedeutung[0], ...falsche], loesung: 0, erklaerung: `${v.lemma}: ${v.bedeutung.join(', ')}` };
}

export function eingabeBedeutung(v: Vokabel): Uebung {
  return { typ: 'eingabe', kategorie: 'vokabel', frage: 'Übersetze ins Deutsche:', zusatz: anzeige(v), loesungen: v.bedeutung, platzhalter: 'deutsche Bedeutung', erklaerung: `${v.lemma}: ${v.bedeutung.join(', ')}` };
}

export function eingabeLatein(v: Vokabel): Uebung {
  return { typ: 'eingabe', kategorie: 'vokabel', frage: 'Wie heißt das auf Latein?', zusatz: v.bedeutung[0], loesungen: [v.lemma], sprache: 'la', platzhalter: 'lateinisches Wort (Verben im Infinitiv)', erklaerung: v.formen };
}

export function zuordnen(vs: Vokabel[]): Uebung {
  return { typ: 'zuordnen', kategorie: 'vokabel', frage: 'Ordne die Bedeutungen zu.', paare: vs.map((v) => [v.lemma, v.bedeutung[0]]) };
}

/** Bezüge, die eindeutig zu genau einer Vokabel gehören und nicht bloß das Lemma wiederholen. */
function eindeutigeBezuege(alle: Vokabel[], sprache: 'deutsch' | 'englisch') {
  const zaehler = new Map<string, Set<string>>();
  for (const v of alle) for (const b of [...v.deutsch, ...v.englisch]) {
    const k = normalisieren(b.wort);
    if (!zaehler.has(k)) zaehler.set(k, new Set());
    zaehler.get(k)!.add(v.id);
  }
  const res: { v: Vokabel; b: Bezug }[] = [];
  for (const v of alle) for (const b of v[sprache]) {
    const k = normalisieren(b.wort);
    if (zaehler.get(k)!.size === 1 && k !== normalisieren(v.lemma) && /[a-zäöü]{3}/i.test(b.wort)) res.push({ v, b });
  }
  return res;
}

export function herkunft(v: Vokabel, b: Bezug, alle: Vokabel[], sprache: 'deutsch' | 'englisch'): Uebung {
  const falsche = ablenker(alle, (a) => a.id === v.id, 3).map((a) => a.lemma);
  const s = sprache === 'deutsch' ? 'deutsche' : 'englische';
  return {
    typ: 'mc', kategorie: 'herkunft',
    frage: `Mit welchem lateinischen Wort hängt das ${s} Wort zusammen?`, zusatz: b.wort,
    optionen: [v.lemma, ...falsche], loesung: 0,
    erklaerung: `${b.wort} ← ${v.lemma} (${v.bedeutung[0]}) · ${b.typ}${b.hinweis ? ' – ' + b.hinweis : ''}`,
  };
}

export function englischesWort(v: Vokabel, alle: Vokabel[]): Uebung | null {
  const eigene = v.englisch.filter((b) => /[a-z]{3}/i.test(b.wort));
  if (eigene.length === 0) return null;
  const richtig = mischen(eigene)[0];
  const eigeneSet = new Set(eigene.map((b) => normalisieren(b.wort)));
  const pool = alle.filter((a) => a.id !== v.id).flatMap((a) => a.englisch).filter((b) => /[a-z]{3}/i.test(b.wort) && !eigeneSet.has(normalisieren(b.wort)));
  const falsche = mischen(pool).slice(0, 3).map((b) => b.wort);
  return {
    typ: 'mc', kategorie: 'herkunft', frage: 'Welches englische Wort gehört zu …', zusatz: `${v.lemma} (${v.bedeutung[0]})`,
    optionen: [richtig.wort, ...falsche], loesung: 0,
    erklaerung: `${v.lemma} → ${eigene.map((b) => b.wort).join(', ')}`,
  };
}

const TYP_OPTIONEN = ['verwandt – gemeinsamer Vorfahr', 'Lehnwort – früh übernommen und eingedeutscht', 'Fremdwort – später übernommen, noch erkennbar'];
const TYP_INDEX = { verwandt: 0, Lehnwort: 1, Fremdwort: 2 } as const;

export function bezugsart(v: Vokabel, b: Bezug): Uebung {
  return {
    typ: 'mc', kategorie: 'herkunft', fest: true,
    frage: 'Wie hängen die beiden Wörter zusammen?', zusatz: `${v.lemma} – ${b.wort}`,
    optionen: TYP_OPTIONEN, loesung: TYP_INDEX[b.typ], erklaerung: b.hinweis,
  };
}

function bezugsartKandidaten(alle: Vokabel[]) {
  // Fremdwörter, die nur das Lemma wiederholen (forum – Forum), sind zu leicht.
  return alle.flatMap((v) => v.deutsch.map((b) => ({ v, b }))).filter(({ v, b }) => normalisieren(b.wort) !== normalisieren(v.lemma) && b.typ !== 'Fremdwort' || b.typ === 'Fremdwort' && Math.random() < 0.3);
}

/** Vokabeltraining: abwechslungsreiche Übungen zu allen Vokabeln einer Lektion. */
export function vokabeltraining(lektion: Lektion): Uebung[] {
  const alle = lektion.vokabeln;
  const gemischt = mischen(alle);
  const res: Uebung[] = [];
  const bloecke = [gemischt.slice(0, 13), gemischt.slice(13, 26), gemischt.slice(26)];
  bloecke.forEach((block, i) => {
    if (block.length === 0) return;
    res.push(zuordnen(mischen(block).slice(0, 6)));
    block.slice(0, 4).forEach((v) => res.push(mcBedeutung(v, alle)));
    block.slice(4, 7).forEach((v) => res.push(eingabeBedeutung(v)));
    const ex = englischesWort(block[7] ?? block[0], alle);
    if (ex) res.push(ex);
    if (i === 2) block.slice(8, 10).forEach((v) => res.push(eingabeLatein(v)));
  });
  mischen(eindeutigeBezuege(alle, 'deutsch')).slice(0, 2).forEach(({ v, b }) => res.push(herkunft(v, b, alle, 'deutsch')));
  mischen(eindeutigeBezuege(alle, 'englisch')).slice(0, 2).forEach(({ v, b }) => res.push(herkunft(v, b, alle, 'englisch')));
  mischen(bezugsartKandidaten(alle)).slice(0, 3).forEach(({ v, b }) => res.push(bezugsart(v, b)));
  // Zuordnungsblöcke vorne lassen, den Rest mischen
  const zu = res.filter((u) => u.typ === 'zuordnen');
  const rest = mischen(res.filter((u) => u.typ !== 'zuordnen'));
  return [zu[0], ...rest.slice(0, 10), zu[1], ...rest.slice(10, 20), zu[2], ...rest.slice(20)].filter(Boolean) as Uebung[];
}

/** Abschlusstest: Vokabeln, Herkunft, Grammatik, Übersetzung und falsche Freunde. */
export function abschlusstest(lektion: Lektion): Uebung[] {
  const alle = lektion.vokabeln;
  const v = mischen(alle);
  const g = lektion.grammatikuebungen;
  const nach = (k: string) => mischen(g.filter((u) => u.kategorie === k));
  const res: Uebung[] = [
    ...v.slice(0, 5).map(eingabeBedeutung),
    ...v.slice(5, 7).map(eingabeLatein),
    ...mischen(eindeutigeBezuege(alle, 'deutsch')).slice(0, 1).map(({ v, b }) => herkunft(v, b, alle, 'deutsch')),
    ...mischen(eindeutigeBezuege(alle, 'englisch')).slice(0, 1).map(({ v, b }) => herkunft(v, b, alle, 'englisch')),
    ...nach('grammatik').slice(0, 4),
    ...nach('uebersetzung').slice(0, 2),
    ...nach('falscherFreund').slice(0, 1),
  ];
  return [zuordnen(v.slice(7, 12)), ...mischen(res)];
}

/** Optionen einer MC-Übung mischen und die Lösung mitnehmen. */
export function optionenMischen(u: Uebung): Uebung {
  if (u.typ !== 'mc' || u.fest) return u;
  const idx = mischen(u.optionen.map((_, i) => i));
  return { ...u, optionen: idx.map((i) => u.optionen[i]), loesung: idx.indexOf(u.loesung) };
}
