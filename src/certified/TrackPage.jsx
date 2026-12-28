// /certified/track/:track. Order on purpose: the people, then whether the work sounds fun (a taste of it, a video, a
// quiz, what the exam is like), then time, a plan, and only then the checklists. Data and its rules: tracks.js.
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import Icon from "../ui/Icon.jsx";
import { Fold } from "../ui/Fold.jsx";
import groups from "../plate/build/groups.json";
import { trackById, PEOPLE, VIDEOS, QUIZ, METHOD, PAPERS } from "./tracks.js";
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

function Quiz({ items }) {
  const [pick, setPick] = useState({});
  return (
    <>
      <p className="ct-why">Our own questions, written to feel like the job. None is from a real exam, and nothing is scored or saved.</p>
      <ol className="tk-quiz">
        {items.map(([q, choices, right, why, claim, hint], i) => (
          <li key={q}>
            <p><Words text={q} /></p>
            <div role="group" aria-label={`Answers to question ${i + 1}`}>
              {choices.map((c, k) => <button key={c} type="button" aria-pressed={pick[i] === k} className={pick[i] === k ? (k === right ? "is-right" : "is-not") : ""} onClick={() => setPick((p) => ({ ...p, [i]: k }))}>{c}</button>)}
            </div>
            {hint && pick[i] === undefined && <details className="ct-src"><summary>A hint</summary><p><Words text={hint} /></p></details>}
            <p className="tk-answer" aria-live="polite">{pick[i] === undefined ? "" : <><b>{pick[i] === right ? "Yes." : `Not quite. It is “${choices[right]}”.`}</b> <Words text={why} /></>}</p>
            {pick[i] !== undefined && claim && <details className="ct-src"><summary>The source</summary><ul>{groups.claims[claim].quotes.map(([k, words]) => <li key={words}><q>{words}</q> <Out href={groups.sources[k].url}>{groups.sources[k].cite}</Out></li>)}</ul></details>}
          </li>
        ))}
      </ol>
    </>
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
      <p className="ct-why">Stays in this browser. We can't see it.</p>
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
            {cards.length > 0 && <><h3>Flashcards: the words of this job</h3><Cards ids={cards} /></>}
            <h3>Watch</h3>
            <p className="ct-why">YouTube's own player, loaded only when you press play. Picked by title; we have not watched them.</p>
            <ul className="tk-videos">{t.videos.map((v) => <Video key={v} id={v} />)}</ul>
          </section>

          <section id="tk-exam">
            <h2>What the exam is like, and how long it takes</h2>
            <p><Words text={t.exam} /></p>
            <Proof q={t.exam_q} />
            {t.facts.length > 0 && <ul className="tk-facts">{t.facts.map((f) => <li key={f.t}><Words text={f.t} /><Proof q={f.q} /></li>)}</ul>}
            <p className="ct-why">Relish writes its own practice questions and copies none from any exam.</p>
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
          <p className="ct-more">Other sites open in a new tab and are not shown inside this page: most refuse to be framed, and a copy could be out of date without you knowing.</p>
        </main>
      </WordsProvider>
    </div>
  );
}
