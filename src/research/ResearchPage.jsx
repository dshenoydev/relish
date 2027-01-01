// /research: the papers Relish already cites, on a year line, and the research institutions our sources name, on a map.
// Data: papers.json and places.json, both written by scripts/research/build-index.mjs from the site's own citation data
// (never edit them by hand; checked by scripts/research/check-index.mjs). No new facts: a field the site's data does
// not carry is not shown. People: authors only as printed in the citation; no profiles, photos or personal details.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land from "world-atlas/land-110m.json";
import TopBar from "../ui/TopBar.jsx";
import { PageHead } from "../ui/Fold.jsx";
import { W } from "../ui/world.jsx";
import PLACES from "./places.json";
import "./research.css";

const AREA = [
  ["/articles/", "Articles"], ["/nutrients/", "Nutrients"], ["/deep/", "Reference cards"], ["/digestion", "Digestion"],
  ["/foods/", "Foods"], ["/mysteries", "Mysteries"], ["/atlas", "Nutrient atlas"], ["/fields", "Field atlas"],
];
const areaOf = (path) => (AREA.find(([p]) => path.startsWith(p)) || [null, "Other"])[1];
const fmt = (n) => n.toLocaleString("en-GB");
const PAGE = 30;
const NO_YEAR = "none";

function links(p) {
  const out = [];
  if (p.doi) out.push({ href: `https://doi.org/${p.doi}`, label: "DOI record" });
  if (p.pmid) out.push({ href: `https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`, label: "PubMed" });
  if (p.pmcid) out.push({ href: `https://pmc.ncbi.nlm.nih.gov/articles/${p.pmcid}/`, label: "Free full text (PubMed Central)" });
  if (p.url && !out.some((o) => o.href === p.url) && !/\/articles\/PMC/i.test(p.url)) out.push({ href: p.url, label: "Source page" });
  return out;
}

