// /certified/track/:track. Order on purpose: the people, then whether the work sounds fun (a taste of it, a video, a
// quiz, what the exam is like), then time, a plan, and only then the checklists. Data and its rules: tracks.js.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import Icon from "../ui/Icon.jsx";
import { Fold } from "../ui/Fold.jsx";
import groups from "../plate/build/groups.json";
import { trackById, TRACKS, PEOPLE, VIDEOS, QUIZ, METHOD, PAPERS } from "./tracks.js";
import { ladder, ruledOut, assembleMock, shuffle, score, announce, SECONDS } from "./practice.js";
import { W } from "../ui/world.jsx";
import { ROUTES, SOURCES, COUNTRIES, CHECKED, readOn } from "./routes.js";
import Scene from "./Scene.jsx";
import { WordsProvider, Words, split } from "./Words.jsx";
import { TERM } from "./terms.js";
import "./certified.css";
import "./tracks.css";

const LEVEL = { trials: "Several studies", small: "Small trials", one: "One study", observational: "A link, not proof", custom: "Habit, not biology", none: "No good study found" };
const nice = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const Out = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children} <Icon name="external" size={14} /><span className="rl-sr"> (opens in a new tab)</span></a>;

function Proof({ q }) {
  if (!q.length) return null;
  return (
    <details className="ct-src">
      <summary>Where this comes from</summary>
      <ul>{q.map(([k, words], i) => <li key={i}><q>{words}</q> <Out href={SOURCES[k][2]}>{SOURCES[k][0]}: {SOURCES[k][1]}</Out></li>)}</ul>
      <p>Read on {nice(readOn(q[0][0]))}.</p>
    </details>
  );
}

