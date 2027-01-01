// /simulate/regression-to-the-mean: "Why people who start at an extreme look better next time". A seeded simulation
// (regress.js, made-up numbers) beside one real source (realCases2.js, read from PubMed). Route wired by the lead.
import { useId, useMemo, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W, useWords } from "../ui/world.jsx";
import { runRegress, regressReadout, REGRESS } from "./regress.js";
import { RTM_SOURCE } from "./realCases2.js";
import "./simulate.css";

const Y_MIN = 80, Y_MAX = 160;
const VB_W = 360, VB_H = 300, TOP = 14, BOT = 40, X1 = 96, X2 = 264;
const yOf = (v) => TOP + (1 - (Math.max(Y_MIN, Math.min(Y_MAX, v)) - Y_MIN) / (Y_MAX - Y_MIN)) * (VB_H - TOP - BOT);
const r0 = (x) => Math.round(x).toString();

function Mark({ x, y, pill, big }) {
  const s = big ? 6 : 2.6;
  return pill
    ? <path className={big ? "rm-mean cf-smk" : "cf-smk"} d={`M${x} ${y - s * 1.3} L${x + s * 1.2} ${y + s} L${x - s * 1.2} ${y + s} Z`} />
    : <circle className={big ? "rm-mean cf-non" : "cf-non"} cx={x} cy={y} r={s} />;
}

function SlopeChart({ run, titleId, descId }) {
  const words = useWords();
  const groups = run.treat ? [{ g: run.pill, pill: true }, { g: run.noPill, pill: false }] : [{ g: run.all, pill: false }];
  return (
    <svg className="ss-plot" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{words({ real: `Slope chart: first and second readings of the ${run.k} people picked for the worst first reading`, cozy: `${run.k} worst first readings and what came next` })}</title>
      {[80, 100, 120, 140, 160].map((t) => (
        <g key={t}>
          <line className="ss-gridline" x1={40} x2={VB_W - 10} y1={yOf(t)} y2={yOf(t)} />
          <text className="ss-tick" x={34} y={yOf(t) + 3} textAnchor="end">{t}</text>
        </g>
      ))}
      <line className="ss-zero" x1={40} x2={VB_W - 10} y1={yOf(run.popFirst)} y2={yOf(run.popFirst)} />
      <text className="ss-tick" x={VB_W - 10} y={yOf(run.popFirst) + 12} textAnchor="end">town average {r0(run.popFirst)}</text>
      <line className="ss-true" x1={40} x2={X1 + 20} y1={yOf(run.cutoff)} y2={yOf(run.cutoff)} />
      <text className="ss-true-label" x={44} y={yOf(run.cutoff) + 12}>cut-off {r0(run.cutoff)}</text>
      <text className="ss-axis" x={X1} y={VB_H - 20} textAnchor="middle">First reading</text>
      <text className="ss-axis" x={X2} y={VB_H - 20} textAnchor="middle">Second reading</text>
      <text className="ss-axis" x={VB_W / 2} y={VB_H - 4} textAnchor="middle">Made-up blood marker (higher is worse)</text>
      <g key={`${run.seed}-${run.treat}`}>
        {run.picked.map((p) => (
          <g key={p.i} className="ss-dot" style={{ "--i": p.i % 60 }}>
            <line className={p.pill ? "rm-line rm-line-pill" : "rm-line"} x1={X1} x2={X2} y1={yOf(p.first)} y2={yOf(p.second)} />
            <Mark x={X1} y={yOf(p.first)} pill={p.pill} />
            <Mark x={X2} y={yOf(p.second)} pill={p.pill} />
          </g>
        ))}
      </g>
      {groups.map(({ g, pill }) => (
        <g key={String(pill)}>
          <line className="rm-mean-line" x1={X1} x2={X2} y1={yOf(g.first)} y2={yOf(g.second)} />
          <Mark x={X1} y={yOf(g.first)} pill={pill} big />
          <Mark x={X2} y={yOf(g.second)} pill={pill} big />
        </g>
      ))}
    </svg>
  );
}

