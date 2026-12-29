// Where it grows: acres by state (or county) from the Census of Agriculture, and publicly named orchards as dots.
// Outlines may arrive as SVG paths (on each row or under `outline`) or as GeoJSON under `geo`.
import { useMemo, useState } from "react";
import { geoAlbersUsa, geoPath } from "d3-geo";
import { arr, num, useLife } from "./data.js";
import { Gaps, Section, Tiles, rest } from "./bits.jsx";
import { Cites } from "./Sources.jsx";
import { Rich } from "./Text.jsx";

const fmt = (v) => (num(v) === null ? "withheld" : Math.round(v).toLocaleString("en-US"));

function shapes(data) {
  const o = data.outline || data.svg || {};
  const p = data.projection || o.projection || {};
  // the standard US atlas frame, 975 by 610
  const proj = geoAlbersUsa().scale(p.scale || 1300).translate(p.translate || [487.5, 305]);
  const gp = geoPath(data.projected ? null : proj);
  const paths = (kind) => {
    const by = new Map();
    const geo = data.geo?.[kind] || o.geo?.[kind];
    for (const f of arr(geo?.features)) by.set(String(f.id ?? f.properties?.fips), gp(f));
    const list = o[kind];
    if (Array.isArray(list)) list.forEach((s) => by.set(String(s.fips ?? s.id), s.d || s.path));
    else if (list) Object.entries(list).forEach(([k, d]) => by.set(k, typeof d === "string" ? d : d.d));
    arr(data[kind]).forEach((s) => { if (s.d || s.path) by.set(String(s.fips), s.d || s.path); });
    return by;
  };
  return { states: paths("states"), counties: paths("counties"), nation: o.nation || data.nation, viewBox: data.viewBox || o.viewBox || "0 0 975 610", proj };
}

export default function UsMap({ data, n }) {
  const { open } = useLife();
  const g = useMemo(() => shapes(data), [data]);
  const [by, setBy] = useState("states");
  const [fips, setFips] = useState(null);
  const [all, setAll] = useState(false);
  const states = useMemo(() => [...arr(data.states)].sort((a, b) => (b.acres || 0) - (a.acres || 0)), [data]);
  const rows = by === "counties" ? arr(data.counties) : states;
  const max = Math.max(1, ...rows.map((r) => r.acres || 0));
  const lookup = new Map(rows.map((r) => [String(r.fips), r]));
  const picked = lookup.get(fips);
  const farms = arr(data.farms).map((f, i) => {
    const xy = num(f.x) !== null && num(f.y) !== null ? [f.x, f.y] : num(f.lon) !== null && num(f.lat) !== null ? g.proj([f.lon, f.lat]) : null;
    return { ...f, xy, card: `m-farm-${i}` };
  });
  const drawn = g[by].size > 0;
  const shade = (r) => (!r || num(r.acres) === null ? null : 0.12 + 0.88 * Math.sqrt(r.acres / max));
  const inState = picked && by === "states" ? arr(data.counties).filter((c) => String(c.fips).padStart(5, "0").startsWith(String(picked.fips).padStart(2, "0")) && num(c.acres) !== null).sort((a, b) => b.acres - a.acres).slice(0, 5) : [];
  const src = Object.keys(data.sources || {});
  return (
    <Section id="map" n={n} title="Where it grows" line={data.line}>
      <div className="lf-panel">
        {g.counties.size > 0 && (
          <div className="lf-chips">
            {[["states", "By state"], ["counties", "By county"]].map(([k, l]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => { setBy(k); setFips(null); }}>{l}</button>)}
          </div>
        )}
        {drawn && (
          <svg viewBox={g.viewBox} className="lf-map" role="group" aria-label="Map of the United States shaded by orchard area" data-no-gloss data-no-zoom>
            {by === "counties" && [...g.states].map(([k, d]) => <path key={"b" + k} d={d} className="lf-land" />)}
            {[...g[by]].map(([k, d]) => {
              const r = lookup.get(k), s = shade(r);
              return <path key={k} d={d} className={`lf-land${s === null ? "" : " is-grown"}${fips === k ? " is-on" : ""}`} style={s === null ? undefined : { "--s": s }}
                onClick={() => setFips(k)}><title>{r ? `${r.name}: ${fmt(r.acres)} acres` : "no figure"}</title></path>;
            })}
            {farms.map((f) => f.xy && <circle key={f.card} cx={f.xy[0]} cy={f.xy[1]} r="6" className="lf-farm" tabIndex={0} role="button" aria-label={`${f.name}, ${f.town}`}
              onClick={() => open(f.card)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(f.card); } }} />)}
          </svg>
        )}
        <p className="lf-small" data-no-gloss>
          <span className="lf-key is-ramp">more acres, darker</span>{farms.length > 0 && <span className="lf-key is-farm">named orchard</span>}
          <span>US Census of Agriculture{data.year ? ` ${data.year}` : ""}, {data.caption || "bearing and not-yet-bearing apple acres"} <Cites ids={src.filter((s) => /census|nass|quick/i.test(data.sources[s].label || ""))} /></span>
        </p>
        {picked && (
          <div className="lf-picked" aria-live="polite">
            <p><b>{picked.name}</b>{picked.state && by === "counties" ? `, ${picked.state}` : ""}: {num(picked.acres) === null ? "the figure is withheld to protect individual farms" : `${fmt(picked.acres)} acres`}</p>
            {inState.length > 0 && <p className="lf-small">Largest counties: {inState.map((c) => `${c.name} ${fmt(c.acres)}`).join(", ")}</p>}
          </div>
        )}
        <ol className="lf-bars">
          {states.filter((s) => num(s.acres) !== null).slice(0, all ? 60 : 8).map((s) => (
            <li key={s.fips}>
              <button type="button" onClick={() => { setBy("states"); setFips(String(s.fips)); }} aria-pressed={fips === String(s.fips)}>
                <span>{s.name}</span><i><em style={{ width: `${(s.acres / Math.max(1, states[0].acres || 1)) * 100}%` }} /></i><b>{fmt(s.acres)}</b>
              </button>
            </li>
          ))}
        </ol>
        {states.length > 8 && <button type="button" className="rl-more-btn" onClick={() => setAll(!all)}>{all ? "Show fewer" : "Show every state"}</button>}
      </div>
      {data.credit && <p className="lf-small"><Rich text={data.credit} /></p>}
      {farms.length > 0 && (
        <details className="lf-drop">
          <summary>Named orchards ({farms.length})</summary>
          <Tiles ids={farms.map((f) => f.card)} />
        </details>
      )}
      <Tiles ids={rest(data, [])} />
      <Gaps data={data} />
    </Section>
  );
}
