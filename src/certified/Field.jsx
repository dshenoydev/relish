// /certified landing: why the field needs people (A241) and the field's past mistakes (A245).
// Content lives in field.js (each line read at its source); this file only lays it out.
import { Fold } from "../ui/Fold.jsx";
import { W } from "../ui/world.jsx";
import { FACTS, EPISODES, TAKEAWAY } from "./field.js";
import "./field.css";

const how = { FULL: "read in full", ABSTRACT: "abstract read" };

function Src({ s }) {
  return (
    <a className="fd-src" href={s.url} title={s.title} target="_blank" rel="noopener noreferrer">
      {s.publisher}, {s.year}<span className="fd-how"> · {how[s.method] || s.method}</span>
    </a>
  );
}

export default function Field() {
  return (
    <section className="fd" aria-labelledby="fd-need">
      <h2 id="fd-need"><W real="Why the field needs people" cozy="Why more of us are needed" /></h2>
      <ol className="fd-facts">
        {FACTS.map((f) => (
          <li key={f.id}>
            <p>{f.text}</p>
            <Src s={f.source} />
          </li>
        ))}
      </ol>
      <p className="fd-note"><W real="These are about care and support reaching people, not about anyone knowing too little."
        cozy="Read these as gaps in care and support, not as anyone doing something wrong." /></p>

      <Fold className="fd-fold" icon="book" title={{ real: "The field's past mistakes", cozy: "Times the field got it wrong" }}
        preview={{ real: "Four episodes, from a hidden sugar payment to a trial published twice.", cozy: "Four stories worth knowing before you start." }}>
        <ol className="fd-eps">
          {EPISODES.map((e) => (
            <li key={e.id}>
              <h3>{e.title} <span className="fd-years">{e.years}</span></h3>
              {e.text.map((t, i) => <p key={i}>{t}</p>)}
              <p className="fd-srcs">{e.sources.map((s, i) => <span key={s.url}>{i > 0 && " · "}<Src s={s} /></span>)}</p>
            </li>
          ))}
        </ol>
        <p className="fd-take"><W real={TAKEAWAY.real} cozy={TAKEAWAY.cozy} /></p>
      </Fold>
    </section>
  );
}
