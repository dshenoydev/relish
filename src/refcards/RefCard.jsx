// A reference card (docs/card-depth-schema.md): the base line with tappable phrases, a carousel that rotates on its
// own, and layers that open downward inside the card with no depth limit (phrase -> pathway -> experiments, caveats).
// Drawn in three places: the pop-up at the word (parts "base" and "carousel"), /nutrients/<id>, and /deep/<id>.
// Motion: everything here asks useReducedMotion(), which "Keep things still" and the "I'm overstimulated" levels
// also answer (src/ui/still.js), so the carousel never moves by itself for those readers.
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from "react";
import Icon from "../ui/Icon.jsx";
import { glossify } from "../glossary/glossify.jsx";
import { useReducedMotion } from "../plate/build/hooks.js";
import { loadCard } from "./index.js";
import Figure from "./figures.jsx";
import "./refcards.css";
import "../nutrients/deep/deep.css"; // the 3D viewer's own base styles (.dc-viewer, .dc-vbar); normally loaded only by the nutrient page
import SourceButton from "../sources/SourceButton.jsx";
import Pct from "../sources/Pct.jsx";
import { PCT_RE } from "../nutrients/Pcts.jsx";
import { checked } from "../sources/checked.js";

// Each percentage in a card opens what it rests on: "verified" only when its numbers are in a passage the line cites
const numbers = (s) => (s.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => x.replace(/,/g, ""));
function withPcts(text, src, sources, words, key, line) {
  const found = [...text.matchAll(PCT_RE)];
  if (!found.length) return words(text, key);
  const cited = (src || []).map((r) => { const [sid, k] = r.split(":"); const s = sources[sid]; return s && { s, q: s.quotes?.[+k] }; }).filter(Boolean);
  const out = []; let at = 0;
  found.forEach((m, j) => {
    const want = numbers(m[0]), hit = cited.find((c) => c.q && want.every((n) => numbers(c.q).includes(n))), c = hit || cited[0];
    const whole = line.split(/(?<=[.!?])\s+/).find((x) => x.includes(m[0])) || text;
    const rec = c ? { id: `rc-${key}-${m.index}-${m[0]}`, fig: m[0], status: hit ? "verified" : "unverified", url: c.s.url, title: c.s.title, read: c.s.read, means: whole, quote: hit?.q } : { fig: m[0] };
    out.push(<span key={`t${j}`}>{words(text.slice(at, m.index), `${key}-${j}`)}</span>, <Pct key={`p${j}`} rec={checked(line, m[0]) || rec} rest={whole}>{m[0]}</Pct>);
    at = m.index + m[0].length;
  });
  out.push(<span key="end">{words(text.slice(at), `${key}-end`)}</span>);
  return out;
}

const Viewer = lazy(() => import("../nutrients/deep/Viewer.jsx"));
const Ctx = createContext(null);
const Path = createContext([]); // ids of the layers this text sits inside, outermost first

export const KIND_LABEL = {
  explain: "In plain words", pathway: "The pathway", evidence: "How we know", short: "When there isn't enough",
  kitchen: "In the kitchen", foods: "Where it's found", word: "The word", puzzle: "Still open",
};
const SPLIT = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
export const strip = (t) => String(t || "").replace(SPLIT, "$1");

export function useCard(id) {
  const [card, setCard] = useState(null);
  useEffect(() => { let on = true; setCard(null); if (id) loadCard(id).then((c) => { if (on) setCard(c); }); return () => { on = false; }; }, [id]);
  return card;
}

