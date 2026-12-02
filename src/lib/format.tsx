import { Fragment, type ReactNode } from 'react';

/** Minimale Auszeichnung: **fett**, *kursiv*, Absätze durch Leerzeile, Zeilen mit „– “ als Liste. */
export function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((teil, i) => {
    if (teil.startsWith('**')) return <strong key={i}>{teil.slice(2, -2)}</strong>;
    if (teil.startsWith('*') && teil.length > 2) return <em className="la" key={i}>{teil.slice(1, -1)}</em>;
    return <Fragment key={i}>{teil}</Fragment>;
  });
}

export function Text({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n\n/).map((absatz, i) => {
        const zeilen = absatz.split('\n');
        if (zeilen.every((z) => z.startsWith('– ')))
          return <ul key={i}>{zeilen.map((z, j) => <li key={j}>{inline(z.slice(2))}</li>)}</ul>;
        return <p key={i}>{inline(absatz)}</p>;
      })}
    </>
  );
}
