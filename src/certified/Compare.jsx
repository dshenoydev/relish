// /certified/compare: the credentials side by side. Phone first: one column; a grid from 760 px up.
// Layout is live over the checked route cards (routes.js). Holder counts come from atlas/counts.js (official bodies only,
// drawn as bars by atlas/HolderChart.jsx); the rest of popularity and the matrix read atlas/data.js and show
// "Not published" until sourced figures land. Every number links to its page (sources.js). General information only.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import { ROUTES, COUNTRIES, SOURCES } from "./routes.js";
import { DATA_STATUS, ACTIVITIES, POPULARITY, POPULARITY_METRICS, MATRIX } from "./atlas/data.js";
import { COUNT_BY_ID, SAME_REGISTER } from "./atlas/counts.js";
import HolderChart from "./atlas/HolderChart.jsx";
import { EXPLAIN } from "./atlas/explain.js";
import "./certified.css";
import "./compare.css";

const countryName = Object.fromEntries(COUNTRIES);
// how many cells of the Other figures table carry a published number (an official count or a sourced figure; a
// "Counted in the ... figure" note is not a number of its own)
const hasFigure = (id, m) => m === "holders"
  ? !!(COUNT_BY_ID[id] || (POPULARITY[id]?.holders?.v != null && SOURCES[POPULARITY[id].holders.src]))
  : POPULARITY[id]?.[m]?.v != null && !!SOURCES[POPULARITY[id][m].src];
const MAX_PICK = 4;

