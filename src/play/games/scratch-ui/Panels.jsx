// From Scratch panels: the food token, a pantry card (macros and micros from USDA via foods.json) and an order ticket's
// full view. Numbers are read from the engine, never typed here.
import { useMemo, useState } from "react";
import { W } from "../../../ui/world.jsx";
import { sfx } from "../../kit/sfx";
import SourceButton from "../../../sources/SourceButton.jsx";
import { D, E, RDA, LABEL, UNIT, GROUP_BG, GROUP_FLAT, r1, info, isFood, shortName, quoteOf } from "./data.js";

export function Tok({ id, dishes, size = 30 }) {
  const it = info(id, dishes || {});
  const g = it.g || "extra";
  const style = { width: size, height: size };
  return (
    <W real={<span className="pk-token is-flat fs-tok" aria-hidden="true" style={{ ...style, "--tok": GROUP_FLAT[g] || GROUP_FLAT.extra, fontSize: size * 0.5 }}><span className="pk-token-glyph">{it.e}</span></span>}
      cozy={<span className="pk-token fs-tok" aria-hidden="true" style={{ ...style, "--tok": GROUP_BG[g] || GROUP_BG.extra, fontSize: size * 0.56 }}>{it.e}</span>} />
  );
}
export const Quote = ({ q }) => { const t = quoteOf(q); return t ? <span className="fs-quote">{t}</span> : null; };

/** a pantry card: what one portion (or a dish) holds */
export function Card({ id, dishes }) {
  const it = info(id, dishes);
  if (it.cat === "tools") return <div className="fs-card"><h4>{it.name}</h4><p className="fs-hint">A kitchen tool. Drop food on its station, or stack the tool on something on the worktop.</p></div>;
  if (it.cat === "elements") return <div className="fs-card"><h4>{it.name}</h4><p className="fs-hint">An element: it never runs out. Stack it on something on the worktop{id === "water" ? ", or drop it on a planted bed" : ""}.</p></div>;
  if (id.startsWith("seed:")) return <div className="fs-card"><h4>{it.name}</h4><p className="fs-hint">Drop it on an empty bed to sow it.</p></div>;
  const isDish = id.startsWith("d:") || id.startsWith("dish:");
  const parts = id.startsWith("d:") ? dishes[id]?.parts || [] : it.parts?.length ? it.parts : it.rec ? [id] : [];
  if (!parts.length) return <div className="fs-card"><h4>{it.name}</h4><p className="fs-hint">{it.why || "Not in this game's food table."}{id === "x:compost" ? " Drop it on a planted bed: in this game it doubles the harvest." : ""}</p></div>;
  const t = E.sumParts(D, parts);
  const ref = RDA.female_19_50;
  const rec = it.rec ? it : null;
  return (
    <div className="fs-card">
      <h4>{isDish ? `${it.name} · ${parts.length} portion${parts.length > 1 ? "s" : ""} (${parts.length * 100} g)` : `${it.name} · per 100 g`}</h4>
      <div className="fs-macros">
        {E.MACROS.map((n) => <span key={n} className="fs-macro"><small>{LABEL[n]}</small><b>{r1(t[n])} g</b></span>)}
      </div>
      <table className="pk-ledger">
        <thead><tr><th>Micronutrient</th><th className="n">Amount</th><th className="n">Of a day*</th></tr></thead>
        <tbody>{E.MICROS.map((n) => (
          <tr key={n}><td>{LABEL[n]}</td><td className="n">{r1(t[n])} {UNIT[n]}</td>
            <td className="n">{ref[n] ? <span className="fs-pct"><i style={{ width: `${Math.min(100, (t[n] / ref[n]) * 100)}%` }} />{Math.round((t[n] / ref[n]) * 100)}%</span> : "—"}</td></tr>
        ))}</tbody>
      </table>
      <p className="fs-hint">*Against the reference intake for a woman of 19 to 50 (NIH ODS, via the atlas planner). {rec?.rec ? <>USDA record: <SourceButton className="src-link" src={{ url: D.source.food.replace("{fdc}", rec.rec.fdc), title: rec.rec.usda }}>{rec.rec.usda}</SourceButton>.</> : "Sum of its ingredients' USDA records."}</p>
    </div>
  );
}

/** why an order isn't ready yet, in words */
export function notYet(sc) {
  return `Not yet: ${sc.rows.filter((r) => !r.ok).map((r) => LABEL[r.n].toLowerCase()).join(", ") || (sc.banned.length ? "something in the basket isn't allowed" : sc.half && !sc.half.ok ? "half the portions should be vegetables and fruit" : "too many portions")}.`;
}

