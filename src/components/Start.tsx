import { LEKTIONEN, STUFEN } from '../content/kurs';
import { useFortschritt } from '../lib/fortschritt';
import { SCHRITTE } from './Lektion';

export function Start({ oeffnen, wiederholen, faellig }: { oeffnen: (n: number) => void; wiederholen: () => void; faellig: number }) {
  const { f, allesFreiSetzen } = useFortschritt();
  const gelernt = Object.keys(f.karten).length;
  const lid = (n: number) => `l${String(n).padStart(2, '0')}`;
  // Lektionen werden der Reihe nach freigeschaltet: erst nach bestandenem Test der vorigen.
  const freigeschaltet = (n: number) => !!LEKTIONEN[n] && (n === 1 || f.allesFrei || !!f.lektionen[lid(n - 1)]?.schritte.includes('test'));
  return (
    <div className="seite">
      <header className="held">
        <div>
          <p className="ueberzeile">Salvē!</p>
          <h1>Latein lernen – über die Wörter, die du schon kennst</h1>
          <p className="einleitung">
            Hinter <em>Aquarium</em>, <em>Video</em> und <em>people</em> steckt Latein. Dieser Kurs führt dich in 40 Lektionen
            von den Grundlagen bis zu Originaltexten – mit rund 1.500 Wörtern, jeweils mit ihren Spuren im Deutschen und Englischen.
          </p>
        </div>
        <div className="held-karten">
          <div className="kennzahl"><span>{gelernt}</span>Vokabeln gelernt</div>
          <div className="kennzahl"><span>{f.serie.tage}</span>Tage in Folge</div>
          <button className="kennzahl klickbar" onClick={wiederholen} disabled={faellig === 0}>
            <span>{faellig}</span>{faellig === 1 ? 'Karte fällig' : 'Karten fällig'}
          </button>
        </div>
      </header>

      {STUFEN.map((s) => (
        <section key={s.id} className="stufe">
          <h2>{s.titel}</h2>
          <p className="stufe-text">{s.beschreibung}</p>
          <div className="lektionen-gitter">
            {s.lektionen.map((l) => {
              const ausgearbeitet = !!LEKTIONEN[l.nummer];
              const verfuegbar = freigeschaltet(l.nummer);
              const p = f.lektionen[lid(l.nummer)];
              const erledigt = p?.schritte.length ?? 0;
              const abgeschlossen = erledigt >= SCHRITTE.length;
              return (
                <button key={l.nummer} className={`lektion-kachel ${verfuegbar ? '' : 'gesperrt'} ${abgeschlossen ? 'abgeschlossen' : ''}`} disabled={!verfuegbar} onClick={() => oeffnen(l.nummer)}>
                  <span className="nummer">{l.nummer}</span>
                  <span className="kachel-titel">{l.titel}</span>
                  <span className="kachel-gram">{l.grammatik}</span>
                  <span className="kachel-status">
                    {!ausgearbeitet ? 'in Vorbereitung' : !verfuegbar ? `🔒 nach Test Lektion ${l.nummer - 1}` : abgeschlossen ? '✓ abgeschlossen' : erledigt ? `${erledigt} von ${SCHRITTE.length} Schritten` : 'Starten →'}
                  </span>
                  {verfuegbar && <span className="kachel-balken"><span style={{ width: `${(erledigt / SCHRITTE.length) * 100}%` }} /></span>}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <label className="testmodus">
        <input type="checkbox" checked={!!f.allesFrei} onChange={(e) => allesFreiSetzen(e.target.checked)} />
        Zum Ausprobieren: alle fertigen Lektionen sofort freischalten (sonst erst nach bestandenem Test der vorigen Lektion)
      </label>
    </div>
  );
}
