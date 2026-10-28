// /articles: the library. A plain head, the "What brings you here?" finder, then browse: search, month and kind
// filters, and every shelf as a fold (preview first, open if curious). Reads only catalog.json, never article bodies.
// Layout rules: docs/ui-mobile.md.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useReducedMotion, FORCE_MOTION } from "../story/motion";
import "../story/story.css";
import "./articles.css";
import IntentFinder, { ArticleCard, HelpCard } from "./IntentFinder";
import { Motif } from "./ArticleScene";
import ArNav from "./ArNav";
import { PageHead, Fold, MoreList } from "../ui/Fold.jsx";
import { CATALOG, search, recommend, rightNow, nowMonth, MONTHS } from "./recommend";
import { KIND_ICON } from "./meta";

const SEASON_OF = (m) => (m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "fall");
const MOTIF_OF = { winter: "snow", spring: "petals", summer: "sun", fall: "leaves" };
const SEASONS = [["winter", "Winter", "moon"], ["spring", "Spring", "leaf"], ["summer", "Summer", "spark"], ["fall", "Fall", "leaf"]];
const KIND_ORDER = ["rescue", "train", "cook", "sleep", "quest", "mind", "science", "season", "festival", "vacation", "stretch", "work", "life", "goal", "home", "start"];
const KIND_PLURAL = { rescue: "When it goes off the rails", train: "Train", cook: "Kitchen life", sleep: "Sleep", quest: "Side quests", mind: "Mindset", science: "How it works", season: "Seasons", festival: "Festivals & fasts", vacation: "Getaways", stretch: "Hard stretches", work: "Work", life: "Life stages", goal: "Goals & conditions", home: "Home & culture", start: "Start here" };
const preview = (items) => items.slice(0, 3).map((a) => a.title).join(" · ");
const card = (a) => <ArticleCard key={a.slug} a={a} />;

function Shelf({ id, icon, title, items, open = false, initial = 6 }) {
  if (!items.length) return null;
  return (
    <Fold id={id} icon={icon} title={title} meta={String(items.length)} preview={preview(items)} defaultOpen={open} className="ar-fold">
      <MoreList items={items} initial={initial} render={card} className="ar-grid" />
    </Fold>
  );
}

export default function LibraryPage() {
  const reduced = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [kind, setKind] = useState(params.get("kind") || "");
  const [month, setMonth] = useState(Number(params.get("m")) || 0);
  const here = nowMonth();
  const season = SEASON_OF(here);

  useEffect(() => {
    const prev = document.title;
    document.title = "Library · Relish";
    return () => { document.title = prev; };
  }, []);
  useEffect(() => {
    const p = {};
    if (q) p.q = q;
    if (kind) p.kind = kind;
    if (month) p.m = String(month);
    setParams(p, { replace: true });
  }, [q, kind, month, setParams]);

  const list = useMemo(() => {
    let l = q.trim() ? search(q) : CATALOG;
    if (kind) l = l.filter((a) => a.kind === kind);
    if (month) l = l.filter((a) => a.months.includes(month));
    return l;
  }, [q, kind, month]);
  const filtered = !!(q.trim() || kind || month);
  // the same help cards as the finder: crisis, eating-disorder, medical red flags, no money for food
  const safety = useMemo(() => (q.trim() ? recommend(q).safety : null), [q]);
  const kinds = KIND_ORDER.filter((k) => CATALOG.some((a) => a.kind === k));

  return (
    <div className={`story ar ar-lib ar-season-${season}${FORCE_MOTION ? " force-motion" : ""}`}>
      <a className="st-skip" href="#ar-lib-main">Skip to the articles</a>
      <ArNav here="/articles" />

      <div className="ar-lib-head">
        <Motif motif={MOTIF_OF[season]} reduced={reduced} count={10} />
        <PageHead icon="book" kicker="Library" title="The Relish year"
          lede={`${CATALOG.length} three-minute reads for life in Boston. Every fact sourced.`} />
      </div>

      <IntentFinder compact title="What brings you here?" idleList={false} />

      <main id="ar-lib-main" className="ar-lib-main">
        <section className="ar-browse" aria-labelledby="ar-browse-t">
          <h2 id="ar-browse-t" className="ar-h2">Browse</h2>
          <label className="ar-search">
            <span className="sr-only">Search articles</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: diwali, night shift, toddler…" />
          </label>
          <div className="ar-row" role="group" aria-label="Pick a month">
            {MONTHS.map((name, i) => {
              const m = i + 1;
              return (
                <button key={m} type="button" className={`rl-chip ar-mchip${m === here ? " is-here" : ""}${m === month ? " is-on" : ""}`}
                  aria-pressed={m === month} onClick={() => setMonth(m === month ? 0 : m)}>
                  {name}{m === here && <small> · now</small>}
                </button>
              );
            })}
          </div>
          <div className="ar-row" role="group" aria-label="Filter by kind">
            <button type="button" className={`rl-chip${!kind ? " is-on" : ""}`} aria-pressed={!kind} onClick={() => setKind("")}>All</button>
            {kinds.map((k) => (
              <button key={k} type="button" className={`rl-chip${kind === k ? " is-on" : ""}`} aria-pressed={kind === k} onClick={() => setKind(kind === k ? "" : k)}>{KIND_PLURAL[k]}</button>
            ))}
          </div>
          {filtered && (
            <p className="ar-count" role="status">{list.length} article{list.length === 1 ? "" : "s"}{month ? ` for ${MONTHS[month - 1]}` : ""} · <button type="button" className="ar-clear" onClick={() => { setQ(""); setKind(""); setMonth(0); }}>clear</button></p>
          )}
        </section>

        {filtered && safety && <HelpCard kind={safety} />}
        {filtered ? (
          <MoreList items={safety === "crisis" || safety === "medical" ? [] : list} initial={12} render={card} className="ar-grid" />
        ) : (
          <div className="ar-shelves">
            <Shelf id="now" icon="clock" title={`Right now · ${MONTHS[here - 1]}`} items={rightNow(here, 4)} open initial={4} />
            <h2 className="ar-h2">By season</h2>
            {SEASONS.map(([s, name, icon]) => <Shelf key={s} id={s} icon={icon} title={name} items={CATALOG.filter((a) => a.season === s)} />)}
            <h2 className="ar-h2">By topic</h2>
            {kinds.map((k) => {
              // the off-the-rails shelf opens on its hub
              const items = CATALOG.filter((a) => a.kind === k).sort((x, y) => (y.slug === "back-on-track") - (x.slug === "back-on-track"));
              return <Shelf key={k} id={`k-${k}`} icon={KIND_ICON[k] || "leaf"} title={KIND_PLURAL[k]} items={items} />;
            })}
          </div>
        )}
      </main>

      <footer className="st-foot">
        <p>Relish explains food; it doesn't diagnose or treat. Every article links its sources.</p>
        <p><Link to="/story">The short version</Link> · <Link to="/atlas">The full atlas</Link> · <Link to="/glossary">Words, decoded</Link></p>
      </footer>
    </div>
  );
}
