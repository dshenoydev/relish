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

function Src({ r, ids }) {
  const list = (ids || []).map((id) => r.sources.find((s) => s.id === id)).filter(Boolean);
  if (!list.length) return null;
  return <span className="fa-src">{list.map((s) => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.title} (read: ${s.readMethod})`}>[{s.id}]</a>)}</span>;
}

function Card({ r, active }) {
  return (
    <article className={"fa-card" + (active ? " is-front" : "")} aria-hidden={!active} aria-label={r.name} data-res={r.id}>
      <header className="fa-card-head">
        <h3>{r.name}</h3>
        <p className="fa-one">{r.oneLine}</p>
        <a className="fa-visit" href={r.url} target="_blank" rel="noopener noreferrer">Open {r.name} ↗</a>
      </header>
      <p>{r.whatItIs}</p>
      <Fold title="The questions it sets out to answer" preview={brief(r.questions[0]?.text)} level={4}>
        <ul>{r.questions.map((q, i) => <li key={i}>{q.text} <Src r={r} ids={q.src} /></li>)}</ul>
      </Fold>
      <Fold title="What it has achieved" preview={brief(r.achievements[0]?.text)} level={4}>
        <ul>{r.achievements.map((q, i) => <li key={i}>{q.text} <Src r={r} ids={q.src} /></li>)}</ul>
      </Fold>
      <Fold title="Is it still alive?" preview={brief(r.maintenance.summary)} level={4}>
        <dl className="fa-dl">
          {Object.entries(r.maintenance.rows).map(([k, v]) => <div key={k}><dt>{label(k)}</dt><dd>{v}</dd></div>)}
        </dl>
        <Src r={r} ids={r.maintenance.src} />
      </Fold>
      <Fold title="Who made it" preview={brief(r.peopleLine)} level={4}>
        <ul className="fa-orgs">{r.orgs.map((o, i) => <li key={i}>{o}</li>)}</ul>
        <p className="fa-note">Named researchers and students are held back from the public site until each person has been agreed. They are on the private build.</p>
      </Fold>
      {r.limits.length > 0 && (
        <Fold title="What it does not cover" preview={brief(r.limits[0])} level={4}>
          <ul>{r.limits.map((l, i) => <li key={i}>{l}</li>)}</ul>
        </Fold>
      )}
      <Fold title="Sources and how we read them" preview={`${r.sources.length} sources`} level={4}>
        <ul className="fa-srclist">{r.sources.map((s) => <li key={s.id}><b>[{s.id}]</b> <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> <i>read: {s.readMethod}</i></li>)}</ul>
        {r.notRead.length > 0 && <><p className="fa-note"><b>Not read:</b></p><ul className="fa-srclist">{r.notRead.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
      </Fold>
    </article>
  );
}

function FieldBody({ f }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(() => reduced() || calmOn());
  const hold = useRef(false);
  const n = f.resources.length;
  useEffect(() => { setI(0); }, [f.id]);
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
      {f.snap && (new URLSearchParams(window.location.search).has("draft")
        ? <Snapshot s={f.snap} />
        : <p className="fa-held">A snapshot of what this field knows and does not know is written, and waits until its papers are read in full.</p>)}
      {!f.snap && <p className="fa-cover"><b>How complete is this?</b> {f.coverage}</p>}
    </section>
  );
}

const brief = (t) => { const w = String(t || "").split(/\s+/); return w.length > 14 ? w.slice(0, 13).join(" ") + "…" : t; };
export default function FieldAtlas() {
  const [fid, setFid] = useState(DATA.fields[0].id);
  const f = DATA.fields.find((x) => x.id === fid);
  useEffect(() => { const p = document.title; document.title = "Field Atlas · Relish"; return () => { document.title = p; }; }, []);
  return (
    <div className="fa-page rl-page">
      <TopBar here="/fields" />
      <PageHead icon="map" kicker="Field Atlas" title="Who built the knowledge of nutrition"
        lede="Every field of nutrition science, the resources that hold it, and the people and questions behind them." >
        <p className="fa-date">Last updated {DATA.updated}. Work in progress: fields marked not built yet are honest placeholders.</p>
      </PageHead>
      <main className="fa-main">
        <div className="fa-fields" role="tablist" aria-label="Fields of nutrition science">
          {DATA.fields.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === fid} onClick={() => setFid(x.id)}>
              {x.name}<small>{x.resources.length ? `${x.resources.length} resources` : "not built yet"}</small>
            </button>
          ))}
        </div>
        <FieldBody f={f} />
      </main>
    </div>
  );
}
