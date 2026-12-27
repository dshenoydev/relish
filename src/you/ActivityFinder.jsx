// Activity Finder: real places near the reader, from OpenStreetMap, ranked by a fixed rule, with "your three for the
// next 3 months" and a Plan B. Rendered lazily by src/you/YouPage.jsx as
//   <ActivityFinder interests={string[]} onPick={(venue) => void} />
// Talks to POST /api/activities (functions/api/activities.js). The tag mapping, ranking, cost tiers and the
// recommendation live in functions/_lib/activities.js and are shared with the function and the node test.
//
// Privacy: the location is read once per search (browser prompt), rounded to 3 decimals (~100 m), sent in a POST
// body, and not kept in state, storage or any URL. External links carry activity keywords only.
//
// Local dev: `vite` doesn't run the function; build and run `npx wrangler pages dev dist` to try it end to end.

import { useEffect, useMemo, useRef, useState } from "react";
import {
  INTERESTS, INTEREST_BY_ID, MAX_INTERESTS, RADII, COST_LABEL, ATTRIBUTION,
  resolveInterest, recommend, templateExplanation, meetupLinks,
} from "../../functions/_lib/activities.js";
import "./finder.css";
import Info from "../ui/Info.jsx";

const HUE = { climbing: 18, boxing: 0, dance: 320, yoga: 270, gym: 40, swimming: 200, running: 140, team: 95, cycling: 175, hiking: 120, walking: 105, cooking: 30 };
const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const dir = (b) => COMPASS[Math.round(b / 45) % 8];
const r3 = (x) => Math.round(x * 1000) / 1000;
const fmtKm = (d) => (d < 1 ? `${Math.round(d * 1000 / 50) * 50} m` : `${d.toFixed(1)} km`);
const COSTS = [
  { id: "any", label: "Any cost" },
  { id: "nofee", label: "Hide “fee likely”" },
  { id: "free", label: "Free only" },
];

function pickShape(v) {
  return { id: v.id, name: v.name, kind: v.kind, address: v.address || undefined, website: v.website || undefined, lat: v.lat, lon: v.lon, distanceKm: v.distanceKm, costTier: v.costTier };
}

