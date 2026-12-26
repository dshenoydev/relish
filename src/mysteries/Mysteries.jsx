// /mysteries: "Nobody knows yet". Unexplained observations in nutrition, each paired with a solved twin. Data: pair1.json (built from
// the research records in C:\Temp\relish-atlas\unexplained). Guesses stay on this device (localStorage), never sent anywhere.
import { useEffect, useState } from "react";
import useOpens from "../opens/useOpens";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import D from "./pairs.json";
import TM from "./topics.json";
import Deep from "./Deep.jsx";
import DEEP from "./deep.json";
import "./mysteries.css";

const KEY = "relish.mysteries.guesses";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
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
      <figcaption>{caption} {source && <i>Source: {source}</i>}</figcaption>
    </figure>
  );
}

function Terms({ list }) {
  return (
    <div>
      {list.map((p, i) => (
        <Fold key={i} title={cap(p.term)} preview={p.plain.split(". ")[0] + "."} level={5}>
          <p>{p.plain}</p>
          <p><b>Down to the molecules:</b> {p.deeper}</p>
          {p.nestedTerms?.length > 0 && <p className="my-nest">Related: {p.nestedTerms.join(" · ")}</p>}
        </Fold>
      ))}
    </div>
  );
}

function Guess({ id, chips, onDone }) {
  const [g, setG] = useState(() => load()[id] || "");
  const [saved, setSaved] = useState(Boolean(load()[id]));
  const save = (v) => { const a = load(); a[id] = v; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* private mode */ } setG(v); setSaved(true); onDone(); };
  return (
    <div className="my-guess">
      <h3>What's your guess?</h3>
      <div className="my-chips">{chips.map((c) => <button key={c} className="my-chip" onClick={() => save(c)} aria-pressed={g === c}>{c}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (g.trim()) save(g.trim()); }}>
        <label>Or type your own<input value={g} onChange={(e) => { setG(e.target.value); setSaved(false); }} maxLength={200} /></label>
        <button className="my-go" type="submit">Lock in my guess</button>
      </form>
      {saved && <p className="my-note">Saved on this device only: "{g}". Come back later and see if you still think so.</p>}
    </div>
  );
}

function Sources({ src, todo }) {
  const n = (m) => src.filter((s) => s.readMethod === m).length;
  return (
    <>
      <p className="my-note">{src.length} sources: {n("FULL")} read in full, {n("ABSTRACT")} abstract only, {n("SUMMARY")} read as a machine summary, {n("NOT READ")} not read.</p>
      <ul className="my-srclist">{src.map((s) => <li key={s.id}><b>[{s.id}]</b> <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> {s.journal} {s.year} <i>read: {s.readMethod}</i></li>)}</ul>
      {todo?.length > 0 && <Fold title="Not yet checked (we say so on purpose)" level={5}><ul>{todo.map((t, i) => <li key={i}>{t}</li>)}</ul></Fold>}
    </>
  );
}

