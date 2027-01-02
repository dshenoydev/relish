// Mounted once in App (lazily): starts the word engine (engine.js) after first paint and draws the word cards.
// A card opens AT THE WORD: under it, or above when there is no room, kept inside the screen, phones included. Cards
// nest: a word inside a card opens another at that word and the first stays. Tap away or Esc closes; hover peeks.
// Words come from public/terms/index.json (after first paint), a card's text from public/terms/cards/<id>.json (on tap).
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import quiet from "./quiet.json";
import { buildMatcher } from "./match.js";
import { loadIndex, loadCard, labelOf, oldIdsOf } from "./store.js";
import { startEngine } from "./engine.js";
import { subscribe, get, openTerm, closeFrom, closeAll, depthOf } from "./stack.js";
import Term from "./Term.jsx";
import Figure from "./figures.jsx";
import { ZoomPic } from "./ZoomPic.jsx";
import { add as addInsight } from "../insights/store.js";
import { cardForTerm, loadCard as loadRef } from "../refcards/index.js";
import SourceButton from "../sources/SourceButton.jsx";
import "./glossary.css";

// reference cards (docs/card-depth-schema.md) and the molecule viewer: loaded only for a card that has one
const RefCard = lazy(() => import("../refcards/RefCard.jsx"));
const Structure = lazy(() => import("./structure/StructureView.jsx"));

const KINDS = { nutrient: ["Nutrient", "leaf"], body: ["Body", "heart"], food: ["Food", "bowl"], evidence: ["Evidence", "search"], habit: ["Habit", "clock"], culture: ["Culture", "globe"] };
const kindOf = (k) => KINDS[k] || [k ? k.charAt(0).toUpperCase() + k.slice(1) : "Word", "book"];
const NONE = [];
const canHover = () => window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
// terms with a layered page of their own (src/deepterms)
const DEEP = { "s-niacin": "niacin", "nad-carrier": "nad", "electron-transport-chain": "chain", "s-electron": "nad", "s-coenzyme": "niacin", "s-mitochondria": "chain", "s-pellagra": "pellagra" };

// how many lines the reader wants under words: all (first dotted, repeats fainter), first (repeats bare), none.
// It changes lines only: every word still opens its card.
const LINES_KEY = "relish.glLines";
try { const v = localStorage.getItem(LINES_KEY); if (v) document.documentElement.dataset.glLines = v; } catch { /* private window */ }

/** Is the text around the word light (so the page is dark)? */
function onDark(el) {
  if (!(el instanceof Element)) return false;
  const m = getComputedStyle(el).color.match(/[\d.]+/g);
  if (!m) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
}

/** card text: [[id|words]] marks become openers; every other known word is marked by the engine */
const rich = (s) => String(s).split(/(\[\[[^\]]+\]\])/).map((part, i) => {
  const m = part.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
  return m ? <Term key={i} id={m[1]}>{m[2] || labelOf(m[1])}</Term> : part;
});

const uids = new WeakMap();
let count = 0;
const uidOf = (el) => { if (!uids.has(el)) uids.set(el, `t${++count}`); return uids.get(el); };

