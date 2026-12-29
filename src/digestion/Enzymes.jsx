// Every digestive enzyme side by side. A table on wide screens, stacked slips on a phone; both sort the same way.
import { useState } from "react";
import { useLife } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { Section, Tiles, Gaps } from "../foods/life/bits.jsx";
import Info from "../ui/Info.jsx";
import { arr, text } from "./data.js";
import { Name, Status } from "./bits.jsx";

const COLS = [
  ["name", "Enzyme", (r) => r.name || r.id],
  ["nutrient", "Food part", (r) => text(r.nutrient)],
  ["bond", "Cuts", (r) => text(r.bond)],
  ["preference", "Where", (r) => text(r.preference)],
  ["ph", "Acidity (pH)", (r) => r.ph?.lo ?? r.ph?.optimum],
  ["actsIn", "Acts in", (r) => text(r.actsIn)],
  ["family", "Family", (r) => text(r.family)],
];

function PhBar({ ph }) {
  if (!ph) return null;
  const ok = typeof ph.lo === "number" && typeof ph.hi === "number";
  return (
    <span className="dg-ph">
      {ok && <span className="dg-ph-track" role="img" aria-label={`Works from pH ${ph.lo} to ${ph.hi}`}>
        <i style={{ left: `${(ph.lo / 14) * 100}%`, width: `${Math.max(3, ((ph.hi - ph.lo) / 14) * 100)}%` }} />
      </span>}
      <span>{text(ph.optimum) || (ok ? `${ph.lo} to ${ph.hi}` : "")} <Status s={ph.status} /></span>
    </span>
  );
}

export default function Enzymes({ n, sections, rows }) {
  const { cards } = useLife();
  const [sort, setSort] = useState({ key: "", dir: 1 });
  const [only, setOnly] = useState("all");
  const kinds = [...new Set(rows.map((r) => text(r.nutrient)).filter(Boolean))];
  const col = COLS.find((c) => c[0] === sort.key);
  const shown = rows.filter((r) => only === "all" || text(r.nutrient) === only);
  if (col) shown.sort((a, b) => sort.dir * String(col[2](a) ?? "").localeCompare(String(col[2](b) ?? ""), undefined, { numeric: true }));
  const by = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }));
  const extra = sections.flatMap((s) => arr(s.cards)).map((c) => c.id).filter((id) => !rows.some((r) => r.id === id));

  return (
    <Section id="enzymes" n={n} title="The enzymes, side by side" data={{}}>
      <p className="lf-small">Tap a name for its card <Info about="this table">Sort with the buttons or the column heads; tap again to reverse. The bar under acidity runs from pH 0 (very acid) on the left to 14 on the right; 7 is neutral.</Info></p>
      {kinds.length > 1 && (
        <div className="lf-chips" role="group" aria-label="Show">
          {["all", ...kinds].map((k) => <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)}>{k === "all" ? "All" : k}</button>)}
        </div>
      )}
      <div className="lf-chips dg-sortbar" role="group" aria-label="Sort by">
        <span>Sort</span>
        {COLS.filter((c) => !["bond", "preference"].includes(c[0])).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={sort.key === k} onClick={() => by(k)}>{label}{sort.key === k ? (sort.dir > 0 ? " ↑" : " ↓") : ""}</button>
        ))}
      </div>
      <table className="dg-table">
        <thead>
          <tr>{COLS.map(([k, label]) => (
            <th key={k} scope="col" aria-sort={sort.key === k ? (sort.dir > 0 ? "ascending" : "descending") : "none"}>
              <button type="button" onClick={() => by(k)}>{label}{sort.key === k ? (sort.dir > 0 ? " ↑" : " ↓") : ""}</button>
            </th>
          ))}</tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id} className={`dg-n-${String(text(r.nutrient)).split(" ")[0]}`}>
              <th scope="row">{cards[r.id] ? <Name id={r.id}>{r.name}</Name> : r.name} <Status s={r.status} /></th>
              {COLS.slice(1).map(([k, label]) => (
                <td key={k} data-label={label}>{k === "ph" ? <PhBar ph={r.ph} /> : <Rich text={text(r[k])} />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Tiles ids={extra} title="Also worth knowing" />
      {sections.map((s, i) => <Gaps key={i} data={s} />)}
    </Section>
  );
}