function Person({ p }) {
  const paper = p.paper && PAPERS[p.paper], [who, , url] = SOURCES[p.page];
  return (
    <li className="tk-person">
      <span className="tk-face" aria-hidden="true">{p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
      <h3>{p.name}</h3>
      <p className="tk-as">{p.as}</p>
      {p.quotes ? p.q.map(([, words], i) => <blockquote key={i}>“{words}”</blockquote>) : <ul>{p.say.map((s) => <li key={s}><Words text={s} /></li>)}</ul>}
      {paper && (
        <details className="ct-src">
          <summary>One paper, and what it did well</summary>
          <p><Out href={paper.url}>{paper.t}</Out></p>
          <p><b>Found:</b> <Words text={paper.found} /></p>
          <p><b>Done well:</b> <Words text={paper.well} /></p>
          <p className="ct-why">Cited by {paper.cited} articles in PubMed Central, a free archive of papers.</p>
          <ul>{paper.q.map(([, words]) => <li key={words}><q>{words}</q></li>)}</ul>
        </details>
      )}
      <p><Out href={url}>{p.quotes ? `Read them all: ${who}` : "Their own page"}</Out></p>
      {!p.quotes && <Proof q={p.q} />}
    </li>
  );
}

function Lesson({ id }) {
  const c = groups.claims[id];
  return (
    <li className="tk-lesson">
      <p><span className={"tk-lv tk-lv-" + c.level}>{LEVEL[c.level]}</span> <Words text={c.text} /></p>
      <details className="ct-src">
        <summary>The source, in its own words</summary>
        <ul>{c.quotes.map(([k, words]) => <li key={words}><q>{words}</q> <Out href={groups.sources[k].url}>{groups.sources[k].cite}</Out></li>)}</ul>
      </details>
    </li>
  );
}

function Video({ id }) {
  const [on, setOn] = useState(false), [title, channel] = VIDEOS[id];
  return (
    <li className="tk-video">
      {on ? <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : <button type="button" onClick={() => setOn(true)}><span aria-hidden="true">▶</span> Play</button>}
      <p><b>{title}</b><br />{channel}</p>
    </li>
  );
}

// The source behind one answer, from the plate's checked claims.
function Source({ claim }) {
  if (!claim) return null;
  return <details className="ct-src"><summary>The source</summary><ul>{groups.claims[claim].quotes.map(([k, words]) => <li key={words}><q>{words}</q> <Out href={groups.sources[k].url}>{groups.sources[k].cite}</Out></li>)}</ul></details>;
}

// Up to three hints, opened one at a time (practice.js decides which answers each one rules out). Before a pick only.
function Hints({ item, open, onOpen }) {
  const { steps, skipped } = ladder(item), choices = item[1];
  return (
    <div className="tk-hints">
      {steps.slice(0, open).map((s, n) => (
        <p key={n}><b>Hint {n + 1}.</b> {s.kind === "text" ? <Words text={s.text} />
          : <W real={`Not ${s.ks.map((k) => `“${choices[k]}”`).join(" or ")}.`} cozy={`You can cross off ${s.ks.map((k) => `“${choices[k]}”`).join(" and ")}.`} />}</p>
      ))}
      {open < steps.length && <button type="button" onClick={onOpen}><W real={`${open ? "Next hint" : "A hint"} (${open + 1} of ${steps.length})`} cozy={`${open ? "One more nudge" : "A nudge"} (${open + 1} of ${steps.length})`} /></button>}
      {open > 0 && open === steps.length && skipped && <p className="ct-why"><W real="No further hint: ruling out another answer would give it away." cozy="That is every hint: one more would give the answer away." /></p>}
    </div>
  );
}

function Quiz({ items }) {
  const [pick, setPick] = useState({}), [open, setOpen] = useState({});
  return (
    <>
      <p className="ct-why">Our own questions, not from any real exam. Nothing is saved.</p>
      <ol className="tk-quiz">
        {items.map((item, i) => {
          const [q, choices, right, why, claim] = item, out = pick[i] === undefined ? ruledOut(item, open[i] || 0) : [];
          return (
            <li key={q}>
              <p><Words text={q} /></p>
              <div role="group" aria-label={`Answers to question ${i + 1}`}>
                {choices.map((c, k) => <button key={c} type="button" aria-pressed={pick[i] === k} disabled={out.includes(k)} className={out.includes(k) ? "is-out" : pick[i] === k ? (k === right ? "is-right" : "is-not") : ""} onClick={() => setPick((p) => ({ ...p, [i]: k }))}>{c}</button>)}
              </div>
              {pick[i] === undefined && <Hints item={item} open={open[i] || 0} onOpen={() => setOpen((o) => ({ ...o, [i]: (o[i] || 0) + 1 }))} />}
              <p className="tk-answer" aria-live="polite">{pick[i] === undefined ? "" : <><b>{pick[i] === right ? "Yes." : `Not quite. It is “${choices[right]}”.`}</b> <Words text={why} /></>}</p>
              {pick[i] !== undefined && <Source claim={claim} />}
            </li>
          );
        })}
      </ol>
    </>
  );
}

// Practice mock: every track's questions, one at a time, a timer only if the reader asks for it. Nothing is kept.
const trackName = (id) => TRACKS.find((x) => x.id === id).name;
function Mock({ first }) {
  const base = useMemo(() => assembleMock(QUIZ, first), [first]);
  const [seed, setSeed] = useState(0), list = useMemo(() => (seed ? shuffle(base, seed) : base), [base, seed]);
  const [at, setAt] = useState(-1), [picks, setPicks] = useState({}); // at: -1 = not started, list.length = finished
  const [timed, setTimed] = useState(false), [paused, setPaused] = useState(false), [left, setLeft] = useState(SECONDS), [said, setSaid] = useState("");
  const head = useRef(null);
  const asking = at >= 0 && at < list.length, running = timed && !paused && asking && left > 0;
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => { if (timed && asking && announce(left)) setSaid(left ? `${left} seconds left.` : "Time is up for this question."); }, [left, timed, asking]);
  useEffect(() => { if (at >= 0) head.current?.focus(); }, [at]);
  const go = (to) => { setAt(to); setLeft(SECONDS); setPaused(false); setSaid(""); };
  const toggleTime = () => { setTimed((v) => !v); setLeft(SECONDS); setPaused(false); setSaid(""); };
  const again = () => { setSeed((s) => s + 1); setPicks({}); go(0); };
  const timer = (
    <div className="tk-timer">
      <button type="button" aria-pressed={timed} onClick={toggleTime}>Time me: {SECONDS} seconds a question</button>
      {timed && asking && <>
        <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} disabled={!left}>{paused ? "Carry on" : "Pause"}</button>
        <span className="tk-clock" aria-hidden="true">{left} s</span>
        <span className="tk-bar" aria-hidden="true"><span style={{ width: `${(100 * left) / SECONDS}%` }} /></span>
      </>}
      <span className="rl-sr" aria-live="polite">{said}</span>
    </div>
  );

  if (at < 0) return (
    <div className="tk-mock">
      <p className="ct-why">All {list.length} are our own questions, not from any real exam. <W real="Questions from the other three tracks are mixed in." cozy="The other three jobs' questions are in here too." /></p>
      {timer}
      <button type="button" className="tk-go-mock" onClick={() => go(0)}><W real="Start the mock" cozy="Let's go" /></button>
    </div>
  );

  if (at >= list.length) {
    const n = score(list, picks);
    return (
      <div className="tk-mock">
        <h4 ref={head} tabIndex={-1}>You got {n} of {list.length}.</h4>
        <ol className="tk-review">
          {list.map(({ track, item: [q, choices, right, why, claim] }, i) => (
            <li key={q}>
              <p className="tk-from">{trackName(track)}</p>
              <p><Words text={q} /></p>
              <p><b>{picks[i] === undefined ? "Skipped." : picks[i] === right ? "Yours, and right." : `You picked “${choices[picks[i]]}”.`}</b> The answer: “{choices[right]}”. <Words text={why} /></p>
              <Source claim={claim} />
            </li>
          ))}
        </ol>
        <button type="button" className="tk-go-mock" onClick={again}><W real="Try again, in a new order" cozy="Another go, shuffled" /></button>
      </div>
    );
  }

  const { track, item: [q, choices] } = list[at], last = at === list.length - 1;
  return (
    <div className="tk-mock">
      <p className="tk-from" ref={head} tabIndex={-1}>Question {at + 1} of {list.length} · <W real={`${trackName(track)} track`} cozy={`from the ${trackName(track)} page`} /></p>
      <p><Words text={q} /></p>
      <div className="tk-quiz" role="group" aria-label={`Answers to question ${at + 1}`}>
        {choices.map((c, k) => <button key={c} type="button" aria-pressed={picks[at] === k} className={picks[at] === k ? "is-picked" : ""} onClick={() => setPicks((p) => ({ ...p, [at]: k }))}>{c}</button>)}
      </div>
      {timed && left === 0 && <p className="ct-why">Time is up. Pick an answer, or go on.</p>}
      {timer}
      <button type="button" className="tk-go-mock" onClick={() => go(at + 1)}>{last ? "See how you did" : picks[at] === undefined ? "Skip" : "Next"}</button>
    </div>
  );
}

