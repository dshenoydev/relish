// /mysteries: "Nobody knows yet". Unexplained observations in nutrition, each paired with a solved twin. Data: pair1.json (built from
// the research records in C:\Temp\relish-atlas\unexplained). Guesses stay on this device (localStorage), never sent anywhere.
import { useEffect, useRef, useState } from "react";
import useOpens from "../opens/useOpens";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import Info from "../ui/Info.jsx";
import D from "./pairs.json";
import TM from "./topics.json";
import Deep from "./Deep.jsx";
// One file per topic (deep/<id>.json, made from deep.json): a topic's card layers download only when it is opened.
const DEEP_FILES = import.meta.glob("./deep/*.json");
import Windows, { useWindows, isStill } from "../ui/Windows.jsx";
import { Guess, Slot, signed } from "./Guess.jsx";
import Prelude from "./Prelude.jsx";
import Prose, { peek } from "./Prose.jsx";
import "./mysteries.css";

const cap = (s) => (s || "").replace(/^\w/, (c) => c.toUpperCase());

function Cite({ ids, src }) {
  const list = [].concat(ids || []).map((i) => src.find((s) => s.id === i)).filter(Boolean);
  return list.length ? <span className="my-cite">{list.map((s) => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.title} (read: ${s.readMethod})`}>[{s.id}]</a>)}</span> : null;
}

function Chart({ data, caption, source }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map((d) => Math.abs(d.value)), 1);
  return (
    <figure className="my-chart">
      {data.map((d, i) => (
        <div className="my-bar" key={i}>
          <span className="my-bar-l">{d.label}</span>
          <span className="my-bar-t"><i style={{ width: `${Math.max(2, (Math.abs(d.value) / max) * 100)}%` }} className={d.value < 0 ? "neg" : ""} /></span>
          <b>{d.value}{String(d.unit).length < 4 ? d.unit : ""}</b>
          {String(d.unit).length >= 4 && <small>{d.unit}</small>}
        </div>
      ))}
      <figcaption><h5>How to read this chart</h5><Prose size={60} text={caption} />{source && <p><i>Source: {source}</i></p>}</figcaption>
    </figure>
  );
}

function Terms({ list }) {
  return (
    <div>
      {list.map((p, i) => (
        <Fold key={i} title={cap(p.term)} preview={peek(p.term, p.plain)} level={5}>
          <Prose text={p.plain} />
          <h5>Down to the molecules</h5><Prose text={p.deeper} />
          {p.nestedTerms?.length > 0 && <p className="my-nest">Related: {p.nestedTerms.join(" · ")}</p>}
        </Fold>
      ))}
    </div>
  );
}

function Sources({ src, todo }) {
  // readMethod starts with FULL, PARTIAL, ABSTRACT, SUMMARY or NOT READ, often with a note after it; "FULL (parts)" is part
  const how = (s) => (/^FULL \(parts/.test(s.readMethod) ? "PARTIAL" : String(s.readMethod).match(/^(FULL|PARTIAL|ABSTRACT|SUMMARY|NOT READ)/)?.[0]);
  const n = (m) => src.filter((s) => how(s) === m).length;
  return (
    <>
      <p className="my-note">{src.length} sources: {n("FULL")} read in full, {n("PARTIAL")} read in part, {n("ABSTRACT")} abstract only, {n("SUMMARY")} read as a machine summary, {n("NOT READ")} not read.</p>
      <ul className="my-srclist">{src.map((s) => <li key={s.id}><b>[{s.id}]</b> <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> {s.journal} {s.year} <i>read: {s.readMethod}</i></li>)}</ul>
      {todo?.length > 0 && <Fold title="Not yet checked" level={5}><ul>{todo.map((t, i) => <li key={i}><Prose text={t} /></li>)}</ul></Fold>}
    </>
  );
}

// A question too long for a heading goes under its hook, in full.
function Head({ p }) {
  const long = p.hook && p.question.split(/\s+/).length > 18;
  return <><h2 tabIndex={-1} data-win-title>{long ? p.hook : p.question}</h2>{long && <p className="my-ask">{p.question}</p>}</>;
}

// The other half of the pair, as a door: it opens as a window on top of this one.
function TwinDoor({ twin, id, onTwin }) {
  return (
    <button type="button" className="my-obj my-obj-t my-door" data-no-gloss data-opens-skip onClick={(e) => onTwin(e.currentTarget)}>
      <Glyph id={id} /><span className="my-obj-body"><Pill kind="t" /><strong className="my-hook">{hookOf(twin, twin.question)}</strong></span><span className="my-door-go" aria-hidden="true">›</span>
    </button>
  );
}

const cards = (list, s) => list?.map((x) => ({ ...x, cite: <Cite ids={x.src} src={s} /> }));

// Evidence, then your signed guess, then the reveal. `evidenceCards`, `keyPlayers` and `testItYourself`
// are [{ title, text, src }] in pairs.json; a slot with no cards says its words are still to come.
function Mystery({ m, twin, onTwin }) {
  const [mine, setMine] = useState(() => signed(m.id));
  const parts = useRef({}), s = m.sources;
  const jump = (k) => { const el = parts.current[k]; el?.scrollIntoView({ behavior: isStill() ? "auto" : "smooth", block: "start" }); el?.querySelector("h3")?.focus({ preventScroll: true }); };
  const fresh = useRef(false);
  useEffect(() => { if (mine && fresh.current) { fresh.current = false; jump("reveal"); } }, [mine]);
  const part = (k) => ({ ref: (el) => { parts.current[k] = el; }, className: "my-part" });
  return (
    <article className="my-page">
      <p className="my-kicker">A mystery · how sure are we it is real? <b>{m.howSure.level}</b></p>
      <Head p={m} />
      <div className="my-fact"><Prose text={m.strangeFact} /></div>
      <TwinDoor twin={twin} id={m.id} onTwin={onTwin} />
      <nav className="my-stages" aria-label="Parts of this mystery">
        {[["evidence", "Evidence"], ["guess", "Guess"], ["reveal", "Reveal"]].map(([k, t], i) => (
          <button key={k} type="button" onClick={() => jump(k)}><b aria-hidden="true">{k === "guess" && mine ? "\u2713" : i + 1}</b>{t}</button>
        ))}
      </nav>

      <section {...part("evidence")}>
        <h3 tabIndex={-1}>The evidence</h3>
        <Fold title="What was seen, and by whom" preview={peek("What was seen, and by whom", m.observation.howMany)} level={4} defaultOpen>
          {m.fullQuestion && <p className="my-note"><b>The full question:</b> {m.fullQuestion}</p>}
          <Chart data={m.observation.chartData} caption={m.observation.chartCaption} source={m.observation.chartSource} />
          <h5>Who saw it first</h5><Prose text={m.observation.whoFirst} /><h5>In how many people</h5><Prose text={m.observation.howMany} /><h5>Has it been repeated?</h5><Prose text={m.observation.replicated} />
        </Fold>
        <Slot title="Evidence people use to form a hypothesis" items={cards(m.evidenceCards, s)} />
        <Fold title="Everything you need to know first" preview={`${m.prerequisites.length} ideas`} level={4}><Terms list={m.prerequisites} /></Fold>
        <Fold title="How we got here" level={4}>
          <ol className="my-tl">{m.howWeGotHere.map((h, i) => <li key={i}><b>{h.era}</b><h5>Belief</h5><Prose text={h.belief} /><h5>What changed it</h5><Prose text={h.breakingEvidence}><Cite ids={h.src} src={s} /></Prose></li>)}</ol>
        </Fold>
        <Fold title="How sure are we that it is real?" preview={peek("How sure are we that it is real?", `${m.howSure.level}: ${m.howSure.reason}`)} level={4}>
          <Prose text={m.howSure.reason} /><h5>Could it be an artifact?</h5><Prose text={m.howSure.couldItBeArtifact} />
        </Fold>
      </section>

      <section {...part("guess")}>
        <h3 tabIndex={-1}>What's your guess?</h3>
        <Guess id={m.id} chips={m.guessChips} mine={mine} onSign={(v) => { fresh.current = true; setMine(v); }} />
      </section>

      <section {...part("reveal")}>
        <h3 tabIndex={-1}>The reveal</h3>
        {!mine ? (
          <ul className="my-locked" aria-label="Opens when you sign your guess">
            {["All sides", "The deciding experiment", "Key players", "How you could test it"].map((x) => <li key={x}><span aria-hidden="true">?</span>{x}</li>)}
          </ul>
        ) : (
          <div className="my-open">
            <Fold title="What scientists think, from all sides" preview={`${m.rivals.length} rival explanations`} level={4} defaultOpen>
              {m.rivals.map((r, i) => (
                <Fold key={i} title={r.name} preview={peek(r.name, r.idea)} level={5}>
                  <Prose text={r.idea} /><h5>How it would work</h5><Prose text={r.mechanismDown} />
                  <div className="my-cols">
                    <div><h5>Evidence for</h5><ul>{r.evidenceFor.map((e, k) => <li key={k}><Prose text={e.text}><Cite ids={e.src} src={s} /></Prose></li>)}</ul></div>
                    <div><h5>Evidence against</h5><ul>{r.evidenceAgainst.map((e, k) => <li key={k}><Prose text={e.text}><Cite ids={e.src} src={s} /></Prose></li>)}</ul></div>
                  </div>
                  <h5>If only this were true, we would see</h5><Prose text={r.predicts} />
                </Fold>
              ))}
            </Fold>
            <Fold title="Why it is still unexplained" preview={peek("Why it is still unexplained", [].concat(m.whyStillOpen.missing).join(", ") + " are missing")} level={4}><p><b>Missing:</b> {[].concat(m.whyStillOpen.missing).join(", ")}</p><Prose text={m.whyStillOpen.text} /></Fold>
            <Fold title="The experiment that would settle it" preview={peek("The experiment that would settle it", m.experiment.roughCost)} level={4}>
              <Prose text={m.experiment.design} /><h5>What each side predicts</h5>
              <ul>{m.experiment.predictionsByRival.map((p, i) => <li key={i}><b>{p.rival}</b><Prose text={p.predicts} /></li>)}</ul>
              <h5>Rough cost (our estimate)</h5><Prose text={m.experiment.roughCost} /><h5>Why it has not been done</h5><Prose text={m.experiment.whyNotDone} />
            </Fold>
            <Slot title="Key players" items={cards(m.keyPlayers, s)} />
            <Slot title="How you could test it" items={cards(m.testItYourself, s)} />
            <Fold title="If someone solved this, what would change?" level={4}><Prose text={m.ifSolved} /></Fold>
          </div>
        )}
      </section>

      <Fold title="What we searched, and when" preview={`as of ${m.searchedFor.date}`} level={4}><Prose text={m.searchedFor.result} /><h5>Searches</h5><ul className="my-note">{m.searchedFor.queries.map((x, i) => <li key={i}>{x}</li>)}</ul></Fold>
      <Fold title="Sources and how we read them" preview={`${s.length} sources`} level={4}><Sources src={s} todo={m.todo} /></Fold>
      <div className="my-care"><Prose whole text={m.careLine} /></div>
    </article>
  );
}

function Twin({ t, m, inside, onMystery }) {
  const extra = t.chartDataTwist || t.chartDataLeptinResistance;
  const s = t.sources;
  const relate = (
    <section className="my-relate" aria-label="How these two relate">
      <h3>How these two relate</h3>
      <div className="my-relate-two">
        <div><Pill kind="t" /><h4>The move that solved it</h4><Prose text={t.theCrack.move} /></div>
        <div><Pill kind="m" /><h4>{hookOf(m, m.question)}</h4><button type="button" className="my-link" onClick={onMystery}>Back to the mystery</button></div>
      </div>
      <Fold title="The matching move for the mystery" preview="Our reasoning, not a published plan" level={4}><Prose text={t.wouldBeHere} /></Fold>
      <Fold title="Where the comparison breaks" preview={`${t.whereComparisonBreaks.length} ways`} level={4}><ul>{t.whereComparisonBreaks.map((x, i) => <li key={i}><Prose text={x} /></li>)}</ul></Fold>
    </section>
  );
  return (
    <article className="my-page my-twin">
      <p className="my-kicker">A solved one · once a mystery · how sure: <b>{peek("", t.howSure.level.split(". ")[0]).replace(/\.$/, "")}</b></p>
      <Head p={t} />
      {/* reached from its mystery: how the two relate comes first */}
      {inside && relate}
      <div className="my-fact"><Prose text={t.strangeFact} /></div>
      {!inside && relate}
      <Fold title="1. What was seen" preview={peek("1. What was seen", t.observation)} level={4} defaultOpen>
        {t.fullQuestion && <p className="my-note"><b>The full question:</b> {t.fullQuestion}</p>}
        <Chart data={t.chartData} caption={t.chartCaption} source={t.chartSource} />
        {t.chartData?.length > 0 && <h5>What they saw</h5>}<Prose text={t.observation} />
      </Fold>
      <Fold title="2. Everything you need to know first" preview={`${t.prerequisites.length} ideas`} level={4}><Terms list={t.prerequisites} /></Fold>
      <Fold title="3. How we got here" level={4}>
        <ol className="my-tl">{t.howWeGotHere.map((h, i) => <li key={i}><b>{h.era}</b><h5>Belief</h5><Prose text={h.belief} /><h5>What changed it</h5><Prose text={h.breakingEvidence}><Cite ids={h.src} src={s} /></Prose></li>)}</ol>
      </Fold>
      <Fold title="Beliefs that were wrong, and why they were reasonable" preview={`${t.wrongBeliefs.length} of them`} level={4}>
        {t.wrongBeliefs.map((w, i) => <Fold key={i} title={w.belief} level={5}>{w.fullBelief && <p className="my-note"><b>In full:</b> {w.fullBelief}</p>}<h5>Why reasonable</h5><Prose text={w.whyReasonable} /><h5>What broke it</h5><Prose text={w.whatBrokeIt} /></Fold>)}
      </Fold>
      <Fold title="The crack: the move that solved it" preview={peek("The crack: the move that solved it", t.theCrack.move)} level={4}>
        <Prose text={t.theCrack.move} /><h5>Who, and how</h5><Prose text={t.theCrack.whoAndHow} /><h5>How it was proven</h5><Prose text={t.theCrack.proof} /><h5>What it opened up</h5><Prose text={t.theCrack.whatItOpened} />
      </Fold>
      <Fold title="Sources and how we read them" preview={`${s.length} sources`} level={4}><Sources src={s} todo={t.todo} /></Fold>
      {t.careLine && <div className="my-care"><Prose whole text={t.careLine} /></div>}
    </article>
  );
}

const hookOf = (p, q) => { if (p.hook) return p.hook; const w = (q || "").replace(/\?$/, "").split(/\s+/); return w.slice(0, 8).join(" ") + (w.length > 8 ? "\u2026" : ""); };
const GL = {
  "ketogenic-diet-seizures": <path d="M13 3 6 14h5l-1 7 8-12h-5z" />,
  "fructose-fruit-versus-drink": <><circle cx="12" cy="14" r="6" /><path d="M12 8c0-2 1-4 3-5" /></>,
  "salt-and-hypertension-variation": <path d="M3 12h4l2-6 4 12 2-6h6" />,
  "coffee-longevity-molecule": <><path d="M5 9h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2" /><path d="M8 3v3M12 3v3" /></>,
  "cilantro-soap-taste": <path d="M12 21V11M12 11c-4 0-6-3-6-6 4 0 6 2 6 6zm0 2c4 0 6-3 6-6-4 0-6 2-6 6z" />,
  "weight-set-point-defence": <path d="M4 18h16M12 18V8M6 12l6-4 6 4" />,
  "protein-appetite-leverage": <><circle cx="9" cy="9" r="4" /><circle cx="16" cy="15" r="4" /></>,
  "french-paradox": <path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v8M8 21h8" />,
  "dietary-cholesterol-hyper-responders": <><circle cx="12" cy="12" r="8" /><path d="M12 4v16M4 12h16" /></>,
  "fermented-foods-benefit": <><path d="M8 4h8M9 4v4l-3 5v7h12v-7l-3-5V4" /><circle cx="12" cy="16" r="1.5" /></>,
};
function Glyph({ id }) {
  return <svg className="my-glyph" viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{GL[id] || <circle cx="12" cy="12" r="7" />}</svg>;
}
function Pill({ kind }) {
  return kind === "m"
    ? <span className="my-pill my-pill-m"><b aria-hidden="true">?</b> Mystery</span>
    : <span className="my-pill my-pill-t"><b aria-hidden="true">{"\u2713"}</b> Solved twin</span>;
}
function Card({ kind, id, q, hook, on }) {
  return (
    <button type="button" className={"my-obj my-obj-" + kind} onClick={(e) => on(e.currentTarget)}>
      <Glyph id={id} />
      <span className="my-obj-body"><Pill kind={kind} /><strong className="my-hook">{hook}</strong><span className="my-q">{q}</span></span>
    </button>
  );
}

const BINS = [
  { k: "partly explained", label: "Partly explained", say: "some of it is known, a part is open" },
  { k: "no agreed explanation", label: "Unexplained", say: "the observation is solid; nobody has a mechanism that holds" },
  { k: "debated", label: "Contested", say: "experts read the same evidence differently" },
  { k: "dissolved", label: "Dissolved", say: "turned out to be a measurement artefact" },
];
const FIELDS = [...new Set(TM.topics.map((t) => t.field))].sort();
// A topic's body is drawn the first time it is opened: all of them at once are 100,000 words, and the word cards
// everywhere else on the page would wait behind them.
function Topic({ t }) {
  const [seen, setSeen] = useState(false);
  const [deep, setDeep] = useState(null);
  useEffect(() => {
    const load = DEEP_FILES[`./deep/${t.id}.json`];
    if (!seen || !load) return undefined;
    let on = true;
    load().then((m) => { if (on) setDeep(m.default); });
    return () => { on = false; };
  }, [seen, t.id]);
  return (
    <Fold title={t.title} preview={`${t.bin} · ${t.field}`} level={4} onToggle={(o) => o && setSeen(true)}>
      {seen && <>
        {t.fullTitle && <p className="my-note"><b>The full question:</b> {t.fullTitle}</p>}
        {deep ? <Deep d={deep} /> : null}
        <p>{t.oneLine}</p>
        <h5>Who says what</h5><ul>{t.camps.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <p><b>Why it is unsettled:</b> {t.whyUnsettled}</p>
        <h5>Where this comes from</h5>
        <ul className="my-srclist">{t.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a> : s.title} {s.org_or_journal} {s.year} <i>read: {s.readMethod}</i></li>)}</ul>
        <p className="my-note">Short card from one pass over the sources above. {t.families > 1 ? "Seen independently in more than one kind of source. " : ""}{t.care ? "Touches pregnancy, infants or eating disorders: general information only, talk to a clinician." : ""}</p>
      </>}
    </Fold>
  );
}
function TopicMap() {
  const [f, setF] = useState("all"), [b, setB] = useState("all");
  const list = TM.topics.filter((t) => (f === "all" || t.field === f) && (b === "all" || t.bin === b));
  const c = TM.coverage, p = c.pairOverlap;
  return (
    <section className="my-map" aria-label="Topic map" data-win-home>
      <h2>The map: {TM.topics.length} topics so far</h2>
      <div className="my-note">We do not call this complete. None has had the full-page treatment yet unless marked.{" "}
      <Info about="how the map was built">Found by three unlike searches (recent reviews: {c.perFamily["1"]}; official guideline gaps: {c.perFamily["2"]}; live trials, meetings and public debates: {c.perFamily["3"]}). Only {Object.values(c.freq).slice(1).reduce((a, x) => a + x, 0)} turned up in more than one, which means the true list is much longer than this one. Pairing the searches gives rough estimates of {Math.min(p["13"][1], p["12"][1], p["23"][1])} to {Math.max(p["13"][1], p["12"][1], p["23"][1])}, and a harder-to-fool lower bound is about 760.</Info></div>
      <ul className="my-bins" aria-label="Topics by how settled they are">
        {BINS.map((x) => (
          <li key={x.k}><button aria-pressed={b === x.k} onClick={() => setB(b === x.k ? "all" : x.k)}><b>{TM.topics.filter((t) => t.bin === x.k).length}</b><span>{x.label}</span><small>{x.say}</small></button></li>
        ))}
        <li className="my-bin-solved"><span><b>{D.pairs.length}</b><span>Solved twins</span></span></li>
      </ul>
      <div className="my-filters">
        <label>Field <select value={f} onChange={(e) => setF(e.target.value)}><option value="all">all</option>{FIELDS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>Status <select value={b} onChange={(e) => setB(e.target.value)}><option value="all">all</option>{["no agreed explanation", "partly explained", "debated", "dissolved"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <span className="my-note">{list.length} shown</span>
      </div>
      {list.map((t) => <Topic key={t.id} t={t} />)}
    </section>
  );
}

// What the wall and a window leave behind when they shrink to a strip.
const Mini = ({ kind, children }) => <span className={"my-mini my-mini-" + kind}><b aria-hidden="true">{kind === "m" ? "?" : "\u2713"}</b><span>{children}</span></span>;
const at = (id) => D.pairs.findIndex((p) => p.mystery.id === id);
const pairOfTwin = (id) => D.pairs.findIndex((p) => p.twin.id === id);

export default function Mysteries() {
  useOpens(".my-main");
  // ?open=<mystery>, ?open=<twin>, or one on top of the other: ?open=<mystery>~<its twin>
  const win = useWindows({ valid: (id, i, ids) => (i === 0 ? at(id) >= 0 || pairOfTwin(id) >= 0 : i === 1 && (D.pairs[at(ids[0])]?.twin.id === id || D.pairs[pairOfTwin(ids[0])]?.mystery.id === id)) });
  useEffect(() => { const p = document.title; document.title = "Nobody knows yet · Relish"; return () => { document.title = p; }; }, []);
  const first = win.stack[0], n = first ? Math.max(at(first), pairOfTwin(first)) : -1, pr = D.pairs[n];
  // from inside a window the other half is either the one underneath (go back to it) or a new one on top
  const other = (id) => (el) => (win.stack[win.stack.length - 2] === id ? win.closeTo(win.stack.length - 1) : win.open(id, el instanceof Element ? el : undefined));
  const layers = pr ? [
    { strip: win.stack.length > 1 ? <span className="my-mini-no">Pair {n + 1}</span>
      : <><span className="my-mini-no">Pair {n + 1}</span><span className="my-minis"><Mini kind="m">{hookOf(pr.mystery, pr.mystery.question)}</Mini><Mini kind="t">{hookOf(pr.twin, pr.twin.question)}</Mini></span></> },
    ...win.stack.map((id) => (id === pr.mystery.id
      ? { id, label: "Mystery", strip: <Mini kind="m">{hookOf(pr.mystery, pr.mystery.question)}</Mini>, body: <Mystery key={id} m={pr.mystery} twin={pr.twin} onTwin={other(pr.twin.id)} /> }
      : { id, label: "Solved twin", strip: <Mini kind="t">{hookOf(pr.twin, pr.twin.question)}</Mini>, body: <Twin key={id} t={pr.twin} m={pr.mystery} inside={win.stack[0] !== id} onMystery={(e) => other(pr.mystery.id)(e.currentTarget)} /> })),
  ] : [];
  return (
    <div className="my-root rl-page">
      <TopBar here="/mysteries" />
      <div data-win-home>
        <PageHead title="Questions in nutrition nobody has answered" lede="Real puzzles, each with a solved twin: a mystery that was cracked, and the move that cracked it.">
          <p className="my-meta"><span className="my-mchip">Updated {new Date(D.updated + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span><span className="my-mchip">Not advice</span></p>
        </PageHead>
      </div>
      <main className="my-main">
        <Prelude />
        <div className="my-wall" data-win-home>
          {D.pairs.map((q, i) => (
            <div className="my-pair" key={q.mystery.id} role="group" aria-label={"Pair " + (i + 1)}>
              <span className="my-pairno">Pair {String(i + 1).padStart(2, "0")}</span>
              <Card kind="m" id={q.mystery.id} q={q.mystery.question} hook={hookOf(q.mystery, q.mystery.question)} on={(el) => win.open(q.mystery.id, el)} />
              <span className="my-arrow" aria-hidden="true" />
              <Card kind="t" id={q.mystery.id} q={q.twin.question} hook={hookOf(q.twin, q.twin.question)} on={(el) => win.open(q.twin.id, el)} />
            </div>
          ))}
        </div>
        <TopicMap />
        {D.more.length > 0 && <div data-win-home><Fold title={`Coming next: ${D.more.length} more on the shortlist`} preview="Leads checked once by a second reader; not yet researched in full" level={3}>
          <p className="my-note"><Info about="the labels">The label shows what the second reader found when trying to explain each one away.</Info></p>
          <ul className="my-more">{D.more.map((x) => <li key={x.id}><span className={"my-tag " + (x.kind === "breakthrough" ? "b" : "m")}>{x.kind === "breakthrough" ? "solved" : x.status.toLowerCase()}</span> {x.question} <small>(how sure: {x.howSure}{x.fullQuestion ? "; full question: " + x.fullQuestion : ""})</small></li>)}</ul>
        </Fold></div>}
        <Windows win={win} layers={layers} />
      </main>
    </div>
  );
}