/* ---------- citations: a small number that opens the quoted sentence ---------- */
function Cites({ src }) {
  const { card, order } = useContext(Ctx);
  const [open, setOpen] = useState(null);
  if (!src?.length) return null;
  const by = new Map();
  for (const r of src) { const [sid, k] = r.split(":"); if (!card.sources[sid]) continue; (by.get(sid) || by.set(sid, []).get(sid)).push(+k); }
  return (
    <span className="rc-cites">
      {[...by.keys()].map((sid) => (
        <SourceButton key={sid} className="rc-cite" src={card.sources[sid]} label={`Source ${order.get(sid)}: ${card.sources[sid].title}. Opens here.`} quotes={[...new Set(by.get(sid))].filter((k) => card.sources[sid].quotes?.[k]).map((k) => card.sources[sid].quotes[k])}>{order.get(sid)}</SourceButton>
      ))}
      {open && (() => { const s = card.sources[open]; return (
        <span className="rc-quote" role="note">
          <b>{s.authors ? `${s.authors.split(",")[0]}${s.authors.includes(",") ? " and others" : ""}, ` : ""}{s.year}.</b> {s.title}. <i>{s.venue}</i>
          {[...new Set(by.get(open))].filter((k) => s.quotes?.[k]).map((k) => <q key={k}>{s.quotes[k]}</q>)}
          <small>{s.read === "DATABASE" ? "Database record, opened" : "Read in full"} · <a href={s.url} target="_blank" rel="noopener noreferrer">open the source<span className="rc-vh"> (new tab)</span></a></small>
        </span>
      ); })()}
    </span>
  );
}

