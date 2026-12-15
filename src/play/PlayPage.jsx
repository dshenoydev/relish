// /play (the arcade hub), /play/:id (one game in its frame) and /play/prize (the printable pantry poster you unlock by
// filling the sticker book). Games are lazy; each gets { onFinish, relaxed } and calls onFinish({ score?, shiny?,
// learned? }) once. Nothing here is graded or timed across days: no streaks, no leaderboard, no accounts.
// Two worlds (docs/v2-plan.md): the page follows the --rl-* world tokens; words and pictures come in pairs (<W>), and
// the game stage is a "screen" whose look comes from the --pk-* tokens in play.css (both worlds, both defined there).
// The hub's first screen holds at most 6 entities: top bar, the genre tab row, 3 cabinets and "Show more".
import { Suspense, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FORCE_MOTION, useReducedMotion } from "../story/motion";
import "../story/story.css";
import "./play.css";
import TopBar from "../ui/TopBar.jsx";
import MusicSwitch from "../ui/MusicSwitch.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, useWorld } from "../ui/world.jsx";
import { GAMES, GAME, TABS } from "./registry";
import { award, usePrizes } from "./kit/prizes";
import { FxLayer, confetti } from "./kit/fx";
import { sfx, setSound, useSound } from "./kit/sfx";
import { photo } from "./kit/photos";
import { BY_SLUG } from "../articles/meta";
import COMMUNITY from "../content/community.json";
import { FOODS, NUTRIENT_LABEL, UNITS, DECK_SOURCE, value } from "./kit/food";
import FoodSprite from "./kit/FoodSprite";

const mascot = (m) => `/story/${m}.webp`;
const FIRST = 3;

// the cabinet / header picture: a photograph (Grounded) or the voxel mascot (Approachable)
function GamePic({ g, className }) {
  const ph = photo(g.photo);
  const cozy = <img className={`${className} is-mascot`} src={mascot(g.mascot)} alt="" />;
  if (!ph) return <W real={<span className={`${className} is-blank`} aria-hidden="true" style={{ "--c": g.color }} />} cozy={cozy} />;
  return <W real={<img className={`${className} is-photo`} src={ph.src} alt="" loading="lazy" />} cozy={cozy} />;
}

