// /simulate/small-study: "Why a small study can mislead". A seeded simulation (sim.js, made-up numbers) beside one real
// pair of trials (realCase.js, read from PubMed). The route is wired by the lead in src/App.jsx.
import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W, useWords } from "../ui/world.jsx";
import { runStudies, readout, EFFECTS, GROUP_SIZES, SD } from "./sim.js";
import { REAL_CASE } from "./realCase.js";
import "./simulate.css";

const COUNT = 50;
const X_MIN = -16, X_MAX = 16;             // points; fixed so the narrowing with more people is visible
const VB_W = 360, PAD_L = 14, PAD_R = 14, TOP = 30, ROW = 6, BOTTOM = 34;
const VB_H = TOP + COUNT * ROW + BOTTOM;
const xOf = (v) => PAD_L + ((Math.max(X_MIN, Math.min(X_MAX, v)) - X_MIN) / (X_MAX - X_MIN)) * (VB_W - PAD_L - PAD_R);
const signed = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(1);

function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="ss-choice">
      <legend>{legend}</legend>
      <div className="ss-choice-row">
        {options.map((o) => (
          <label key={o.value} className="ss-opt">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DotPlot({ run, titleId, descId }) {
  const trueX = xOf(run.trueEffect), zeroX = xOf(0);
  const ticks = [-15, -10, -5, 0, 5, 10, 15];
  const words = useWords();
  return (
    <svg className="ss-plot" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{words({ real: "Dot plot of 50 simulated study results", cozy: "50 pretend studies, one dot each" })}</title>
      {/* grid */}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={xOf(t)} x2={xOf(t)} y1={TOP - 4} y2={TOP + COUNT * ROW} className="ss-gridline" />
          <text x={xOf(t)} y={TOP + COUNT * ROW + 14} className="ss-tick" textAnchor="middle">{t > 0 ? `+${t}` : t}</text>
        </g>
      ))}
      <text x={VB_W / 2} y={VB_H - 4} className="ss-axis" textAnchor="middle">Each study's estimate of the effect (points)</text>
      {/* no-effect and true-effect lines */}
      <line x1={zeroX} x2={zeroX} y1={TOP - 4} y2={TOP + COUNT * ROW} className="ss-zero" />
      <line x1={trueX} x2={trueX} y1={TOP - 14} y2={TOP + COUNT * ROW} className="ss-true" />
      <text x={trueX + 4} y={TOP - 16} className="ss-true-label" textAnchor="start">
        {run.trueEffect > 0 ? `true effect +${run.trueEffect}` : "true effect: none"}
      </text>
      {/* the 50 studies, one row each; key by seed so a new run re-plays the entrance (CSS, motion-safe only) */}
      <g key={`${run.seed}-${run.n}-${run.trueEffect}`}>
        {run.studies.map((s) => {
          const cx = xOf(s.estimate), cy = TOP + s.i * ROW + ROW / 2;
          const clipped = s.estimate < X_MIN || s.estimate > X_MAX;
          return s.significant ? (
            <path key={s.i} className="ss-dot ss-sig" style={{ "--i": s.i }}
              d={`M${cx} ${cy - 4.2} L${cx + 4.2} ${cy} L${cx} ${cy + 4.2} L${cx - 4.2} ${cy} Z`} data-clipped={clipped || undefined} />
          ) : (
            <circle key={s.i} className="ss-dot ss-not" style={{ "--i": s.i }} cx={cx} cy={cy} r="2.6" data-clipped={clipped || undefined} />
          );
        })}
      </g>
    </svg>
  );
}