export default function ActivityFinder({ interests = [], onPick }) {
  const initial = useMemo(() => {
    const ids = [], other = [];
    for (const s of interests || []) {
      const id = resolveInterest(s);
      if (id) { if (!ids.includes(id)) ids.push(id); } else if (String(s || "").trim()) other.push(String(s).trim().slice(0, 40));
    }
    return { ids: ids.slice(0, MAX_INTERESTS), other: [...new Set(other)].slice(0, 4) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(interests || [])]);

  const [chosen, setChosen] = useState(initial.ids);
  const [mode, setMode] = useState("geo");
  const [place, setPlace] = useState("");
  const [radius, setRadius] = useState(5);
  const [cost, setCost] = useState("any");
  const [kindFilter, setKindFilter] = useState("all");
  const [status, setStatus] = useState("idle"); // idle | locating | loading | done | error
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [active, setActive] = useState(null);
  const [added, setAdded] = useState(() => new Set());
  const ctl = useRef(null);
  const resultsRef = useRef(null);

  useEffect(() => setChosen(initial.ids), [initial]);
  useEffect(() => () => ctl.current?.abort(), []);

  const toggle = (id) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= MAX_INTERESTS ? c : [...c, id]));

  async function run(where) {
    ctl.current?.abort();
    const ac = new AbortController();
    ctl.current = ac;
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...where, interests: chosen, radiusKm: radius }),
        signal: ac.signal,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Try again in a minute.");
      setData(body);
      setKindFilter("all");
      setStatus("done");
      requestAnimationFrame(() => resultsRef.current?.focus({ preventScroll: false }));
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(e.message === "Failed to fetch" ? "We couldn't reach the search. Check your connection and try again." : e.message);
      setStatus("error");
    }
  }

  function search(e) {
    e?.preventDefault();
    if (!chosen.length) { setError("Pick at least one activity."); setStatus("error"); return; }
    if (mode === "place") {
      if (place.trim().length < 2) { setError("Type a town or neighbourhood."); setStatus("error"); return; }
      run({ place: place.trim() });
      return;
    }
    if (!("geolocation" in navigator)) { setMode("place"); setError("This browser can't share a location. Type a place instead."); setStatus("error"); return; }
    setStatus("locating");
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => run({ lat: r3(pos.coords.latitude), lon: r3(pos.coords.longitude) }),
      () => { setMode("place"); setError("We couldn't get your location (or you said no, which is fine). Type a place instead."); setStatus("error"); },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
  }

  // Cost filter, then the same recommendation rule as the server, so "Free only" gets its own three.
  const view = useMemo(() => {
    if (!data) return null;
    const venues = data.venues.filter((v) => (cost === "free" ? v.costTier === "free" : cost === "nofee" ? v.costTier !== "fee-likely" : true));
    const byId = Object.fromEntries(venues.map((v) => [v.id, v]));
    const rec = cost === "any" ? { picks: data.picks, planB: data.planB, free: data.free } : recommend(venues);
    const explanation = cost === "any" ? data.explanation : { text: templateExplanation(rec, byId), by: "template" };
    const matched = venues.filter((v) => !v.extra);
    const kinds = [...new Set(venues.map((v) => v.kind))];
    const list = kindFilter === "all" ? venues : venues.filter((v) => v.kind === kindFilter);
    return { venues, byId, rec, explanation, matched, kinds, list };
  }, [data, cost, kindFilter]);

  const links = useMemo(() => {
    const base = meetupLinks(chosen.length ? chosen : initial.ids);
    const extra = initial.other.map((k) => ({ site: "Meetup", label: `${k} groups on Meetup`, url: `https://www.meetup.com/find/?keywords=${encodeURIComponent(k)}` }));
    return [...base.filter((l) => l.site === "Meetup"), ...extra, ...base.filter((l) => l.site !== "Meetup")];
  }, [chosen, initial]);

  function pick(v) {
    onPick?.(pickShape(v));
    setAdded((s) => new Set(s).add(v.id));
  }

  const busy = status === "locating" || status === "loading";

  return (
    <section className="af" aria-labelledby="af-title">
      <header className="af-head">
        <p className="af-kicker">Activity finder</p>
        <h2 id="af-title" className="af-title">Find your three</h2>
        <div className="af-dek"><Info about="the activity finder">Real places near you from OpenStreetMap, ranked by what you like and how close they are. Then three to try for the next 3 months, and a Plan B.</Info></div>
      </header>

      <form className="af-form" onSubmit={search}>
        <fieldset className="af-field">
          <legend>What sounds fun? <span className="af-hint">pick up to {MAX_INTERESTS}</span></legend>
          <div className="af-chips">
            {INTERESTS.map((i) => {
              const on = chosen.includes(i.id);
              return (
                <button key={i.id} type="button" className={`af-chip${on ? " is-on" : ""}`} style={{ "--h": HUE[i.id] }} aria-pressed={on}
                  disabled={!on && chosen.length >= MAX_INTERESTS} onClick={() => toggle(i.id)}>
                  <span aria-hidden="true">{i.icon}</span> {i.label}
                </button>
              );
            })}
          </div>
          {initial.other.length > 0 && (
            <p className="af-note">The map has no tag for {initial.other.join(", ")}, so we'll point you to group searches for {initial.other.length > 1 ? "those" : "that"} below.</p>
          )}
        </fieldset>

        <fieldset className="af-field">
          <legend>Where?</legend>
          <div className="af-seg" role="radiogroup" aria-label="Location">
            <button type="button" role="radio" aria-checked={mode === "geo"} className={mode === "geo" ? "is-on" : ""} onClick={() => setMode("geo")}>Use my location</button>
            <button type="button" role="radio" aria-checked={mode === "place"} className={mode === "place" ? "is-on" : ""} onClick={() => setMode("place")}>Type a place</button>
          </div>
          {mode === "geo" ? (
            <p className="af-note">Your browser will ask first. We use your location once to search, rounded to about 100 m, and we don't store it.</p>
          ) : (
            <label className="af-place">
              <span className="af-sr">Town or neighbourhood</span>
              <input type="text" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Town or neighbourhood, e.g. Jamaica Plain, Boston" maxLength={120} autoComplete="off" />
            </label>
          )}
          <div className="af-row">
            <label className="af-select">
              <span>Within</span>
              <select value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
                {RADII.map((r) => <option key={r} value={r}>{r} km</option>)}
              </select>
            </label>
            <button type="submit" className="af-go" disabled={busy || !chosen.length}>
              {status === "locating" ? "Finding you…" : status === "loading" ? "Searching…" : mode === "geo" ? "Find places near me" : "Search"}
            </button>
          </div>
        </fieldset>
      </form>

      <div className="af-live" aria-live="polite">
        {status === "locating" && <span className="af-sr">Asking your browser for your location.</span>}
        {status === "loading" && <span className="af-sr">Searching the map.</span>}
        {status === "done" && view && <span className="af-sr">Found {view.venues.length} places.</span>}
      </div>

      {status === "error" && (
        <div className="af-error" role="alert">
          <p>{error}</p>
          {mode === "geo" || place.trim().length > 1 ? <button type="button" className="af-ghost" onClick={search}>Try again</button> : null}
        </div>
      )}

      {status === "loading" && (
        <div className="af-skels" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="af-skel" style={{ "--i": i }}><span /><span /><span /></div>)}
        </div>
      )}

      {status === "done" && view && (
        <div className="af-results" ref={resultsRef} tabIndex={-1}>
          <div className="af-toolbar">
            <p className="af-where">{data.placeLabel ? <>Near <strong>{data.placeLabel}</strong>, within {data.radiusKm} km</> : <>Near you, within {data.radiusKm} km</>}</p>
            <div className="af-seg is-small" role="radiogroup" aria-label="Cost">
              {COSTS.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={cost === c.id} className={cost === c.id ? "is-on" : ""} onClick={() => setCost(c.id)}>{c.label}</button>
              ))}
            </div>
          </div>

          <Recommendation view={view} added={added} onPick={pick} setActive={setActive} />

          {view.venues.length > 0 && (
            <div className="af-grid">
              <Radar venues={view.list} radiusKm={data.radiusKm} picks={view.rec.picks} active={active} setActive={setActive} />
              <div className="af-listwrap">
                <div className="af-kinds" role="radiogroup" aria-label="Show">
                  <button type="button" role="radio" aria-checked={kindFilter === "all"} className={kindFilter === "all" ? "is-on" : ""} onClick={() => setKindFilter("all")}>All {view.venues.length}</button>
                  {view.kinds.map((k) => (
                    <button key={k} type="button" role="radio" aria-checked={kindFilter === k} className={kindFilter === k ? "is-on" : ""} style={{ "--h": HUE[k] }} onClick={() => setKindFilter(k)}>
                      <span aria-hidden="true">{INTEREST_BY_ID[k]?.icon}</span> {view.venues.filter((v) => v.kind === k).length}
                      <span className="af-sr"> {INTEREST_BY_ID[k]?.label}</span>
                    </button>
                  ))}
                </div>
                <ul className="af-list">
                  {view.list.slice(0, 40).map((v, i) => (
                    <li key={v.id}><VenueCard v={v} i={i} active={active === v.id} added={added.has(v.id)} onPick={pick} setActive={setActive} /></li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="af-groups">
            <h3>Groups and meetups</h3>
            <p className="af-note">The map doesn't list events or classes. These open each site's own search (search on their site); we only pass the activity name, never your location.</p>
            <ul>
              {links.map((l) => (
                <li key={l.url + l.label}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}<span className="af-sr"> (opens in a new tab)</span></a></li>
              ))}
            </ul>
          </div>

          <p className="af-attr">
            Places from <a href={ATTRIBUTION.url} target="_blank" rel="noopener noreferrer">{ATTRIBUTION.text}</a> ({ATTRIBUTION.license}). The map can be out of date, so check before you go. Missing a place? Anyone can <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">add it to OpenStreetMap</a>.
          </p>
        </div>
      )}
    </section>
  );
}

