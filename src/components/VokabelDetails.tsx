import type { Bezug, Vokabel } from '../types';

export function BezugChip({ b }: { b: Bezug }) {
  return (
    <span className={`chip chip-${b.typ.toLowerCase()}`} title={b.hinweis ? `${b.typ}: ${b.hinweis}` : b.typ}>
      {b.wort}
      {b.hinweis && <span className="chip-info" aria-hidden>i</span>}
    </span>
  );
}

export function BezugLegende() {
  return (
    <div className="legende">
      <span className="chip chip-verwandt">verwandt</span>
      <span className="chip chip-lehnwort">Lehnwort</span>
      <span className="chip chip-fremdwort">Fremdwort</span>
      <span className="legende-text">Fahre über ein Wort, um Details zu sehen.</span>
    </div>
  );
}

function BezugZeile({ titel, liste }: { titel: string; liste: Bezug[] }) {
  if (liste.length === 0) return null;
  return (
    <div className="bezug-zeile">
      <span className="bezug-titel">{titel}</span>
      <div className="bezug-chips">{liste.map((b) => <BezugChip key={b.wort} b={b} />)}</div>
      <ul className="bezug-hinweise">
        {liste.filter((b) => b.hinweis).map((b) => (
          <li key={b.wort}><strong>{b.wort}</strong>: {b.hinweis}</li>
        ))}
      </ul>
    </div>
  );
}

export function VokabelKopf({ v }: { v: Vokabel }) {
  return (
    <div className="vokabel-kopf">
      <div className="lemma la">{v.lemma}</div>
      <div className="formen">{v.formen}</div>
      <div className="aussprache">
        Betonung: <strong>{v.betonung}</strong>
        {v.aussprache && <> · gesprochen: „{v.aussprache}“</>}
      </div>
    </div>
  );
}

export function VokabelRueckseite({ v }: { v: Vokabel }) {
  return (
    <div className="vokabel-rueckseite">
      <div className="bedeutung">{v.bedeutung.join(', ')}</div>
      <BezugZeile titel="Deutsch" liste={v.deutsch} />
      <BezugZeile titel="Englisch" liste={v.englisch} />
      {v.falscherFreund && (
        <div className="warnung"><strong>Falscher Freund!</strong> {v.falscherFreund}</div>
      )}
      {v.hinweis && <div className="hinweis">{v.hinweis}</div>}
    </div>
  );
}
