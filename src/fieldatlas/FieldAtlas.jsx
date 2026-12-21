// /fields: the Field Atlas. Meta-field bars along the top; inside a field the resources rotate as a card stack
// (pause on touch, hover or focus; no rotation under reduced motion or calm level 1+). Data: fields.json, built by
// scripts/fieldatlas/merge.mjs from the per-resource records. People: NO names on the public build (Amit's yes per
// name); the cards show institutions and the count of people the source names. Words: docs/field-atlas.md.
import { useEffect, useRef, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import Snapshot from "./Snapshot.jsx";
import DATA from "./fields.json";
import "./fieldatlas.css";

const short = (n) => n.replace(/\s*\(.*$/, "").replace(/,.*$/, "").replace(/^The /, "");
const label = (k) => ({ lastRelease: "Latest release", versionOrDate: "Version history", cadence: "How often", fundingStated: "Funding (as stated)", source: "Source" }[k] || k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()));
const ROTATE_MS = 9000;
const calmOn = () => typeof document !== "undefined" && Number(document.documentElement.dataset.calm || 0) >= 1;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const HAS_ICON = new Set(["hpa", "uniprot", "pdb", "anat-1", "anat-2", "anat-3", "dig-hmp", "dig-vmh"]);
const initials = (n) => short(n).split(/[\s:]+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w, _, a) => (a.length === 1 ? w.slice(0, 2) : w[0]).toUpperCase()).join("");
// The resource's own favicon (fetched from its site; sources in public/fieldatlas/icons-sources.json), else an initials tile.
function ResIcon({ r, size = 40 }) {
  const [bad, setBad] = useState(false);
  if (HAS_ICON.has(r.id) && !bad) return <img className="fa-ico" width={size} height={size} src={`/fieldatlas/icon-${r.id}.png`} alt="" onError={() => setBad(true)} />;
  return <span className="fa-ico fa-ico-init" style={{ width: size, height: size }} aria-hidden="true">{initials(r.name)}</span>;
}

