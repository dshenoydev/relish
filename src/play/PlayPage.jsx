// /play (the arcade hub), /play/:id (one game in its frame) and /play/prize (the printable pantry poster you unlock by
// filling the sticker book). Games are lazy; each gets { onFinish, relaxed } and calls onFinish({ score?, shiny?,
// learned? }) once. Nothing here is graded or timed across days: no streaks, no leaderboard, no accounts.
import { Suspense, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FORCE_MOTION, useReducedMotion } from "../story/motion";
import "../story/story.css";
import "./play.css";
import { RelishLogo } from "../logo";
import { GAMES, GAME } from "./registry";
import { award, usePrizes } from "./kit/prizes";
import { FxLayer, confetti } from "./kit/fx";
import { sfx, setSound, useSound } from "./kit/sfx";
import { BY_SLUG } from "../articles/meta";
import COMMUNITY from "../content/community.json";
import { FOODS, NUTRIENT_LABEL, UNITS, DECK_SOURCE, value } from "./kit/food";
import FoodSprite from "./kit/FoodSprite";

const mascot = (m) => `/story/${m}.webp`;

function Shell({ title, children, back }) {
  const on = useSound();
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} · Relish`;
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [title]);
  return (
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story pk${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#pk-main">Skip to the game</a>
        <nav className="st-bar pk-bar" aria-label="Relish">
          <Link to="/" className="st-bar-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.56} /></Link>
          <span className="pk-bar-r">
            {back && <Link to="/play" className="st-bar-atlas">← Arcade</Link>}
            <button type="button" className="pk-sound" aria-pressed={on} onClick={() => setSound(!on)}>{on ? "🔊 Sound on" : "🔈 Sound off"}</button>
            <Link to="/articles" className="st-bar-atlas">Articles →</Link>
          </span>
        </nav>
        <FxLayer />
        {children}
        <footer className="st-foot">
          <p>Every number in these games comes from a public food table or a sourced Relish article, linked in the game.</p>
          <p><Link to="/articles">All articles</Link> · <Link to="/for">Find your corner</Link> · <Link to="/play">The arcade</Link></p>
        </footer>
      </div>
    </MotionConfig>
  );
}

function Tilt({ children, className, to, style }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const move = (e) => {
    if (reduced) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
    ref.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
    ref.current.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
  };
  const leave = () => { ref.current.style.setProperty("--rx", "0deg"); ref.current.style.setProperty("--ry", "0deg"); };
  return <Link ref={ref} to={to} className={className} style={style} onPointerMove={move} onPointerLeave={leave}>{children}</Link>;
}

function StickerBook({ compact }) {
  const p = usePrizes();
  const got = GAMES.filter((g) => p.stickers[g.id]).length;
  return (
    <section className={`pk-book${compact ? " is-compact" : ""}`} aria-labelledby="pk-book-t">
      <div className="pk-book-head">
        <h2 id="pk-book-t">Sticker book <small>{got} of {GAMES.length}</small></h2>
        {got === GAMES.length
          ? <Link className="pk-btn" to="/play/prize">Open your prize →</Link>
          : <p>Finish every game to unlock the prize: a printable pantry poster built from the same numbers.</p>}
      </div>
      <ul className="pk-stickers">
        {GAMES.map((g) => {
          const s = p.stickers[g.id];
          return (
            <li key={g.id} className={`pk-sticker${s ? " is-got" : ""}${s?.shiny ? " is-shiny" : ""}`} style={{ "--c": g.color }}>
              <Link to={`/play/${g.id}`} aria-label={`${g.title}: ${s ? (s.shiny ? "shiny sticker" : "sticker") : "not yet"}`}>
                <img src={mascot(g.mascot)} alt="" />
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
  return (
    <Shell title="The arcade">
      <header className="pk-hero">
        <div className="pk-hero-chars" aria-hidden="true">
          {["char-dal", "char-mango", "char-lemon", "char-carrot"].map((m, i) => <img key={m} src={mascot(m)} alt="" style={{ "--i": i }} />)}
        </div>
        <span className="st-kicker">Play with your food</span>
        <h1 className="pk-title">The Relish <span>Arcade</span></h1>
        <p className="pk-dek">Small games built on real food tables and sourced articles. Play one in a few minutes, learn something you'll use at dinner.</p>
      </header>
      <main id="pk-main" className="pk-main">
        <Link to="/you" className="pk-feature">
          <span className="pk-cab-genre">Build your character</span>
          <b>Future you</b>
          <span>Make your character, pick your effort or your goal, and see who you are in 3, 6 or 12 months, off weeks included. Then find places near you to start.</span>
          <span className="pk-cab-cta">Create your character →</span>
        </Link>
        <div className="pk-cabinets">
          {GAMES.map((g, i) => (
            <Tilt key={g.id} to={`/play/${g.id}`} className="pk-cab" style={{ "--c": g.color, "--d": `${i * 60}ms` }}>
              <span className="pk-cab-glow" aria-hidden="true" />
              <span className="pk-cab-genre">{g.genre} · {g.minutes} min</span>
              <img className="pk-cab-char" src={mascot(g.mascot)} alt="" />
              <b className="pk-cab-title">{g.title}</b>
              <span className="pk-cab-blurb">{g.blurb}</span>
              <span className="pk-cab-cta">{p.stickers[g.id] ? (p.stickers[g.id].shiny ? "✨ Shiny · play again" : "★ Got it · play again") : "Play →"}</span>
            </Tilt>
          ))}
        </div>
        <StickerBook />
      </main>
    </Shell>
  );
}

function Finish({ g, result, onAgain }) {
  const reduced = useReducedMotion();
  const d = COMMUNITY.diya;
  const arts = g.articles.filter((s) => BY_SLUG[s]);
  return (
    <motion.section className="pk-finish" role="status" aria-labelledby="pk-fin-t"
      initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
      <motion.div className={`pk-fin-sticker${result.shiny ? " is-shiny" : ""}`} style={{ "--c": g.color }}
        initial={reduced ? false : { rotateY: 180, scale: 0.4 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: "spring", stiffness: 90, damping: 11 }}>
        <img src={mascot(g.mascot)} alt="" />
      </motion.div>
      <h2 id="pk-fin-t" className="pk-fin-title">{result.shiny ? "Shiny sticker!" : "Sticker earned"}</h2>
      {typeof result.score === "number" && <p className="pk-fin-score">Score {result.score}{result.best != null && result.best > result.score ? ` · your best ${result.best}` : ""}</p>}
      {!result.shiny && <p className="pk-fin-hint">For the shiny one: {g.challenge}</p>}
      {result.learned?.length > 0 && (
        <div className="pk-fin-learned">
          <h3>What you just saw</h3>
          <ul>{result.learned.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {arts.length > 0 && (
        <div className="pk-fin-read">
          <h3>Where these numbers come from</h3>
          <ul>{arts.map((s) => <li key={s}><Link to={`/articles/${s}`}>{BY_SLUG[s].title} →</Link></li>)}</ul>
        </div>
      )}
      {d?.enabled && (
        <aside className="pk-fin-coach">
          <p><b>Games teach the facts. A person helps them stick.</b> {d.name} turns this into your own week: your kitchen, your schedule, your bad Tuesdays.</p>
          <a className="pk-btn" href={d.cta.href}>{d.cta.label}</a>
          <small>{d.fineprint}</small>
        </aside>
      )}
      <div className="pk-fin-row">
        <button type="button" className="pk-btn" onClick={onAgain}>Play again</button>
        <Link className="pk-btn is-ghost" to="/play">Back to the arcade</Link>
      </div>
    </motion.section>
  );
}

function Frame({ g }) {
  const [stage, setStage] = useState("intro");
  const [relaxed, setRelaxed] = useState(false);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState(null);
  const prizes = usePrizes();
  const G = g.load;
  const finish = (r = {}) => {
    const best = prizes.best[g.id];
    award(g.id, r);
    sfx.win();
    confetti(r.shiny ? 200 : 110);
    setResult({ ...r, best });
    setStage("done");
    setTimeout(() => document.getElementById("pk-fin-t")?.scrollIntoView({ behavior: "smooth", block: "center" }), 350);
  };
  const again = () => { setResult(null); setRound((x) => x + 1); setStage("play"); };
  return (
    <Shell title={g.title} back>
      <main id="pk-main" className="pk-frame" style={{ "--c": g.color }}>
        <header className="pk-frame-head">
          <img className="pk-frame-char" src={mascot(g.mascot)} alt="" />
          <div>
            <span className="st-kicker">{g.genre}</span>
            <h1 className="pk-frame-title">{g.title}</h1>
          </div>
        </header>
        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.section key="intro" className="pk-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
              <p className="pk-intro-blurb">{g.blurb}</p>
              <p><b>How:</b> {g.how}</p>
              <p><b>Shiny sticker:</b> {g.challenge}</p>
              <div className="pk-fin-row">
                <button type="button" className="pk-btn is-big" onClick={() => { sfx.whoosh(); setStage("play"); }}>Start</button>
                {g.id === "kitchen-rush" || g.id === "sleep-defense"
                  ? <label className="pk-relax"><input type="checkbox" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} /> Relaxed mode (no clock)</label>
                  : null}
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
        <StickerBook compact />
      </main>
    </Shell>
  );
}

function Prize() {
  const p = usePrizes();
  const all = GAMES.every((g) => p.stickers[g.id]);
  const top = (n) => [...FOODS].filter((f) => value(f, n) > 0).sort((a, b) => value(b, n) - value(a, n)).slice(0, 5);
  return (
    <Shell title="Your pantry poster" back>
      <main id="pk-main" className="pk-poster-wrap">
        {!all && <p className="pk-locked">Fill the sticker book to unlock this poster. You can peek, though.</p>}
        <article className={`pk-poster${all ? "" : " is-peek"}`}>
          <header>
            <span className="st-kicker">Relish · pantry poster</span>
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
        {all && <button type="button" className="pk-btn is-big pk-noprint" onClick={() => window.print()}>Print it for the fridge</button>}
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
    <Shell title="Not here" back>
      <main id="pk-main" className="pk-main"><h1 className="pk-title">No game by that name.</h1><p><Link to="/play">Back to the arcade</Link></p></main>
    </Shell>
  );
  return <Frame key={g.id} g={g} />;
}
