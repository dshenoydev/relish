// Primer cards (shapes, amino acids, trends, claim checks) that open in place under the movie.
import { useEffect, useRef, useState } from "react";
import SourceButton from "../../sources/SourceButton.jsx";

const GROUPS = [["structure", "Protein shapes"], ["amino-acid", "The amino acids"], ["noncanonical", "Unusual amino acids"], ["modification", "Added tags"], ["complex", "Complexes"], ["trend", "Patterns"], ["debate", "Live debates"], ["check", "Common beliefs, checked"]];

export default function Cards({ url, open, onOpen }) {
  const [cards, setCards] = useState(null), [group, setGroup] = useState("structure"), ref = useRef(null);
  useEffect(() => { fetch(url).then((r) => r.json()).then(setCards).catch(() => setCards([])); }, [url]);
  const card = cards?.find((c) => c.id === open);
  useEffect(() => { if (card) { setGroup(card.group); ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }, [card]);
  if (!cards?.length) return null;
  const have = GROUPS.filter(([g]) => cards.some((c) => c.group === g));
  return (
    <div>
      <div className="dc-views" role="group" aria-label="Kinds of card">{have.map(([g, t]) => <button key={g} type="button" className="dc-chip" aria-pressed={group === g} onClick={() => { setGroup(g); onOpen(null); }}>{t}</button>)}</div>
      <div className="dc-views">{cards.filter((c) => c.group === group).map((c) => <button key={c.id} type="button" className="dc-chip mv-cardchip" aria-pressed={open === c.id} onClick={() => onOpen(open === c.id ? null : c.id)}>{c.title}</button>)}</div>
      {card && <div ref={ref}><Card key={card.id} card={card} cards={cards} onOpen={onOpen} /></div>}
    </div>
  );
}

// a term or a card name inside the text becomes a button that explains it where it stands
function Terms({ text, terms }) {
  const [on, setOn] = useState(null);
  if (!terms?.length || !text) return text || null;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![\\w-])(${[...terms].sort((a, b) => b.term.length - a.term.length).map((t) => esc(t.term)).join("|")})(?![\\w-])`, "i");
  const parts = []; let rest = String(text), k = 0; const used = new Set();
  for (;;) {
    const m = rest.match(re); if (!m) break;
    const t = terms.find((x) => x.term.toLowerCase() === m[0].toLowerCase());
    parts.push(rest.slice(0, m.index));
    if (used.has(t.term)) parts.push(m[0]);
    else { used.add(t.term); const key = k++; parts.push(<button key={key} type="button" className="mv-term" aria-expanded={on === t.term} onClick={() => setOn(on === t.term ? null : t.term)}>{m[0]}</button>); }
    rest = rest.slice(m.index + m[0].length);
  }
  parts.push(rest);
  const open = terms.find((t) => t.term === on);
  return <>{parts}{open && <span className="dc-pop"><b>{open.term}</b>: {open.plain}</span>}</>;
}

function Card({ card, cards, onOpen }) {
  const [src, setSrc] = useState(null);
  const order = new Map(card.sources.map((s, i) => [s.id, i + 1]));
  const Status = ({ s, q }) => (s === "open" ? <span className="mv-status is-open">Actively unknown</span> : s === "not-found" ? <span className="mv-status">Not found{q ? ` by: ${q}` : ""}</span> : null);
  const Refs = ({ refs }) => (refs || []).map((r) => { const [sid, k] = r.split(":"); return order.has(sid) ? <button key={r} type="button" className="dc-cite" aria-expanded={src === r} aria-label={`Source ${order.get(sid)}`} onClick={() => setSrc(src === r ? null : r)}>{order.get(sid)}</button> : null; });
  const Quote = ({ refs }) => { if (!src || !refs?.includes(src)) return null; const [sid, k] = src.split(":"), s = card.sources.find((x) => x.id === sid); return <span className="dc-pop">“{s.passages?.[+k]}” <SourceButton className="src-link" src={{ url: s.url, title: s.title }}>{s.title}</SourceButton> ({s.year})</span>; };
  const P = ({ text, refs, b }) => <p>{b && <b>{b} </b>}<Terms text={text} terms={card.terms} /><Refs refs={refs} /><Quote refs={refs} /></p>;
  return (
    <article className="dc-note mv-card">
      <h4 className="dc-h4">{card.title}</h4>
      <p><b>{card.line}</b> <Status s={card.status} q={card.searched} /></p>
      {card.sections?.map((s) => <details key={s.h} className="dc-item"><summary>{s.h} <Status s={s.status} q={s.searched} /></summary><P text={s.text} refs={s.refs} /></details>)}
      {card.sides?.map((d) => <details key={d.position} className="dc-item"><summary>One side: {d.position}</summary><P text={d.text} refs={d.refs} /></details>)}
      {card.settle && <P b="What would settle it:" text={card.settle} />}
      {[["textbook", "Textbook example"], ["recent", "Recent example"]].map(([k, t]) => card[k]?.text && <details key={k} className="dc-item"><summary>{t}: {card[k].name}</summary><P text={card[k].text} refs={card[k].refs} />{card[k].pdb && <p className="dc-meta"><SourceButton className="src-link" src={{ url: `https://www.rcsb.org/structure/${card[k].pdb}`, title: `PDB structure ${card[k].pdb}` }}>Structure {card[k].pdb}</SourceButton></p>}</details>)}
      {card.seen_in?.length > 0 && <details className="dc-item"><summary>Where it appears in our nutrients ({card.seen_in.length})</summary><ul className="dc-list">{card.seen_in.map((x, i) => <li key={i}>{typeof x === "string" ? x : <><a href={`/nutrients/${x.nutrient}`}>{x.nutrient}</a>: {x.protein}{x.pdb ? ` (${x.pdb})` : ""}</>}</li>)}</ul></details>}
      {card.claims?.map((c, i) => (
        <details key={i} className="dc-item"><summary>Test it: {c.claim} <Status s={c.status} q={c.searched} /></summary>
          <P b="Idea:" text={c.hypothesis} refs={c.refs} /><P b="Do:" text={c.procedure} />
          {[["baseline", "Untouched control"], ["negative", "Should show nothing"], ["positive", "Should show the effect"]].map(([k, t]) => c.controls?.[k] && <P key={k} b={t + ":"} text={`${c.controls[k].what} ${c.controls[k].why}`} />)}
          <P b="If right:" text={c.right} /><P b="If wrong:" text={c.wrong} /><P b="Cost:" text={c.cost} />
        </details>))}
      <details className="dc-item"><summary>Sources ({card.sources.length})</summary><ol className="dc-src">{card.sources.map((s) => <li key={s.id}>{s.authors} ({s.year}). <SourceButton className="src-link" src={{ url: s.url, title: s.title }}>{s.title}</SourceButton>. <i>{s.venue}</i> <small>· {s.read === "FULL" ? "read in full" : s.read.toLowerCase()}</small></li>)}</ol></details>
    </article>
  );
}
