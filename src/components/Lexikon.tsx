import { useMemo, useState } from 'react';
import { alleVokabeln } from '../content/kurs';
import { normalisieren } from '../lib/text';
import { BezugLegende, VokabelKopf, VokabelRueckseite } from './VokabelDetails';

export function Lexikon() {
  const [suche, setSuche] = useState('');
  const vokabeln = useMemo(() => alleVokabeln().sort((a, b) => normalisieren(a.lemma).localeCompare(normalisieren(b.lemma))), []);
  const q = normalisieren(suche);
  const treffer = q
    ? vokabeln.filter((v) => [v.lemma, ...v.bedeutung, ...v.deutsch.map((b) => b.wort), ...v.englisch.map((b) => b.wort)].some((w) => normalisieren(w).includes(q)))
    : vokabeln;
  return (
    <div className="seite">
      <p className="ueberzeile">Lexikon</p>
      <h1>Wörter und ihre Spuren</h1>
      <p className="einleitung">Suche nach einem lateinischen, deutschen oder englischen Wort – zum Beispiel <em>Video</em>, <em>people</em> oder <em>Wasser</em> – und finde die lateinische Wurzel.</p>
      <input className="eingabe suche" placeholder="Suchen …" value={suche} onChange={(e) => setSuche(e.target.value)} autoFocus />
      <BezugLegende />
      <p className="hinweis-text">{treffer.length} {treffer.length === 1 ? 'Eintrag' : 'Einträge'}</p>
      <div className="vokabel-liste">
        {treffer.map((v) => (
          <div className="vokabel-eintrag" key={v.id}>
            <span className="lektion-marke">L{v.lektion}</span>
            <VokabelKopf v={v} />
            <VokabelRueckseite v={v} />
          </div>
        ))}
      </div>
    </div>
  );
}