export default function SmallStudy() {
  const [n, setN] = useState(10);
  const [effect, setEffect] = useState("small");
  const [seed, setSeed] = useState(1);       // first run fixed, so the pre-rendered page and the first view agree
  const run = useMemo(() => runStudies({ n, trueEffect: EFFECTS[effect], count: COUNT, seed }), [n, effect, seed]);
  const line = readout(run);
  const uid = useId();
  const titleId = `${uid}-t`, descId = `${uid}-d`;
  const rc = REAL_CASE;

  return (
    <div className="rl-page ss-page">
      <TopBar />
      <main className="ss-main">
        <p className="ss-label" role="note">
          <strong>Simulated:</strong> made-up numbers to show how chance works, not data from a study.
        </p>
        <PageHead keepLede icon="spark"
          kicker={{ real: "How evidence works", cozy: "Chance, up close" }}
          title={{ real: "Why a small study can mislead", cozy: "Why a tiny study can fool you" }}
          lede={{
            real: "Run fifty pretend studies of the same treatment and watch how far apart their answers land. Then see a real case where it happened.",
            cozy: "Make fifty pretend studies of the same thing and see how wildly they disagree. Then meet a real pair of studies where it happened.",
          }} />

        <div className="ss-grid">
          <section className="ss-card ss-sim" aria-labelledby={`${uid}-sim`}>
            <h2 id={`${uid}-sim`} className="ss-h2"><W real="The simulation" cozy="Try it" /></h2>
            <p className="ss-small">
              Each pretend study splits people into two groups by chance: one gets a treatment, one does not. Everyone's
              score on a made-up scale wobbles by about {SD} points from person to person. A study{" "}
              <strong>looks significant</strong> when its difference is big enough that it would happen by luck alone less
              than 1 time in 20 (the usual "p below 0.05" rule).
            </p>

            <div className="ss-controls">
              <Choice legend="People per group" name={`${uid}-n`} value={n} onChange={setN}
                options={GROUP_SIZES.map((g) => ({ value: g, label: g.toLocaleString("en-GB") }))} />
              <Choice legend="True effect of the treatment" name={`${uid}-e`} value={effect} onChange={setEffect}
                options={[{ value: "none", label: "None" }, { value: "small", label: `Small (+${EFFECTS.small} points)` }]} />
              <button type="button" className="ss-run" onClick={() => setSeed((s) => s + 1)}>
                <W real={`Run ${COUNT} studies`} cozy={`Run ${COUNT} more studies`} />
              </button>
            </div>

            <p className="ss-readout" aria-live="polite"><W real={line.real} cozy={line.cozy} /></p>

            <figure className="ss-fig">
              <DotPlot run={run} titleId={titleId} descId={descId} />
              <figcaption className="ss-legend">
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 L12.5 7 L7 12.5 L1.5 7 Z" className="ss-sig" /></svg> looked significant</span>
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" className="ss-not" /></svg> did not</span>
                <span><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><line x1="9" x2="9" y1="0" y2="14" className="ss-true" /></svg> true effect</span>
                <span><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><line x1="9" x2="9" y1="0" y2="14" className="ss-zero" /></svg> no effect</span>
              </figcaption>
            </figure>

            <p id={descId} className="ss-small">
              Text summary: {COUNT} simulated studies with {n.toLocaleString("en-GB")} people a group and a true effect of{" "}
              {run.trueEffect ? `+${run.trueEffect} points` : "zero"}. Their estimates ran from {signed(run.minEstimate)} to{" "}
              {signed(run.maxEstimate)} points, averaging {signed(run.meanAll)}. {run.significantCount} looked significant
              ({run.winCount} in the helpful direction, {run.harmCount} in the harmful direction).
            </p>
            <details className="ss-details">
              <summary>All {COUNT} results as a list</summary>
              <ol className="ss-list">
                {run.studies.map((s) => (
                  <li key={s.i}>{signed(s.estimate)} points{s.significant ? " — looked significant" : ""}</li>
                ))}
              </ol>
            </details>

            <h3 className="ss-h3"><W real="What to notice" cozy="What just happened" /></h3>
            <ul className="ss-points">
              <li>With <strong>10 people a group</strong>, the dots spread across the whole chart. Each study is a guess, and small guesses wobble.</li>
              <li>The studies that happen to look significant are mostly the ones chance pushed <strong>furthest from the truth</strong>. Keep only those, and the effect looks several times bigger than it is. Scientists call this the <strong>winner's curse</strong>: the "winners" won partly by luck.</li>
              <li>With <strong>1,000 people a group</strong>, the dots huddle round the true line, and the significant ones tell the truth about its size.</li>
              <li>Set the effect to <strong>None</strong>: about 1 study in 20 still looks significant. That is what the 1-in-20 rule allows.</li>
            </ul>
          </section>

          <section className="ss-card ss-real" aria-labelledby={`${uid}-real`}>
            <p className="ss-real-tag">Real studies, numbers as published</p>
            <h2 id={`${uid}-real`} className="ss-h2"><W real="A real case" cozy="This really happened" /></h2>
            <p className="ss-small">{rc.question}</p>

            <div className="ss-study">
              <p className="ss-study-k">1997 · small trial · {rc.small.people} people</p>
              <p>{rc.small.design}</p>
              <p className="ss-found"><strong>Found:</strong> {rc.small.found} {rc.small.foundPct}</p>
              <p className="ss-cite">{rc.small.cite} <a href={rc.small.url} target="_blank" rel="noopener noreferrer">PubMed {rc.small.pmid}</a></p>
            </div>

            <div className="ss-study">
              <p className="ss-study-k">2013 · large trial · {rc.large.people.toLocaleString("en-GB")} people</p>
              <p>{rc.large.design}</p>
              <p className="ss-found"><strong>Found:</strong> {rc.large.found}</p>
              <p className="ss-cite">{rc.large.cite} <a href={rc.large.url} target="_blank" rel="noopener noreferrer">doi:{rc.large.doi}</a>{" · "}
                <a href={rc.large.pubmed} target="_blank" rel="noopener noreferrer">PubMed {rc.large.pmid}</a></p>
            </div>

            <p className="ss-small"><strong>Be fair to it:</strong> {rc.fairNote}</p>
            <p className="ss-small">{rc.trialNote}</p>
            <p className="ss-small">
              An <strong>odds ratio</strong> above 1 means more deaths in the glutamine group; the <strong>95% confidence
              interval</strong> is the range the true value probably lies in. More on why the trials differ:{" "}
              <Link to={rc.glutaminePage}>glutamine</Link>.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
