import { useEffect, useMemo, useState } from "react";
import { geoEqualEarth, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import {
  zones, species, civilizations, ancestry, seasons, worldbank, KINGDOMS, nutrientName, nutrientById, has, resolveRefs, speciesById,
} from "./data";
import { Refs, Snapshot, Verdict, Chip } from "./ui";

const W = 960, H = 500;
const countries = feature(world, world.objects.countries).features;
const india = countries.find((f) => f.id === "356");
const FRAMES = {
  world: { label: "World", target: { type: "Sphere" } },
  southasia: { label: "South Asia", target: { type: "MultiPoint", coordinates: [[60, 5], [98, 37]] } },
  india: { label: "India", target: india },
};

export const KIND_COLOR = { scarcity: "#c25a38", abundance: "#1f3d2e", excess: "#b27d2b", adaptation: "#3e4a6d" };
export const KIND_LABEL = { scarcity: "Scarce", abundance: "Abundant", excess: "Too much", adaptation: "Adapted" };
export const KINGDOM_COLOR = { animal: "#c25a38", plant: "#4f7a3a", fungus: "#8a6a45", alga: "#2d6e6a", bacterium: "#3e4a6d", archaeon: "#6b4d7a", protist: "#a0668a" };
const CIV_KIND = { isolated: "Cut off", abstaining: "Abstaining by choice", adapted: "Adapted", "historical-deficiency": "Learned by deficiency" };
const ANC_DIR = { "needs-more": "Needs more", "needs-less": "Needs less", "absorbs-differently": "Absorbs differently", "no-difference": "No real difference" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Solar declination at mid-month (Cooper 1969 approximation).
function declination(month) {
  const n = [17, 47, 75, 105, 135, 162, 198, 228, 258, 288, 318, 344][month - 1];
  return 23.44 * Math.sin(((2 * Math.PI) / 365) * (284 + n));
}
// Latitudes where the noon sun stays below 45° (your shadow is longer than you are): little or no UVB-driven vitamin D.
function vitDWinterBands(month) {
  const d = declination(month);
  // noon elevation = 90 - |lat - d| < 45  <=>  |lat - d| > 45
  return [
    [Math.min(90, d + 45), 90],
    [-90, Math.max(-90, d - 45)],
  ].filter(([a, b]) => b > a);
}

function mix(a, b, t) {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function ramp(t, worse) {
  const stops = worse ? ["f4eddd", "d9a55a", "c25a38", "7a2e1a"] : ["eef0e4", "a9c2a4", "4f7a5e", "1f3d2e"];
  const x = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1);
  const i = Math.floor(x);
  return mix(stops[i], stops[i + 1], x - i);
}

export default function WorldMap({ nutrient, setNutrient, onOpenNutrient }) {
  const [frame, setFrame] = useState("world");
  const [layerKey, setLayerKey] = useState(worldbank.layers[0]?.key || null);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [show, setShow] = useState({ zones: true, species: true, civilizations: true, ancestry: true, vitd: true });
  const [kingdoms, setKingdoms] = useState(() => new Set(KINGDOMS));
  const [kinds, setKinds] = useState(() => new Set(Object.keys(KIND_COLOR)));
  const [sel, setSel] = useState(null);
  useEffect(() => {
    const match = worldbank.layers.find((l) => l.nutrient === nutrient && l.key.startsWith("intake-")) || worldbank.layers.find((l) => l.nutrient === nutrient);
    if (match) setLayerKey(match.key);
  }, [nutrient]);
  const [hover, setHover] = useState(null);

  const projection = useMemo(() => {
    const p = geoEqualEarth();
    p.fitExtent([[8, 8], [W - 8, H - 8]], FRAMES[frame].target || { type: "Sphere" });
    return p;
  }, [frame]);
  const path = useMemo(() => geoPath(projection), [projection]);
  const spherePath = path({ type: "Sphere" });
  const countryPaths = useMemo(() => countries.map((f) => [f, path(f)]), [path]);
  const gratPath = path(geoGraticule10());

  const layer = worldbank.layers.find((l) => l.key === layerKey) || null;
  const [lo, hi] = useMemo(() => {
    if (!layer) return [0, 1];
    const vals = Object.values(layer.values).map((x) => x.v);
    return [Math.min(...vals), Math.max(...vals)];
  }, [layer]);

  const matchN = (ids) => nutrient === "all" || (Array.isArray(ids) ? ids.includes(nutrient) : ids === nutrient);
  const pt = (lon, lat) => {
    const p = projection([lon, lat]);
    return p && p[0] >= -20 && p[0] <= W + 20 && p[1] >= -20 && p[1] <= H + 20 ? p : null;
  };
  const kmToPx = (lat, lon, km) => {
    const a = projection([lon, lat]), b = projection([lon, Math.min(89, lat + km / 111)]);
    return a && b ? Math.max(6, Math.abs(a[1] - b[1])) : 8;
  };

  const zoneMarks = show.zones ? zones.filter((z) => kinds.has(z.kind) && matchN(z.nutrient)) : [];
  const speciesMarks = show.species ? species.filter((s) => kingdoms.has(s.kingdom) && matchN(s.nutrients || [])) : [];
  const civMarks = show.civilizations ? civilizations.filter((c) => matchN(c.nutrients || [])) : [];
  const ancMarks = show.ancestry ? ancestry.filter((a) => typeof a.lat === "number" && matchN(a.nutrient)) : [];
  const showVitD = show.vitd && (nutrient === "all" || nutrient === "vitamin-d");
  const bands = showVitD ? vitDWinterBands(month) : [];
  const seasonNotes = seasons.filter((s) => Array.isArray(s.months) && s.months.includes(month) && matchN(s.nutrient));

  const mapNutrients = useMemo(() => {
    const ids = new Set([
      ...zones.map((z) => z.nutrient),
      ...species.flatMap((s) => s.nutrients || []),
      ...civilizations.flatMap((c) => c.nutrients || []),
      ...ancestry.map((a) => a.nutrient),
    ].filter(Boolean));
    return [...ids].sort((a, b) => nutrientName(a).localeCompare(nutrientName(b)));
  }, []);

  const toggleSet = (set, setFn, v) => setFn(() => { const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v); return n; });

  return (
    <div className="map-wrap">
      <div className="map-controls">
        <label className="ctl">
          <span>Nutrient</span>
          <select value={nutrient} onChange={(e) => setNutrient(e.target.value)}>
            <option value="all">All nutrients</option>
            {mapNutrients.map((id) => (<option key={id} value={id}>{nutrientName(id)}</option>))}
          </select>
        </label>
        <label className="ctl">
          <span>Country shading</span>
          <select value={layerKey || ""} onChange={(e) => setLayerKey(e.target.value || null)}>
            <option value="">None</option>
            <optgroup label="Measured (WHO / UNICEF via World Bank)">
              {worldbank.layers.filter((l) => !l.key.startsWith("intake-")).map((l) => (<option key={l.key} value={l.key}>{l.label}</option>))}
            </optgroup>
            <optgroup label="Modelled inadequate intake (Passarelli 2024)">
              {worldbank.layers.filter((l) => l.key.startsWith("intake-")).map((l) => (<option key={l.key} value={l.key}>{l.label}</option>))}
            </optgroup>
          </select>
        </label>
        <div className="ctl ctl-frame" role="group" aria-label="Map framing">
          <span>Frame</span>
          <div className="seg">
            {Object.entries(FRAMES).map(([k, f]) => (
              <button key={k} type="button" className={frame === k ? "is-active" : ""} onClick={() => setFrame(k)}>{f.label}</button>
            ))}
          </div>
        </div>
        <label className="ctl ctl-month">
          <span>Month · {MONTHS[month - 1]}</span>
          <input type="range" min="1" max="12" value={month} onChange={(e) => setMonth(Number(e.target.value))} />
        </label>
      </div>

      <div className="map-toggles">
        {[["zones", "Why-zones"], ["species", "Living things"], ["civilizations", "Civilizations"], ["ancestry", "Ancestry"], ["vitd", "Vitamin D winter"]].map(([k, l]) => (
          <Chip key={k} active={show[k]} onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}>{l}</Chip>
        ))}
        <span className="map-sep" />
        {Object.keys(KIND_COLOR).map((k) => (
          <Chip key={k} active={kinds.has(k)} onClick={() => toggleSet(kinds, setKinds, k)}>
            <i className="dot" style={{ background: KIND_COLOR[k] }} />{KIND_LABEL[k]}
          </Chip>
        ))}
        <span className="map-sep" />
        {KINGDOMS.filter((k) => species.some((s) => s.kingdom === k)).map((k) => (
          <Chip key={k} active={kingdoms.has(k)} onClick={() => toggleSet(kingdoms, setKingdoms, k)}>
            <i className="dot dot-sq" style={{ background: KINGDOM_COLOR[k] }} />{k}
          </Chip>
        ))}
      </div>

      <div className="map-stage">
        <svg viewBox={`0 0 ${W} ${H}`} className="map-svg" role="img" aria-label="World map of nutrient zones, species and civilizations">
          <defs>
            <clipPath id="sphere-clip"><path d={spherePath} /></clipPath>
            <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#3e4a6d" strokeWidth="1.1" opacity="0.3" />
            </pattern>
          </defs>
          <path d={spherePath} className="m-ocean" />
          <path d={gratPath} className="m-grat" />
          <g clipPath="url(#sphere-clip)">
            {countryPaths.map(([f, d]) => {
              const v = layer?.values[f.id];
              const fill = v ? ramp((v.v - lo) / (hi - lo || 1), layer.higherIsWorse) : null;
              return (
                <path key={f.id || f.properties.name} d={d} className={`m-land${f.id === "356" ? " is-india" : ""}`}
                  style={fill ? { fill } : undefined}
                  onMouseEnter={() => setHover({ name: f.properties.name, v })} onMouseLeave={() => setHover(null)} />
              );
            })}
            {bands.map(([a, b], i) => {
              const y1 = projection([0, b])[1], y2 = projection([0, a])[1];
              return <rect key={i} x="0" width={W} y={Math.min(y1, y2)} height={Math.abs(y2 - y1)} fill="url(#hatch)" className="m-band" />;
            })}
          </g>
          <path d={spherePath} className="m-rim" />

          {zoneMarks.map((z) => {
            const p = pt(z.lon, z.lat); if (!p) return null;
            const r = kmToPx(z.lat, z.lon, z.radiusKm || 300);
            return (
              <g key={z.id} className={`mk mk-zone${sel?.item === z ? " is-sel" : ""}`} onClick={() => setSel({ type: "zone", item: z })}>
                <circle cx={p[0]} cy={p[1]} r={r} fill={KIND_COLOR[z.kind]} fillOpacity="0.16" stroke={KIND_COLOR[z.kind]} strokeWidth="1" strokeDasharray="3 2" />
                <circle cx={p[0]} cy={p[1]} r="3" fill={KIND_COLOR[z.kind]} />
                <title>{z.name}</title>
              </g>
            );
          })}
          {civMarks.map((c) => {
            const p = pt(c.lon, c.lat); if (!p) return null;
            return (
              <g key={c.id} className={`mk mk-civ${sel?.item === c ? " is-sel" : ""}`} onClick={() => setSel({ type: "civ", item: c })} transform={`translate(${p[0]},${p[1]})`}>
                <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
                <title>{c.name}</title>
              </g>
            );
          })}
          {ancMarks.map((a) => {
            const p = pt(a.lon, a.lat); if (!p) return null;
            return (
              <g key={a.id} className={`mk mk-anc${sel?.item === a ? " is-sel" : ""}`} onClick={() => setSel({ type: "anc", item: a })} transform={`translate(${p[0]},${p[1]})`}>
                <path d="M0,-7 L6,5 L-6,5 Z" />
                <title>{a.population}</title>
              </g>
            );
          })}
          {speciesMarks.map((s) => {
            const p = pt(s.lon, s.lat); if (!p) return null;
            return (
              <g key={s.id} className={`mk mk-sp${sel?.item === s ? " is-sel" : ""}`} onClick={() => setSel({ type: "species", item: s })}>
                <circle cx={p[0]} cy={p[1]} r="4.5" fill={KINGDOM_COLOR[s.kingdom] || "#555"} />
                <title>{s.name}</title>
              </g>
            );
          })}
        </svg>

        {hover && (
          <div className="map-hover">
            <b>{hover.name}</b>
            {layer && (hover.v ? <span>{layer.label}: {hover.v.v}{layer.unit} ({hover.v.y})</span> : <span>No data</span>)}
          </div>
        )}

        <MapLegend layer={layer} lo={lo} hi={hi} showVitD={showVitD} month={month} />
      </div>

      <div className="map-below">
        <DetailPanel sel={sel} onClose={() => setSel(null)} onOpenNutrient={onOpenNutrient} />
        <div className="season-notes">
          <h4>{MONTHS[month - 1]}: what the season is doing</h4>
          {showVitD && (
            <p className="prose small">Hatched latitudes: the noon sun stays below 45°, your shadow is longer than you are, and skin makes little or no vitamin D. Slide the month and watch the line migrate.</p>
          )}
          {seasonNotes.length ? (
            <ul>
              {seasonNotes.map((s) => (
                <li key={s.id}><b>{s.region}.</b> {s.text} <Refs ids={s.refs} inline /></li>
              ))}
            </ul>
          ) : (!showVitD && <p className="prose small">No seasonal notes for this nutrient and month.</p>)}
        </div>
      </div>

      <ZoneList list={zones.filter((z) => matchN(z.nutrient))} onOpenNutrient={onOpenNutrient} />
    </div>
  );
}

