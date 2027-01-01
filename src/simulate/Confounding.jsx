// /simulate/confounding: "When a third thing makes two others look linked". A seeded simulation (confound.js,
// made-up numbers) beside one real case (realCases2.js, read from PubMed). The route is wired by the lead in src/App.jsx.
import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W, useWords } from "../ui/world.jsx";
import { runConfound, confoundReadout, CONFOUND } from "./confound.js";
import { CONFOUND_CASE } from "./realCases2.js";
import "./simulate.css";

const X_MAX = 28, Y_MAX = 80;
const VB_W = 360, VB_H = 290, PAD_L = 34, PAD_R = 10, TOP = 12, BOT = 40;
const xOf = (v) => PAD_L + (Math.max(0, Math.min(X_MAX, v)) / X_MAX) * (VB_W - PAD_L - PAD_R);
const yOf = (v) => TOP + (1 - Math.max(0, Math.min(Y_MAX, v)) / Y_MAX) * (VB_H - TOP - BOT);
const signed = (x) => { const v = Math.round(x * 10) / 10; return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1); };
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

function FitLine({ f, lo, hi, className }) {
  return <line className={className} x1={xOf(lo)} x2={xOf(hi)} y1={yOf(f.intercept + f.slope * lo)} y2={yOf(f.intercept + f.slope * hi)} />;
}

function Scatter({ run, shown, titleId, descId }) {
  const words = useWords();
  const range = (ps) => [Math.min(...ps.map((p) => p.x)), Math.max(...ps.map((p) => p.x))];
  const [nLo, nHi] = range(run.people.filter((p) => !p.smoker));
  const [sLo, sHi] = range(run.people.filter((p) => p.smoker));
  return (
    <svg className="ss-plot" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{words({ real: `Scatter plot of ${run.n} simulated people: vegetables against breathing trouble`, cozy: `${run.n} pretend people, one mark each` })}</title>
      {[0, 7, 14, 21, 28].map((t) => (
        <g key={`x${t}`}>
          <line className="ss-gridline" x1={xOf(t)} x2={xOf(t)} y1={TOP} y2={VB_H - BOT} />
          <text className="ss-tick" x={xOf(t)} y={VB_H - BOT + 14} textAnchor="middle">{t}</text>
        </g>
      ))}
      {[0, 20, 40, 60, 80].map((t) => (
        <g key={`y${t}`}>
          <line className="ss-gridline" x1={PAD_L} x2={VB_W - PAD_R} y1={yOf(t)} y2={yOf(t)} />
          <text className="ss-tick" x={PAD_L - 5} y={yOf(t) + 3} textAnchor="end">{t}</text>
        </g>
      ))}
      <text className="ss-axis" x={(PAD_L + VB_W - PAD_R) / 2} y={VB_H - 6} textAnchor="middle">Servings of vegetables a week</text>
      <text className="ss-axis" x={10} y={TOP + (VB_H - TOP - BOT) / 2} textAnchor="middle" transform={`rotate(-90 10 ${TOP + (VB_H - TOP - BOT) / 2})`}>Breathing trouble (higher is worse)</text>
      <g key={`${run.seed}-${shown}`}>
        {run.people.map((p) => {
          const cx = xOf(p.x), cy = yOf(p.y);
          if (shown && p.smoker) {
            return <path key={p.i} className="ss-dot cf-smk" style={{ "--i": p.i % 60 }} d={`M${cx} ${cy - 3.6} L${cx + 3.4} ${cy + 2.6} L${cx - 3.4} ${cy + 2.6} Z`} />;
          }
          return <circle key={p.i} className={`ss-dot ${shown ? "cf-non" : "cf-all"}`} style={{ "--i": p.i % 60 }} cx={cx} cy={cy} r="2.4" />;
        })}
      </g>
      <FitLine f={run.all} lo={0} hi={X_MAX} className={shown ? "cf-fit-all cf-faded" : "cf-fit-all"} />
      {shown && <FitLine f={run.non} lo={nLo} hi={nHi} className="cf-fit-non" />}
      {shown && <FitLine f={run.smk} lo={sLo} hi={sHi} className="cf-fit-smk" />}
    </svg>
  );
}

