// One season: a sky that can be day or night, a strip with a lane for each kind of thing that happens, and the residue
// numbers measured by the US Department of Agriculture.
import { useState } from "react";
import { arr, num } from "./data.js";
import { CardButton, Gaps, Tiles, rest } from "./bits.jsx";
import { Cites } from "./Sources.jsx";
import { Rich } from "./Text.jsx";

const KINDS = [["weather", "Weather"], ["bee", "Bees"], ["work", "Grower's work"], ["insect", "Insects"], ["disease", "Diseases"], ["spray", "Sprays"]];
const NEAR = 10; // days either side of the slider

export default function Orchard({ data }) {
  const season = arr(data.season).filter((s) => num(s.day) !== null).sort((a, b) => a.day - b.day);
  const lo = season.length ? season[0].day : 0, hi = season.length ? season[season.length - 1].day : 0;
  const [day, setDay] = useState(lo);
  const [night, setNight] = useState(false);
  const lanes = [...KINDS, ...[...new Set(season.map((s) => s.kind))].filter((k) => !KINDS.some(([x]) => x === k)).map((k) => [k, k])].filter(([k]) => season.some((s) => s.kind === k));
  const at = (d) => ((d - lo) / (hi - lo || 1)) * 100;
  const now = season.filter((s) => Math.abs(s.day - day) <= NEAR);
  const stage = day < -5 ? "bud" : day < 8 ? "bloom" : day < 60 ? "small" : "ripe";
  return (
    <div className="lf-sub lf-sec-orchard">
      <h3 className="lf-h3">A season in the orchard</h3>
      {data.line && <p className="lf-lead">{data.line}</p>}
      {season.length > 0 && (
        <div className="lf-panel">
          <div className={`lf-sky${night ? " is-night" : ""}`}>
            <Scene stage={stage} night={night} />
            <button type="button" aria-pressed={night} onClick={() => setNight(!night)}>{night ? "Night" : "Day"}</button>
            <p><b>{day < 0 ? `${-day} days before` : `${day} days after`}</b> full bloom</p>
          </div>
          <div className="lf-strip" data-no-gloss>
            {lanes.map(([k, label]) => (
              <div key={k} className="lf-lane">
                <span>{label}</span>
                <div>
                  {season.filter((s) => s.kind === k).map((s, i) => (
                    <button key={i} type="button" className={`lf-ev is-${k}${Math.abs(s.day - day) <= NEAR ? " is-near" : ""}`} style={{ left: `${at(s.day)}%` }}
                      aria-label={`${s.name}, day ${s.day}`} title={s.name} onClick={() => setDay(s.day)} />
                  ))}
                  <i style={{ left: `${at(day)}%` }} />
                </div>
              </div>
            ))}
            <label className="lf-lane"><span>Day</span><input type="range" min={lo} max={hi} value={day} onChange={(e) => setDay(+e.target.value)} /></label>
          </div>
          <div aria-live="polite">
            <p className="lf-small">Around this time</p>
            {now.length ? (
              <div className="lf-tiles">
                {now.map((s, i) => <CardButton key={i} id={s.card} label={s.name} sub={`day ${s.day}`} className={`lf-tile is-${s.kind}`} />)}
              </div>
            ) : <p className="lf-small">Nothing recorded within {NEAR} days. Move the slider.</p>}
          </div>
        </div>
      )}
      {arr(data.residues).length > 0 && <Residues rows={data.residues} />}
      <Tiles ids={rest(data, season.map((s) => s.card))} />
      <details className="lf-drop">
        <summary>Every event of the season ({season.length})</summary>
        <div className="lf-tiles">{season.map((s, i) => <CardButton key={i} id={s.card} label={s.name} sub={`day ${s.day}`} />)}</div>
      </details>
      <Gaps data={data} />
    </div>
  );
}