// "What each one is": plain words from atlas/explain.js, each with one source link; or the "Not explained yet" line.
function WhatEach() {
  return (
    <section className="cp-sec" aria-labelledby="cp-what">
      <h2 id="cp-what">What each one is</h2>
      <ul className="cp-cards">
        {ROUTES.map((r) => {
          const e = EXPLAIN[r.id];
          const s = e?.src && SOURCES[e.src];
          return (
            <li key={r.id} className="cp-card">
              <h3>{r.name}</h3>
              {e?.text ? (
                <>
                  <p>{e.text}</p>
                  {s && <p className="cp-links"><a href={s[2]} target="_blank" rel="noopener noreferrer">Source: {s[0]}, {s[1]} (opens in a new tab)</a></p>}
                </>
              ) : (
                <p className="cp-np">{e?.note || "Not explained yet: needs a source"}</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// a sourced figure: { v, src, year }. Anything without a known source reads "Not published".
function Figure({ entry }) {
  const s = entry?.src && SOURCES[entry.src];
  if (!entry || entry.v == null || !s) return <span className="cp-np">Not published</span>;
  return <FigureLink entry={entry} s={s} />;
}
function FigureLink({ entry, s }) {
  return (
    <a href={s[2]} target="_blank" rel="noopener noreferrer">
      {entry.v}{entry.year ? ` (${entry.year})` : ""}
      <span className="rl-sr"> source: {s[0]}, {s[1]} (opens in a new tab)</span>
    </a>
  );
}

// holders: the official published count (atlas/counts.js) when there is one, else the sourced POPULARITY figure, else
// "Counted in the <publisher> figure" for a route onto another route's register (SAME_REGISTER), else
// "No official count published" ("Not published" in the Other figures table, whose caption says what that means).
// Never zero, never estimated.
function Holders({ id, short = false }) {
  const c = COUNT_BY_ID[id];
  if (c) return (
    <a href={c.url} target="_blank" rel="noopener noreferrer" data-no-gloss>
      {c.count.toLocaleString("en-US")} (as of {c.asOf})
      <span className="rl-sr"> source: {c.publisher} (opens in a new tab)</span>
    </a>
  );
  if (POPULARITY[id]?.holders) return <Figure entry={POPULARITY[id].holders} />;
  const same = COUNT_BY_ID[SAME_REGISTER[id]];
  if (same) return <span data-no-gloss>Counted in the {same.publisher} figure</span>;
  return <span className="cp-np">{short ? "Not published" : "No official count published"}</span>;
}

// a cost line from a route: [label, value, sourceKey, quote]
function Cost({ c }) {
  const [label, value, k] = c; const s = SOURCES[k];
  return (
    <li>
      <span className="cp-cost-l">{label}:</span>{" "}
      {s ? <a href={s[2]} target="_blank" rel="noopener noreferrer">{value}<span className="rl-sr"> source: {s[0]}, {s[1]} (opens in a new tab)</span></a> : value}
    </li>
  );
}

function Matrix({ route, only }) {
  const row = MATRIX[route.id] || {};
  const list = only ? ACTIVITIES.filter(([id]) => id === only) : ACTIVITIES;
  return list.map(([id, label]) => {
    const cell = row[id]; const s = cell?.src && SOURCES[cell.src];
    const word = cell?.v === "yes" ? "Yes" : cell?.v === "no" ? "No" : cell?.v === "unclear" ? "Unclear" : null;
    return (
      <tr key={id}>
        <th scope="row">{label}</th>
        <td>{word ? (s ? <a href={s[2]} target="_blank" rel="noopener noreferrer">{word}</a> : word) : <span className="cp-np">Not yet checked</span>}</td>
      </tr>
    );
  });
}

export default function Compare() {
  const [country, setCountry] = useState("all");
  const [pick, setPick] = useState([]);
  const [act, setAct] = useState("all");
  useEffect(() => { const prev = document.title; document.title = "Credentials side by side · Relish"; return () => { document.title = prev; }; }, []);

  const shown = ROUTES.filter((r) => country === "all" || r.country === country);
  const chosen = pick.map((id) => ROUTES.find((r) => r.id === id)).filter(Boolean);
  const shownFigures = shown.reduce((n, r) => n + POPULARITY_METRICS.filter(([m]) => hasFigure(r.id, m)).length, 0);
  const toggle = (id) => setPick((p) => p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_PICK ? [...p, id] : p);

  return (
    <div className="ct-page rl-page cp-page">
      <TopBar here="/certified" />
      <PageHead title="Credentials side by side" lede="Each nutrition credential we have checked: what it costs, what it lets you do, and how it compares across countries." />
      <main className="cp-main">
        <p className="cp-status">{DATA_STATUS}</p>
        <p className="cp-note">General information, not legal advice. Your state, country or regulator decides what a credential allows. <Link to="/certified">Back to the tracks</Link></p>

        <nav className="cp-filter" aria-label="Filter by country">
          <button type="button" aria-pressed={country === "all"} onClick={() => setCountry("all")}>All countries</button>
          {COUNTRIES.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={country === id} onClick={() => setCountry(id)}>{name}</button>
          ))}
        </nav>

        <section className="cp-sec" aria-labelledby="cp-cards">
          <h2 id="cp-cards">The credentials</h2>
          <ul className="cp-cards">
            {shown.map((r) => (
              <li key={r.id} className="cp-card">
                <label className="cp-pick">
                  <input type="checkbox" checked={pick.includes(r.id)} disabled={!pick.includes(r.id) && pick.length >= MAX_PICK} onChange={() => toggle(r.id)} />
                  <span>Compare</span>
                </label>
                <p className="cp-country">{countryName[r.country]}</p>
                <h3>{r.name}</h3>
                <p className="cp-short">{r.short}</p>
                <p><strong>For:</strong> {r.for}</p>
                <p><strong>Lets you:</strong> {r.can}</p>
                <p><strong>Does not let you:</strong> {r.cannot}</p>
                <p><strong>Time:</strong> {r.time}</p>
                {r.costs?.length > 0 && (
                  <details>
                    <summary>Costs ({r.costs.length})</summary>
                    <ul className="cp-costs">{r.costs.map((c, i) => <Cost key={i} c={c} />)}</ul>
                  </details>
                )}
                <p className="cp-holders"><strong>Holders:</strong> <Holders id={r.id} /></p>
                <p className="cp-links"><Link to={`/certified/${r.id}`}>Open the steps ({r.steps?.length || 0})</Link></p>
              </li>
            ))}
          </ul>
        </section>

        <WhatEach />

        <section className="cp-sec" aria-labelledby="cp-pop">
          <h2 id="cp-pop">Popularity</h2>
          <p className="cp-help">Counts from the issuing body or a government register.</p>
          <h3 id="cp-hold" className="cp-sub">How many people hold each one</h3>
          <HolderChart routes={shown} />
          <Fold className="cp-fold" level={3} title="Other figures"
            preview={`${shownFigures} of ${shown.length * POPULARITY_METRICS.length} figures published; open for the table.`}>
            <div className="cp-scroll">
              <table className="cp-table">
                <caption className="cp-cap">"Not published" means no official count has been published.</caption>
                <thead><tr><th scope="col">Credential</th>{POPULARITY_METRICS.map(([, l]) => <th scope="col" key={l}>{l}</th>)}</tr></thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">{r.short}</th>
                      {POPULARITY_METRICS.map(([m]) => <td key={m}>{m === "holders" ? <Holders id={r.id} short /> : <Figure entry={POPULARITY[r.id]?.[m]} />}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Fold>
        </section>

        <section className="cp-sec" aria-labelledby="cp-mat">
          <h2 id="cp-mat">What each enables</h2>
          <p className="cp-help">It varies by state and country.</p>
          <label className="cp-act">Activity{" "}
            <select value={act} onChange={(e) => setAct(e.target.value)}>
              <option value="all">All activities</option>
              {ACTIVITIES.map(([id, l]) => <option key={id} value={id}>{l}</option>)}
            </select>
          </label>
          {shown.map((r) => (
            <details key={r.id} className="cp-mat">
              <summary>{r.short}</summary>
              <table className="cp-table">
                <tbody><Matrix route={r} only={act === "all" ? null : act} /></tbody>
              </table>
            </details>
          ))}
        </section>

        <section className="cp-sec" aria-labelledby="cp-cmp">
          <h2 id="cp-cmp">Compare</h2>
          {chosen.length < 2 ? (
            <p className="cp-help">Pick two to {MAX_PICK} credentials above to see them side by side.</p>
          ) : (
            <div className="cp-scroll">
              <table className="cp-table cp-compare">
                <thead><tr><th scope="col">&nbsp;</th>{chosen.map((r) => <th scope="col" key={r.id}>{r.short}</th>)}</tr></thead>
                <tbody>
                  <tr><th scope="row">Country</th>{chosen.map((r) => <td key={r.id}>{countryName[r.country]}</td>)}</tr>
                  <tr><th scope="row">For</th>{chosen.map((r) => <td key={r.id}>{r.for}</td>)}</tr>
                  <tr><th scope="row">Lets you</th>{chosen.map((r) => <td key={r.id}>{r.can}</td>)}</tr>
                  <tr><th scope="row">Does not let you</th>{chosen.map((r) => <td key={r.id}>{r.cannot}</td>)}</tr>
                  <tr><th scope="row">Time</th>{chosen.map((r) => <td key={r.id}>{r.time}</td>)}</tr>
                  <tr><th scope="row">Costs</th>{chosen.map((r) => <td key={r.id}><ul className="cp-costs">{(r.costs || []).map((c, i) => <Cost key={i} c={c} />)}</ul></td>)}</tr>
                  <tr><th scope="row">Holders</th>{chosen.map((r) => <td key={r.id}><Holders id={r.id} /></td>)}</tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
