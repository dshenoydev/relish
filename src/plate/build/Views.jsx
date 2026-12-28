// The tally's two extra views (docs/plate-builder.md):
//   HepView  — the plate measured the Healthy Eating Plate way (share by volume) against Harvard's ½ / ¼ / ¼ guide,
//              with refined grains, potatoes, red meat and processed meat drawn as "doesn't count" (hatched).
//   MacroMap — a three-circle Venn of carbs, protein and fat: each food sits where its own energy split puts it
//              (rice near carbs, salmon between protein and fat, dal between carbs and protein); tap one for its split.
// Both read lib.js only; tokens only (build.css), so the UV lens works.
import { useMemo, useState } from "react";
import { W } from "../../ui/world.jsx";
import { food, describe, itemEnergy, hepPlate, macroSplit, HEP_GROUPS, HEP_GUIDE, HEP_REF } from "./lib.js";
import { FoodIcon } from "./Workbench.jsx";

const pct = (x) => `${Math.round(x * 100)}%`;
const arc = (cx, cy, r, a0, a1) => {
  if (a1 - a0 >= 0.9999) return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
  const p = (a) => [cx + r * Math.sin(a * 2 * Math.PI), cy - r * Math.cos(a * 2 * Math.PI)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${x1} ${y1} Z`;
};
// the order slices go round the plate: the produce half, then grains, then protein (as Harvard draws it)
const ORDER = ["veg", "fruit", "whole", "refined", "potato", "protein", "red", "processed", "mixed"];

export function HepView({ items }) {
  const h = useMemo(() => hepPlate(items), [items]);
  if (!h.total) {
    return <p className="bp-view-empty"><W real="Add foods to compare this plate with the Healthy Eating Plate." cozy="Pop some food on and I'll show you how it shapes up!" /></p>;
  }
  let a = 0;
  const slices = ORDER.filter((k) => h.share[k] > 0).map((k) => { const s = { k, a0: a, a1: a + h.share[k] }; a += h.share[k]; return s; });
  const guide = [["produce", 0, 0.5], ["grains", 0.5, 0.75], ["protein", 0.75, 1]];
  const rows = [
    ["produce", { real: "Vegetables and fruits", cozy: "Veg and fruit" }, h.parts.produce, h.parts.produce.veg >= h.parts.produce.fruit ? null : { real: "more fruit than vegetables; the guide leans to vegetables", cozy: "more fruit than veg; the guide likes more veg" }],
    ["grains", { real: "Whole grains", cozy: "Whole grains" }, h.parts.grains, h.parts.grains.all - h.parts.grains.counts > 0.005 ? { real: `${pct(h.parts.grains.all - h.parts.grains.counts)} is refined grains or potatoes, which the guide doesn't count`, cozy: `${pct(h.parts.grains.all - h.parts.grains.counts)} is white grains or potato (the guide doesn't count those)` } : null],
    ["protein", { real: "Healthy protein", cozy: "Protein" }, h.parts.protein, h.parts.protein.all - h.parts.protein.counts > 0.005 ? { real: `${pct(h.parts.protein.all - h.parts.protein.counts)} is red meat, cheese or processed meat (limit or avoid)`, cozy: `${pct(h.parts.protein.all - h.parts.protein.counts)} is red meat, cheese or bacon (go easy)` } : null],
  ];
  return (
    <div className="bp-hep">
      <svg className="bp-hep-svg" viewBox="0 0 200 200" role="img" aria-label={`This plate: ${rows.map(([, l, p]) => `${l.real} ${pct(p.all)}`).join(", ")}. Guide: half, a quarter, a quarter.`}>
        <defs>
          <pattern id="bp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" className="bp-hatch-bg" /><line x1="0" y1="0" x2="0" y2="6" className="bp-hatch-line" /></pattern>
        </defs>
        {guide.map(([k, a0, a1]) => <path key={k} d={arc(100, 100, 96, a0, a1)} className={`bp-hep-guide bp-hep-g-${k}`} />)}
        <circle cx="100" cy="100" r="84" className="bp-hep-plate" />
        {slices.map((s) => (
          <g key={s.k}>
            <path d={arc(100, 100, 80, s.a0, s.a1)} className={`bp-hep-s bp-hep-${HEP_GROUPS[s.k].part}`} style={{ "--d": `${s.a0 * 400}ms` }} />
            {HEP_GROUPS[s.k].counts === false && <path d={arc(100, 100, 80, s.a0, s.a1)} fill="url(#bp-hatch)" className="bp-hep-no" />}
          </g>
        ))}
        {[0.5, 0.75, 1].map((t) => <line key={t} x1="100" y1="100" x2={100 + 98 * Math.sin(t * 2 * Math.PI)} y2={100 - 98 * Math.cos(t * 2 * Math.PI)} className="bp-hep-tick" />)}
      </svg>
      <ul className="bp-hep-rows">
        {rows.map(([k, label, p, note]) => (
          <li key={k}>
            <span className="bp-hep-l"><i className={`bp-sw bp-hep-${k}`} /><span><W real={label.real} cozy={label.cozy} /></span></span>
            <span className="bp-hep-bar"><i style={{ width: pct(Math.min(1, p.counts / (HEP_GUIDE[k] * 2))) }} /><i className="is-no" style={{ width: pct(Math.min(1, (p.all - p.counts) / (HEP_GUIDE[k] * 2))) }} /><b style={{ left: "50%" }} aria-hidden="true" /></span>
            <span className="bp-hep-v">{pct(p.counts)} <small>/ {HEP_GUIDE[k] === 0.5 ? "½" : "¼"}</small></span>
            {note && <small className="bp-hep-note"><W real={note.real} cozy={note.cozy} /></small>}
          </li>
        ))}
      </ul>
      {h.side.length > 0 && (
        <p className="bp-hep-side"><b><W real="Beside the plate:" cozy="On the side:" /></b>{" "}
          {h.side.map(({ it, f, hep }) => `${f.name.toLowerCase()}${HEP_GROUPS[hep]?.note ? ` (${HEP_GROUPS[hep].note})` : ""}`).join(", ")}</p>
      )}
      {h.parts.mixed > 0 && <p className="bp-hep-side"><W real="Mixed dishes (pizza, your own recipes) aren't split into groups." cozy="Mixed dishes like pizza don't get sorted into groups." /></p>}
      <p className="bp-view-note">
        <W real="Shares are by volume, as the plate is drawn" cozy="Measured by how much room each food takes" />
        {h.estimated ? <W real="; foods USDA weighs only by the piece use a typical density for their group" cozy=" (a few are best guesses)" /> : null}.{" "}
        <a href={HEP_REF.guide.url} target="_blank" rel="noreferrer">Harvard's Healthy Eating Plate</a> sets proportions, not amounts or calories.
        It is built from studies of how people eat over years (<a href={HEP_REF.studies[0].url} target="_blank" rel="noreferrer">McCullough 2002</a>,{" "}
        <a href={HEP_REF.studies[1].url} target="_blank" rel="noreferrer">Akbaraly 2011</a>, <a href={HEP_REF.studies[2].url} target="_blank" rel="noreferrer">Belin 2011</a>);
        the plate itself hasn't been tested in a trial.
      </p>
    </div>
  );
}

// Venn geometry: circle centres at the corners of a triangle; a food's spot is the energy-weighted mix of the corners
const C = { carbs: [130, 66], protein: [78, 156], fat: [182, 156] };
const spot = (s) => [s.carbs * C.carbs[0] + s.protein * C.protein[0] + s.fat * C.fat[0], s.carbs * C.carbs[1] + s.protein * C.protein[1] + s.fat * C.fat[1]];

export function MacroMap({ items }) {
  const [pick, setPick] = useState(null);
  const rows = useMemo(() => {
    const byFood = new Map();
    for (const it of items) {
      const f = food(it.k);
      if (!f) continue;
      const s = macroSplit(f);
      if (!s) continue;
      const r = byFood.get(f.k) || { f, s, e: 0, its: [] };
      r.e += itemEnergy(it); r.its.push(it);
      byFood.set(f.k, r);
    }
    return [...byFood.values()].sort((a, b) => b.e - a.e);
  }, [items]);
  if (!rows.length) {
    return <p className="bp-view-empty"><W real="Add foods to see where each one sits between carbs, protein and fat." cozy="Add food and watch it find its spot between carbs, protein and fat!" /></p>;
  }
  const maxE = Math.max(...rows.map((r) => r.e), 1);
  const sel = rows.find((r) => r.f.k === pick) || null;
  return (
    <div className="bp-map">
      <div className="bp-map-stage">
        <svg viewBox="0 0 260 230" className="bp-map-svg" aria-hidden="true">
          <circle cx={C.carbs[0]} cy={C.carbs[1]} r="62" className="bp-map-c bp-map-carbs" />
          <circle cx={C.protein[0]} cy={C.protein[1]} r="62" className="bp-map-c bp-map-protein" />
          <circle cx={C.fat[0]} cy={C.fat[1]} r="62" className="bp-map-c bp-map-fat" />
          <text x={C.carbs[0]} y="12" className="bp-map-t">Carbs</text>
          <text x="22" y="224" className="bp-map-t">Protein</text>
          <text x="238" y="224" className="bp-map-t">Fat</text>
        </svg>
        {rows.map((r, i) => {
          const [x, y] = spot(r.s);
          const size = Math.round(26 + 22 * Math.sqrt(r.e / maxE));
          return (
            <button key={r.f.k} type="button" className={"bp-map-dot" + (pick === r.f.k ? " is-sel" : "")}
              style={{ left: `${(x / 260) * 100}%`, top: `${(y / 230) * 100}%`, "--d": `${i * 70}ms` }}
              onClick={() => setPick((k) => (k === r.f.k ? null : r.f.k))}
              aria-label={`${r.f.name}: ${pct(r.s.carbs)} carbs, ${pct(r.s.protein)} protein, ${pct(r.s.fat)} fat`}>
              <FoodIcon k={r.f.k} size={size} />
            </button>
          );
        })}
      </div>
      <ul className="bp-split">
        {(sel ? [sel] : rows.slice(0, 5)).map((r) => (
          <li key={r.f.k}>
            <span className="bp-split-l">{r.f.name}<small>{r.its.map((it) => describe(r.f, it)).join(" + ")}</small></span>
            <span className="bp-split-bar" aria-label={`${pct(r.s.carbs)} carbs, ${pct(r.s.protein)} protein, ${pct(r.s.fat)} fat`}>
              <i className="bp-sw-carbs" style={{ width: pct(r.s.carbs) }} /><i className="bp-sw-protein" style={{ width: pct(r.s.protein) }} /><i className="bp-sw-fat" style={{ width: pct(r.s.fat) }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="bp-view-note">
        {sel ? <>{sel.f.name}: {pct(sel.s.carbs)} of its energy from carbs, {pct(sel.s.protein)} protein, {pct(sel.s.fat)} fat. </> : null}
        <W real="Where a food sits = how its own energy splits (4/4/9 kcal per g, FAO 2003); bigger = more of this plate's energy. Tap one."
          cozy="Each food sits where its energy comes from. Bigger means it brings more to this plate. Tap one!" />
      </p>
    </div>
  );
}