// The why-zones in words, so no cause is hidden behind a small mark. Follows the nutrient picker above the map.
function ZoneList({ list, onOpenNutrient }) {
  if (!list.length) return null;
  return (
    <details className="fold map-list">
      <summary><span className="fold-title">Why each zone, as a list</span><span className="fold-meta">{list.length}</span><span className="fold-chev" /></summary>
      <ul className="fold-body">
        {list.map((z) => (
          <li key={z.id}>
            <div className="dp-kicker">{KIND_LABEL[z.kind]} · {nutrientName(z.nutrient)}</div>
            <h4>{z.name}</h4>
            {has(z.cause) && <p className="prose"><b>Why.</b> {z.cause}</p>}
            {(has(z.consequence) || has(z.refs)) && (
              <details className="fold fold-l2"><summary><span className="fold-title">What follows, and sources</span><span className="fold-chev" /></summary>
                <div className="fold-body">
                  {has(z.consequence) && <p className="prose">{z.consequence}</p>}
                  <NutrientChips ids={z.nutrient} onOpenNutrient={onOpenNutrient} />
                  {has(z.refs) && <Refs ids={z.refs.map((r) => r.id || r)} local={z._refs} />}
                </div>
              </details>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

function MapLegend({ layer, lo, hi, showVitD }) {
  return (
    <div className="map-legend">
      {layer && (
        <div className="lg-ramp">
          <div className="lg-title">{layer.label} ({layer.unit})</div>
          <div className="lg-bar" style={{ background: `linear-gradient(90deg, ${[0, 0.33, 0.66, 1].map((t) => ramp(t, layer.higherIsWorse)).join(",")})` }} />
          <div className="lg-ends"><span>{Math.round(lo)}</span><span>{Math.round(hi)}</span></div>
          <a className="lg-src" href={layer.source} target="_blank" rel="noreferrer">{layer.sourceLabel || "World Bank / WHO, latest year per country"}</a>
        </div>
      )}
      <div className="lg-keys">
        <span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#c25a38" fillOpacity=".25" stroke="#c25a38" strokeDasharray="2 1.5" /></svg> Why-zone</span>
        <span><svg width="14" height="14"><circle cx="7" cy="7" r="4" fill="#4f7a3a" /></svg> Species</span>
        <span><svg width="14" height="14"><rect x="3" y="3" width="8" height="8" transform="rotate(45 7 7)" className="lg-civ" /></svg> Civilization</span>
        <span><svg width="14" height="14"><path d="M7,1 L13,12 L1,12 Z" className="lg-anc" /></svg> Ancestry</span>
        {showVitD && <span><svg width="14" height="14"><rect width="14" height="14" fill="url(#hatch)" stroke="#3d3f7a" strokeWidth=".5" /></svg> Vitamin D winter</span>}
      </div>
    </div>
  );
}

function NutrientChips({ ids, onOpenNutrient }) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
  if (!list.length) return null;
  return (
    <div className="dp-nutrients">
      {list.map((id) => (
        <button key={id} type="button" className="chip" onClick={() => nutrientById.has(id) && onOpenNutrient(id)} disabled={!nutrientById.has(id)}>
          {nutrientName(id)}
        </button>
      ))}
    </div>
  );
}

function DetailPanel({ sel, onClose, onOpenNutrient }) {
  if (!sel) return <div className="dp dp-empty"><p className="prose small">Choose a mark on the map. Circles are places where geology, climate or ocean chemistry decide what is on the plate; dots are living things; diamonds are civilizations; triangles are populations whose genes changed the arithmetic.</p></div>;
  const it = sel.item;
  const local = it._refs;
  let kicker, title, body;
  if (sel.type === "zone") {
    kicker = `${KIND_LABEL[it.kind]} · ${nutrientName(it.nutrient)}`; title = it.name;
    body = (<>{has(it.cause) && <p className="prose"><b>Why.</b> {it.cause}</p>}{has(it.consequence) && <p className="prose"><b>What follows.</b> {it.consequence}</p>}<NutrientChips ids={it.nutrient} onOpenNutrient={onOpenNutrient} /></>);
  } else if (sel.type === "species") {
    kicker = `${it.kingdom}${it.group ? " · " + it.group : ""}`; title = it.name;
    body = (<>{has(it.latin) && <p className="latin">{it.latin}</p>}{has(it.habitat) && <p className="prose small">{it.habitat}</p>}{has(it.system) && <p className="prose"><b>Machinery.</b> {it.system}</p>}{has(it.why) && <p className="prose"><b>Why.</b> {it.why}</p>}<NutrientChips ids={it.nutrients} onOpenNutrient={onOpenNutrient} /></>);
  } else if (sel.type === "civ") {
    kicker = `${CIV_KIND[it.kind] || it.kind}${it.period ? " · " + it.period : ""}`; title = it.name;
    body = (<>{has(it.story) && <p className="prose">{it.story}</p>}{has(it.lesson) && <p className="prose"><b>The lesson.</b> {it.lesson}</p>}<NutrientChips ids={it.nutrients} onOpenNutrient={onOpenNutrient} /></>);
  } else {
    kicker = `${ANC_DIR[it.direction] || it.direction} · ${nutrientName(it.nutrient)}`; title = it.population;
    body = (<>{has(it.gene) && <p className="latin">{it.gene}</p>}<p className="prose">{it.claim} <Verdict v={it.verdict} /></p>{has(it.practical) && <p className="prose"><b>In practice.</b> {it.practical}</p>}<NutrientChips ids={it.nutrient} onOpenNutrient={onOpenNutrient} /></>);
  }
  const refIds = it.refs || [];
  return (
    <div className="dp">
      <button type="button" className="dp-x" onClick={onClose} aria-label="Close">×</button>
      <div className="dp-head">
        <Snapshot wiki={it.wiki} size={112} alt={title} />
        <div>
          <div className="dp-kicker">{kicker}</div>
          <h3 className="dp-title">{title}</h3>
        </div>
      </div>
      {body}
      {resolveRefs(Array.isArray(refIds) && typeof refIds[0] === "string" ? refIds : (refIds || []).map((r) => r.id), local).length > 0 && (
        <details className="fold fold-l2"><summary><span className="fold-title">Sources</span><span className="fold-chev" /></summary>
          <div className="fold-body"><Refs ids={typeof refIds[0] === "string" ? refIds : refIds.map((r) => r.id)} local={local} /></div>
        </details>
      )}
    </div>
  );
}

export { speciesById };
