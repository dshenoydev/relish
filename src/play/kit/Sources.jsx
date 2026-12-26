// "Where this comes from": a closed fold at the foot of a game listing every source behind the facts on screen.
// items: [{ label, url, quote?, note? }]. Build items from data (sources.json, atlas refs, DECK_SOURCE), never by hand.
import SOURCES from "../data/sources.json";
import EXTRACT from "../data/atlas-images.json";
import SourceButton from "../../sources/SourceButton.jsx";
const ATLAS_IMAGES = EXTRACT.images;

export const SRC = Object.fromEntries(SOURCES.sources.map((s) => [s.id, s]));
/** a sources.json entry as a panel item, with the quotes actually used */
export const fromSources = (id, quoteKeys = []) => {
  const s = SRC[id];
  return s ? { label: s.label, url: s.url, quotes: quoteKeys.map((k) => s.quotes[k]).filter(Boolean), note: `Read ${s.read}.` } : null;
};
/** an atlas ref object ({ title, publisher, year, url }) as a panel item */
export const fromRef = (r) => (r ? { label: [r.title, r.publisher, r.year].filter(Boolean).join(", "), url: r.url } : null);
/** photo credits for the Grounded images used in a game */
export const photoCredits = (keys) => keys.map((k) => ATLAS_IMAGES[k]).filter(Boolean).map((im) => ({ label: `Photo: ${im.credit} (Wikimedia Commons)`, url: im.page }));

export default function Sources({ items, intro, className = "" }) {
  const list = (items || []).filter(Boolean);
  const seen = new Set();
  const uniq = list.filter((x) => { const k = x.url + x.label; if (seen.has(k)) return false; seen.add(k); return true; });
  return (
    <details className={`pk-src ${className}`}>
      <summary>Where this comes from <small>({uniq.length})</small></summary>
      {intro && <p>{intro}</p>}
      <ul>
        {uniq.map((x) => (
          <li key={x.url + x.label}>
            {x.url ? <SourceButton className="src-link" src={{ url: x.url, title: x.label }} quotes={x.quotes}>{x.label}</SourceButton> : x.label}
            {x.quotes?.length > 0 && <ul className="pk-src-q">{x.quotes.map((q) => <li key={q}>“{q}”</li>)}</ul>}
            {x.note && <small> {x.note}</small>}
          </li>
        ))}
      </ul>
    </details>
  );
}
