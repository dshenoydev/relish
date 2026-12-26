// Mounted once in App: starts the word engine (engine.js) after first paint, and draws the one word card (.gl-pop,
// with a Back trail) and the one enlarged picture for every page. Words inside a card are marked by the same engine.
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import quiet from "./quiet.json";
import { buildMatcher } from "./match.js";
import { loadIndex, loadCard, labelOf } from "./store.js";
import { startEngine } from "./engine.js";
import "./glossary.css";

// the rotatable molecule viewer, if it is in the build (picture.kind === "structure")
const found = Object.values(import.meta.glob("./structure/StructureView.jsx"))[0];
const Structure = found ? lazy(found) : null;

const KINDS = { nutrient: ["Nutrient", "leaf"], body: ["Body", "heart"], food: ["Food", "bowl"], evidence: ["Evidence", "search"], habit: ["Habit", "clock"], culture: ["Culture", "globe"] };
const kindOf = (k) => KINDS[k] || [k ? k.charAt(0).toUpperCase() + k.slice(1) : "Word", "book"];

/** Is the text around the word light (so the page is dark)? */
function onDark(el) {
  const m = el && getComputedStyle(el).color.match(/[\d.]+/g);
  if (!m) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
}

/** An opener drawn by a card itself (chips, [[id|label]] marks, picture parts). */
const Word = ({ id, children, chip }) => (
  <gl-t class={chip ? "gl-term gl-chiplink" : "gl-term"} data-term={id} role="button" tabIndex={0}>{children || labelOf(id)}</gl-t>
);
const rich = (s) => String(s).split(/(\[\[[^\]]+\]\])/).map((part, i) => {
  const m = part.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
  return m ? <Word key={i} id={m[1]}>{m[2]}</Word> : part;
});