function Mystery({ m, twin, onTwin }) {
  const [open, setOpen] = useState(Boolean(load()[m.id]));
  const s = m.sources;
  return (
    <article className="my-page">
      <p className="my-kicker">A mystery · how sure are we it is real? <b>{m.howSure.level}</b></p>
      <h2>{m.question}</h2>
      <p className="my-fact">{m.strangeFact}</p>
      <Guess id={m.id} chips={m.guessChips} onDone={() => setOpen(true)} />
      {!open && <p className="my-note">Make a guess to open the story.</p>}
      {open && (
        <div className="my-steps">
          <Fold title="1. What was seen, and by whom" preview={m.observation.howMany.split(". ")[0] + "."} level={4} defaultOpen>
            {m.fullQuestion && <p className="my-note"><b>The full question:</b> {m.fullQuestion}</p>}
            <p>{m.observation.whoFirst}</p><p>{m.observation.howMany}</p><p>{m.observation.replicated}</p>
            <Chart data={m.observation.chartData} caption={m.observation.chartCaption} source={m.observation.chartSource} />
          </Fold>
          <Fold title="2. Everything you need to know first" preview={`${m.prerequisites.length} ideas, each opens`} level={4}><Terms list={m.prerequisites} /></Fold>
          <Fold title="3. How we got here" preview="What people believed, in order, and what broke each belief" level={4}>
            <ol className="my-tl">{m.howWeGotHere.map((h, i) => <li key={i}><b>{h.era}</b><p><i>Belief:</i> {h.belief}</p><p><i>What changed it:</i> {h.breakingEvidence} <Cite ids={h.src} src={s} /></p></li>)}</ol>
          </Fold>
          <Fold title="4. Why it is still unexplained" preview={[].concat(m.whyStillOpen.missing).join(", ") + " are missing"} level={4}><p>{m.whyStillOpen.text}</p></Fold>
          <Fold title="5. The rival explanations" preview={`${m.rivals.length} ideas; each with its best evidence for and against`} level={4}>
            {m.rivals.map((r, i) => (
              <Fold key={i} title={r.name} preview={r.idea} level={5}>
                <p>{r.mechanismDown}</p>
                <div className="my-cols">
                  <div><h5>Evidence for</h5><ul>{r.evidenceFor.map((e, k) => <li key={k}>{e.text} <Cite ids={e.src} src={s} /></li>)}</ul></div>
                  <div><h5>Evidence against</h5><ul>{r.evidenceAgainst.map((e, k) => <li key={k}>{e.text} <Cite ids={e.src} src={s} /></li>)}</ul></div>
                </div>
                <p><b>If only this were true, we would see:</b> {r.predicts}</p>
              </Fold>
            ))}
          </Fold>
          <Fold title="6. The twin that got solved" preview="A puzzle that felt the same, and the move that cracked it" level={4}>
            <p>A puzzle that felt the same and got solved: <b>{twin.question}</b> <button className="my-link" onClick={onTwin}>Read the twin story →</button></p>
            <p className="my-note">The matching move here, and where it breaks, is on the twin's page. It is the page authors' own reasoning, not a published plan.</p>
          </Fold>
          <Fold title="7. What would settle it" preview={m.experiment.roughCost} level={4}>
            <p>{m.experiment.design}</p>
            <ul>{m.experiment.predictionsByRival.map((p, i) => <li key={i}><b>{p.rival}:</b> {p.predicts}</li>)}</ul>
            <p><b>Rough cost (our estimate):</b> {m.experiment.roughCost}</p><p><b>Why it has not been done:</b> {m.experiment.whyNotDone}</p>
          </Fold>
          <Fold title="8. How sure are we that it is real?" preview={`${m.howSure.level}: ${m.howSure.reason.split(". ")[0]}.`} level={4}>
            <p>{m.howSure.reason}</p><p><b>Could it be an artifact?</b> {m.howSure.couldItBeArtifact}</p>
          </Fold>
          <Fold title="If someone solved this, what would change?" level={4}><p>{m.ifSolved}</p></Fold>
          <Fold title="What we searched, and when" preview={`as of ${m.searchedFor.date}`} level={4}><p>{m.searchedFor.result}</p><p className="my-note">Searches: {m.searchedFor.queries.join(" · ")}</p></Fold>
          <Fold title="Sources and how we read them" preview={`${s.length} sources`} level={4}><Sources src={s} todo={m.todo} /></Fold>
          <p className="my-care">{m.careLine}</p>
        </div>
      )}
    </article>
  );
}

