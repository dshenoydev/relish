// "Ordering out? Set your budget." A slider ($5–$25) that ranks real menu items by protein per dollar, nudging
// plant-based picks up and breaking ties on fibre (spec: research/17-audiences/o-order-out/README.md "Tool spec").
// Only items with an official price AND official protein (games/order-out.json, built by
// scripts/articles/build-game-data.mjs). No calories anywhere; every number links to its source.
import { useMemo, useState } from "react";
import DATA from "./order-out.json";

const PLANT_RANK = { yes: 0, mixed: 1, no: 2, unverified: 3 };
const ppd = (r) => r.protein_g / r.price_usd;

function rank(list, plantFirst) {
  return [...list].sort((a, b) => {
    const d = ppd(b) - ppd(a);
    if (plantFirst && Math.abs(d) < 0.5) {
      const p = (PLANT_RANK[a.plant] ?? 3) - (PLANT_RANK[b.plant] ?? 3);
      if (p) return p;
    }
    if (Math.abs(d) >= 0.05) return d;
    return (b.fiber_g || 0) - (a.fiber_g || 0);
  });
}
// hide thin picks unless they're a fibre-rich plant food (lentil soup, bean burrito stay)
const keep = (r) => r.protein_g >= 15 || (r.plant === "yes" && (r.fiber_g || 0) >= 8);

function Row({ r }) {
  return (
    <li className="bp-row">
      <span className="bp-place">{r.place}{r.category === "indian" ? " · estimate" : ""}</span>
      <a className="bp-item" href={r.url} target="_blank" rel="noopener noreferrer">{r.item}</a>
      <span className="bp-nums">
        <b>${r.price_usd.toFixed(2)}</b> · {r.protein_g} g protein · {r.fiber_g ?? "?"} g fibre
        {r.veg ? " · has veg" : ""}{r.plant === "yes" ? " · plant" : ""}
      </span>
    </li>
  );
}

export default function BudgetPicker({ title = "Set your budget" }) {
  const [budget, setBudget] = useState(10);
  const [plantFirst, setPlantFirst] = useState(true);
  const [delivery, setDelivery] = useState(false);
  const { meals, stretch } = useMemo(() => {
    const ok = DATA.items.filter((r) => r.price_usd <= budget && keep(r));
    const meals = ok.filter((r) => r.category !== "grocery" && r.price_usd >= budget * 0.5);
    const stretch = ok.filter((r) => r.category === "grocery");
    return { meals: rank(meals, plantFirst).slice(0, 3), stretch: rank(stretch, plantFirst).slice(0, 3) };
  }, [budget, plantFirst]);

  return (
    <section className="gm bp" aria-labelledby="bp-t">
      <span className="gm-kicker">Tool · ordering out</span>
      <h2 id="bp-t" className="gm-title">{title}</h2>
      <label className="bp-slider">
        <span>How much will you spend on this meal? <b>${budget}</b></span>
        <input type="range" min="5" max="25" step="1" value={budget} onChange={(e) => setBudget(Number(e.target.value))} aria-valuetext={`${budget} dollars`} />
      </label>
      <div className="bp-toggles">
        <label><input type="checkbox" checked={plantFirst} onChange={(e) => setPlantFirst(e.target.checked)} /> Plant-first</label>
        <label><input type="checkbox" checked={delivery} onChange={(e) => setDelivery(e.target.checked)} /> I'm getting it delivered</label>
      </div>
      <div className="bp-lists">
        <div>
          <h3>Meals that use your budget</h3>
          {meals.length ? <ol>{meals.map((r) => <Row key={r.id} r={r} />)}</ol> : <p>Nothing on our list in this band. Try a little more, or the supermarket picks.</p>}
        </div>
        <div>
          <h3>Stretch it: supermarket picks</h3>
          {stretch.length ? <ol>{stretch.map((r) => <Row key={r.id} r={r} />)}</ol> : <p>Nothing here under ${budget}.</p>}
        </div>
      </div>
      {delivery && <p className="bp-note" role="status">Delivery costs more than the menu price: in Massachusetts DoorDash adds a 15% service fee, plus a delivery fee, possible menu markups and a tip. Pickup keeps these prices.</p>}
      <p className="gm-src">Ranked by protein per dollar{plantFirst ? ", plant picks first when it's close" : ""}, then fibre. Prices and nutrition from each seller's own menu or label, {DATA.checked}. Yours may differ by store and app. Indian dishes are estimates from USDA data.</p>
    </section>
  );
}