// Flashcards: the words this track's own pages use (terms.js), one at a time. Term first, tap for the meaning.
const wordsOf = (t) => {
  const text = [t.line, t.degree, t.fun, t.hard, t.exam, ...t.facts.map((f) => f.t), ...QUIZ[t.id].flatMap(([q, , , why]) => [q, why]),
    ...ROUTES.filter((r) => t.routes.includes(r.id)).flatMap((r) => r.steps.flatMap((x) => [x.t, x.why, x.do]))];
  return [...new Set(text.flatMap((x) => split(x).filter(Array.isArray).map(([id]) => id)))];
};

function Cards({ ids }) {
  const [i, setI] = useState(0), [turned, setTurned] = useState(false);
  const term = TERM[ids[i]], src = term.src && SOURCES[term.src];
  const go = (d) => { setI((i + d + ids.length) % ids.length); setTurned(false); };
  return (
    <div className="tk-cards">
      <button type="button" className="tk-card" data-no-gloss aria-live="polite" onClick={() => setTurned((v) => !v)}>
        {turned ? <span>{term.d}</span> : <><b>{term.t}</b><small>Tap to turn</small></>}
      </button>
      {turned && src && <p><Out href={src[2]}>{src[0]}: {src[1]}</Out></p>}
      <div className="tk-cardnav">
        <button type="button" onClick={() => go(-1)}>Previous</button>
        <span>{i + 1} of {ids.length}</span>
        <button type="button" onClick={() => go(1)}>Next</button>
      </div>
    </div>
  );
}

// "when and where, what gets in the way, what I'll do then": kept on this device only
function Plan({ id }) {
  const KEY = "relish.nutcert.plan." + id;
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window */ } }, [KEY, v]);
  // Tap a ready answer to fill the box, then change it, or type your own.
  const field = (k, label, ready) => (
    <div className="tk-field">
      <label><span>{label}</span><input type="text" maxLength={300} value={v[k] || ""} onChange={(e) => setV((o) => ({ ...o, [k]: e.target.value }))} /></label>
      <div className="tk-ready" role="group" aria-label={`Ready answers: ${label}`}>
        {ready.map((r) => <button key={r} type="button" aria-pressed={v[k] === r} onClick={() => setV((o) => ({ ...o, [k]: r }))}>{r}</button>)}
      </div>
    </div>
  );
  return (
    <div className="tk-plan">
      {field("want", "What I want from this", ["A new career", "To do my current job better", "To help my family and community"])}
      {field("when", "My first step, and when and where I'll do it", ["Read one route page this weekend", "Email one programme on Monday", "Ask someone who does the job, this month"])}
      {field("block", "What is most likely to get in the way", ["Time", "Money", "Not sure I can handle the science"])}
      {field("then", "If that happens, I will", ["Set one fixed hour a week", "Look for a shorter or cheaper route", "Try one free lesson first"])}
      <p className="ct-why">Stays in this browser.</p>
    </div>
  );
}