function Twin({ t, onMystery }) {
  const extra = t.chartDataTwist || t.chartDataLeptinResistance;
  const s = t.sources;
  return (
    <article className="my-page my-twin">
      <p className="my-kicker">A solved one · once a mystery · how sure: <b>{t.howSure.level.split(".")[0].slice(0, 80)}</b></p>
      <h2>{t.question}</h2>
      <p className="my-fact">{t.strangeFact}</p>
      <Fold title="1. What was seen" preview={t.observation.split(". ")[0] + "."} level={4} defaultOpen>
        {t.fullQuestion && <p className="my-note"><b>The full question:</b> {t.fullQuestion}</p>}
        <p>{t.observation}</p>
        <Chart data={t.chartData} caption={t.chartCaption} source={t.chartSource} />
      </Fold>
      <Fold title="2. Everything you need to know first" preview={`${t.prerequisites.length} ideas, each opens`} level={4}><Terms list={t.prerequisites} /></Fold>
      <Fold title="3. How we got here" preview="What people believed, in order, and what broke each belief" level={4}>
        <ol className="my-tl">{t.howWeGotHere.map((h, i) => <li key={i}><b>{h.era}</b><p><i>Belief:</i> {h.belief}</p><p><i>What changed it:</i> {h.breakingEvidence} <Cite ids={h.src} src={s} /></p></li>)}</ol>
      </Fold>
      <Fold title="Beliefs that were wrong, and why they were reasonable" preview={`${t.wrongBeliefs.length} of them`} level={4}>
        {t.wrongBeliefs.map((w, i) => <Fold key={i} title={w.belief} level={5}>{w.fullBelief && <p className="my-note"><b>In full:</b> {w.fullBelief}</p>}<p><b>Why reasonable:</b> {w.whyReasonable}</p><p><b>What broke it:</b> {w.whatBrokeIt}</p></Fold>)}
      </Fold>
      <Fold title="The crack: the move that solved it" preview={t.theCrack.move} level={4} defaultOpen>
        <p><b>The move:</b> {t.theCrack.move}</p><p><b>Who, and how:</b> {t.theCrack.whoAndHow}</p><p><b>How it was proven:</b> {t.theCrack.proof}</p><p><b>What it opened up:</b> {t.theCrack.whatItOpened}</p>
      </Fold>
      <Fold title="The matching move for the mystery" preview="Our reasoning, not a published plan" level={4}>
        <p>{t.wouldBeHere}</p>
        <h5>Where the comparison breaks</h5><ul>{t.whereComparisonBreaks.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <button className="my-link" onClick={onMystery}>← Back to the mystery</button>
      </Fold>
      <Fold title="Sources and how we read them" preview={`${s.length} sources`} level={4}><Sources src={s} todo={t.todo} /></Fold>
      {t.careLine && <p className="my-care">{t.careLine}</p>}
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
function Card({ kind, id, q, hook, on, selected }) {
  return (
    <button role="tab" aria-selected={selected} className={"my-obj my-obj-" + kind} onClick={on}>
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
function TopicMap() {
  const [f, setF] = useState("all"), [b, setB] = useState("all");
  const list = TM.topics.filter((t) => (f === "all" || t.field === f) && (b === "all" || t.bin === b));
  const c = TM.coverage, p = c.pairOverlap;
  return (
    <section className="my-map" aria-label="Topic map">
      <h2>The map: {TM.topics.length} topics so far</h2>
      <p className="my-note">Found by three unlike searches (recent reviews: {c.perFamily["1"]}; official guideline gaps: {c.perFamily["2"]}; live trials, meetings and public debates: {c.perFamily["3"]}). Only {Object.values(c.freq).slice(1).reduce((a, x) => a + x, 0)} turned up in more than one, which means the true list is much longer than this one. Pairing the searches gives rough estimates of {Math.min(p["13"][1], p["12"][1], p["23"][1])} to {Math.max(p["13"][1], p["12"][1], p["23"][1])}, and a harder-to-fool lower bound is about 760. We do not call this complete. Every card below says how its sources were read; none has had the full-page treatment yet unless marked.</p>
      <ul className="my-bins" aria-label="Topics by how settled they are">
        {BINS.map((x) => (
          <li key={x.k}><button aria-pressed={b === x.k} onClick={() => setB(b === x.k ? "all" : x.k)}><b>{TM.topics.filter((t) => t.bin === x.k).length}</b><span>{x.label}</span><small>{x.say}</small></button></li>
        ))}
        <li className="my-bin-solved"><span><b>{D.pairs.length}</b><span>Solved twins</span><small>the shelf above: each mystery beside a puzzle that was answered</small></span></li>
      </ul>
      <div className="my-filters">
        <label>Field <select value={f} onChange={(e) => setF(e.target.value)}><option value="all">all</option>{FIELDS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>Status <select value={b} onChange={(e) => setB(e.target.value)}><option value="all">all</option>{["no agreed explanation", "partly explained", "debated", "dissolved"].map((x) => <option key={x}>{x}</option>)}</select></label>
        <span className="my-note">{list.length} shown</span>
      </div>
      {list.map((t) => (
        <Fold key={t.id} title={t.title} preview={`${t.bin} · ${t.field}`} level={4}>
          {t.fullTitle && <p className="my-note"><b>The full question:</b> {t.fullTitle}</p>}
          {DEEP[t.id] ? <Deep d={DEEP[t.id]} /> : null}
          <p>{t.oneLine}</p>
          <h5>Who says what</h5><ul>{t.camps.map((x, i) => <li key={i}>{x}</li>)}</ul>
          <p><b>Why it is unsettled:</b> {t.whyUnsettled}</p>
          <h5>Where this comes from</h5>
          <ul className="my-srclist">{t.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a> : s.title} {s.org_or_journal} {s.year} <i>read: {s.readMethod}</i></li>)}</ul>
          <p className="my-note">Short card from one pass over the sources above; evidence for and against each side, what would settle it, and a how-sure rating come with the full page. {t.families > 1 ? "Seen independently in more than one kind of source. " : ""}{t.care ? "Touches pregnancy, infants or eating disorders: general information only, talk to a clinician." : ""}</p>
        </Fold>
      ))}
    </section>
  );
}

export default function Mysteries() {
  useOpens(".my-main");
  const [view, setView] = useState({ i: 0, k: "wall" });
  useEffect(() => { const p = document.title; document.title = "Nobody knows yet · Relish"; return () => { document.title = p; }; }, []);
  const pr = D.pairs[view.i] || D.pairs[0], m = pr.mystery, t = pr.twin;
  return (
    <div className="my-root rl-page">
      <TopBar here="/mysteries" />
      <PageHead icon="map" kicker="Nobody knows yet" title="Questions in nutrition nobody has answered" lede="Real puzzles, each with a solved twin: a mystery that was cracked, and the move that cracked it.">
        <p className="my-meta"><span className="my-mchip"><b>{D.pairs.length}</b> complete pair{D.pairs.length > 1 ? "s" : ""}</span>{D.more.length > 0 && <span className="my-mchip"><b>{D.more.length}</b> coming</span>}<span className="my-mchip">Updated {new Date(D.updated + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span><span className="my-mchip">Not advice</span></p>
        </PageHead>
      <main className="my-main">
        <div className="my-wall" role="tablist" aria-label="Mysteries and their solved twins">
          {D.pairs.map((q, n) => (
            <div className="my-pair" key={q.mystery.id} role="group" aria-label={"Pair " + (n + 1)}>
              <span className="my-pairno">Pair {String(n + 1).padStart(2, "0")}</span>
              <Card kind="m" id={q.mystery.id} q={q.mystery.question} hook={hookOf(q.mystery, q.mystery.question)} selected={view.i === n && view.k === "mystery"} on={() => setView({ i: n, k: "mystery" })} />
              <span className="my-arrow" aria-hidden="true"><i>solved by a twin</i></span>
              <Card kind="t" id={q.mystery.id} q={q.twin.question} hook={hookOf(q.twin, q.twin.question)} selected={view.i === n && view.k === "twin"} on={() => setView({ i: n, k: "twin" })} />
            </div>
          ))}
        </div>
        {view.k === "wall" && <p className="my-note">Tap a card. You will be asked for your guess before the story opens.</p>}
        {view.k === "mystery" && <Mystery key={m.id} m={m} twin={t} onTwin={() => { setView({ i: view.i, k: "twin" }); window.scrollTo(0, 0); }} />}
        {view.k === "twin" && <Twin key={t.id} t={t} onMystery={() => { setView({ i: view.i, k: "mystery" }); window.scrollTo(0, 0); }} />}
        <TopicMap />
        <Fold title={`Coming next: ${D.more.length} more on the shortlist`} preview="Leads checked once by a second reader; not yet researched in full" level={3}>
          <p className="my-note">These are leads, not finished pages. The label shows what the second reader found when trying to explain each one away.</p>
          <ul className="my-more">{D.more.map((x) => <li key={x.id}><span className={"my-tag " + (x.kind === "breakthrough" ? "b" : "m")}>{x.kind === "breakthrough" ? "solved" : x.status.toLowerCase()}</span> {x.question} <small>(how sure: {x.howSure}{x.fullQuestion ? "; full question: " + x.fullQuestion : ""})</small></li>)}</ul>
        </Fold>
      </main>
    </div>
  );
}