export default function TermHost() {
  const s = useSyncExternalStore(subscribe, get, () => NONE);
  const { pathname } = useLocation();
  useEffect(() => { closeAll(); }, [pathname]);

  useEffect(() => {
    let stop = null, gone = false, timer = 0;
    // test switch for the text-compare gate (scripts/glossary/compare-engine.mjs): a page that sets this before load
    // runs with the word engine off, so the same page can be compared with and without it
    if (window.__RELISH_GLOSS_OFF) return undefined;
    const start = () => loadIndex().then((entries) => {
      if (gone) return;
      stop = startEngine(buildMatcher(entries, quiet), (id, el) => {
        const i = get().findIndex((x) => x.anchor === el);
        if (i >= 0 && get()[i].pinned) closeFrom(i); else openTerm(uidOf(el), id, el, depthOf(el));
      });
    });
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
    const t = setTimeout(() => idle(start, { timeout: 1500 }), 0);
    // a mouse resting on a word peeks at its card; a click pins it
    const word = (ev) => ev.target?.closest?.(".gl-term[data-term]");
    const over = (ev) => {
      const o = word(ev); if (!o || !canHover()) return;
      clearTimeout(timer);
      timer = setTimeout(() => { const d = depthOf(o); if (o.isConnected && !get()[d]?.pinned) openTerm(uidOf(o), o.getAttribute("data-term"), o, d, false); }, 250);
    };
    const out = (ev) => {
      const o = word(ev); if (!o) return;
      clearTimeout(timer);
      timer = setTimeout(() => { const i = get().findIndex((x) => x.anchor === o); if (i >= 0 && !get()[i].pinned) closeFrom(i); }, 260);
    };
    document.addEventListener("mouseover", over); document.addEventListener("mouseout", out);
    return () => { gone = true; clearTimeout(t); clearTimeout(timer); stop?.(); document.removeEventListener("mouseover", over); document.removeEventListener("mouseout", out); };
  }, []);

  useEffect(() => {
    if (!s.length) return undefined;
    const key = (ev) => { if (document.querySelector(".lb-back")) return; if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeFrom(get().length - 1, true); } };
    const down = (ev) => {
      if (document.querySelector(".lb-back") || ev.target.closest?.(".lb-back")) return;
      if (ev.target.closest?.(".gl-term")) return;
      const card = ev.target.closest?.(".gl-pop");
      closeFrom(card ? +card.dataset.depth + 1 : 0);
    };
    document.addEventListener("keydown", key, true); document.addEventListener("pointerdown", down, true);
    return () => { document.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", down, true); };
  }, [s.length]);

  if (!s.length) return null;
  return createPortal(s.map((x, i) => <Card key={x.uid + i} {...x} depth={i} top={i === s.length - 1} />), document.body);
}

function Card({ uid, id, anchor, pinned, depth, top }) {
  const popId = `gl-pop-${uid}`;
  const box = useRef(null), side = useRef(null);
  const [card, setCard] = useState(undefined);
  const [dark] = useState(() => onDark(anchor));
  const [pos, setPos] = useState(null);
  const close = useCallback(() => closeFrom(depth, true), [depth]);
  const rcId = oldIdsOf(card?.id || id).map(cardForTerm).find(Boolean), [rc, setRc] = useState(null);
  // a new word in the same card must not keep the previous word's card on screen while its own loads (or after it fails)
  useEffect(() => { let on = true; setCard(undefined); loadCard(id).then((c) => { if (on) setCard(c); }); return () => { on = false; }; }, [id]);
  useEffect(() => { let on = true; if (rcId) loadRef(rcId).then((c) => { if (on) setRc(c); }); return () => { on = false; }; }, [rcId]);
  // the insight basket: a card that stays open for about 3 seconds counts as read (opening alone does not)
  useEffect(() => {
    if (!card) return undefined;
    const t = setTimeout(() => addInsight({ id: `term:${card.id}`, kind: "term", ref: card.id, title: card.term }), 3000);
    return () => clearTimeout(t);
  }, [card]);

  useLayoutEffect(() => {
    let raf = 0;
    const place = () => {
      const el = box.current; if (!el || !anchor.isConnected) return;
      const a = anchor.getBoundingClientRect();
      const w = el.offsetWidth, h = el.scrollHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const under = vh - a.bottom - 14, over = a.top - 14; if (side.current === null) side.current = h <= under || under >= over; const below = side.current; // the side is chosen once, so a card that grows does not jump
      const height = Math.min(h, vh * .78, Math.max(140, below ? under : over));
      const left = Math.min(Math.max(8, a.left + a.width / 2 - w / 2), vw - w - 8);
      setPos({ left, top: Math.max(8, Math.min(below ? a.bottom + 8 : a.top - 8 - height, vh - height - 8)), maxHeight: height + 2 });
    };
    place();
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", again, { passive: true, capture: true }); window.addEventListener("resize", again);
    const mo = typeof MutationObserver !== "undefined" && box.current ? new MutationObserver(again) : null; mo?.observe(box.current, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] }); // text arrived, a layer opened
    return () => { cancelAnimationFrame(raf); mo?.disconnect(); window.removeEventListener("scroll", again, { capture: true }); window.removeEventListener("resize", again); };
  }, [anchor, id]);
  useEffect(() => { if (pinned && top && pos) box.current?.focus({ preventScroll: true }); }, [pinned, !!pos]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = card?.term || labelOf(id);
  const [label, icon] = kindOf(card?.kind);
  return (
    <div ref={box} id={popId} role="dialog" aria-label={name} tabIndex={-1} data-depth={depth} data-self={card?.id || id}
      className={`gl-pop${dark ? " is-dark" : ""}${pinned ? " is-pinned" : ""}${rc ? " has-rc" : ""}`} style={pos ? { ...pos, zIndex: 1000 + depth } : { left: 8, top: 0, visibility: "hidden" }}>
      <div className="gl-pop-head">
        <span className="gl-chip"><Icon name={icon} size={14} /> {label}</span>
        <button type="button" className="gl-close" aria-label="Close" onClick={close}><Icon name="close" size={18} /></button>
      </div>
      <p className="gl-pop-term">{name}{card?.say && <span className="gl-say"> · say “{card.say}”</span>}</p>
      {card === undefined && <p className="gl-pop-short" aria-busy="true">Loading…</p>}
      {card === null && <p className="gl-pop-short">This card could not be loaded. Check the connection and tap the word again.</p>}
      {card && <Body card={card} rc={rc} rcId={rcId} name={name} />}
    </div>
  );
}