function Shell({ title, children }) {
  const on = useSound();
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} · Relish`;
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [title]);
  return (
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story pk rl-page${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#pk-main">Skip to the game</a>
        <TopBar here="/play" extra={<>
          <button type="button" className="rl-key pk-sound" aria-pressed={on} aria-label={on ? "Sound on. Turn off" : "Sound off. Turn on"} onClick={() => setSound(!on)}>
            <i className="pk-sound-ic" aria-hidden="true">{on ? "🔊" : "🔈"}</i><span>{on ? "Sound on" : "Sound off"}</span>
          </button>
          {/* each game's theme follows the route (src/content/music.json); this is the same switch as in the menus */}
          <MusicSwitch variant="key" />
        </>} />
        <FxLayer />
        {children}
        <SiteFooter />
      </div>
    </MotionConfig>
  );
}

function Cabinet({ g, got }) {
  return (
    <Link to={`/play/${g.id}`} className="pk-cab" data-entity="cabinet" style={{ "--c": g.color }}>
      <span className="pk-cab-pic"><GamePic g={g} className="pk-cab-img" /></span>
      <span className="pk-cab-body">
        <span className="pk-cab-genre">{g.genre} · {g.minutes} min</span>
        <b className="pk-cab-title">{g.title}</b>
        <span className="pk-cab-blurb">{g.blurb}</span>
        <span className="pk-cab-cta">
          {got ? (got.shiny ? <W real="Shiny sticker · play again" cozy="✨ Shiny! Play again" /> : <W real="Sticker earned · play again" cozy="★ Got it! Play again" />) : <W real="Play" cozy="Play →" />}
        </span>
      </span>
    </Link>
  );
}

function StickerBook({ compact }) {
  const p = usePrizes();
  const got = GAMES.filter((g) => p.stickers[g.id]).length;
  return (
    <section className={`pk-book${compact ? " is-compact" : ""}`} aria-labelledby={compact ? undefined : "pk-book-t"} aria-label={compact ? "Sticker book" : undefined}>
      <div className="pk-book-head">
        {!compact && <h2 id="pk-book-t"><W real="Sticker book" cozy="Your sticker book" /> <small>{got} of {GAMES.length}</small></h2>}
        {got === GAMES.length
          ? <Link className="rl-btn" to="/play/prize">Open your prize</Link>
          : <p>Finish every game to unlock the prize: a printable pantry poster built from the same numbers.{compact ? ` ${got} of ${GAMES.length} so far.` : ""}</p>}
      </div>
      <ul className="pk-stickers">
        {GAMES.map((g) => {
          const s = p.stickers[g.id];
          return (
            <li key={g.id} className={`pk-sticker${s ? " is-got" : ""}${s?.shiny ? " is-shiny" : ""}`} style={{ "--c": g.color }}>
              <Link to={`/play/${g.id}`} aria-label={`${g.title}: ${s ? (s.shiny ? "shiny sticker" : "sticker") : "not yet"}`}>
                <GamePic g={g} className="pk-sticker-img" />
                <span>{g.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Hub() {
  const p = usePrizes();
  const [tab, setTab] = useState(() => { try { return sessionStorage.getItem("relish.play.tab") || "all"; } catch { return "all"; } });
  const pick = (t) => { setTab(t); try { sessionStorage.setItem("relish.play.tab", t); } catch { /* private mode */ } };
  const list = tab === "all" || tab === "stickers" ? GAMES : GAMES.filter((g) => g.tab === tab);
  const tabs = [...TABS, { id: "stickers", label: "Stickers" }];
  const onKey = (e) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    pick(next.id);
    e.currentTarget.querySelector(`[data-tab="${next.id}"]`)?.focus();
  };
  return (
    <Shell title="The arcade">
      <header className="rl-head pk-head">
        <div className="rl-head-row"><p className="rl-head-kicker"><W real="Arcade" cozy="Play with your food" /></p></div>
        <h1 className="rl-head-title"><W real="The Relish Arcade" cozy="The Relish Arcade!" /></h1>
        <p className="rl-head-lede">
          <W real={`${GAMES.length} short games built on public food tables and sourced articles. Ungraded; a few minutes each.`}
            cozy={`${GAMES.length} little games made from real food numbers. Play one before dinner, use it at dinner.`} />
        </p>
      </header>
      <main id="pk-main" className="pk-main">
        <div className="rl-tabs pk-tabs" role="tablist" aria-label="Game types" data-group="tabs" onKeyDown={onKey}>
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" data-tab={t.id} aria-selected={tab === t.id} tabIndex={tab === t.id ? 0 : -1}
              aria-controls="pk-panel" onClick={() => pick(t.id)}>{t.label}</button>
          ))}
        </div>
        <div id="pk-panel" role="tabpanel" aria-label={tabs.find((t) => t.id === tab)?.label}>
          {tab === "stickers" ? <StickerBook /> : (
            <>
              <div className="pk-cabinets">{list.slice(0, FIRST).map((g) => <Cabinet key={g.id} g={g} got={p.stickers[g.id]} />)}</div>
              {list.length > FIRST && (
                <details className="rl-more-rest pk-more" key={tab}>
                  <summary className="rl-more-btn">Show more ({list.length - FIRST} more)</summary>
                  <div className="pk-cabinets">
                    {list.slice(FIRST).map((g) => <Cabinet key={g.id} g={g} got={p.stickers[g.id]} />)}
                    {tab === "all" && (
                      <Link to="/you" className="pk-cab is-feature" data-entity="cabinet">
                        <span className="pk-cab-body">
                          <span className="pk-cab-genre">Build your character</span>
                          <b className="pk-cab-title">Future you</b>
                          <span className="pk-cab-blurb">Pick your effort or your goal and see who you are in 3, 6 or 12 months, off weeks included.</span>
                          <span className="pk-cab-cta">Open Future you</span>
                        </span>
                      </Link>
                    )}
                  </div>
                </details>
              )}
            </>
          )}
        </div>
      </main>
    </Shell>
  );
}

const COACH_NO = "relish.play.coach-no";   // "No thanks" on the coach card is remembered and never asked again
function Finish({ g, result, onAgain }) {
  const reduced = useReducedMotion();
  const d = COMMUNITY.diya;
  const [ask, setAsk] = useState(() => { try { return !localStorage.getItem(COACH_NO); } catch { return true; } });
  const no = () => { try { localStorage.setItem(COACH_NO, "1"); } catch { /* private mode */ } setAsk(false); };
  const arts = g.articles.filter((s) => BY_SLUG[s]);
  return (
    <motion.section className="pk-finish" role="status" aria-labelledby="pk-fin-t"
      initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className={`pk-fin-sticker${result.shiny ? " is-shiny" : ""}`} style={{ "--c": g.color }}>
        <GamePic g={g} className="pk-fin-img" />
      </div>
      <h2 id="pk-fin-t" className="pk-fin-title">
        {result.shiny ? <W real="Finished: shiny sticker added" cozy="Shiny sticker!" /> : <W real="Finished: sticker added" cozy="Sticker earned!" />}
      </h2>
      {typeof result.score === "number" && <p className="pk-fin-score">Score {result.score}{result.best != null && result.best > result.score ? ` · your best ${result.best}` : ""}</p>}
      {!result.shiny && <p className="pk-fin-hint">For the shiny one: {g.challenge}</p>}
      {result.learned?.length > 0 && (
        <div className="pk-fin-learned">
          <h3><W real="What you saw" cozy="What you just saw" /></h3>
          <ul>{result.learned.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {arts.length > 0 && (
        <div className="pk-fin-read">
          <h3>Read more</h3>
          <ul>{arts.map((s) => <li key={s}><Link to={`/articles/${s}`}>{BY_SLUG[s].title}</Link></li>)}</ul>
        </div>
      )}
      {d?.enabled && ask && (
        <aside className="pk-fin-coach">
          <p><b>Games teach the facts. A person helps them stick.</b> {d.name} turns this into your own week: your kitchen, your schedule, your bad Tuesdays.</p>
          <div className="pk-fin-row"><a className="rl-btn" href={d.cta.href}>{d.cta.label}</a><button type="button" className="rl-btn" onClick={no}>No thanks</button></div>
          <small>{d.fineprint}</small>
        </aside>
      )}
      <p className="pk-fin-hint"><W real="That is a full round. This is a good place to stop." cozy="That's a full round. Good place to stop, if you like." /></p>
      <div className="pk-fin-row">
        <Link className="rl-btn" to="/play">I'm done</Link>
        <button type="button" className="rl-btn" onClick={onAgain}>Play again</button>
      </div>
    </motion.section>
  );
}

function Frame({ g }) {
  const [stage, setStage] = useState("intro");
  const [relaxed, setRelaxed] = useState(false);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState(null);
  const [world] = useWorld();
  const prizes = usePrizes();
  const G = g.load;
  const finish = (r = {}) => {
    const best = prizes.best[g.id];
    award(g.id, r);
    sfx.win();
    if (world === "cozy") confetti(r.shiny ? 200 : 110);       // the grounded world celebrates quietly
    setResult({ ...r, best });
    setStage("done");
    setTimeout(() => document.getElementById("pk-fin-t")?.scrollIntoView({ behavior: "smooth", block: "center" }), 350);
  };
  const again = () => { setResult(null); setRound((x) => x + 1); setStage("play"); };
  return (
    <Shell title={g.title}>
      <main id="pk-main" className="pk-frame" style={{ "--c": g.color }}>
        <header className="pk-frame-head">
          <GamePic g={g} className="pk-frame-img" />
          <div>
            <p className="rl-head-kicker">Arcade · {g.genre}</p>
            <h1 className="pk-frame-title">{g.title}</h1>
          </div>
        </header>
        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.section key="intro" className="pk-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="pk-intro-blurb">{g.blurb}</p>
              <p><b>How:</b> {g.how}</p>
              <p><b>Shiny sticker (optional):</b> {g.challenge}</p>
              <div className="pk-fin-row is-left">
                <button type="button" className="rl-btn pk-start" onClick={() => { sfx.whoosh(); setStage("play"); }}>Start</button>
                {g.relaxable && <label className="pk-relax"><input type="checkbox" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} /> Relaxed mode (no clock)</label>}
              </div>
            </motion.section>
          )}
          {stage !== "intro" && (
            <motion.div key={`play-${round}`} className="pk-stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Suspense fallback={<p className="pk-loading">Setting the table…</p>}>
                <G onFinish={stage === "play" ? finish : () => {}} relaxed={relaxed} />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
        {stage === "done" && result && <Finish g={g} result={result} onAgain={again} />}
        <details className="rl-fold pk-book-fold">
          <summary className="rl-fold-sum"><span className="rl-fold-text"><span className="rl-fold-title">Sticker book</span></span></summary>
          <div className="rl-fold-body"><StickerBook compact /></div>
        </details>
      </main>
    </Shell>
  );
}

function Prize() {
  const p = usePrizes();
  const all = GAMES.every((g) => p.stickers[g.id]);
  const top = (n) => [...FOODS].filter((f) => value(f, n) > 0).sort((a, b) => value(b, n) - value(a, n)).slice(0, 5);
  return (
    <Shell title="Your pantry poster">
      <main id="pk-main" className="pk-poster-wrap">
        {!all && <p className="pk-locked">Fill the sticker book to unlock this poster. You can peek, though.</p>}
        <article className={`pk-poster${all ? "" : " is-peek"}`}>
          <header>
            <p className="rl-head-kicker">Relish · pantry poster</p>
            <h1>Who brings what</h1>
            <p>The five richest foods in our game deck for each nutrient, per 100 g. Dry dals and grains are weighed uncooked.</p>
          </header>
          <div className="pk-poster-grid">
            {Object.keys(NUTRIENT_LABEL).map((n) => (
              <section key={n}>
                <h2>{NUTRIENT_LABEL[n]}</h2>
                <ol>{top(n).map((f) => <li key={f.id}><FoodSprite id={f.id} size={34} decorative /> <span>{f.name}</span> <b>{value(f, n)} {UNITS[n]}</b></li>)}</ol>
              </section>
            ))}
          </div>
          <footer>{DECK_SOURCE.text}</footer>
        </article>
        {all && <button type="button" className="rl-btn pk-noprint" onClick={() => window.print()}>Print it for the fridge</button>}
      </main>
    </Shell>
  );
}

export default function PlayPage() {
  const { id } = useParams();
  if (!id) return <Hub />;
  if (id === "prize") return <Prize />;
  const g = GAME[id];
  if (!g) return (
    <Shell title="Not here">
      <main id="pk-main" className="pk-main"><h1 className="rl-head-title">No game by that name.</h1><p><Link to="/play">Back to the arcade</Link></p></main>
    </Shell>
  );
  return <Frame key={g.id} g={g} />;
}