function PaperCard({ p }) {
  return (
    <div className="rs-card">
      <p className="rs-card-title">{p.title}</p>
      <p className="rs-card-meta">
        {[p.year, p.journal, p.firstAuthor && `first author as printed: ${p.firstAuthor}`].filter(Boolean).join(" · ")}
      </p>
      <p className="rs-card-links">
        {links(p).map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
      </p>
      <p className="rs-card-cited"><b>Cited on:</b>{" "}
        {p.citedBy.map((c, i) => <span key={c.path}>{i ? ", " : ""}<Link to={c.path}>{c.label}</Link></span>)}
      </p>
    </div>
  );
}

function PaperList({ list }) {
  const [open, setOpen] = useState(null);
  const [n, setN] = useState(PAGE);
  useEffect(() => { setN(PAGE); setOpen(null); }, [list]);
  return (
    <>
      <ul className="rs-papers">
        {list.slice(0, n).map((p) => (
          <li key={p.id}>
            <button type="button" className="rs-paper" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
              <span className="rs-paper-title">{p.title}</span>
              {p.firstAuthor && <span className="rs-paper-by">{p.firstAuthor}</span>}
            </button>
            {open === p.id && <PaperCard p={p} />}
          </li>
        ))}
      </ul>
      {list.length > n && (
        <button type="button" className="rs-more" onClick={() => setN(n + PAGE)}>Show {Math.min(PAGE, list.length - n)} more of {fmt(list.length - n)}</button>
      )}
    </>
  );
}

function Timeline({ papers }) {
  const [area, setArea] = useState("All");
  const [q, setQ] = useState("");
  const [decade, setDecade] = useState(null);
  const [year, setYear] = useState(null);
  const areas = useMemo(() => {
    const c = {};
    papers.forEach((p) => new Set(p.citedBy.map((x) => areaOf(x.path))).forEach((a) => (c[a] = (c[a] || 0) + 1)));
    return AREA.map(([, a]) => a).filter((a) => c[a]).map((a) => [a, c[a]]);
  }, [papers]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return papers.filter((p) => (area === "All" || p.citedBy.some((x) => areaOf(x.path) === area))
      && (!s || p.title.toLowerCase().includes(s) || (p.firstAuthor || "").toLowerCase().includes(s) || (p.journal || "").toLowerCase().includes(s)));
  }, [papers, area, q]);
  const decades = useMemo(() => {
    const m = new Map();
    for (const p of shown) {
      const d = p.year ? String(Math.floor(p.year / 10) * 10) : NO_YEAR;
      if (!m.has(d)) m.set(d, new Map());
      const y = p.year ? String(p.year) : NO_YEAR;
      const ym = m.get(d);
      if (!ym.has(y)) ym.set(y, []);
      ym.get(y).push(p);
    }
    const keys = [...m.keys()].sort((a, b) => (a === NO_YEAR ? 1 : b === NO_YEAR ? -1 : Number(b) - Number(a)));
    return keys.map((d) => ({ d, years: [...m.get(d)].sort((a, b) => Number(b[0]) - Number(a[0])), count: [...m.get(d).values()].reduce((s, l) => s + l.length, 0) }));
  }, [shown]);
  const max = Math.max(1, ...decades.map((x) => x.count));
  useEffect(() => { setDecade(null); setYear(null); }, [area, q]);

  return (
    <section aria-label="Papers by year">
      <div className="rs-filters" role="group" aria-label="Where on the site the paper is cited">
        {[["All", papers.length], ...areas].map(([a, c]) => (
          <button key={a} type="button" className="rs-chip" aria-pressed={area === a} onClick={() => setArea(a)}>{a} <small>{fmt(c)}</small></button>
        ))}
      </div>
      <label className="rs-search">
        <span>Find a paper by title, first author or journal</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: iron, Camaschella, Lancet" />
      </label>
      <p className="rs-count" aria-live="polite">{fmt(shown.length)} papers shown. Tap a decade, then a year.</p>
      <ol className="rs-decades">
        {decades.map(({ d, years, count }) => {
          const isOpen = decade === d;
          const ys = years.find(([y]) => y === year);
          return (
            <li key={d} className="rs-decade">
              <button type="button" className="rs-decade-btn" aria-expanded={isOpen} onClick={() => { setDecade(isOpen ? null : d); setYear(isOpen ? null : years.length === 1 ? years[0][0] : null); }}>
                <span className="rs-decade-name">{d === NO_YEAR ? "Year not given in our data" : `${d}s`}</span>
                <span className="rs-bar" aria-hidden="true"><i style={{ width: `${Math.max(2, (count / max) * 100)}%` }} /></span>
                <span className="rs-decade-n">{fmt(count)}</span>
              </button>
              {isOpen && (
                <div className="rs-decade-body">
                  {d !== NO_YEAR && (
                    <div className="rs-years" role="group" aria-label={`Years in the ${d}s`}>
                      {years.map(([y, l]) => (
                        <button key={y} type="button" className="rs-chip" aria-pressed={year === y} onClick={() => setYear(year === y ? null : y)}>{y} <small>{l.length}</small></button>
                      ))}
                    </div>
                  )}
                  {ys ? <PaperList list={ys[1]} /> : <p className="rs-hint">Pick a year to see its papers.</p>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!decades.length && <p className="rs-hint">No paper matches. Clear the search or pick All.</p>}
    </section>
  );
}

function Places() {
  // one entry per institution, keeping every field atlas topic it is listed under
  const insts = useMemo(() => {
    const m = new Map();
    for (const p of PLACES.places) {
      if (!m.has(p.institution)) m.set(p.institution, { ...p, topics: [] });
      m.get(p.institution).topics.push(`${p.field}: ${p.topic}`);
    }
    return [...m.values()];
  }, []);
  const byCountry = useMemo(() => {
    const m = new Map();
    insts.forEach((p) => { if (!m.has(p.country)) m.set(p.country, []); m.get(p.country).push(p); });
    return [...m].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }, [insts]);
  const { d, pts } = useMemo(() => {
    const proj = geoNaturalEarth1().fitSize([800, 420], { type: "Sphere" });
    return { d: geoPath(proj)(feature(land, land.objects.land)), pts: insts.map((g) => ({ g, xy: proj([g.lon, g.lat]) })) };
  }, [insts]);
  const [sel, setSel] = useState(null);
  const cur = insts.find((x) => x.institution === sel);

  return (
    <section aria-label="Institutions named in our sources">
      <p className="rs-count">{insts.length} institutions in {byCountry.length} countries, all from the research groups listed in our <Link to="/fields">Field atlas</Link>.</p>
      <svg viewBox="0 0 800 420" className="rs-map" role="img" aria-label={`World map with ${insts.length} institution dots; the same institutions are listed by country below`}>
        <path d={d} className="rs-land" />
        {pts.map(({ g, xy }) => (
          <g key={g.institution} className={"rs-dot" + (sel === g.institution ? " is-on" : "")} onClick={() => setSel(g.institution)}>
            <circle cx={xy[0]} cy={xy[1]} r="18" className="rs-hit" />
            <circle cx={xy[0]} cy={xy[1]} r={sel === g.institution ? 9 : 6} className="rs-pin"><title>{g.institution}, {g.city}</title></circle>
          </g>
        ))}
      </svg>
      <div className="rs-card rs-sel" aria-live="polite">
        {cur ? <>
          <p className="rs-card-title">{cur.institution}</p>
          <p className="rs-card-meta">{cur.city}</p>
          <ul className="rs-topics">{cur.topics.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="rs-card-cited"><b>Cited on:</b> <Link to={cur.path}>Field atlas</Link></p>
        </> : <p className="rs-hint">Tap a dot or a name below.</p>}
      </div>
      <p className="rs-note">Dot positions are approximate, at city level, and were set by the Field atlas, not by the papers. The map fills in as our sources name more institutions with a place.</p>
      <h2 className="rs-h2">Institutions named in our sources, by country</h2>
      {byCountry.map(([c, list]) => (
        <div key={c} className="rs-country">
          <h3>{c} <small>{list.length}</small></h3>
          <ul>
            {list.map((p) => (
              <li key={p.institution}>
                <button type="button" className="rs-inst" aria-pressed={sel === p.institution} onClick={() => setSel(p.institution)}>
                  <span>{p.institution}</span><small>{p.city}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function ResearchPage() {
  const [tab, setTab] = useState("timeline");
  const [papers, setPapers] = useState(null);
  useEffect(() => { let on = true; import("./papers.json").then((m) => { if (on) setPapers(m.default.papers); }); return () => { on = false; }; }, []);
  useEffect(() => { const p = document.title; document.title = "The research behind Relish · Relish"; return () => { document.title = p; }; }, []);
  const stats = useMemo(() => {
    if (!papers) return null;
    const ys = papers.filter((p) => p.year).map((p) => p.year);
    return { n: papers.length, from: Math.min(...ys), to: Math.max(...ys), pages: new Set(papers.flatMap((p) => p.citedBy.map((c) => c.path))).size };
  }, [papers]);

  return (
    <div className="rs-page rl-page">
      <TopBar here="/research" />
      <PageHead icon="book" kicker={{ real: "Research", cozy: "Our reading pile" }}
        title={{ real: "The research behind Relish", cozy: "Every paper we lean on" }}
        lede={{ real: "These are the papers this site already cites, by year, each linked to the page that cites it.",
          cozy: "Every paper we already point to, sorted by year, with a link back to the page that uses it." }} keepLede />
      <main className="rs-main">
        <p className="rs-stats">
          {stats ? <>{fmt(stats.n)} papers, published {stats.from} to {stats.to}, cited on {fmt(stats.pages)} pages. {PLACES.places.length ? `${new Set(PLACES.places.map((p) => p.institution)).size} institutions named with a place.` : ""}</> : "Loading the list of papers…"}
        </p>
        <div className="rs-tabs" role="tablist" aria-label="View">
          <button type="button" role="tab" aria-selected={tab === "timeline"} onClick={() => setTab("timeline")}><W real="Timeline" cozy="By year" /></button>
          <button type="button" role="tab" aria-selected={tab === "places"} onClick={() => setTab("places")}><W real="Places" cozy="Where" /></button>
        </div>
        {tab === "timeline" ? (papers ? <Timeline papers={papers} /> : <p className="rs-loading" role="status" aria-busy="true">Loading the list of papers…</p>) : <Places />}
        <p className="rs-note">Built from the citations already on this site; nothing here is new. Authors appear only as printed in the citation. Papers on our do-not-cite list are left out.</p>
      </main>
    </div>
  );
}