/* ---------- text with tappable phrases; the layer opens right under its paragraph ---------- */
function Rich({ t, src, as: As = "p", className, lead }) {
  const { card, uid, flash, opened } = useContext(Ctx);
  const path = useContext(Path);
  const [open, setOpen] = useState(null);
  const parts = []; let last = 0, m; SPLIT.lastIndex = 0;
  const text = String(t || "");
  while ((m = SPLIT.exec(text))) { if (m.index > last) parts.push(text.slice(last, m.index)); parts.push({ words: m[1], id: m[2] }); last = m.index + m[0].length; }
  if (last < text.length) parts.push(text.slice(last));
  const seen = useRef(new Map()).current;
  const tap = (id) => {
    if (!card.layers[id]) return;
    if (path.includes(id)) { flash(id); return; }
    setOpen(open === id ? null : id); if (open !== id) opened(id);
  };
  return (
    <>
      <As className={className}>
        {lead}
        {parts.map((p, i) => typeof p === "string"
          ? <span key={i}>{withPcts(p, src, card.sources, (s, k) => glossify(s, { seen, key: "rc" + k, budget: { left: 4 } }), i, text.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, "$1"))}</span>
          : card.layers[p.id]
            ? <button key={i} type="button" className="rc-ph" aria-expanded={open === p.id} aria-controls={open === p.id ? `${uid}-${[...path, p.id].join("-")}` : undefined} onClick={() => tap(p.id)}>{p.words}<Icon name="chevron" size={12} /></button>
            : <span key={i}>{p.words}</span>)}
        <Cites src={src} />
      </As>
      {open && <Layer id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
const Para = ({ p, className }) => <Rich t={p.t} src={p.src} className={className} lead={p.ours ? <span className="rc-ours">Our reading: </span> : null} />;

/* ---------- media ---------- */
function Bars({ m }) {
  const max = Math.max(...m.rows.map((r) => r.value || 0), 0);
  return (
    <figure className="rc-bars">
      <ul>{m.rows.map((r) => (
        <li key={r.label}><span className="rc-bar-head"><span>{r.label}</span><b>{r.text}</b></span>
          {max > 0 && <span className="rc-bar-track" aria-hidden="true"><span style={{ width: `${Math.max(2, ((r.value || 0) / max) * 100)}%` }} /></span>}</li>
      ))}</ul>
      <figcaption>{m.note}<Cites src={m.src} /></figcaption>
    </figure>
  );
}
function Media({ m, compact, active = true }) {
  const [show3d, setShow3d] = useState(!compact);
  if (!m) return null;
  if (m.type === "image") return (
    <figure className="rc-img">
      <img src={m.src} alt={m.alt || ""} width={m.w} height={m.h} loading="lazy" decoding="async" />
      <figcaption><a href={m.page} target="_blank" rel="noopener noreferrer">{m.credit}</a> · {m.licence}</figcaption>
    </figure>
  );
  if (m.type === "bars") return <Bars m={m} />;
  if (m.type === "figure") return <Figure name={m.name} />;
  if (m.type === "viewer") return (
    <div className="rc-viewer">
      {show3d && active
        ? <Suspense fallback={<div className="dc-viewer"><p className="dc-vmsg">Loading…</p></div>}><Viewer view={{ file: m.file, format: m.format, style: m.style || "ball-and-stick" }} label={m.label} /></Suspense>
        : <button type="button" className="rc-3d" onClick={() => setShow3d(true)}><Icon name="spark" size={16} /> Show it in 3D</button>}
      <p className="rc-credit">{m.label} · <a href={m.url} target="_blank" rel="noopener noreferrer">{m.credit}</a> · {m.licence}</p>
    </div>
  );
  return null;
}

/* ---------- one layer ---------- */
function Layer({ id, onClose }) {
  const { card, uid } = useContext(Ctx);
  const path = useContext(Path);
  const L = card.layers[id], here = [...path, id];
  const box = useRef(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView?.({ block: "nearest", behavior: "auto" }); }, []);
  return (
    <Path.Provider value={here}>
      <section ref={box} tabIndex={-1} id={`${uid}-${here.join("-")}`} data-layer={id} className={`rc-layer rc-k-${L.kind}`} style={{ "--d": Math.min(path.length, 4) }} aria-label={L.title}>
        <header className="rc-layer-head">
          <p className="rc-kind">{KIND_LABEL[L.kind] || L.kind}<span className="rc-depth"> · level {here.length}</span></p>
          <button type="button" className="rc-x" aria-label={`Close: ${L.title}`} onClick={onClose}><Icon name="close" size={16} /></button>
        </header>
        <h4 className="rc-title">{L.title}</h4>
        <Media m={L.media} />
        {L.body?.map((p, i) => <Para key={i} p={p} />)}
        {L.steps?.length > 0 && <ol className="rc-steps">{L.steps.map((s) => <li key={s.n}><Rich as="div" t={s.t} src={s.src} />{s.where && <small className="rc-where">{s.where}</small>}</li>)}</ol>}
        {L.experiments?.map((x, i) => (
          <article key={i} className="rc-exp">
            <p className="rc-exp-who">{x.who}{x.year ? `, ${x.year}` : ""}</p>
            <dl>
              <div><dt>Studied</dt><dd>{x.system}</dd></div>
              <div><dt>What they did</dt><dd><Rich as="span" t={x.did} /></dd></div>
              <div><dt>What they found</dt><dd><Rich as="span" t={x.found} src={x.src} /></dd></div>
            </dl>
            <div className="rc-cav"><p className="rc-cav-h">Be careful with this</p>{x.caveats.map((c, k) => <Para key={k} p={c} />)}</div>
          </article>
        ))}
        {L.examples?.length > 0 && <ul className="rc-examples">{L.examples.map((x, i) => (
          <li key={i}><b>{x.who}</b><Rich as="div" t={x.why} /><Rich as="div" className="rc-what" t={x.what} src={x.src} /></li>
        ))}</ul>}
        {L.caveats?.length > 0 && <div className="rc-cav"><p className="rc-cav-h">Be careful with this</p>{L.caveats.map((c, k) => <Para key={k} p={c} />)}</div>}
        {L.gaps?.length > 0 && <p className="rc-gaps"><b>Not found:</b> {L.gaps.join(" · ")}</p>}
      </section>
    </Path.Provider>
  );
}

/* ---------- the carousel ---------- */
const TURN_MS = 7000;
function Carousel({ compact }) {
  const { card, layerOpen } = useContext(Ctx);
  const slides = card.carousel, n = slides.length;
  const reduce = useReducedMotion();
  const [i, setI] = useState(0), [held, setHeld] = useState(false), [stopped, setStopped] = useState(false), [seen, setSeen] = useState(false), [open, setOpen] = useState(null);
  const box = useRef(null), touch = useRef(null);
  const go = useCallback((k) => { setI((k + n) % n); setOpen(null); }, [n]);
  const turning = !reduce && !held && !stopped && seen && !open && !layerOpen && n > 1;
  useEffect(() => { if (!turning) return undefined; const t = setTimeout(() => setI((x) => (x + 1) % n), TURN_MS); return () => clearTimeout(t); }, [turning, i, n]);
  useEffect(() => {
    const el = box.current; if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 }); io.observe(el); return () => io.disconnect();
  }, []);
  const s = slides[i];
  const key = (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } };
  return (
    <section ref={box} className={`rc-car${turning ? " is-turning" : ""}`} aria-roledescription="carousel" aria-label={`${card.term}, card by card`}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
      onKeyDown={key}
      onTouchStart={(e) => { setHeld(true); touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); touch.current = null; if (Math.abs(d) > 44) { go(i + (d < 0 ? 1 : -1)); setStopped(true); } setHeld(false); }}>
      <div className="rc-slide" key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${s.title}`} aria-live={turning ? "off" : "polite"}>
        <Media m={s.media} compact={compact} />
        <p className="rc-slide-title">{s.title}</p>
        <Rich t={s.line.t} src={s.line.src} className="rc-slide-line" />
        {s.layer && card.layers[s.layer] && (
          <button type="button" className="rc-deeper" aria-expanded={open === s.layer} onClick={() => setOpen(open === s.layer ? null : s.layer)}>
            {open === s.layer ? "Close" : "Go deeper"} <Icon name="chevron" size={14} />
          </button>
        )}
      </div>
      <div className="rc-ctl">
        <button type="button" className="rc-arrow" aria-label="Previous card" onClick={() => { go(i - 1); setStopped(true); }}><Icon name="chevron" size={18} /></button>
        <div className="rc-dots">{slides.map((x, k) => <button key={x.id} type="button" aria-label={`Card ${k + 1}: ${x.title}`} aria-current={k === i ? "true" : undefined} onClick={() => { go(k); setStopped(true); }} />)}</div>
        <button type="button" className="rc-arrow is-next" aria-label="Next card" onClick={() => { go(i + 1); setStopped(true); }}><Icon name="chevron" size={18} /></button>
        {!reduce && n > 1 && <button type="button" className="rc-pause" aria-pressed={stopped} onClick={() => setStopped(!stopped)}>{stopped ? "Play" : "Pause"}</button>}
      </div>
      {turning && <span className="rc-timer" key={`t${i}`} aria-hidden="true" />}
      {open && <Layer key={open} id={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* ---------- the card ---------- */
let seq = 0;
/** part: "all" | "base" (the definition line with tappable phrases) | "carousel". `compact` = inside the pop-up. */
export default function RefCard({ card, part = "all", compact = false }) {
  const [uid] = useState(() => `rc${++seq}`);
  const root = useRef(null);
  const [layerOpen, setLayerOpen] = useState(0);
  const order = useRef(null);
  if (!order.current || order.current.card !== card) order.current = { card, map: new Map(Object.keys(card.sources).map((k, i) => [k, i + 1])) };
  const flash = useCallback((id) => {
    const el = root.current?.querySelector(`[data-layer="${id}"]`); if (!el) return;
    el.scrollIntoView({ block: "nearest" }); el.classList.remove("is-flash"); void el.offsetWidth; el.classList.add("is-flash"); el.focus({ preventScroll: true });
  }, []);
  const opened = useCallback(() => setLayerOpen((x) => x + 1), []);
  const ctx = { card, uid, order: order.current.map, flash, opened, layerOpen: layerOpen > 0 };
  return (
    <Ctx.Provider value={ctx}>
      <div ref={root} className={`rc${compact ? " is-compact" : ""}`} data-rc={card.id}>
        {part !== "carousel" && <Rich t={card.base.text} className="rc-base" />}
        {part !== "base" && <Carousel compact={compact} />}
      </div>
    </Ctx.Provider>
  );
}

/** Every layer of a card as a list of doors (the /deep page): nothing is reachable only through a chain of taps. */
export function LayerIndex({ card }) {
  const [uid] = useState(() => `rx${++seq}`);
  const root = useRef(null);
  const order = new Map(Object.keys(card.sources).map((k, i) => [k, i + 1]));
  const [open, setOpen] = useState(null);
  const flash = () => {};
  const groups = Object.keys(KIND_LABEL).map((k) => [k, Object.values(card.layers).filter((l) => l.kind === k)]).filter(([, v]) => v.length);
  return (
    <Ctx.Provider value={{ card, uid, order, flash, opened: () => {}, layerOpen: true }}>
      <div ref={root} className="rc rc-index">
        {groups.map(([k, ls]) => (
          <div key={k} className="rc-group"><h3>{KIND_LABEL[k]} <small>{ls.length}</small></h3>
            <ul>{ls.map((l) => (
              <li key={l.id}><button type="button" className="rc-door" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)}>{l.title}<Icon name="chevron" size={14} /></button>
                {open === l.id && <Layer id={l.id} onClose={() => setOpen(null)} />}</li>
            ))}</ul>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