export default function TermHost() {
  const [stack, setStack] = useState([]); // term ids, oldest first
  const [zoom, setZoom] = useState(null);
  const anchor = useRef(null);
  const { pathname } = useLocation();
  const close = useCallback((refocus) => {
    setStack([]);
    if (refocus) anchor.current?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => { close(); setZoom(null); }, [pathname, close]);

  useEffect(() => {
    let stop = null, gone = false;
    const start = () => loadIndex().then((entries) => {
      if (gone) return;
      stop = startEngine(buildMatcher(entries, quiet), (id, el) => {
        if (el.closest(".gl-pop")) { setStack((s) => (s[s.length - 1] === id ? s : [...s, id])); return; }
        const same = anchor.current === el;
        anchor.current = el;
        setStack((s) => (same && s.length === 1 && s[0] === id ? [] : [id]));
      });
    });
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
    const t = setTimeout(() => idle(start, { timeout: 1500 }), 0);
    return () => { gone = true; clearTimeout(t); stop?.(); };
  }, []);

  // pictures: tap (or Enter) enlarges, with the credit and licence
  useEffect(() => {
    const open = (ev) => {
      const img = ev.target?.closest?.("img[data-zoom], svg[data-zoom], canvas[data-zoom]");
      if (!img || (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ")) return;
      if (img.localName !== "img") {
        // a word or control drawn inside the picture keeps its own tap
        if (ev.target !== img && ev.target.closest("a[href], button, [role=button], [tabindex]") !== img) return;
        // ...and so does a part with its own click handler, which the DOM cannot show except by its pointer cursor
        // (e.g. the activity finder's radar dots jump to the list; review fix 2026-12-25)
        for (let n = ev.target; n && n !== img; n = n.parentNode) if (n.nodeType === 1 && getComputedStyle(n).cursor === "pointer") return;
        const pic = drawn(img);
        if (!pic) return;
        ev.preventDefault(); ev.stopPropagation();
        setZoom({ from: img, ...pic, alt: img.getAttribute("aria-label") || "Picture" });
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      const fig = img.closest("figure");
      const cap = fig?.querySelector("figcaption") || img.parentElement.querySelector("[class*=credit]");
      setZoom({
        from: img, src: img.currentSrc || img.src, alt: img.alt || "Picture", caption: cap?.textContent.trim(),
        credit: img.dataset.credit, licence: img.dataset.licence, page: img.dataset.page || cap?.querySelector("a[href]")?.href,
      });
    };
    window.addEventListener("click", open, true); window.addEventListener("keydown", open, true);
    return () => { window.removeEventListener("click", open, true); window.removeEventListener("keydown", open, true); };
  }, []);
  const unzoom = useCallback(() => setZoom((z) => { z?.from.focus?.({ preventScroll: true }); return null; }), []);

  // Escape: the picture first, then one card back. Tap away: close.
  const open = stack.length > 0 || !!zoom;
  // a word tapped in the enlarged picture's caption: its card sits above the picture and closes first
  const over = stack.length > 0 && !!anchor.current?.closest?.(".gl-zoomed");
  useEffect(() => {
    if (!open) return undefined;
    const key = (ev) => {
      if (ev.key !== "Escape") return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      // the picture leaves the screen now, not a microtask later: a tap straight after Escape sees no stale view
      if (zoom && !over) flushSync(unzoom); else if (stack.length > 1) setStack((s) => s.slice(0, -1)); else close(true);
    };
    const down = (ev) => { if (!ev.target.closest?.(".gl-pop,.gl-term,.gl-zoomed")) close(); };
    window.addEventListener("keydown", key, true); document.addEventListener("pointerdown", down, true);
    return () => { window.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", down, true); };
  }, [open, zoom, over, stack.length, close, unzoom]);

  if (!open) return null;
  return createPortal(
    <>
      {stack.length > 0 && <Card stack={stack} setStack={setStack} anchor={anchor} close={close} over={over} />}
      {zoom && <Zoomed {...zoom} close={unzoom} />}
    </>,
    document.body,
  );
}

// a drawn picture, ready to show large: an svg as a copy (scaled by its viewBox), a canvas as a still of what it shows now.
// null when there is nothing to copy (a WebGL canvas, whose pixels are gone after each frame, or a tainted one).
function drawn(el) {
  if (el.localName === "canvas") {
    if (!el.width || !el.height || !el.getContext("2d")) return null; // getContext("2d") is null once a canvas draws WebGL
    try { return { src: el.toDataURL("image/png") }; } catch { return null; }
  }
  const svg = el.cloneNode(true);
  if (!svg.getAttribute("viewBox")) {
    const b = el.getBoundingClientRect(), w = parseFloat(el.getAttribute("width")) || b.width, h = parseFloat(el.getAttribute("height")) || b.height;
    if (!w || !h) return null;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  }
  // the class stays (its own fills and strokes); the size comes from .gl-zoomed-svg
  for (const a of ["width", "height", "tabindex", "data-zoom", "role", "aria-label"]) svg.removeAttribute(a);
  svg.setAttribute("aria-hidden", "true"); // the dialog carries the description
  svg.querySelectorAll("[tabindex]").forEach((n) => n.removeAttribute("tabindex"));
  // the copy gets its own ids (gradients, patterns, clip paths), and its url(#…) / href="#…" point at them, so the
  // document never holds two elements with one id and the copy does not depend on the original staying mounted
  const ids = new Map();
  for (const n of [svg, ...svg.querySelectorAll("[id]")]) if (n.id) { ids.set(n.id, `${n.id}-zoomed`); n.id = `${n.id}-zoomed`; }
  if (ids.size) {
    const url = /url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g;
    for (const n of [svg, ...svg.querySelectorAll("*")]) for (const a of n.attributes) {
      if (/(^|:)href$/.test(a.name) && a.value.startsWith("#") && ids.has(a.value.slice(1))) a.value = `#${ids.get(a.value.slice(1))}`;
      else if (a.value.includes("url(")) a.value = a.value.replace(url, (m, q, id) => (ids.has(id) ? `url(#${ids.get(id)})` : m));
    }
  }
  // keep the colours it had on the page (it no longer sits under its page's CSS), and the ground it was drawn for:
  // a drawing made for a dark panel (the activity radar) is unreadable on the default white
  const cs = getComputedStyle(el);
  svg.style.color = cs.color;
  let bg = null;
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const s = getComputedStyle(n);
    if (s.backgroundImage !== "none" || !/^(transparent|rgba\(\d+,\s*\d+,\s*\d+,\s*0\))$/.test(s.backgroundColor)) {
      bg = { backgroundColor: s.backgroundColor, backgroundImage: s.backgroundImage }; break;
    }
  }
  return { svg, bg };
}

function Zoomed({ src, svg, bg, alt, caption, credit, licence, page, close }) {
  const btn = useRef(null), box = useRef(null);
  useEffect(() => { btn.current?.focus(); }, []);
  useEffect(() => { if (svg && box.current) box.current.replaceChildren(svg); }, [svg]);
  const by = [credit, licence].filter(Boolean).join(" · ");
  return (
    <div className="gl-zoomed" role="dialog" aria-modal="true" aria-label={alt} onClick={(ev) => { if (ev.target === ev.currentTarget) close(); }}>
      <button ref={btn} type="button" className="gl-close" aria-label="Close picture" onClick={close}><Icon name="close" size={22} /></button>
      <figure>
        {svg ? <div ref={box} className="gl-zoomed-svg" style={bg || undefined} /> : <img src={src} alt={alt} />}
        <figcaption>
          {alt}
          {caption && caption !== alt && <span>{caption}</span>}
          {by && <span>{by}</span>}
          {page && <a href={page} target="_blank" rel="noopener noreferrer">Picture source ↗</a>}
        </figcaption>
      </figure>
    </div>
  );
}

function Card({ stack, setStack, anchor, close, over }) {
  const id = stack[stack.length - 1], depth = stack.length - 1;
  const [card, setCard] = useState(undefined);
  const box = useRef(null);
  const [sheet] = useState(() => window.matchMedia("(max-width: 640px), (pointer: coarse)").matches);
  const [dark] = useState(() => onDark(anchor.current));
  const [pos, setPos] = useState(null);

  useEffect(() => {
    let on = true;
    setCard(undefined);
    loadCard(id).then((c) => { if (on) setCard(c); });
    return () => { on = false; };
  }, [id]);
  useEffect(() => { box.current?.focus({ preventScroll: true }); if (box.current) box.current.scrollTop = 0; }, [id, !!pos]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (sheet) return undefined;
    let raf = 0;
    const place = () => {
      const el = box.current, at = anchor.current;
      if (!el || !at?.isConnected) return;
      const a = at.getBoundingClientRect(), w = el.offsetWidth, vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const height = Math.min(el.scrollHeight + 2, vh * 0.8);
      const left = Math.min(Math.max(8, a.left + a.width / 2 - w / 2), vw - w - 8);
      const under = a.bottom + 8 + height <= vh - 8;
      const top = under ? a.bottom + 8 : a.top - 8 - height;
      setPos({ left, top: Math.max(8, Math.min(top, vh - height - 8)) });
    };
    place();
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", again, { passive: true, capture: true }); window.addEventListener("resize", again);
    const ro = new ResizeObserver(again);
    ro.observe(box.current);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("scroll", again, { capture: true }); window.removeEventListener("resize", again); };
  }, [sheet, anchor, id, card]);

  const name = card?.term || labelOf(id);
  const style = sheet ? undefined : pos || { left: 8, top: 8 };
  return (
    <div ref={box} className={`gl-pop${sheet ? " is-sheet" : ""}${dark ? " is-dark" : ""}${over ? " is-over" : ""}`} role="dialog" aria-label={name} tabIndex={-1}
      data-self={id} data-depth={depth} style={style}>
      {depth > 0 && (
        <nav className="gl-trail" aria-label="Trail" data-no-gloss>
          <button type="button" className="gl-back" onClick={() => setStack((s) => s.slice(0, -1))}>← Back</button>
          {stack.slice(0, -1).map((x, i) => <button key={x + i} type="button" onClick={() => setStack((s) => s.slice(0, i + 1))}>{labelOf(x)}</button>)}
        </nav>
      )}
      <CardBody key={`${id}-${depth}`} id={id} card={card} name={name} close={close} push={(to) => setStack((s) => [...s, to])} />
    </div>
  );
}

const Part = ({ title, children }) => <div className="gl-part"><b>{title}</b> {children}</div>;

function CardBody({ id, card, name, close, push }) {
  const [label, icon] = kindOf(card?.kind);
  const links = (card?.links || []).map((l) => ({ label: l.label || l.title || l.href || l.url, href: l.href || l.url })).filter((l) => l.href);
  const sources = card?.sources || [];
  const open = [].concat(card?.unresolved || []).filter((u) => typeof u === "string");
  const elsewhere = [].concat(card?.elsewhere || []);
  return (
    <div>
      <div className="gl-pop-head">
        <span className="gl-chip"><Icon name={icon} size={14} /> {label}</span>
        <button type="button" className="gl-close" aria-label="Close" onClick={() => close(true)}><Icon name="close" size={18} /></button>
      </div>
      <p className="gl-pop-term">{name}{card?.say && <span className="gl-say"> · say “{card.say}”</span>}</p>
      {card === undefined && <p className="gl-pop-short" aria-busy="true">Loading…</p>}
      {card === null && <p className="gl-pop-short">This card could not be loaded. Check the connection and tap the word again.</p>}
      {card && (
        <>
          {card.short && <p className="gl-pop-short">{rich(card.short)}</p>}
          {card.why && <Part title="Why it matters:">{rich(card.why)}</Part>}
          {card.connotation && <Part title="Key idea:">{rich(card.connotation)}</Part>}
          {card.how && <Part title="How it works:">{rich(card.how)}</Part>}
          {elsewhere.length > 0 && <Part title="Where else you meet it:">{elsewhere.map((x, i) => <span key={i}>{rich(x)} </span>)}</Part>}
          {card.picture && <Picture picture={card.picture} name={name} push={push} />}
          {card.terms?.length > 0 && <Part title="See also:">{card.terms.filter((t) => t !== id).map((t) => <Word key={t} id={t} chip />)}</Part>}
          {sources.length > 0 && (
            <details className="gl-sources" data-no-gloss>
              <summary>Sources ({sources.length})</summary>
              <ul>{sources.map((s, i) => {
                const href = s.url || s.href, text = s.title || s.label || href;
                return <li key={i}>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{text} ↗</a> : text || String(s)}{s.read && <small> read: {s.read}</small>}</li>;
              })}</ul>
            </details>
          )}
          {links.length > 0 && (
            <ul className="gl-pop-links">
              {links.map((l) => (
                <li key={l.href} data-no-gloss>{l.href.startsWith("/")
                  ? <Link to={l.href} onClick={() => close()}><Icon name={l.href.startsWith("/atlas") ? "map" : "book"} size={14} /> {l.label}</Link>
                  : <a href={l.href} target="_blank" rel="noopener noreferrer"><Icon name="source" size={14} /> {l.label} ↗</a>}</li>
              ))}
            </ul>
          )}
          {open.length > 0 && <Part title="Not settled yet:">{open.join(" ")}</Part>}
          <Link className="gl-pop-all" to={`/glossary#g-${id}`} onClick={() => close()} data-no-gloss>All words, decoded <Icon name="arrow" size={14} /></Link>
        </>
      )}
    </div>
  );
}

function Picture({ picture: p, name, push }) {
  const parts = (p.parts || []).filter((x) => x.card);
  const credit = [p.credit, p.licence].filter(Boolean).join(" · ");
  const sdf = /\.sdf$/i.test(p.src || "");
  const structure = p.kind === "structure" && sdf && Structure; // a flat drawing (PNG) stays a picture
  return (
    <figure className="gl-pop-fig">
      {structure ? (
        <Suspense fallback={<p>Loading the structure…</p>}>
          <Structure src={p.src} alt={p.alt || name} parts={p.parts} onPart={(x) => {
            const to = typeof x === "string" ? x : x?.card;
            if (to) push(to);
          }} />
        </Suspense>
      ) : !sdf && <img src={p.src} alt={p.alt || name} data-zoom="" tabIndex={0} data-credit={p.credit} data-licence={p.licence} data-page={p.page} />}
      {parts.length > 0 && <div className="gl-parts">{parts.map((x, i) => <Word key={i} id={x.card} chip>{x.label}</Word>)}</div>}
      {(credit || p.page) && <figcaption data-no-gloss>{p.page ? <a href={p.page} target="_blank" rel="noopener noreferrer">{credit || "Source"} ↗</a> : credit}</figcaption>}
    </figure>
  );
}
