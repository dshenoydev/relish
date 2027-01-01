// /simulate/relative-and-absolute-risk: "a 50% higher risk can mean 1 more person in 1,000". Pure arithmetic (risk.js,
// made-up people) beside real sources (realCases3.js: IARC and Cancer Research UK, both read). Route wired by the lead.
import { useId, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W, useWords } from "../ui/world.jsx";
import { RISK, riskNumbers, iconCounts, riskReadout, fmt } from "./risk.js";
import { IARC_QA, CRUK_ABS } from "./realCases3.js";
import "./simulate.css";

const COLS = 40, ROWS = 25, CELL = 9;           // 40 x 25 = 1,000 people
const VB_W = COLS * CELL, VB_H = ROWS * CELL;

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

function IconArray({ counts, titleId, descId }) {
  const words = useWords();
  const kind = (i) => (i < counts.base ? "rr-base" : i < counts.base + counts.extra ? "rr-extra" : "rr-rest");
  return (
    <svg className="ss-plot rr-array" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>{words({ real: "Icon array of 1,000 made-up people", cozy: "1,000 pretend people, one dot each" })}</title>
      {Array.from({ length: RISK.perN }, (_, i) => (
        <circle key={i} className={`rr-dot ${kind(i)}`} cx={(i % COLS) * CELL + CELL / 2} cy={Math.floor(i / COLS) * CELL + CELL / 2} r={CELL * 0.36} />
      ))}
    </svg>
  );
}

export default function RiskSizes() {
  const [base, setBase] = useState(RISK.baseStart);
  const [rise, setRise] = useState(RISK.riseStart);
  const r = riskNumbers(base, rise);
  const counts = iconCounts(base, rise);
  const line = riskReadout(base, rise);
  const uid = useId();
  const titleId = `${uid}-t`, descId = `${uid}-d`;

  return (
    <div className="rl-page ss-page">
      <TopBar />
      <main className="ss-main">
        <p className="ss-label" role="note">
          <strong>Simulated:</strong> 1,000 made-up people to show how risk numbers work, not data from a study.
        </p>
        <PageHead keepLede icon="spark"
          kicker={{ real: "How evidence works", cozy: "Chance, up close" }}
          title={{ real: "Relative risk and absolute risk", cozy: "When 50% more means one more person" }}
          lede={{
            real: "The same change in risk can be told as a big percentage or a small count of people. Set the numbers and see both.",
            cozy: "A scary percentage and a tiny head count can describe the very same thing. Slide the numbers and see both.",
          }} />

        <div className="ss-grid">
          <section className="ss-card ss-sim" aria-labelledby={`${uid}-sim`}>
            <h2 id={`${uid}-sim`} className="ss-h2"><W real="The simulation" cozy="Try it" /></h2>
            <p className="ss-small">
              <strong>Baseline risk</strong> is how many people in every 1,000 get an illness anyway, over the same stretch
              of time. A <strong>relative</strong> increase multiplies it (18% higher means times 1.18). The{" "}
              <strong>absolute</strong> increase counts the extra people that multiplying adds.
            </p>

            <div className="ss-controls">
              <label className="rr-slider">
                <span className="rr-slider-k">Baseline risk: <strong>{base} in 1,000</strong></span>
                <input type="range" min={RISK.baseMin} max={RISK.baseMax} step={1} value={base}
                  onChange={(e) => setBase(Number(e.target.value))}
                  aria-valuetext={`${base} people in 1,000`} />
              </label>
              <Choice legend="Relative increase" name={`${uid}-r`} value={rise} onChange={setRise}
                options={RISK.rises.map((x) => ({ value: x, label: `${x}%` }))} />
            </div>

            <div className="rr-pair" aria-live="polite">
              <div className="rr-stat">
                <p className="rr-stat-k">Relative</p>
                <p className="rr-stat-v">+{rise}%</p>
                <p className="rr-stat-s">times {r.ratio}</p>
              </div>
              <div className="rr-stat">
                <p className="rr-stat-k">Absolute</p>
                <p className="rr-stat-v">+{fmt(r.extra)}</p>
                <p className="rr-stat-s">more people per 1,000</p>
              </div>
            </div>

            <p className="ss-readout"><W real={line.real} cozy={line.cozy} /></p>

            <figure className="ss-fig">
              <IconArray counts={counts} titleId={titleId} descId={descId} />
              <figcaption className="ss-legend">
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" className="rr-base" /></svg> ill anyway ({counts.base})</span>
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" className="rr-extra" /></svg> extra people ({counts.extra})</span>
                <span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" className="rr-rest" /></svg> not ill ({counts.rest})</span>
              </figcaption>
            </figure>

            <p id={descId} className="ss-small">
              Text summary: of 1,000 made-up people, {fmt(base)} fall ill without the exposure and {fmt(r.exposed)} with
              it, {rise}% more. The picture rounds to whole people: {counts.base} ill anyway, {counts.extra} extra.
            </p>

            <h3 className="ss-h3"><W real="What to notice" cozy="What just happened" /></h3>
            <ul className="ss-points">
              <li>Keep 18% and slide the baseline down to 2. The percentage never changes; the extra people shrink to a fraction of one.</li>
              <li>Pick 100% (risk doubled) at a baseline of 2: that is 2 more people in 1,000. Doubled, and still rare.</li>
              <li>A percentage alone cannot tell you which of these you are looking at. Ask for the baseline.</li>
            </ul>
          </section>

          <section className="ss-card ss-real" aria-labelledby={`${uid}-real`}>
            <p className="ss-real-tag">Real sources, quoted exactly</p>
            <h2 id={`${uid}-real`} className="ss-h2"><W real="Processed meat and bowel cancer" cozy="The bacon headline" /></h2>

            <div className="ss-study">
              <p className="ss-study-k">2015 · International Agency for Research on Cancer</p>
              <p>The World Health Organization's cancer agency wrote: "{IARC_QA.quoteRisk}" Colorectal cancer means cancer
                of the bowel (colon and rectum). The 18% is a <strong>relative</strong> number.</p>
              <p className="ss-cite">{IARC_QA.cite} <a href={IARC_QA.url} target="_blank" rel="noopener noreferrer">Read the questions and answers</a></p>
            </div>

            <div className="ss-study">
              <p className="ss-study-k">2024 · Cancer Research UK · a different comparison</p>
              <p>The charity described a 2020 study of half a million United Kingdom adults followed for almost seven years.
                Among people eating <em>processed and red meat together</em>, those eating about 79 grams a day "{CRUK_ABS.quoteRel}".</p>
              <p className="ss-found">In counts: "{CRUK_ABS.quoteBase}". "{CRUK_ABS.quoteExtra}"</p>
              <p className="ss-cite">{CRUK_ABS.cite} <a href={CRUK_ABS.url} target="_blank" rel="noopener noreferrer">Read the article</a></p>
            </div>

            <p className="ss-small">
              <strong>Be careful with it:</strong> these counts belong to the 32% comparison, not to the 18% figure. The
              agency's page gives no baseline for its 18%, so we do not invent one.
            </p>
            <p className="ss-small">
              The agency also wrote: "{IARC_QA.quoteSmall}". A small risk for one person can add up across millions.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
