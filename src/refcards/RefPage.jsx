// /deep/<card id>: a reference card on a page of its own. The base card on top exactly as the pop-up shows it, then the
// carousel, then every layer as a door, then the sources with how each was read. Data: ./cards/<id>.json.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { BY_ID } from "../glossary/data.js";
import RefCard, { LayerIndex, useCard } from "./RefCard.jsx";
import { cardMeta } from "./index.js";
import SourceButton from "../sources/SourceButton.jsx";

export default function RefPage({ id }) {
  const card = useCard(id), meta = cardMeta(id);
  useEffect(() => { document.title = `${meta?.term || "Card"}, all the way down · Relish`; window.scrollTo(0, 0); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const g = card?.attach.glossary?.map((x) => BY_ID.get(x)).find(Boolean);
  const src = card ? Object.entries(card.sources) : [];
  const nExp = card ? Object.values(card.layers).reduce((n, l) => n + (l.experiments?.length || 0), 0) : 0;
  return (
    <>
      <TopBar here="/nutrients" />
      <main className="rcp">
        <p className="rcp-kicker">One word, all the way down</p>
        <h1>{meta?.term}</h1>
        {!card ? <p aria-busy="true">Loading…</p> : (
          <>
            <div className="rcp-card">
              <RefCard card={card} />
              {g?.connotation && <p className="rcp-key"><b>Key idea:</b> {g.connotation}</p>}
            </div>
            <ul className="rcp-how" aria-label="How this card works">
              <li><b>Dotted words open.</b>Tap one and the explanation drops down right there.</li>
              <li><b>Keep tapping.</b>Each layer has its own dotted words: the pathway, then the experiments.</li>
              <li><b>Small numbers are proof.</b>Each opens the exact sentence we read.</li>
            </ul>
            <h2>Everything in this card</h2>
            <p className="rcp-note">{Object.keys(card.layers).length} layers, {nExp} experiments, {src.length} sources. Open any of them directly.</p>
            <LayerIndex card={card} />
            <details className="rcp-src" id="sources">
              <summary>Sources for this card ({src.length})</summary>
              <p>Every source was read in full, or is a database record we opened. Nothing here rests on an abstract alone.</p>
              <ol>{src.map(([k, s]) => <li key={k}>{s.authors}{s.authors ? " " : ""}({s.year}). <SourceButton className="src-link" src={s} quotes={Object.values(s.quotes || {})}>{s.title}</SourceButton>. <i>{s.venue}</i> · {s.read === "DATABASE" ? "database record" : "full text"} · {s.licence}</li>)}</ol>
              <p>Checked by {card.check?.by || "not yet checked"}{card.check?.date ? ` on ${card.check.date}` : ""}. Card updated {card.updated}. This is an explanation, not medical advice.</p>
            </details>
            <p className="rcp-links">{card.attach.nutrient && <><Link to={`/nutrients/${card.attach.nutrient}`}>The {meta.term} page</Link> · </>}<Link to="/nutrients">All nutrients</Link> · <Link to="/glossary">All words</Link></p>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
