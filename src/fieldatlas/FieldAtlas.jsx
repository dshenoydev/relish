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


// Resource medallion: a CSS 3D disc (rim, face, highlight) tinted by field, with a glyph per field and the resource's initials.
const HUE = { molecular: 262, anatomy: 12, digestion: 32, neuroscience: 208, absorption: 150 };
const GLYPH = {
  molecular: "M12 3l7 4v8l-7 4-7-4V7zM12 3v8m0 0l7-4m-7 4l-7-4m7 4v8",
  anatomy: "M12 3a3 3 0 110 6 3 3 0 010-6zM6 21v-6l-2-4m14 10v-6l2-4M9 21l3-9 3 9",
  digestion: "M8 3c0 5 8 3 8 8s-8 3-8 8M16 3c0 3-3 3-3 6",
  neuroscience: "M12 5c-4-3-9 1-7 5-3 2-1 7 3 6 1 3 6 3 7 0 4 1 6-4 3-6 2-4-3-8-6-5zM12 5v12",
  absorption: "M4 6h16M7 6v6a5 5 0 0010 0V6M12 17v4M9 10l3 3 3-3",
};
function Medal({ fid, name }) {
  const ini = name.replace(/^The /, "").split(/[\s-]+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  const h = HUE[fid] ?? 200;
  return (
    <span className="fa-medal" aria-hidden="true" style={{ "--mh": h }}>
      <span className="fa-medal-disc"><i className="fa-medal-rim" /><i className="fa-medal-face">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={GLYPH[fid] || GLYPH.molecular} /></svg>
        <b>{ini}</b>
      </i></span>
    </span>
  );
}

function Card({ r, active, fid }) {
  return (
    <article className={"fa-card" + (active ? " is-front" : "")} aria-hidden={!active} aria-label={r.name} data-res={r.id}>
      <header className="fa-card-head">
        <Medal fid={fid} name={r.name} />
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
            {f.resources.map((r, k) => k === i ? <Card key={r.id} r={r} fid={f.id} active /> : null)}
          </div>
        </div>
      )}
      {f.snap && (new URLSearchParams(window.location.search).has("draft")
        ? <Snapshot s={f.snap} />
        : <p className="fa-held">Field snapshot: held until its papers are read in full.</p>)}
      {!f.snap && <p className="fa-cover"><b>How complete is this?</b> {f.coverage}</p>}
    </section>
  );
}

const brief = (t) => { const w = String(t || "").split(/\s+/); return w.length > 10 ? w.slice(0, 9).join(" ") + "…" : t; };
export default function FieldAtlas() {
  const [fid, setFid] = useState(DATA.fields[0].id);
  const f = DATA.fields.find((x) => x.id === fid);
  useEffect(() => { const p = document.title; document.title = "Field Atlas · Relish"; return () => { document.title = p; }; }, []);
  return (
    <div className="fa-page rl-page">
      <TopBar here="/fields" />
      <PageHead icon="map" kicker="Field Atlas" title="Who built the knowledge of nutrition"
        lede="Every field of nutrition science, the resources that hold it, and the people and questions behind them." >
        <p className="fa-date">Last updated {DATA.updated}. Three resources per field so far: worked examples, not the whole field.</p>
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