function Hero({ fields, onPick }) {
  const [state, setState] = useState(() => (reduced() || calmOn() ? "done" : "fly"));
  useEffect(() => {
    if (state !== "fly") return undefined;
    const t = setTimeout(() => setState("done"), 3600);
    return () => clearTimeout(t);
  }, [state]);
  return (
    <section className={"fa-hero is-" + state} aria-label="All the resources in the atlas">
      {state === "fly" && <button className="fa-skip" onClick={() => setState("done")}>Skip</button>}
      <div className="fa-hero-grid">
        {fields.filter((f) => f.resources.length).map((f, fi) => (
          <div className="fa-orbit" key={f.id} data-f={f.id}>
            <h2>{f.name}</h2>
            <div className="fa-meds">
              {f.resources.map((r, k) => (
                <button key={r.id} className="fa-med" style={{ "--n": fi * 3 + k, "--dx": ((fi * 3 + k) % 2 ? 1 : -1) * (40 + ((fi * 3 + k) * 37) % 60) + "vw", "--dy": -30 - ((fi * 3 + k) * 23) % 50 + "vh", "--rot": (((fi * 3 + k) * 71) % 360) + "deg" }}
                  onClick={() => onPick(f.id, r.id)} aria-label={`Open ${r.name}`}>
                  <img className="fa-med-bg" src={`/fieldatlas/medal-${f.id}.png`} alt="" width="120" height="120" />
                  <ResIcon r={r} size={44} />
                  <span>{short(r.name)}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Src({ r, ids }) {
  const list = (ids || []).map((id) => r.sources.find((s) => s.id === id)).filter(Boolean);
  if (!list.length) return null;
  return <span className="fa-src">{list.map((s) => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.title} (read: ${s.readMethod})`}>[{s.id}]</a>)}</span>;
}

function Card({ r, active }) {
  return (
    <article className={"fa-card" + (active ? " is-front" : "")} aria-hidden={!active} aria-label={r.name} data-res={r.id}>
      <header className="fa-card-head">
        <h3><ResIcon r={r} size={36} /> {r.name}</h3>
        <p className="fa-one">{r.oneLine}</p>
        <a className="fa-visit" href={r.url} target="_blank" rel="noopener noreferrer">Open {r.name} ↗</a>
      </header>
      <p>{r.whatItIs}</p>
      <Fold title="The questions it sets out to answer" preview={r.questions[0]?.text} level={4}>
        <ul>{r.questions.map((q, i) => <li key={i}>{q.text} <Src r={r} ids={q.src} /></li>)}</ul>
      </Fold>
      <Fold title="What it has achieved" preview={r.achievements[0]?.text} level={4}>
        <ul>{r.achievements.map((q, i) => <li key={i}>{q.text} <Src r={r} ids={q.src} /></li>)}</ul>
      </Fold>
      <Fold title="Is it still alive?" preview={r.maintenance.summary} level={4}>
        <dl className="fa-dl">
          {Object.entries(r.maintenance.rows).map(([k, v]) => <div key={k}><dt>{label(k)}</dt><dd>{v}</dd></div>)}
        </dl>
        <Src r={r} ids={r.maintenance.src} />
      </Fold>
      <Fold title="Who made it" preview={r.peopleLine} level={4}>
        <ul className="fa-orgs">{r.orgs.map((o, i) => <li key={i}>{o}</li>)}</ul>
        <p className="fa-note">Named researchers and students are held back from the public site until each person has been agreed. They are on the private build.</p>
      </Fold>
      {r.limits.length > 0 && (
        <Fold title="What it does not cover" preview={r.limits[0]} level={4}>
          <ul>{r.limits.map((l, i) => <li key={i}>{l}</li>)}</ul>
        </Fold>
      )}
      <Fold title="Sources and how we read them" preview={`${r.sources.length} sources`} level={4}>
        <ul className="fa-srclist">{r.sources.map((s) => <li key={s.id}><b>[{s.id}]</b> <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> <i>read: {s.readMethod}</i></li>)}</ul>
        {r.notRead.length > 0 && <p className="fa-note"><b>Not read:</b> {r.notRead.join("; ")}</p>}
      </Fold>
    </article>
  );
}

function FieldBody({ f, want }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(() => reduced() || calmOn());
  const hold = useRef(false);
  const n = f.resources.length;
  useEffect(() => { const k = f.resources.findIndex((r) => r.id === want); setI(k >= 0 ? k : 0); }, [f.id, want]);
  useEffect(() => {
    if (paused || n < 2) return undefined;
    const t = setInterval(() => { if (!hold.current) setI((x) => (x + 1) % n); }, ROTATE_MS);
    return () => clearInterval(t);
  }, [paused, n, f.id]);
  const go = (d) => setI((x) => (x + d + n) % n);
  return (
    <section aria-label={f.name}>
      <p className="fa-lede">{f.lede}</p>
      {n === 0 ? (
        <p className="fa-empty"><b>Not built yet.</b> {f.status}</p>
      ) : (
        <div className="fa-stack" onPointerDown={() => { hold.current = true; }} onPointerLeave={() => { hold.current = false; }}
          onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }} onMouseEnter={() => { hold.current = true; }} onMouseLeave={() => { hold.current = false; }}>
          <div className="fa-controls">
            <div className="fa-tabs" role="tablist" aria-label="Resources in this field">
              {f.resources.map((r, k) => <button key={r.id} role="tab" aria-selected={k === i} onClick={() => setI(k)}>{short(r.name)}</button>)}
            </div>
            <span className="fa-ctl">
              <button onClick={() => go(-1)} aria-label="Previous resource">‹</button>
              <button onClick={() => setPaused((p) => !p)} aria-pressed={paused}>{paused ? "Rotate" : "Pause"}</button>
              <button onClick={() => go(1)} aria-label="Next resource">›</button>
            </span>
          </div>
          <div className="fa-deck" key={f.resources[i].id}>
            {f.resources.map((r, k) => k === i ? <Card key={r.id} r={r} active /> : null)}
          </div>
        </div>
      )}
      {f.snap && <Snapshot s={f.snap} />}
      {!f.snap && <p className="fa-cover"><b>How complete is this?</b> {f.coverage}</p>}
    </section>
  );
}

export default function FieldAtlas() {
  const [fid, setFid] = useState(DATA.fields[0].id);
  const [want, setWant] = useState(null);
  const pick = (f, r) => { setFid(f); setWant(r); setTimeout(() => document.getElementById("fa-field")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }), 50); };
  const f = DATA.fields.find((x) => x.id === fid);
  useEffect(() => { const p = document.title; document.title = "Field Atlas · Relish"; return () => { document.title = p; }; }, []);
  return (
    <div className="fa-page rl-page">
      <TopBar here="/fields" />
      <PageHead icon="map" kicker="Field Atlas" title="Who built the knowledge of nutrition"
        lede="Every field of nutrition science, the resources that hold it, and the people and questions behind them." >
        <p className="fa-date">Last updated {DATA.updated}. Work in progress: fields marked not built yet are honest placeholders.</p>
      </PageHead>
      <Hero fields={DATA.fields} onPick={pick} />
      <main className="fa-main" id="fa-field">
        <div className="fa-fields" role="tablist" aria-label="Fields of nutrition science">
          {DATA.fields.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === fid} onClick={() => { setWant(null); setFid(x.id); }}>
              {x.name}<small>{x.resources.length ? `${x.resources.length} resources` : "not built yet"}</small>
            </button>
          ))}
        </div>
        <FieldBody f={f} want={want} />
      </main>
    </div>
  );
}