export default function RegressionToMean() {
  const [treat, setTreat] = useState(false);
  const [seed, setSeed] = useState(1);       // first run fixed, so the pre-rendered page and the first view agree
  const run = useMemo(() => runRegress({ seed, treat }), [seed, treat]);
  const line = regressReadout(run);
  const uid = useId();
  const titleId = `${uid}-t`, descId = `${uid}-d`;
  const src = RTM_SOURCE;

  return (
    <div className="rl-page ss-page">
      <TopBar />
      <main className="ss-main">
        <p className="ss-label" role="note">
          <strong>Simulated:</strong> made-up people and blood readings to show how chance works, not data from a study.
        </p>
        <PageHead keepLede icon="spark"
          kicker={{ real: "How evidence works", cozy: "Chance, up close" }}
          title={{ real: "Why people who start at an extreme look better next time", cozy: "Why the worst results bounce back on their own" }}
          lede={{
            real: "Test a pretend town twice, pick the worst first results, and watch them improve with no treatment at all. Then see why trials need a comparison group.",
            cozy: "Test a pretend town twice, grab the scariest first results, and watch them get better all by themselves. Then see why fair tests need a comparison group.",
          }} />

        <div className="ss-grid">
          <section className="ss-card ss-sim" aria-labelledby={`${uid}-sim`}>
            <h2 id={`${uid}-sim`} className="ss-h2"><W real="The simulation" cozy="Try it" /></h2>
            <p className="ss-small">
              {REGRESS.n.toLocaleString("en-GB")} pretend people each have a steady true level of a made-up blood marker.
              Every test adds day-to-day wobble of about {REGRESS.noiseSd} points (meals, sleep, the lab). We test everyone,
              pick the worst {Math.round(REGRESS.worstShare * 100)}%, and test them again. Nothing about them changes in between.
            </p>

            <div className="ss-controls">
              <label className="ss-opt cf-toggle">
                <input type="checkbox" checked={treat} onChange={(e) => setTreat(e.target.checked)} />
                <span><W real="Give a useless treatment" cozy="Hand out a do-nothing pill" /></span>
              </label>
              <button type="button" className="ss-run" onClick={() => setSeed((s) => s + 1)}>
                <W real="Test a new town" cozy="Roll a new town" />
              </button>
            </div>

            <p className="ss-readout" aria-live="polite"><W real={line.real} cozy={line.cozy} /></p>

            <figure className="ss-fig">
              <SlopeChart run={run} titleId={titleId} descId={descId} />
              <figcaption className="ss-legend">
                {treat ? (
                  <>
                    <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2 L12 11 L2 11 Z" className="cf-smk" /></svg> got the useless pill</span>
                    <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" className="cf-non" /></svg> got nothing</span>
                  </>
                ) : (
                  <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" className="cf-non" /></svg> one person, first to second test</span>
                )}
                <span><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><line x1="0" x2="20" y1="7" y2="7" className="rm-mean-line" /></svg> group average</span>
                <span><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><line x1="0" x2="20" y1="7" y2="7" className="ss-zero" /></svg> town average</span>
              </figcaption>
            </figure>

            <p id={descId} className="ss-small">
              Text summary: of {run.n.toLocaleString("en-GB")} simulated people, the {run.k} with a first reading of{" "}
              {r0(run.cutoff)} or more were picked. Their average went from {r0(run.all.first)} to {r0(run.all.second)}; the
              whole town averaged {r0(run.popFirst)} the first time and {r0(run.popSecond)} the second.
              {run.treat ? ` Pill half (${run.pill.n}): ${r0(run.pill.first)} to ${r0(run.pill.second)}. Nothing half (${run.noPill.n}): ${r0(run.noPill.first)} to ${r0(run.noPill.second)}.` : ""}
            </p>

            <h3 className="ss-h3"><W real="What to notice" cozy="What just happened" /></h3>
            <ul className="ss-points">
              <li>Most lines slope <strong>down</strong>. Many people were picked partly because the day-one wobble pushed them up, and that luck does not repeat.</li>
              <li>They do not drop all the way to the average. Their true levels really are higher than most; only the lucky part fades.</li>
              <li>Switch on the useless pill. Alone, the pill group's drop would look like proof it works. The group given nothing dropped just as much.</li>
            </ul>
          </section>

          <section className="ss-card ss-real" aria-labelledby={`${uid}-real`}>
            <p className="ss-real-tag">Real-world note</p>
            <h2 id={`${uid}-real`} className="ss-h2"><W real="Why trials need a control group" cozy="Why fair tests need a comparison" /></h2>
            <p className="ss-small">
              Health studies often recruit people because a test came back high: blood pressure, blood sugar, cholesterol.
              Retest them later and many will look better whatever was done. Without a comparison, that drop gets credited
              to the treatment.
            </p>
            <div className="ss-study">
              <p className="ss-study-k">2005 · explainer paper</p>
              <p>Barnett and colleagues describe regression to the mean as "{src.quoteWhat}". They write that it becomes more
                noticeable "{src.quoteWhen}", which is exactly the "pick the worst 10%" step above.</p>
              <p className="ss-cite">{src.cite} <a href={src.url} target="_blank" rel="noopener noreferrer">doi:{src.doi}</a>{" · "}
                <a href={src.pubmed} target="_blank" rel="noopener noreferrer">PubMed {src.pmid}</a></p>
            </div>
            <p className="ss-small">
              <strong>The fix:</strong> pick people the same way, then let chance decide who gets the treatment. Both groups
              drift back by the same amount, so any extra difference belongs to the treatment. That is what the pill switch
              shows. (This last step is our explanation, not a quote from the paper.)
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
