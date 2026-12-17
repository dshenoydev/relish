// /glossary — every word Relish underlines, with what it means and what it implies (src/content/glossary.json).
// v2 (docs/v2-plan.md): at most 6 entities in the first viewport: the top bar, one search box, one kind filter (a tab
// row, data-group), the first terms and "Show all". Page copy has both worlds' words; the entries are as written.
import Figure from "./figures.jsx";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import Icon from "../ui/Icon.jsx";
import { PageHead, Fold, MoreList } from "../ui/Fold.jsx";
import { W, WorldIcon, useWords } from "../ui/world.jsx";
import { ENTRIES, KINDS, KIND } from "./data.js";
import "./glossary.css";

const SORTED = [...ENTRIES].sort((a, b) => a.term.localeCompare(b.term));
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
const FIRST = 2;   // terms shown before "Show all" (top bar + search + filter + 2 terms + "Show all" = 6 entities)

function Entry({ e }) {
  return (
    <Fold id={`g-${e.id}`} className="gl-entry" icon={KIND[e.kind]?.icon} title={e.term} preview={e.short} level={2}>
      {e.say && <p className="gl-entry-say">Say it: “{e.say}”</p>}
      <p className="gl-pop-short">{e.short}</p>
      {e.figure && <Figure name={e.figure} />}
      {e.how && <p className="gl-pop-short">{e.how}</p>}
      {e.connotation && <p className="gl-pop-imp"><b>What it implies:</b> {e.connotation}</p>}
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
  );
}

export default function GlossaryPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const { hash } = useLocation();
  const say = useWords();

  useEffect(() => {
    const prev = document.title;
    document.title = "Words, decoded · Relish";
    return () => { document.title = prev; };
  }, []);
  // arriving from a term card (/glossary#g-<id>): show everything, open that word (and the "Show all" list it sits in)
  useEffect(() => {
    if (!hash) return undefined;
    setQ(""); setKind("all");
    document.querySelector(".gl-list > .rl-more-btn")?.click();
    const t = setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      el.open = true;
      el.scrollIntoView({ block: "start" });
    }, 60);
    return () => clearTimeout(t);
  }, [hash]);

  const list = useMemo(() => {
    const n = norm(q.trim());
    return SORTED.filter((e) => (kind === "all" || e.kind === kind)
      && (!n || norm([e.term, ...e.aliases, e.short].join(" ")).includes(n)));
  }, [q, kind]);
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k.id, ENTRIES.filter((e) => e.kind === k.id).length])), []);
  const all = list.length === ENTRIES.length;

  return (
    <div className="gl-page rl-page">
      <TopBar here="/glossary" />
      <PageHead icon="book" kicker={{ real: "Glossary", cozy: "Word helper" }}
        title={{ real: "Words, decoded", cozy: "Big words, made friendly" }}
        lede={{
          real: `${ENTRIES.length} terms used on Relish: what each one means, and what it implies.`,
          cozy: `${ENTRIES.length} words you'll bump into on Relish, what they mean, and what they quietly hint at.`,
        }} />
      <main className="gl-main">
        <label className="gl-search">
          <WorldIcon name="search" size={18} />
          <span className="gl-vh">Search the glossary</span>
          <input type="search" value={q} onChange={(ev) => setQ(ev.target.value)}
            placeholder={say({ real: "Search: ghee, cohort, B12…", cozy: "Look up a word: ghee, cohort, B12…" })} />
        </label>
        <div className="gl-tabs rl-tabs" role="tablist" aria-label="Filter by kind" data-group="kinds">
          <button type="button" role="tab" aria-selected={kind === "all"} onClick={() => setKind("all")}>
            <W real="All" cozy="Everything" /> <span className="gl-tab-n">{ENTRIES.length}</span>
          </button>
          {KINDS.map((k) => (
            <button key={k.id} type="button" role="tab" aria-selected={kind === k.id} onClick={() => setKind(kind === k.id ? "all" : k.id)}>
              <WorldIcon name={k.icon} size={15} /> {k.label} <span className="gl-tab-n">{counts[k.id]}</span>
            </button>
          ))}
        </div>
        <p className="gl-count" aria-live="polite">
          {all
            ? <W real={`All ${list.length} terms, A to Z`} cozy={`All ${list.length} words, A to Z`} />
            : <W real={`${list.length} of ${ENTRIES.length} terms`} cozy={`${list.length} of ${ENTRIES.length} words`} />}
        </p>
        {list.length === 0 && <p className="gl-empty"><W real="No term matches that. Try a shorter search." cozy="No word matches that yet. Try a shorter search." /></p>}
        <MoreList key={kind + "|" + q} className="gl-list" items={list} initial={FIRST}
          label={all ? <W real="Show all terms" cozy="Show me all the words" /> : <W real="Show all matches" cozy="Show every match" />}
          render={(e) => <Entry key={e.id} e={e} />} />
      </main>
    </div>
  );
}