function Recommendation({ view, added, onPick, setActive }) {
  const { rec, byId, explanation, matched, venues } = view;
  const picks = rec.picks.map((id) => byId[id]).filter(Boolean);
  const planB = rec.planB.map((id) => byId[id]).filter(Boolean);
  const free = rec.free ? byId[rec.free] : null;

  if (!picks.length) {
    const fallbacks = venues.filter((v) => v.costTier === "free").slice(0, 4);
    return (
      <div className="af-empty">
        <h3>Nothing matching on the map nearby</h3>
        <p>OpenStreetMap has nothing tagged for {matched.length ? "that filter" : "those activities"} within this distance. Try a bigger radius, another cost filter, or the group searches below.</p>
        {fallbacks.length > 0 && (
          <>
            <p className="af-note">Free places close by, while you look:</p>
            <ul className="af-mini">{fallbacks.map((v) => <li key={v.id}><MiniVenue v={v} added={added.has(v.id)} onPick={onPick} setActive={setActive} /></li>)}</ul>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="af-rec">
      <h3 className="af-rec-title">Your three for the next 3 months</h3>
      <p className="af-rec-text">{explanation.text}</p>
      {explanation.by === "ai" && <p className="af-rec-by">Written by an AI from this list only. It knows names and distances, nothing about prices or quality.</p>}
      <ol className="af-picks">
        {picks.map((v, i) => (
          <li key={v.id} className="af-pick" style={{ "--h": HUE[v.kind], "--i": i }} onMouseEnter={() => setActive(v.id)} onMouseLeave={() => setActive(null)}>
            <span className="af-pick-n" aria-hidden="true">{i + 1}</span>
            <VenueBody v={v} />
            <PickButton v={v} added={added.has(v.id)} onPick={onPick} />
          </li>
        ))}
      </ol>
      {(planB.length > 0 || free) && (
        <div className="af-planb">
          <h4>Plan B, if one falls through</h4>
          <ul className="af-mini">
            {planB.map((v) => <li key={v.id}><MiniVenue v={v} added={added.has(v.id)} onPick={onPick} setActive={setActive} /></li>)}
            {free && <li key={free.id}><MiniVenue v={free} added={added.has(free.id)} onPick={onPick} setActive={setActive} tag="Free option" /></li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function CostChip({ v }) {
  return (
    <span className={`af-cost is-${v.costTier}`} title="An estimate from the type of place, not a price. Check the price on their site.">
      {COST_LABEL[v.costTier]}<span className="af-sr"> (estimate from the type of place; check the price on their site)</span>
    </span>
  );
}

function VenueBody({ v }) {
  const i = INTEREST_BY_ID[v.kind];
  return (
    <div className="af-vbody">
      <p className="af-vname">{v.name}{!v.named && <span className="af-unnamed"> (no name on the map)</span>}</p>
      <p className="af-vmeta">
        <span aria-hidden="true">{i?.icon}</span> {i?.label} · {fmtKm(v.distanceKm)} {dir(v.bearing)}
      </p>
      {v.address && <p className="af-vaddr">{v.address}</p>}
      <div className="af-vtags">
        <CostChip v={v} />
        {v.feeListed && <span className="af-listed">Listed on OpenStreetMap: {v.feeListed}</span>}
      </div>
      {v.openingHours && <p className="af-vhours">Hours on OpenStreetMap: <code>{v.openingHours}</code></p>}
      <p className="af-vlinks">
        {v.website && <a href={v.website} target="_blank" rel="noopener noreferrer nofollow">Website, check the price<span className="af-sr"> for {v.name} (opens in a new tab)</span></a>}
        <a href={`https://www.openstreetmap.org/${v.id.replace(/^osm:/, "")}`} target="_blank" rel="noopener noreferrer">On the map<span className="af-sr"> (opens in a new tab)</span></a>
      </p>
    </div>
  );
}

function PickButton({ v, added, onPick }) {
  return (
    <button type="button" className={`af-add${added ? " is-added" : ""}`} onClick={() => onPick(v)} aria-pressed={added}>
      {added ? "Added" : "Add to my plan"}<span className="af-sr">: {v.name}</span>
    </button>
  );
}

function MiniVenue({ v, added, onPick, setActive, tag }) {
  const i = INTEREST_BY_ID[v.kind];
  return (
    <div className="af-minirow" style={{ "--h": HUE[v.kind] }} onMouseEnter={() => setActive(v.id)} onMouseLeave={() => setActive(null)}>
      <span className="af-ico is-small" aria-hidden="true">{i?.icon}</span>
      <span className="af-mini-text">
        <strong>{v.name}</strong>{tag && <em className="af-tag"> {tag}</em>}
        <small>{i?.label} · {fmtKm(v.distanceKm)} · {COST_LABEL[v.costTier]}</small>
      </span>
      {v.website && <a className="af-mini-link" href={v.website} target="_blank" rel="noopener noreferrer nofollow">Site<span className="af-sr"> for {v.name} (opens in a new tab)</span></a>}
      <PickButton v={v} added={added} onPick={onPick} />
    </div>
  );
}

function VenueCard({ v, i, active, added, onPick, setActive }) {
  return (
    <article id={`af-${v.id.replace(/[^a-z0-9]/gi, "-")}`} className={`af-card${active ? " is-active" : ""}`} style={{ "--h": HUE[v.kind], "--i": Math.min(i, 12) }}
      onMouseEnter={() => setActive(v.id)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(v.id)}>
      <span className="af-ico" aria-hidden="true">{INTEREST_BY_ID[v.kind]?.icon}</span>
      <VenueBody v={v} />
      <PickButton v={v} added={added} onPick={onPick} />
    </article>
  );
}

/** A decorative "radar": you in the middle, each place at its compass bearing and distance. The list beside it
 *  is the accessible version, so the dots are hidden from screen readers. */
function Radar({ venues, radiusKm, picks, active, setActive }) {
  const R = 100, C = 120;
  const dots = venues.slice(0, 60).map((v) => {
    const r = Math.min(1, v.distanceKm / radiusKm) * R;
    const a = (v.bearing * Math.PI) / 180;
    return { v, x: C + r * Math.sin(a), y: C - r * Math.cos(a), pick: picks.includes(v.id) };
  });
  const jump = (v) => {
    setActive(v.id);
    document.getElementById(`af-${v.id.replace(/[^a-z0-9]/gi, "-")}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  return (
    <figure className="af-radar">
      <svg viewBox="0 0 240 240" role="img" aria-label={`${dots.length} places plotted by direction and distance from you, up to ${radiusKm} km`}>
        <defs>
          <radialGradient id="af-rg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(233,200,77,0.18)" />
            <stop offset="100%" stopColor="rgba(233,200,77,0)" />
          </radialGradient>
          <linearGradient id="af-sw" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(233,200,77,0)" />
            <stop offset="100%" stopColor="rgba(233,200,77,0.45)" />
          </linearGradient>
        </defs>
        <circle cx={C} cy={C} r={R + 8} fill="url(#af-rg)" />
        {[0.25, 0.5, 0.75, 1].map((f) => <circle key={f} cx={C} cy={C} r={R * f} className="af-ring" />)}
        <line x1={C} y1={C - R} x2={C} y2={C + R} className="af-axis" />
        <line x1={C - R} y1={C} x2={C + R} y2={C} className="af-axis" />
        <text x={C} y={C - R - 6} className="af-rlabel" textAnchor="middle">N</text>
        <text x={C + R * 0.5 + 3} y={C - 3} className="af-rlabel">{radiusKm / 2} km</text>
        <text x={C + R + 3} y={C - 3} className="af-rlabel">{radiusKm} km</text>
        <g className="af-sweep"><path d={`M${C},${C} L${C + R},${C} A${R},${R} 0 0,0 ${C + R * Math.cos(Math.PI / 5)},${C - R * Math.sin(Math.PI / 5)} Z`} fill="url(#af-sw)" /></g>
        {dots.map(({ v, x, y, pick }, i) => (
          <g key={v.id} className={`af-dot${pick ? " is-pick" : ""}${active === v.id ? " is-active" : ""}`} style={{ "--h": HUE[v.kind], "--d": `${(i % 12) * 0.25}s` }}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} onMouseEnter={() => setActive(v.id)} onMouseLeave={() => setActive(null)} onClick={() => jump(v)} aria-hidden="true">
            <circle r={pick ? 9 : 6} className="af-ping" />
            <circle r={pick ? 5 : 3.5} className="af-core" />
          </g>
        ))}
        <circle cx={C} cy={C} r="5" className="af-you" />
        <text x={C} y={C + 17} className="af-rlabel is-you" textAnchor="middle">you</text>
      </svg>
      <figcaption>Big dots are your three.</figcaption>
    </figure>
  );
}
