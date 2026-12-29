// Gut plans side by side, and the comparisons computed from public data with their assumption ledgers.
import { useLife } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { Cites } from "../foods/life/Sources.jsx";
import { Section, Tiles, Gaps } from "../foods/life/bits.jsx";
import { arr, list, text } from "./data.js";
import { Status } from "./bits.jsx";

const PART_HUES = ["#8a5a34", "#b03a48", "#3f6ea5", "#4f7a3a", "#7a5599", "#a9721c", "#2f7f83"];

/** each part's share of the whole, only when the data gives numbers */
export function GutBar({ animal }) {
  const parts = arr(animal.gut).filter((g) => typeof g.relative === "number" && g.relative > 0);
  const total = parts.reduce((s, g) => s + g.relative, 0);
  if (!total) return null;
  return (
    <span className="dg-gutbar">
      <span className="dg-gutbar-track" role="img" aria-label={parts.map((g) => `${g.part} ${Math.round((g.relative / total) * 100)} percent`).join(", ")}>
        {parts.map((g, i) => <i key={i} style={{ flexGrow: g.relative, background: PART_HUES[i % PART_HUES.length] }} />)}
      </span>
      <span className="dg-gutbar-key">
        {parts.map((g, i) => <span key={i}><i style={{ background: PART_HUES[i % PART_HUES.length] }} />{g.part} {Math.round((g.relative / total) * 100)}%</span>)}
      </span>
    </span>
  );
}

const cell = (v) => (v == null ? "not given" : typeof v === "object" ? text(v) : String(v));

/** `table` may be a list of objects, a list of rows, or {columns, rows} */
function Table({ table }) {
  let cols = [], rows = [];
  if (Array.isArray(table) && table.length) {
    if (Array.isArray(table[0])) [cols, ...rows] = table;
    else { cols = [...new Set(table.flatMap((r) => Object.keys(r)))].filter((k) => k !== "src"); rows = table.map((r) => cols.map((c) => r[c])); }
  } else if (table?.rows) {
    cols = table.columns || table.cols || [];
    rows = table.rows.map((r) => (Array.isArray(r) ? r : cols.map((c) => r[c.key || c])));
  }
  if (!rows.length) return null;
  return (
    <div className="dg-scroll" tabIndex={0}>
      <table className="dg-plain">
        <thead><tr>{cols.map((c, i) => <th key={i} scope="col">{c.label || c.name || String(c)}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k}>{cell(v)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function Animals({ n, data }) {
  const { open } = useLife();
  const animals = arr(data.animals), analyses = arr(data.analyses);
  return (
    <Section id="animals" n={n} title={data.title || "Other animals"} line={data.line} data={data}>
      <div className="lf-tiles">
        {animals.map((a) => (
          <button key={a.id} type="button" className="lf-tile" onClick={() => open(`animal-${a.id}`)} aria-haspopup="dialog" data-no-gloss>
            <span className="lf-tile-t">{a.name}</span>
            <span className="lf-tile-l">{a.plan}</span>
            <GutBar animal={a} />
            <Status s={a.status} />
          </button>
        ))}
      </div>
      {analyses.map((x, i) => (
        <details key={x.id || i} className="lf-drop">
          <summary>{x.title || x.question || `Comparison ${i + 1}`}</summary>
          {x.line && <p className="lf-lead"><Rich text={x.line} /></p>}
          <Table table={x.table} />
          {x.note && <p className="lf-small"><Rich text={x.note} /></p>}
          {arr(x.ledger).length > 0 && (
            <details className="lf-drop">
              <summary>What we assumed</summary>
              <ul className="lf-list">
                {x.ledger.map((l, k) => <li key={k}><b><Rich text={l.a} /></b><small>Instead: {l.alternative}</small><small>Effect: {l.effect}</small></li>)}
              </ul>
            </details>
          )}
          {list(x.src).length > 0 && <p className="lf-small">Sources: <Cites ids={list(x.src)} /></p>}
          {x.script && <p className="lf-small">Computed by {x.script}</p>}
        </details>
      ))}
      <Tiles ids={arr(data.cards).map((c) => c.id)} title="Cards" />
      <Gaps data={data} />
    </Section>
  );
}
