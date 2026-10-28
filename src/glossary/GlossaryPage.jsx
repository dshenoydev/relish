// /glossary — every word Relish underlines, with what it means and what it implies (src/content/glossary.json).
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import Icon from "../ui/Icon.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import { ENTRIES, KINDS, KIND } from "./data.js";
import "./glossary.css";

const SORTED = [...ENTRIES].sort((a, b) => a.term.localeCompare(b.term));
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

export default function GlossaryPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const { hash } = useLocation();

  useEffect(() => {
    const prev = document.title;
    document.title = "Words, decoded · Relish";
    return () => { document.title = prev; };
  }, []);
  // arriving from a term card (/glossary#g-<id>): show everything, open that word and scroll to it
  useEffect(() => {
    if (!hash) return undefined;
    setQ(""); setKind("all");
    const t = setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.open = true; el.scrollIntoView({ block: "start" }); }
    }, 60);
    return () => clearTimeout(t);
  }, [hash]);

  const list = useMemo(() => {
    const n = norm(q.trim());
    return SORTED.filter((e) => (kind === "all" || e.kind === kind)
      && (!n || norm([e.term, ...e.aliases, e.short].join(" ")).includes(n)));
  }, [q, kind]);
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k.id, ENTRIES.filter((e) => e.kind === k.id).length])), []);

  return (
    <div className="gl-page">
      <TopBar here="/glossary" />
      <PageHead icon="book" kicker="Glossary" title="Words, decoded"
        lede={`${ENTRIES.length} words you'll meet on Relish: what each one means, and what it quietly implies.`} />
      <main className="gl-main">
        <label className="gl-search">
          <Icon name="search" size={18} />
          <span className="gl-vh">Search the glossary</span>
          <input type="search" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search: ghee, cohort, B12…" />
        </label>
        <div className="gl-chips" role="group" aria-label="Filter by kind">
          <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")}><Icon name="list" size={16} /> All</button>
          {KINDS.map((k) => (
            <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(kind === k.id ? "all" : k.id)}>
              <Icon name={k.icon} size={16} /> {k.label} <span aria-hidden="true">· {counts[k.id]}</span>
            </button>
          ))}
        </div>
        <p className="gl-count" aria-live="polite">{list.length === ENTRIES.length ? `All ${list.length} words` : `${list.length} of ${ENTRIES.length} words`}</p>
        {list.length === 0 && <p className="gl-empty">No word matches that yet. Try a shorter search.</p>}
        {list.map((e) => (
          <Fold key={e.id} id={`g-${e.id}`} className="gl-entry" icon={KIND[e.kind]?.icon} title={e.term} preview={e.short} level={2}>
            {e.say && <p className="gl-entry-say">Say it: “{e.say}”</p>}
            <p className="gl-pop-short">{e.short}</p>
            <p className="gl-pop-imp"><b>What it implies:</b> {e.connotation}</p>
            {e.aliases.length > 0 && <p className="gl-entry-alias">Also written: {e.aliases.join(", ")}</p>}
            {e.image && (
              <figure className="gl-pop-fig">
                <img src={e.image} alt="" loading="lazy" decoding="async" width="140" height="104" />
                <figcaption>{e.imagePage ? <a href={e.imagePage} target="_blank" rel="noopener noreferrer">{e.imageCredit}</a> : e.imageCredit}</figcaption>
              </figure>
            )}
            {e.links.length > 0 && (
              <ul className="gl-pop-links">
                {e.links.map((l) => (
                  <li key={l.href}>
                    {l.href.startsWith("/")
                      ? <Link to={l.href}><Icon name={l.href.startsWith("/atlas") ? "map" : "book"} size={14} /> {l.label}</Link>
                      : <a href={l.href} target="_blank" rel="noopener noreferrer"><Icon name="source" size={14} /> {l.label} ↗</a>}
                  </li>
                ))}
              </ul>
            )}
          </Fold>
        ))}
        <Link className="gl-back" to="/articles"><Icon name="book" size={16} /> Back to the library</Link>
      </main>
    </div>
  );
}
