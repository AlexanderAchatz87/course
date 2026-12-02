import type { Lektion } from '../types';
import lektion01 from './lektion01.json';
import lektion02 from './lektion02.json';
import lektion03 from './lektion03.json';
import lektion04 from './lektion04.json';
import lektion05 from './lektion05.json';

export interface LektionUebersicht {
  nummer: number;
  titel: string;
  grammatik: string;
}

export interface Stufe {
  id: string;
  titel: string;
  beschreibung: string;
  lektionen: LektionUebersicht[];
}

/** Ausgearbeitete Lektionen. Weitere werden hier nach und nach ergänzt. */
export const LEKTIONEN: Record<number, Lektion> = {
  1: lektion01 as Lektion,
  2: lektion02 as Lektion,
  3: lektion03 as Lektion,
  4: lektion04 as Lektion,
  5: lektion05 as Lektion,
};

export const STUFEN: Stufe[] = [
  {
    id: 'A', titel: 'Stufe A · Grundlagen', beschreibung: 'Die ersten Fälle und Verbformen – ein Tag im alten Rom.',
    lektionen: [
      { nummer: 1, titel: 'Auf dem Forum Romanum', grammatik: 'Nominativ, 3. Person Präsens, esse' },
      { nummer: 2, titel: 'Eine römische Familie', grammatik: 'Akkusativ; 1. und 2. Person' },
      { nummer: 3, titel: 'Im römischen Haus', grammatik: 'Ablativ; Präpositionen' },
      { nummer: 4, titel: 'Romulus und Remus', grammatik: 'Genitiv und Dativ' },
      { nummer: 5, titel: 'Die Götter auf dem Kapitol', grammatik: 'Imperativ, Vokativ' },
      { nummer: 6, titel: 'Markt und Handel', grammatik: 'Adjektive der a- und o-Deklination' },
      { nummer: 7, titel: 'Sklaven und Freigelassene', grammatik: 'Substantive auf -er; Possessivpronomen' },
      { nummer: 8, titel: 'Kinder und Schule', grammatik: 'i- und konsonantische Konjugation' },
      { nummer: 9, titel: 'In den Thermen', grammatik: 'Infinitiv; posse' },
      { nummer: 10, titel: 'Ein Tag in Rom', grammatik: 'Wiederholung und Zwischentest A' },
    ],
  },
  {
    id: 'B', titel: 'Stufe B · Aufbau', beschreibung: 'Von den Königen zur Republik – Vergangenheit und dritte Deklination.',
    lektionen: [
      { nummer: 11, titel: 'Die Könige Roms', grammatik: '3. Deklination (Konsonantenstämme)' },
      { nummer: 12, titel: 'Die Republik entsteht', grammatik: '3. Deklination (i-Stämme, Neutra)' },
      { nummer: 13, titel: 'Senat und Volk – SPQR', grammatik: 'Imperfekt' },
      { nummer: 14, titel: 'Hannibal vor den Toren', grammatik: 'Perfekt (v- und u-Perfekt)' },
      { nummer: 15, titel: 'Wagenrennen im Circus Maximus', grammatik: 'weitere Perfektbildungen' },
      { nummer: 16, titel: 'Orakel und Vorzeichen', grammatik: 'Personal- und Reflexivpronomen' },
      { nummer: 17, titel: 'Römisches Recht', grammatik: 'Demonstrativpronomen' },
      { nummer: 18, titel: 'Reisen auf römischen Straßen', grammatik: 'Futur I' },
      { nummer: 19, titel: 'Caesar in Gallien', grammatik: 'Relativpronomen und Relativsätze' },
      { nummer: 20, titel: 'Die Republik', grammatik: 'Wiederholung und Zwischentest B' },
    ],
  },
  {
    id: 'C', titel: 'Stufe C · Vertiefung', beschreibung: 'Kaiserzeit, Germanien und Provinzen – Passiv und Partizipien.',
    lektionen: [
      { nummer: 21, titel: 'Augustus und das Kaiserreich', grammatik: '4. Deklination' },
      { nummer: 22, titel: 'Alltag in Pompeji', grammatik: '5. Deklination' },
      { nummer: 23, titel: 'Das römische Heer', grammatik: 'Passiv Präsens' },
      { nummer: 24, titel: 'Römer und Germanen am Limes', grammatik: 'Partizip Perfekt Passiv' },
      { nummer: 25, titel: 'Die Varusschlacht', grammatik: 'Plusquamperfekt, Futur II' },
      { nummer: 26, titel: 'Handel mit den Provinzen', grammatik: 'Steigerung der Adjektive' },
      { nummer: 27, titel: 'Medizin und Technik', grammatik: 'Adverbien' },
      { nummer: 28, titel: 'Seneca und die Philosophie', grammatik: 'Partizip Präsens' },
      { nummer: 29, titel: 'Das Christentum breitet sich aus', grammatik: 'Partizipien im Satz' },
      { nummer: 30, titel: 'Das Kaiserreich', grammatik: 'Wiederholung und Zwischentest C' },
    ],
  },
  {
    id: 'D', titel: 'Stufe D · Lektüre und Nachleben', beschreibung: 'Originaltexte lesen – und Latein in Deutsch und Englisch heute.',
    lektionen: [
      { nummer: 31, titel: 'Inschriften und Grabsteine', grammatik: 'Konjunktiv Präsens (Grundlagen)' },
      { nummer: 32, titel: 'Martial: Spottgedichte', grammatik: 'Gliedsätze mit ut und cum' },
      { nummer: 33, titel: 'Catull: Liebesgedichte', grammatik: 'Akkusativ mit Infinitiv (AcI)' },
      { nummer: 34, titel: 'Caesar: Der Gallische Krieg', grammatik: 'Ablativus absolutus (Grundlagen)' },
      { nummer: 35, titel: 'Die Vulgata', grammatik: 'Lesestrategien' },
      { nummer: 36, titel: 'Carmina Burana', grammatik: 'Mittelalterliches Latein' },
      { nummer: 37, titel: 'Latein in der Wissenschaft', grammatik: 'Wortbildung: Präfixe und Suffixe' },
      { nummer: 38, titel: 'Latein im Recht', grammatik: 'Fachbegriffe und Redewendungen' },
      { nummer: 39, titel: 'Latein in Deutsch und Englisch heute', grammatik: 'Wortfamilien' },
      { nummer: 40, titel: 'Originaltexte lesen', grammatik: 'Gesamttest' },
    ],
  },
];

export function alleVokabeln() {
  return Object.values(LEKTIONEN).flatMap((l) => l.vokabeln.map((v) => ({ ...v, lektion: l.nummer })));
}
