// "How much is a serving?" (ask C210): one plate section at a time, what one serving looks like in each official
// guide's own words, labelled by country, with its source link and read date. Data: src/plate/servings.js.
// Never a target: no "eat this many", nothing tied to body weight or calories.
import { useState } from "react";
import { W } from "../../ui/world.jsx";
import { SERVING_SECTIONS, servingsFor, readDate } from "../servings.js";
import "./servings.css";

const METHOD = { FULL: "whole page read", PART: "part read", ABSTRACT: "summary read" };

export default function Servings({ onPlate = [] }) {
  const [sec, setSec] = useState(SERVING_SECTIONS[0].section);
  const groups = servingsFor(sec);
  const here = new Set(onPlate);
  return (
    <div className="sv">
      <p className="bp-note sv-lede">
        <W real="What one serving looks like, quoted exactly from each official guide. A way to picture amounts, not a target."
          cozy="Here's what one serving looks like, word for word from the official guides. Just a picture, not a goal!" />
      </p>
      <div className="sv-tabs" role="tablist" aria-label="Plate section">
        {SERVING_SECTIONS.map((s) => (
          <button key={s.section} type="button" role="tab" id={`sv-tab-${s.section}`} aria-controls="sv-panel"
            aria-selected={sec === s.section} onClick={() => setSec(s.section)}>
            {s.label}{here.has(s.section) && <span className="sv-dot"> (on your plate)</span>}
          </button>
        ))}
      </div>
      <div className="sv-panel" id="sv-panel" role="tabpanel" aria-labelledby={`sv-tab-${sec}`}>
        {groups.map((g) => (
          <section key={g.guide} className="sv-guide">
            <h4 className="sv-country">{g.country}</h4>
            <ul className="sv-lines">
              {g.lines.map((l, i) => (
                <li key={i}>{l.kind && <b>{l.kind}: </b>}<q>{l.text}</q></li>
              ))}
            </ul>
            <p className="sv-src">
              Source: <a href={g.url} target="_blank" rel="noreferrer">{g.guide}</a>. Read {readDate(g.read)} ({METHOD[g.method] || g.method}).
            </p>
          </section>
        ))}
        {groups.length === 1 && <p className="bp-note">Only one guide we could read gives a serving for this part of the plate.</p>}
      </div>
    </div>
  );
}
