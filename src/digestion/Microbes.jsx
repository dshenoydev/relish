// What our own enzymes cannot cut, which microbes can, and what they make from it.
import { useState } from "react";
import { useLife } from "../foods/life/data.js";
import { Section, Tiles, Gaps, CardButton } from "../foods/life/bits.jsx";
import { arr, text } from "./data.js";
import { Name, Status } from "./bits.jsx";

const LEVELS = [[1, "Well known"], [2, "Less known"], [3, "Obscure"]];

/** a simple outline of the cell shape the data names */
function Shape({ shape }) {
  const s = String(shape || "").toLowerCase();
  return (
    <svg className="dg-shape" viewBox="0 0 40 24" aria-hidden="true">
      {/cocc|sphere|round|oval/.test(s) && !/bacill/.test(s) ? <><circle cx="13" cy="12" r="7" /><circle cx="27" cy="12" r="7" /></>
        : /spir|curv|helic/.test(s) ? <path d="M4 16c5-12 9-12 14-4s9 8 18-4" />
        : <rect x="5" y="6" width="30" height="12" rx="6" />}
    </svg>
  );
}

export default function Microbes({ n, data }) {
  const { cards, open } = useLife();
  const [level, setLevel] = useState(0);
  const fibres = arr(data.fibres), microbes = arr(data.microbes);
  const shown = microbes.filter((m) => !level || m.level === level);
  const made = arr(data.products).map((p) => p.card?.id || (typeof p.card === "string" ? p.card : p.id));
  const extra = arr(data.cards).map((c) => c.id).filter((id) => !made.includes(id) && !microbes.some((m) => m.id === id || m.card === id));
  return (
    <Section id="microbes" n={n} title={data.title || "What we cannot digest, and who does"} line={data.line} data={data}>
      {fibres.length > 0 && (
        <>
          <h3 className="lf-h3">Fibres</h3>
          <ul className="dg-fibres">
            {fibres.map((f) => (
              <li key={f.id}>
                <Name id={f.cardId} className="dg-title">{f.name}</Name> <Status s={f.status} />
                {arr(f.foods).length > 0 && <span className="dg-in">{text(f.foods)}</span>}
                {arr(f.breakers).length > 0 && (
                  <span className="dg-breakers">{f.breakers.map((b) => <Name key={b} id={b} className="dg-chip" />)}</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {microbes.length > 0 && (
        <>
          <h3 className="lf-h3">The microbes</h3>
          <div className="lf-chips" role="group" aria-label="Show">
            {[[0, "All"], ...LEVELS].map(([k, label]) => <button key={k} type="button" aria-pressed={level === k} onClick={() => setLevel(k)}>{label}</button>)}
          </div>
          <div className="lf-tiles">
            {shown.map((m) => (
              <button key={m.id} type="button" className="lf-tile dg-microbe" onClick={() => open(m.id)} aria-haspopup="dialog" data-no-gloss>
                <Shape shape={m.shape} />
                <span className="lf-tile-t"><i>{m.name}</i></span>
                <span className="lf-tile-l">{cards[m.id]?.line || text(m.eats)}</span>
                <Status s={cards[m.id]?.status} />
              </button>
            ))}
          </div>
        </>
      )}
      {made.some((id) => cards[id]) && (
        <>
          <h3 className="lf-h3">What they make</h3>
          <div className="lf-tiles">{made.map((id) => <CardButton key={id} id={id} />)}</div>
        </>
      )}
      <Tiles ids={extra} title="More" />
      <Gaps data={data} />
    </Section>
  );
}