export default function Confounding() {
  const [shown, setShown] = useState(false);
  const [seed, setSeed] = useState(1);       // first run fixed, so the pre-rendered page and the first view agree
  const run = useMemo(() => runConfound({ seed }), [seed]);
  const line = confoundReadout(run, shown);
  const uid = useId();
  const titleId = `${uid}-t`, descId = `${uid}-d`;
  const rc = CONFOUND_CASE;

  return (
    <div className="rl-page ss-page">
      <TopBar />
      <main className="ss-main">
        <p className="ss-label" role="note">
          <strong>Simulated:</strong> made-up people and numbers to show how a hidden cause works, not data from a study.
        </p>
        <PageHead keepLede icon="spark"
          kicker={{ real: "How evidence works", cozy: "Hidden causes, up close" }}
          title={{ real: "When a third thing makes two others look linked", cozy: "When something hidden fakes a link" }}
          lede={{
            real: "In this pretend town, vegetables do nothing for breathing. Yet the people who eat more of them breathe better. Find out why, then see a real case.",
            cozy: "In this pretend town, veg does nothing for your lungs. So why do veg lovers breathe easier? Find the hidden culprit, then meet a real case.",
          }} />

        <div className="ss-grid">
          <section className="ss-card ss-sim" aria-labelledby={`${uid}-sim`}>
            <h2 id={`${uid}-sim`} className="ss-h2"><W real="The simulation" cozy="Try it" /></h2>
            <p className="ss-small">
              {CONFOUND.n} pretend people. About {Math.round(CONFOUND.shareSmokers * 100)} in 100 smoke. In our made-up rules,
              smokers eat fewer vegetables <em>and</em> score higher on a made-up breathing-trouble scale. Vegetables are
              never used to work out anyone's score, so they cannot help. Smoking here is an invented stand-in, not real data.
            </p>

            <div className="ss-controls">
              <label className="ss-opt cf-toggle">
                <input type="checkbox" checked={shown} onChange={(e) => setShown(e.target.checked)} />
                <span><W real="Show the hidden factor" cozy="Reveal the hidden culprit" /></span>
              </label>
              <button type="button" className="ss-run" onClick={() => setSeed((s) => s + 1)}>
                <W real="Make a new town" cozy="Roll a new town" />
              </button>
            </div>

            <p className="ss-readout" aria-live="polite"><W real={line.real} cozy={line.cozy} /></p>

            <figure className="ss-fig">
              <Scatter run={run} shown={shown} titleId={titleId} descId={descId} />
              <figcaption className="ss-legend">
                {shown ? (
                  <>
                    <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" className="cf-non" /></svg> non-smoker</span>
                    <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2 L12 11 L2 11 Z" className="cf-smk" /></svg> smoker</span>
                    <span><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><line x1="0" x2="20" y1="7" y2="7" className="cf-fit-non" /></svg> line within each group</span>
                    <span><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><line x1="0" x2="20" y1="7" y2="7" className="cf-fit-all cf-faded" /></svg> line for everyone</span>
                  </>
                ) : (
                  <>
                    <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4" className="cf-all" /></svg> one person</span>
                    <span><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><line x1="0" x2="20" y1="7" y2="7" className="cf-fit-all" /></svg> best-fit line for everyone</span>
                  </>
                )}
              </figcaption>
            </figure>

            <p id={descId} className="ss-small">
              Text summary: {run.n} simulated people. Non-smokers ({run.non.n}) ate {f1(run.non.meanX)} servings a week on
              average and scored {f1(run.non.meanY)}; smokers ({run.smk.n}) ate {f1(run.smk.meanX)} and scored {f1(run.smk.meanY)}.
              Best-fit slope for everyone: {signed(run.all.slope)} points per serving; within the two groups: {signed(run.within)}.
            </p>

            <h3 className="ss-h3"><W real="What to notice" cozy="What just happened" /></h3>
            <ul className="ss-points">
              <li>With the hidden factor off, the line slopes down. It <strong>looks</strong> as if vegetables protect breathing.</li>
              <li>Switch it on. The smokers sit in the top left: fewer vegetables, more trouble. Inside each group, the line goes <strong>nearly flat</strong>.</li>
              <li>Smoking is a <strong>confounder</strong>: a third thing that pushes on both, so they move together without one causing the other.</li>
              <li>Make a few new towns. The overall slope stays clearly downhill; the within-group slopes just wobble around zero.</li>
            </ul>
          </section>

          <section className="ss-card ss-real" aria-labelledby={`${uid}-real`}>
            <p className="ss-real-tag">Real studies, numbers as published</p>
            <h2 id={`${uid}-real`} className="ss-h2"><W real="A real case" cozy="This really happened" /></h2>
            <p className="ss-small">{rc.question}</p>

            <div className="ss-study">
              <p className="ss-study-k">Before the trials · observational studies</p>
              <p>Studies that watched people without changing anything found a link. In the trial authors' words:</p>
              <p className="ss-found">"{rc.observational.quote}"</p>
              <p className="ss-cite">{rc.observational.source}.</p>
            </div>

            <div className="ss-study">
              <p className="ss-study-k">1994 · randomized trial · {rc.atbc.people.toLocaleString("en-GB")} people</p>
              <p>{rc.atbc.design}</p>
              <p className="ss-found"><strong>Found:</strong> {rc.atbc.found}</p>
              <p className="ss-cite">{rc.atbc.cite} <a href={rc.atbc.url} target="_blank" rel="noopener noreferrer">doi:{rc.atbc.doi}</a>{" · "}
                <a href={rc.atbc.pubmed} target="_blank" rel="noopener noreferrer">PubMed {rc.atbc.pmid}</a></p>
            </div>

            <div className="ss-study">
              <p className="ss-study-k">1996 · randomized trial · {rc.caret.people.toLocaleString("en-GB")} people</p>
              <p>{rc.caret.design}</p>
              <p className="ss-found"><strong>Found:</strong> {rc.caret.found}</p>
              <p className="ss-cite">{rc.caret.cite} <a href={rc.caret.url} target="_blank" rel="noopener noreferrer">doi:{rc.caret.doi}</a>{" · "}
                <a href={rc.caret.pubmed} target="_blank" rel="noopener noreferrer">PubMed {rc.caret.pmid}</a></p>
            </div>

            <p className="ss-small"><strong>Be fair to it:</strong> {rc.fairNote}</p>
            <p className="ss-small">
              A <strong>randomized trial</strong> decides by chance who gets the pill, so smoking, money and habits end up
              spread evenly across both groups. That is how it cuts through confounders. A <strong>relative risk</strong> of
              1.28 means the pill group's risk was 28% higher than the placebo group's. More on this pigment:{" "}
              <Link to={rc.page}>beta carotene</Link>.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