const Fold = ({ title, children, cls = "", open = false }) => <details className={`gl-fold ${cls}`.trim()} open={open || undefined}><summary data-no-gloss>{title}</summary>{children}</details>;
// a real, sourced instance of the word (a food's measured amount, a named study, a dataset row); its source opens in place
function Example({ ex }) {
  const src = ex.source || {};
  return (
    <aside className="gl-example" aria-label="A real example">
      <p className="gl-example-k" data-no-gloss><Icon name="source" size={13} /> A real example</p>
      <p className="gl-example-t">{rich(ex.text)}</p>
      {(src.href || src.url) && <p className="gl-example-s" data-no-gloss><SourceButton className="gl-pop-src" src={srcOf(src)} rest={ex.text} quotes={src.quote ? [{ quote: src.quote }] : undefined}>{src.label || src.href}</SourceButton>{src.read && <small> read: {src.read}</small>}</p>}
    </aside>
  );
}
const srcOf = (s) => ({ url: s.href || s.url, title: s.label || s.title || s.href || s.url, read: s.read });

function Body({ card, rc, rcId, name }) {
  const id = card.id;
  const links = (card.links || []).map((l) => ({ label: l.label || l.title || l.href, href: l.href || l.url })).filter((l) => l.href);
  const internal = links.filter((l) => l.href.startsWith("/"));
  const sources = card.sources || [];
  const srcUrls = new Set(sources.map((x) => x.href));
  const external = links.filter((l) => !l.href.startsWith("/") && !srcUrls.has(l.href)).slice(0, 1);
  const open = [].concat(card.unresolved || []).filter((u) => typeof u === "string" && u.trim().split(/\s+/).length > 3);
  const see = (card.terms || []).filter((t) => t !== id);
  const p = card.picture;
  const deep = DEEP[oldIdsOf(id).find((x) => DEEP[x])];
  const layers = card.depth?.layers || [];
  return (
    <>
      {rc ? <Suspense fallback={<p className="gl-pop-short">{card.short}</p>}><RefCard card={rc} part="base" compact /></Suspense> : card.short && <p className="gl-pop-short">{rich(card.short)}</p>}
      {card.figure && <Figure name={card.figure} />}
      {card.how && <p className="gl-pop-short gl-how">{rich(card.how)}</p>}
      {card.connotation && <p className="gl-pop-imp"><b>Key idea:</b> {rich(card.connotation)}</p>}
      {p && (p.kind === "image" || !p.kind) && !/\.sdf$/i.test(p.src || "") && <ZoomPic src={p.src} alt={p.alt || name} credit={p.credit} creditUrl={p.page} width="96" height="72" />}
      {p && p.kind && p.kind !== "image" && <Media m={p} name={name} folded />}
      {card.why && <Fold title="Why does it matter?" cls="gl-why" open><p>{rich(card.why)}</p></Fold>}
      {card.example?.text && <Example ex={card.example} />}
      {card.not && <Fold title="What is it not?" cls="gl-not"><p>{rich(card.not)}</p></Fold>}
      {card.elsewhere && <Fold title="Where else will you meet it?"><p>{rich(card.elsewhere)}</p></Fold>}
      {layers.length > 0 && (
        <Fold title={`How does it work, down to the molecule? (${layers.length} layers)`} cls="gl-deep">
          {layers.map((l) => (
            <section key={l.id} className="gl-layer">
              <h4>{l.title}</h4>
              {l.skim && <p className="gl-skim">{rich(l.skim)}</p>}
              <Fold title="Show the detail">
                {[].concat(l.body || []).map((x, i) => <p key={i}>{rich(x)}</p>)}
                {(l.media || []).map((m, i) => <Media key={i} m={m} name={name} />)}
                {l.refs?.length > 0 && <p className="gl-refs" data-no-gloss>Rests on: {l.refs.filter((r) => sources[r]).map((r) => <SourceButton key={r} n={r + 1} src={srcOf(sources[r])} rest={l.skim || card.short} quotes={sources[r].quote ? [{ quote: sources[r].quote }] : undefined} />)}</p>}
              </Fold>
            </section>
          ))}
          {card.depth.numbers?.length > 0 && (
            <Fold title={`What are the numbers? (${card.depth.numbers.length})`}>
              <table className="gl-nums"><tbody>{card.depth.numbers.map((n, i) => (
                <tr key={i}><th scope="row">{n.what}</th><td><b>{String(n.value)}{n.unit ? ` ${n.unit}` : ""}</b>{n.conditions && <small> {n.conditions}</small>} {sources[n.ref] && <span data-no-gloss><SourceButton n={n.ref + 1} src={srcOf(sources[n.ref])} rest={n.what} quotes={n.quote ? [{ quote: n.quote }] : undefined} /></span>}</td></tr>
              ))}</tbody></table>
            </Fold>
          )}
          {card.depth.notKnown?.length > 0 && <Fold title="What can nobody explain yet?">{card.depth.notKnown.map((n, i) => <p key={i}>{rich(n.text || String(n))}</p>)}</Fold>}
        </Fold>
      )}
      {rc && <Suspense fallback={null}><RefCard card={rc} part="carousel" compact /><Link className="gl-pop-full" to={`/deep/${rcId}`} onClick={closeAll}>Open the whole card <Icon name="arrow" size={14} /></Link></Suspense>}
      {deep && <p><Link className="gl-pop-deep" to={`/deep/niacin#${deep}`} onClick={closeAll}>Go deeper <Icon name="arrow" size={14} /></Link></p>}
      {see.length > 0 && (see.length <= 6
        ? <div className="gl-part"><b>See also:</b> {see.map((t) => <Term key={t} id={t} chip>{labelOf(t)}</Term>)}</div>
        : <Fold title={`See also (${see.length})`}>{see.map((t) => <Term key={t} id={t} chip>{labelOf(t)}</Term>)}</Fold>)}
      {open.length > 0 && <Fold title="What is not settled yet?"><p>{open.join(" ")}</p></Fold>}
      {sources.length > 0 && (
        <Fold title={`Sources (${sources.length})`} cls="gl-sources">
          <ul data-no-gloss>{sources.map((x, i) => (
            <li key={i}><SourceButton className="gl-pop-src" src={srcOf(x)} rest={card.short} quotes={x.quote ? [{ quote: x.quote }] : undefined}><Icon name="source" size={14} /> {x.label || x.href}</SourceButton>{x.read && <small> read: {x.read}</small>}</li>
          ))}</ul>
        </Fold>
      )}
      {(internal.length > 0 || external.length > 0) && (
        <ul className="gl-pop-links" data-no-gloss>
          {internal.slice(0, 3).map((l) => <li key={l.href}><Link to={l.href} onClick={closeAll}><Icon name={l.href.startsWith("/atlas") ? "map" : "book"} size={14} /> {l.label}</Link></li>)}
          {external.map((l) => <li key={l.href}><SourceButton className="gl-pop-src" src={{ url: l.href, title: l.label }} rest={card.short}><Icon name="source" size={14} /> {l.label}</SourceButton></li>)}
        </ul>
      )}
      <div className="gl-foot" data-no-gloss>
        {card.listed && <Link className="gl-pop-all" to={`/glossary#g-${oldIdsOf(id).slice(-1)[0]}`} onClick={closeAll}>All words, decoded <Icon name="arrow" size={14} /></Link>}
        <Lines />
      </div>
    </>
  );
}

