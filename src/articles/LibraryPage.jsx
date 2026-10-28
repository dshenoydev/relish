// /articles: the library. "I'm coming to Relish because…" finder, the Boston year as a month ribbon (tap a month to
// see what's useful then), search, and filters by kind. Reads only catalog.json, never article bodies.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MotionConfig, motion, AnimatePresence } from "framer-motion";
import { useReducedMotion, FORCE_MOTION } from "../story/motion";
import "../story/story.css";
import "./articles.css";
import HandTitle from "../story/HandTitle";
import { RelishLogo } from "../logo";
import IntentFinder, { ArticleCard, HelpCard } from "./IntentFinder";
import ArticleArt from "./ArticleArt";
import { Motif } from "./ArticleScene";
import { CATALOG, search, recommend, rightNow, nowMonth, KIND_LABEL, MONTHS } from "./recommend";
import { SEASON_CLIP, artReady } from "./art";

const SEASON_OF = (m) => (m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "fall");
const MOTIF_OF = { winter: "snow", spring: "petals", summer: "sun", fall: "leaves" };
const KIND_ORDER = ["rescue", "train", "cook", "sleep", "quest", "mind", "science", "season", "festival", "vacation", "stretch", "work", "life", "goal", "home", "start"];
const KIND_PLURAL = { rescue: "When it goes off the rails", train: "Train", cook: "Kitchen life", sleep: "Sleep", quest: "Side quests: find what feeds you", mind: "Mindset", science: "How it works", season: "Seasons", festival: "Festivals & fasts", vacation: "Getaways", stretch: "Hard stretches", work: "Work", life: "Life stages", goal: "Goals & conditions", home: "Home & culture", start: "Start here" };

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
    document.title = "The Relish year · Relish";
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
  const monthFest = (m) => CATALOG.filter((a) => a.months.includes(m) && (a.kind === "festival" || a.kind === "vacation" || a.kind === "stretch")).map((a) => a.title);
  const clip = SEASON_CLIP[season];
  const pop = (i) => (reduced ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { type: "spring", stiffness: 240, damping: 24, delay: Math.min(i, 12) * 0.03 } });

  return (
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story ar ar-lib ar-season-${season}${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#ar-lib-main">Skip to the articles</a>
        <nav className="st-bar" aria-label="Relish">
          <Link to="/" className="st-bar-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.56} /></Link>
          <span className="ar-bar-r">
            <Link to="/for" className="st-bar-atlas">Find your corner</Link>
            <Link to="/play" className="st-bar-atlas">Arcade</Link>
            <Link to="/you" className="st-bar-atlas">Future you</Link>
            <Link to="/story" className="st-bar-atlas">The short version →</Link>
          </span>
        </nav>

        <header className="ar-hero ar-lib-hero">
          <Motif motif={MOTIF_OF[season]} reduced={reduced} count={24} />
          <div className="ar-hero-inner">
            <span className="st-kicker">Boston · all year</span>
            <HandTitle as="h1" text="The Relish year" className="ar-title" />
            <p className="ar-dek">Short, scrollable, actually useful. Seasons, festivals, getaways and the long grey stretches in between. {CATALOG.length} of them, every fact sourced.</p>
          </div>
          {artReady(clip) && <div className="ar-hero-art ar-lib-clip"><ArticleArt name={clip} /></div>}
        </header>

        <IntentFinder compact />

        <section className="ar-year" aria-labelledby="ar-year-t">
          <h2 id="ar-year-t" className="ar-block-title">Your year in Boston</h2>
          <div className="ar-ribbon" role="group" aria-label="Pick a month">
            {MONTHS.map((name, i) => {
              const m = i + 1;
              const s = SEASON_OF(m);
              const fest = monthFest(m);
              return (
                <motion.button key={m} type="button" className={`ar-month ar-s-${s}${m === here ? " is-here" : ""}${m === month ? " is-on" : ""}`}
                  aria-pressed={m === month} onClick={() => setMonth(m === month ? 0 : m)}
                  initial={reduced ? false : { opacity: 0, y: 30, rotate: i % 2 ? 4 : -4 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true }} transition={{ type: "spring", stiffness: 200, damping: 18, delay: i * 0.04 }}>
                  {m === here && <span className="ar-here">you are here</span>}
                  <span className="ar-month-n">{name}</span>
                  <span className="ar-month-f">{fest.slice(0, 2).join(" · ") || " "}</span>
                  <span className="ar-month-c">{CATALOG.filter((a) => a.months.includes(m)).length} reads</span>
                </motion.button>
              );
            })}
          </div>
        </section>

        <main id="ar-lib-main" className="ar-lib-main">
          <div className="ar-filters">
            <label className="ar-search">
              <span className="sr-only">Search articles</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: diwali, night shift, ozempic, toddler…" />
            </label>
            <div className="ar-kinds" role="group" aria-label="Filter by kind">
              <button type="button" className={`rl-chip${!kind ? " is-on" : ""}`} onClick={() => setKind("")}>All</button>
              {KIND_ORDER.filter((k) => CATALOG.some((a) => a.kind === k)).map((k) => (
                <button key={k} type="button" className={`rl-chip${kind === k ? " is-on" : ""}`} onClick={() => setKind(kind === k ? "" : k)}>{KIND_PLURAL[k]}</button>
              ))}
            </div>
            {filtered && (
              <p className="ar-count" role="status">{list.length} article{list.length === 1 ? "" : "s"}{month ? ` for ${MONTHS[month - 1]}` : ""} · <button type="button" className="ar-clear" onClick={() => { setQ(""); setKind(""); setMonth(0); }}>clear</button></p>
            )}
          </div>

          {filtered && safety && <HelpCard kind={safety} />}
          {filtered ? (
            <div className="ar-grid">
              <AnimatePresence mode="popLayout">
                {(safety === "crisis" || safety === "medical" ? [] : list).map((a, i) => <motion.div key={a.slug} layout={!reduced} {...pop(i)}><ArticleCard a={a} /></motion.div>)}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <section className="ar-shelf">
                <h2 className="ar-block-title">Right now in Boston</h2>
                <div className="ar-grid">{rightNow(here, 6).map((a, i) => <motion.div key={a.slug} {...pop(i)}><ArticleCard a={a} big={i === 0} /></motion.div>)}</div>
              </section>
              {KIND_ORDER.map((k) => {
                // the off-the-rails shelf opens on its hub
                const items = CATALOG.filter((a) => a.kind === k).sort((x, y) => (y.slug === "back-on-track") - (x.slug === "back-on-track"));
                if (!items.length) return null;
                return (
                  <section key={k} className="ar-shelf">
                    <h2 className="ar-block-title">{KIND_PLURAL[k]}</h2>
                    <div className="ar-grid">{items.map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
                  </section>
                );
              })}
            </>
          )}
        </main>

        <footer className="st-foot">
          <p>Relish explains food; it doesn't diagnose or treat. Every article links its sources.</p>
          <p><Link to="/story">The short version</Link> · <Link to="/atlas">The full atlas</Link></p>
        </footer>
      </div>
    </MotionConfig>
  );
}
