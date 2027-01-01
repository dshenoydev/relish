// Every everyday food in the plate table that gives at least 10% of a day's need in one USDA household measure
// (scripts/nutrients/build-food-list.mjs; recomputed by a second reader). Closed until asked for.
import { useEffect, useRef, useState } from "react";
import Pct from "../sources/Pct.jsx";
import { FIBER_OPENED, whoFor, fiberNote } from "../alive/checked.js";

const LISTS = import.meta.glob("./foodlist/*.json", { import: "default" });

export default function FoodList({ id, name, show }) {
  const [list, setList] = useState(null);
  const box = useRef(null);
  const load = LISTS[`./foodlist/${id}.json`];
  useEffect(() => { let on = true; setList(null); load?.().then((d) => on && setList(d)); return () => { on = false; }; }, [load]);
  useEffect(() => { if (show && list) { box.current.open = true; box.current.scrollIntoView({ block: "start" }); } }, [show, list]);
  if (!list) return null;
  const low = name.charAt(0).toLowerCase() + name.slice(1);
  const who = whoFor(id);
  const rec = (x) => ({
    id: `list-${id}-${x.fdc}`, fig: `${x.pct}%`, status: id === "fiber" && !FIBER_OPENED.has(x.fdc) ? "unverified" : "verified",
    url: `https://fdc.nal.usda.gov/food-details/${x.fdc}/nutrients`, title: "USDA FoodData Central, SR Legacy", read: "DATABASE",
    means: `${x.food}, ${x.serving} (${x.g} g), has ${x.pct}% of the ${low} a woman aged ${who} is advised to eat in a day.`,
    sum: `${x.amount} ${list.unit} in ${x.g} g, divided by ${list.need} a day = ${x.pct}%`,
    note: id === "fiber" ? fiberNote : undefined,
  });
  return (
    <details ref={box} className="np-all">
      <summary data-no-gloss><span>All {list.foods.length} everyday foods with {low}</span></summary>
      <p>Share of the {list.need} a woman aged {who} is advised to eat in a day.</p>
      <ul>
        {list.foods.map((x) => (
          <li key={x.fdc}><span className="np-all-f"><b>{x.food}</b> <small>{x.serving} · {x.g} g{x.fortified ? " · has added nutrients" : ""}</small></span><Pct rec={rec(x)} />
            <i style={{ "--w": `${Math.min(100, x.pct)}%` }} /></li>
        ))}
      </ul>
    </details>
  );
}