/** A picture, a molecule to turn, or a small interactive, with its caption and credit. Heavy ones wait for a tap. */
function Media({ m, name, folded }) {
  const src = m.src || "", alt = m.alt || name;
  const heavy = (m.kind === "structure" && /\.sdf$/i.test(src)) || m.kind === "interactive" || /\.html$/i.test(src);
  const [show, setShow] = useState(!heavy);
  const parts = (m.parts || []).filter((x) => x.card);
  const by = [m.credit, m.licence].filter(Boolean).join(" · ");
  let body = null;
  if (m.kind === "structure" && /\.sdf$/i.test(src)) {
    body = show
      ? <Suspense fallback={<p>Loading the model…</p>}><Structure src={src} alt={alt} parts={m.parts || []} onPart={(x) => { const to = typeof x === "string" ? x : x?.card; const el = document.querySelector(`.gl-pop [data-term="${to}"]`); if (to && el) openTerm(uidOf(el), to, el, depthOf(el)); }} /></Suspense>
      : <button type="button" className="gl-show" onClick={() => setShow(true)}><Icon name="search" size={14} /> Show the molecule</button>;
  } else if (m.kind === "interactive" || /\.html$/i.test(src)) {
    body = show
      ? <iframe src={src} title={alt} loading="lazy" sandbox="allow-scripts" style={{ height: Math.min(m.height || 420, 620) }} />
      : <button type="button" className="gl-show" onClick={() => setShow(true)}><Icon name="search" size={14} /> Try it: {m.caption || alt}</button>;
  } else if (/\.(png|jpe?g|svg|webp|gif)$/i.test(src) || /^https?:\/\//.test(src)) {
    body = <img src={src} alt={alt} loading="lazy" decoding="async" />;
  }
  if (!body) return null;
  return (
    <figure className={`gl-pop-fig gl-media${folded ? " is-top" : ""}`}>
      {body}
      {parts.length > 0 && <div className="gl-parts">{parts.map((x, i) => <Term key={i} id={x.card} chip>{x.label}</Term>)}</div>}
      <figcaption>
        {m.caption && <span>{m.caption} </span>}
        {m.computed && <i>Worked out by software, not measured. </i>}
        {(by || m.page) && <span data-no-gloss>{m.page ? <SourceButton className="src-link" src={{ url: m.page, title: by || "Picture source" }} rest={m.caption || alt}>{by || "Picture source"}</SourceButton> : by}</span>}
      </figcaption>
    </figure>
  );
}

const LINES = [["all", "Every mention"], ["first", "First mention"], ["none", "None"]];
function Lines() {
  const [v, setV] = useState(() => document.documentElement.dataset.glLines || "all");
  const pick = (x) => { setV(x); document.documentElement.dataset.glLines = x; try { localStorage.setItem(LINES_KEY, x); } catch { /* private window */ } };
  return (
    <details className="gl-fold gl-lines">
      <summary>Lines under words</summary>
      <div role="group" aria-label="Lines under words">{LINES.map(([k, l]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => pick(k)}>{l}</button>)}</div>
    </details>
  );
}