/** one order's full view: targets, the basket, serve and a hint */
export function OrderPanel({ s, o, dispatch, onClose }) {
  const served = s.served.includes(o.id);
  const basket = s.baskets[o.id] || {};
  const sc = E.scoreOrder(D, o, basket, s.dishes);
  const allFoods = useMemo(() => E.producible(D), []);
  const [hint, setHint] = useState(null);
  const avail = [...new Set([...Object.keys(basket), ...Object.keys(s.pantry).filter((id) => s.pantry[id] > 0 && isFood(id))])];
  const serve = () => {
    if (!sc.ok) { dispatch({ type: "serve", order: o.id, why: notYet(sc) }); sfx.bad(); return; }
    sfx.win();
    dispatch({ type: "serve", order: o.id, text: `${o.who} is fed: ${sc.rows.map((r) => `${r1(r.have)} ${UNIT[r.n]} ${LABEL[r.n].toLowerCase()}`).join(", ")}.` });
  };
  return (
    <div className="fs-order" data-drop={"order:" + o.id} role="region" aria-label={`${o.who}'s order`}>
      <div className="fs-order-h">
        <h3><span aria-hidden="true">{o.e}</span> {o.who}: {o.title}</h3>
        <button type="button" className="fs-x" onClick={onClose} aria-label="Close the order">×</button>
      </div>
      <p className="fs-hint">Up to {o.max} portions of 100 g.{o.half ? " At least half of them vegetables and fruit (the Healthy Eating Plate's half)." : ""}{o.noGroup ? " No dairy." : ""}{o.noKeys ? " No meat or fish." : ""} Dry grains and pulses must be cooked first. Drag food onto the ticket, or use + below.</p>
      <ul className="fs-targets">
        {sc.rows.map((r) => (
          <li key={r.n} className={r.ok ? "is-ok" : ""}>
            <span>{LABEL[r.n]} <small>{r1(r.have)} of {r1(r.need)} {UNIT[r.n]}</small></span>
            <span className="fs-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (r.have / r.need) * 100)}%` }} /></span>
          </li>
        ))}
        <li className={sc.portions <= o.max && sc.portions ? "is-ok" : ""}><span>Portions <small>{sc.portions} of {o.max}</small></span></li>
        {sc.half && <li className={sc.half.ok ? "is-ok" : ""}><span>Vegetables and fruit <small>{sc.half.produce} of {sc.portions}</small></span></li>}
      </ul>
      {served ? <p className="fs-done">Served. Pick another ticket.</p> : (
        <>
          <div className="fs-basket">
            {avail.length ? avail.map((id) => (
              <span key={id} className="fs-pick">
                <Tok id={id} dishes={s.dishes} size={26} /><span className="fs-pick-n">{shortName(id, s.dishes)} <small>{info(id, s.dishes).inf ? "market" : `${s.pantry[id] || 0} in pantry`}</small></span>
                <button type="button" className="pk-tile" aria-label={`One less ${shortName(id, s.dishes)}`} onClick={() => dispatch({ type: "basket", order: o.id, id, d: -1 })} disabled={!basket[id]}>−</button>
                <b>{basket[id] || 0}</b>
                <button type="button" className="pk-tile" aria-label={`One more ${shortName(id, s.dishes)}`} onClick={() => dispatch({ type: "basket", order: o.id, id, d: 1 })}>+</button>
              </span>
            )) : <p className="fs-hint">No food in the pantry yet. Grow, collect or cook something, or drag market food here.</p>}
          </div>
          <div className="fs-row">
            <button type="button" className="pk-btn" onClick={serve} disabled={!sc.portions}>Serve</button>
            <button type="button" className="pk-btn is-ghost" onClick={() => {
              const short = sc.rows.find((r) => !r.ok) || sc.rows[0];
              const best = E.bestSource(D, short.n, allFoods.filter((k) => !(o.noKeys || []).includes(k) && !(o.noGroup || []).includes(D.food(k)?.g)));
              setHint(best ? `Of every food you can get in this game, ${best.name.toLowerCase()} has the most ${LABEL[short.n].toLowerCase()} per 100 g: ${r1(best.n[short.n])} ${UNIT[short.n]}.` : null);
            }}>Hint</button>
          </div>
          {hint && <p className="fs-hint" role="status">{hint}</p>}
          <p className="fs-hint">Targets: {o.targets.map((t) => (t.g != null ? `${LABEL[t.n]} ${t.g} g (the order's own ask)` : `${LABEL[t.n]}: ${t.frac === 1 ? "" : t.frac === 0.5 ? "half of " : "a third of "}${o.days ? `${o.days} days of ` : "a day's "}reference intake = ${r1(E.targetValue(D, t, o.days || 1))} ${UNIT[t.n]}`)).join(" · ")}.</p>
        </>
      )}
    </div>
  );
}