export default function TrackPage() {
  const { track } = useParams(), t = trackById(track);
  useEffect(() => {
    if (!t) return undefined;
    const prev = document.title; document.title = `${t.name}: is it for you? · Relish`; window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [t]);
  if (!t) return <Navigate to="/certified" replace />;
  const routes = ROUTES.filter((r) => t.routes.includes(r.id)), cards = wordsOf(t);
  return (
    <div className="ct-page rl-page" key={t.id}>
      <TopBar here="/certified" />
      <WordsProvider>
        <header className={"tk-hero tk-" + t.scene}>
          <Scene name={t.scene} />
          <div>
            <p><Link to="/certified">← All four tracks</Link></p>
            <h1>{t.name}</h1>
            <p>{t.line}</p>
          </div>
        </header>
        <main className="ct-main tk-main">
          <p className="ct-for"><Words text={t.degree} /></p>
          <nav className="tk-jump" aria-label="On this page">
            {[["who", "Who does it"], ["fun", "Will it be fun?"], ["exam", "The exam"], ["steps", "The steps"]].map(([id, l]) => <button key={id} type="button" onClick={() => document.getElementById("tk-" + id)?.scrollIntoView({ behavior: "smooth" })}>{l}</button>)}
          </nav>

          <section id="tk-who">
            <h2>Who does this work</h2>
            <ul className="tk-people">{t.people.map((p) => <Person key={p} p={PEOPLE[p]} />)}</ul>
          </section>

          <section id="tk-fun">
            <h2>Will it be fun for you?</h2>
            <div className="tk-two">
              <div><h3>You may love it if</h3><p><Words text={t.fun} /></p></div>
              <div><h3>Know before you start</h3><p><Words text={t.hard} /></p></div>
            </div>
            <h3>A three-minute taste</h3>
            <ul className="tk-lessons">{t.lessons.map((id) => <Lesson key={id} id={id} />)}</ul>
            <h3>Now try two questions</h3>
            <Quiz items={QUIZ[t.id]} />
            <h3><W real="Practice mock" cozy="A practice round" /></h3>
            <Mock first={t.id} />
            {cards.length > 0 && <><h3>Flashcards: the words of this job</h3><Cards ids={cards} /></>}
            <h3>Watch</h3>
            <p className="ct-why">YouTube loads only when you press play. Picked by title; we have not watched them.</p>
            <ul className="tk-videos">{t.videos.map((v) => <Video key={v} id={v} />)}</ul>
          </section>

          <section id="tk-exam">
            <h2>What the exam is like, and how long it takes</h2>
            <p><Words text={t.exam} /></p>
            <Proof q={t.exam_q} />
            {t.facts.length > 0 && <ul className="tk-facts">{t.facts.map((f) => <li key={f.t}><Words text={f.t} /><Proof q={f.q} /></li>)}</ul>}
          </section>

          <section id="tk-steps">
            <h2>Your plan, then the steps</h2>
            <Plan id={t.id} />
            <ul className="tk-routes">
              {routes.map((r) => <li key={r.id}><Link to={`/certified/${r.id}`}><b>{r.name}</b><span>{COUNTRIES.find(([c]) => c === r.country)[1]} · {r.steps.length} steps</span></Link></li>)}
            </ul>
          </section>

          <Fold icon="info" title="Why this page is built this way" preview="What the studies suggest about finishing" level={2}>
            <ul className="tk-lessons">{METHOD.map((m) => <li key={m.url}><p><Words text={m.t} /></p><details className="ct-src"><summary>{m.from}</summary><ul>{m.q.map(([, words]) => <li key={words}><q>{words}</q></li>)}</ul><p><Out href={m.url}>Open the paper</Out></p></details></li>)}</ul>
          </Fold>
        </main>
      </WordsProvider>
    </div>
  );
}
