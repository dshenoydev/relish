// /simulate/many-tests: "test 20 things and one will look like a finding by chance". A seeded simulation (manytests.js,
// made-up numbers) beside one real source (realCases3.js: Ioannidis 2005, read in full). Route wired by the lead.
import { useId, useMemo, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W, useWords } from "../ui/world.jsx";
import { runMany, manyLongRun, manyReadout, fmtP, MANY, OUTCOMES } from "./manytests.js";
import { IOANNIDIS } from "./realCases3.js";
import "./simulate.css";

const K = OUTCOMES.length;
const LOG_MAX = 4;                                   // x axis: P from 1 (left) to 0.0001 (right), on a log scale
const VB_W = 360, LABEL_W = 104, PAD_R = 12, TOP = 26, ROW = 14, BOTTOM = 34;
const VB_H = TOP + K * ROW + BOTTOM;
const xOf = (p) => LABEL_W + (Math.min(LOG_MAX, -Math.log10(Math.max(p, 1e-12))) / LOG_MAX) * (VB_W - LABEL_W - PAD_R);
const pct = (x) => `${Math.round(x * 100)}%`;
const r1 = (x) => (Math.round(x * 100) / 100).toString();

function PChart({ run, titleId, descId }) {
  const words = useWords();
  const ticks = [1, 0.1, 0.01, 0.001, 0.0001];
  const barX = xOf(run.bar);
  return (
    <svg className="ss-plot" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{words({ real: `P values for ${K} made-up outcomes of a food that does nothing`, cozy: `${K} pretend outcomes, one dot each` })}</title>
      {ticks.map((t) => (
        <g key={t}>
          <line className="ss-gridline" x1={xOf(t)} x2={xOf(t)} y1={TOP - 4} y2={TOP + K * ROW} />
          <text className="ss-tick" x={xOf(t)} y={TOP + K * ROW + 14} textAnchor="middle">{t}</text>
        </g>
      ))}
      <text className="ss-axis" x={(LABEL_W + VB_W) / 2} y={VB_H - 4} textAnchor="middle">P value (further right = more surprising)</text>
      <line className="ss-true" x1={barX} x2={barX} y1={TOP - 14} y2={TOP + K * ROW} />
      <text className="ss-true-label" x={barX - 4} y={TOP - 16} textAnchor="end">bar {run.bar}</text>
      <g key={`${run.seed}-${run.correct}`}>
        {run.tests.map((t) => {
          const cy = TOP + t.i * ROW + ROW / 2, cx = xOf(t.p);
          return (
            <g key={t.i}>
              <text className={t.hit ? "mt-name mt-name-hit" : "mt-name"} x={LABEL_W - 8} y={cy + 3.5} textAnchor="end">{t.name}</text>
              {t.hit
                ? <path className="ss-dot ss-sig" style={{ "--i": t.i }} d={`M${cx} ${cy - 5} L${cx + 5} ${cy} L${cx} ${cy + 5} L${cx - 5} ${cy} Z`} />
                : <circle className="ss-dot ss-not" style={{ "--i": t.i }} cx={cx} cy={cy} r="3" />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function ManyTests() {
  const [correct, setCorrect] = useState(false);
  const [seed, setSeed] = useState(1);       // first run fixed, so the pre-rendered page and the first view agree
  const run = useMemo(() => runMany({ seed, correct }), [seed, correct]);
  const long = useMemo(() => manyLongRun({ runs: 400, seed: 5000 }), []);
  const line = manyReadout(run);
  const uid = useId();
  const titleId = `${uid}-t`, descId = `${uid}-d`;
  const src = IOANNIDIS;
  const hitNames = run.tests.filter((t) => t.hit).map((t) => t.name);

  return (
    <div className="rl-page ss-page">
      <TopBar />
      <main className="ss-main">
        <p className="ss-label" role="note">
          <strong>Simulated:</strong> a made-up food and made-up outcomes to show how chance works, not data from a study.
        </p>
        <PageHead keepLede icon="spark"
          kicker={{ real: "How evidence works", cozy: "Chance, up close" }}
          title={{ real: "Why testing many things finds false links", cozy: "Test twenty things, one will fool you" }}
          lede={{
            real: "A pretend study checks one food against twenty outcomes. The food does nothing, yet something usually looks like a finding.",
            cozy: "A pretend study checks one food against twenty things. The food does nothing, and still something usually lights up.",
          }} />

        <div className="ss-grid">
          <section className="ss-card ss-sim" aria-labelledby={`${uid}-sim`}>
            <h2 id={`${uid}-sim`} className="ss-h2"><W real="The simulation" cozy="Try it" /></h2>
            <p className="ss-small">
              {MANY.n} pretend people eat the food and {MANY.n} do not. We measure {K} outcomes. A{" "}
              <strong>P value</strong> (P for probability) answers one question: if the food did nothing, how often would
              luck alone give a gap this big? Below 0.05 means less than 1 time in 20, the usual bar for "a finding".
            </p>

            <div className="ss-controls">
              <label className="ss-opt cf-toggle">
                <input type="checkbox" checked={correct} onChange={(e) => setCorrect(e.target.checked)} />
                <span><W real={`Stricter bar: 0.05 ÷ ${K}`} cozy="Switch on the fair bar" /></span>
              </label>
              <button type="button" className="ss-run" onClick={() => setSeed((s) => s + 1)}>
                <W real="Run a new study" cozy="Roll a new study" />
              </button>
            </div>

            <p className="ss-readout" aria-live="polite"><W real={line.real} cozy={line.cozy} /></p>

            <figure className="ss-fig">
              <PChart run={run} titleId={titleId} descId={descId} />
              <figcaption className="ss-legend">
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 L12.5 7 L7 12.5 L1.5 7 Z" className="ss-sig" /></svg> crossed the bar</span>
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" className="ss-not" /></svg> did not</span>
                <span><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><line x1="9" x2="9" y1="0" y2="14" className="ss-true" /></svg> the bar</span>
              </figcaption>
            </figure>

            <p id={descId} className="ss-small">
              Text summary: {K} made-up outcomes, bar {run.bar}. {run.hits} crossed it
              {hitNames.length ? ` (${hitNames.join(", ")})` : ""}. Smallest P value: {fmtP(Math.min(...run.tests.map((t) => t.p)))}.
            </p>
            <details className="ss-details">
              <summary>All {K} P values as a list</summary>
              <ol className="ss-list">
                {run.tests.map((t) => <li key={t.i}>{t.name}: {fmtP(t.p)}{t.hit ? " — crossed" : ""}</li>)}
              </ol>
            </details>

            <p className="ss-small">
              Over {long.runs} pretend studies: {r1(long.meanPlain)} false findings per study at 0.05, and at least one in{" "}
              {pct(long.anyPlain)} of studies. With the stricter bar: {r1(long.meanFixed)} per study, at least one in{" "}
              {pct(long.anyFixed)}.
            </p>

            <h3 className="ss-h3"><W real="What to notice" cozy="What just happened" /></h3>
            <ul className="ss-points">
              <li>Each outcome has a 1-in-20 chance of crossing 0.05 by luck. Twenty outcomes give about 1 false finding per study.</li>
              <li>The <strong>Bonferroni correction</strong> (named after the mathematician Carlo Bonferroni) divides the bar by the number of tests: 0.05 ÷ {K} = {MANY.alpha / K}. The false findings mostly vanish.</li>
              <li>The price: a stricter bar also makes a real but small effect harder to spot.</li>
            </ul>
          </section>

          <section className="ss-card ss-real" aria-labelledby={`${uid}-real`}>
            <p className="ss-real-tag">Real source, quoted exactly</p>
            <h2 id={`${uid}-real`} className="ss-h2"><W real="Why this matters in real research" cozy="Scientists worry about this too" /></h2>
            <div className="ss-study">
              <p className="ss-study-k">2005 · essay in PLoS Medicine (Public Library of Science)</p>
              <p>John Ioannidis wrote: "{src.quoteMany}"</p>
              <p>And, on reading a single paper: "{src.quoteDredge}". Data dredging means testing many things and reporting the ones that crossed the bar.</p>
              <p className="ss-cite">{src.cite} <a href={src.url} target="_blank" rel="noopener noreferrer">doi:{src.doi}</a>{" · "}
                <a href={src.pubmed} target="_blank" rel="noopener noreferrer">PubMed {src.pmid}</a></p>
            </div>
            <p className="ss-small">
              <strong>Pre-registration</strong> means writing down, before any data exist, which outcome will judge the food
              and how, in a public dated record. Nobody can then pick the lucky outcome afterwards.
            </p>
            <p className="ss-small">
              Ioannidis points the same way: "{src.quoteProtocol}". (A protocol is that written plan; a randomized trial
              lets chance decide who gets the treatment.)
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