function Scene({ stage, night }) {
  const spots = [[118, 52], [152, 40], [182, 60], [140, 74], [170, 84], [112, 80], [196, 44]];
  return (
    <svg viewBox="0 0 300 140" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      {night
        ? <><circle cx="250" cy="30" r="13" className="lf-moon" />{[[30, 20], [70, 45], [220, 18], [280, 60], [45, 70]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" className="lf-moon" />)}</>
        : <circle cx="250" cy="30" r="17" className="lf-sun" />}
      <path d="M0 122 Q90 104 170 120 T300 116 V140 H0Z" className="lf-ground" />
      <path d="M150 128 C154 104 146 92 150 80 M150 98 L122 74 M150 92 L180 68" className="lf-trunk" />
      <path d="M95 80 C80 50 110 22 140 28 C160 8 205 20 205 46 C232 62 208 100 176 94 C160 108 125 104 120 94 C102 100 90 92 95 80Z" className="lf-crown" />
      {stage !== "bud" && spots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={stage === "bloom" ? 4.5 : stage === "small" ? 3.2 : 6.5} className={`lf-on-${stage}`} />)}
    </svg>
  );
}

const fmtP = (v) => (v >= 1 ? +v.toFixed(2) : +v.toPrecision(2));
function Residues({ rows }) {
  const [all, setAll] = useState(false);
  const list = [...rows].sort((a, b) => (b.detectedPct || 0) - (a.detectedPct || 0));
  const vals = list.flatMap((r) => [r.maxPpm, r.tolerancePpm]).filter((v) => v > 0);
  const lo = Math.floor(Math.log10(Math.min(0.01, ...vals))), hi = Math.ceil(Math.log10(Math.max(1, ...vals)));
  const at = (v) => `${Math.max(0, Math.min(100, ((Math.log10(v) - lo) / (hi - lo)) * 100))}%`;
  const years = [...new Set(list.map((r) => r.year).filter(Boolean))].join(", ");
  return (
    <figure className="lf-panel lf-residues">
      <figcaption>
        <b>What was still on the apples</b>
        <p>US Department of Agriculture samples{years ? `, ${years}` : ""}. The dot is the highest amount found in any sample; the bar is the legal limit.</p>
        <details className="lf-drop">
          <summary>How to read this</summary>
          <p><Rich text="ppm means parts per million: 1 ppm is 1 milligram in 1 kilogram of fruit. Each step along the line is ten times the one before. The legal limit is called the tolerance." /></p>
        </details>
      </figcaption>
      <ul data-no-gloss>
        {(all ? list : list.slice(0, 8)).map((r, i) => (
          <li key={i}>
            <p><b>{r.pesticide}</b> <span><Rich text={r.what} /></span></p>
            <div className="lf-log" role="img" data-no-zoom aria-label={`${r.pesticide}: highest ${r.maxPpm ?? "not reported"} ppm, legal limit ${r.tolerancePpm ?? "not reported"} ppm`}>
              {r.maxPpm > 0 && <span className="lf-log-run" style={{ width: at(r.maxPpm) }} />}
              {r.tolerancePpm > 0 && <span className="lf-log-limit" style={{ left: at(r.tolerancePpm) }} />}
              {r.maxPpm > 0 && <span className="lf-log-dot" style={{ left: at(r.maxPpm) }} />}
            </div>
            <p className="lf-small">
              highest <b>{num(r.maxPpm) === null ? "not reported" : `${fmtP(r.maxPpm)} ppm`}</b>, limit <b>{num(r.tolerancePpm) === null ? "not listed" : `${fmtP(r.tolerancePpm)} ppm`}</b>
              {num(r.detectedPct) !== null && <>, found in <b>{fmtP(r.detectedPct)}%</b> of {r.samples ?? "the"} samples</>} <Cites ids={[].concat(r.src || [])} />
            </p>
          </li>
        ))}
      </ul>
      {list.length > 8 && <button type="button" className="rl-more-btn" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${list.length}`}</button>}
    </figure>
  );
}
