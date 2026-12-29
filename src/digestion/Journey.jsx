// One egg bite, four stops. At each: what arrives, acts, leaves and is absorbed, then a zoom ladder
// organ > wall > cell > molecule.
import { useState } from "react";
import { useLife } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { Section, Tiles, Gaps, CardButton } from "../foods/life/bits.jsx";
import { arr, list, text } from "./data.js";
import { Items, Name, Status } from "./bits.jsx";
import { STOP_IDS, GutMap, Wall, CellDiagram, Molecule } from "./Diagrams.jsx";

const RUNGS = ["Organ", "Wall", "Cell", "Molecule"];

export default function Journey({ n, data }) {
  const stops = arr(data.stops).filter((s) => s?.id).sort((a, b) => STOP_IDS.indexOf(a.id) - STOP_IDS.indexOf(b.id));
  const [at, setAt] = useState(stops[0]?.id);
  const [rung, setRung] = useState(0);
  const { cards } = useLife();
  const i = Math.max(0, stops.findIndex((s) => s.id === at));
  const stop = stops[i];
  const used = stops.flatMap((s) => [...list(s.cards), ...list(s.zoom)]);
  const go = (id) => { setAt(id); setRung(0); };
  const zoom = list(stop?.zoom);

  return (
    <Section id="journey" n={n} title={data.title || "One bite, mouth to colon"} line={data.line} data={data}>
      {data.food?.why && <p className="lf-lead"><b>{data.food.name}.</b> <Rich text={data.food.why} /></p>}
      {stop && (
        <div className="lf-two">
          <div>
            <GutMap at={stop.id} stops={stops} onPick={go} />
            <p className="dg-caption">Diagram. Tap a stop.</p>
          </div>
          <div className="lf-panel dg-stoppanel">
            <h3 className="lf-h3">{stop.title}</h3>
            {stop.line && <p className="lf-lead"><Rich text={stop.line} /> <Status s={stop.status} /></p>}
            <p className="dg-pills">
              {stop.ph && <span><b>Acidity (pH)</b> {text(stop.ph)}</span>}
              {stop.time && <span><b>Time here</b> {text(stop.time)}</span>}
            </p>
            {arr(stop.arrives).length > 0 && <><h4>Arrives</h4><Items items={stop.arrives} /></>}
            {arr(stop.actors).length > 0 && (
              <>
                <h4>Acts on it</h4>
                <ul className="dg-actors">
                  {stop.actors.map((a, k) => <li key={k}><Name id={a.card}>{a.name}</Name><span><Rich text={a.does} /> <Status s={a.status} /></span></li>)}
                </ul>
              </>
            )}
            {arr(stop.leaves).length > 0 && <><h4>Leaves</h4><Items items={stop.leaves} /></>}
            {arr(stop.absorbed).length > 0 && (
              <>
                <h4>Taken into the body here</h4>
                <ul className="dg-actors">
                  {stop.absorbed.map((a, k) => (
                    <li key={k}>
                      <Name id={a.card}>{a.what}</Name>
                      <span><Rich text={[a.transporter && `by ${a.transporter}`, a.gene && `(gene ${a.gene})`, a.where && `· ${a.where}`].filter(Boolean).join(" ")} /> <Status s={a.status} /></span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="lf-step">
              <button type="button" onClick={() => go(stops[i - 1].id)} disabled={!i}>Back up</button>
              <button type="button" className="lf-go" onClick={() => go(stops[i + 1].id)} disabled={i === stops.length - 1}>Follow the bite</button>
            </div>
          </div>
        </div>
      )}
      {stop && (
        <div className="dg-zoom">
          <h3 className="lf-h3">Zoom in: {stop.title}</h3>
          <div className="dg-ladder" role="tablist" aria-label="Zoom level">
            {RUNGS.map((r, k) => <button key={r} type="button" role="tab" aria-selected={rung === k} onClick={() => setRung(k)}><i style={{ "--k": k }} aria-hidden="true" />{r}</button>)}
          </div>
          {rung === 0 && <GutMap at={stop.id} stops={[stop]} onPick={() => setRung(1)} />}
          {rung === 1 && <Wall stop={stop.id} />}
          {rung === 2 && <CellDiagram absorbed={stop.absorbed} />}
          {rung === 3 && <Molecule key={stop.id} stop={stop.id} />}
          {cards[zoom[rung]] && <div className="lf-tiles"><CardButton id={zoom[rung]} /></div>}
        </div>
      )}
      {stop && <Tiles ids={[...list(stop.cards), ...zoom]} title="Cards at this stop" />}
      <Tiles ids={arr(data.cards).map((c) => c.id).filter((id) => !used.includes(id))} title="Along the way" />
      <Gaps data={data} />
    </Section>
  );
}
