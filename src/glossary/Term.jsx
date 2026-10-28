// An underlined glossary word that opens a small card: tap/click/Enter pins it (focus moves in, Esc or outside tap
// closes and focus returns); hover (fine pointers) or keyboard focus peeks at it. Phones get a bottom sheet.
// Only one card is open at a time (a tiny module store). Rendered in a portal so sticky/transformed parents can't clip it.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { BY_ID, KIND } from "./data.js";
import "./glossary.css";

let current = null; // { uid, mode: "peek" | "pin" }
const subs = new Set();
const setOpen = (v) => { current = v; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const getOpen = () => current;
const mq = (q) => typeof window !== "undefined" && window.matchMedia && window.matchMedia(q).matches;
const isSheet = () => mq("(max-width: 640px)") || mq("(pointer: coarse)");
const canHover = () => mq("(hover: hover) and (pointer: fine)");

/** Is the text around the term light (so the page is dark)? */
function onDark(el) {
  const m = el && getComputedStyle(el).color.match(/[\d.]+/g);
  if (!m) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
}

export default function Term({ id, children }) {
  const e = BY_ID.get(id);
  const uid = useId();
  const popId = `gl-pop-${uid.replace(/:/g, "")}`;
  const state = useSyncExternalStore(subscribe, getOpen, () => null);
  const open = state?.uid === uid;
  const pinned = open && state.mode === "pin";
  const btn = useRef(null);
  const timer = useRef(0);

  const clear = () => clearTimeout(timer.current);
  const close = useCallback((refocus) => {
    if (current?.uid !== uid) return;
    setOpen(null);
    if (refocus) btn.current?.focus({ preventScroll: true });
  }, [uid]);
  useEffect(() => () => { clear(); if (current?.uid === uid) setOpen(null); }, [uid]);

  if (!e) return children;
  const peek = () => { if (!current || current.mode !== "pin") setOpen({ uid, mode: "peek" }); };

  return (
    <>
      <button ref={btn} type="button" className="gl-term" aria-expanded={open} aria-controls={open ? popId : undefined}
        aria-haspopup="dialog" title={undefined}
        onClick={(ev) => { ev.preventDefault(); clear(); if (pinned) close(false); else setOpen({ uid, mode: "pin" }); }}
        onMouseEnter={() => { if (!canHover()) return; clear(); timer.current = setTimeout(peek, 250); }}
        onMouseLeave={() => { clear(); if (open && !pinned) timer.current = setTimeout(() => current?.mode === "peek" && close(false), 220); }}
        onFocus={(ev) => { try { if (ev.currentTarget.matches(":focus-visible")) peek(); } catch { /* old browsers */ } }}
        onBlur={() => { if (open && !pinned) close(false); }}
        onKeyDown={(ev) => { if (ev.key === "Escape" && open) { ev.stopPropagation(); close(true); } }}>
        {children}
      </button>
      {open && createPortal(
        <Card e={e} popId={popId} anchor={btn} pinned={pinned} onClose={close}
          onHover={(inside) => { clear(); if (!inside && !pinned) timer.current = setTimeout(() => close(false), 220); }} />,
        document.body,
      )}
    </>
  );
}

function Card({ e, popId, anchor, pinned, onClose, onHover }) {
  const box = useRef(null);
  const [sheet] = useState(isSheet);
  const [dark] = useState(() => onDark(anchor.current));
  const [pos, setPos] = useState(null);
  const titleId = `${popId}-t`;
  const k = KIND[e.kind] || KIND.food;

  // place the card under (or above) the word; re-place on scroll/resize
  useLayoutEffect(() => {
    if (sheet) return undefined;
    let raf = 0;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const el = box.current;
      if (!a || !el) return;
      const w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
      const left = Math.min(Math.max(8, a.left + a.width / 2 - w / 2), vw - w - 8);
      const below = a.bottom + 8 + h <= vh - 8 || a.top - 8 - h < 8;
      setPos({ left, top: below ? a.bottom + 8 : a.top - 8 - h });
    };
    place();
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", on, { passive: true, capture: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on, { capture: true }); window.removeEventListener("resize", on); };
  }, [sheet, anchor]);

  // pinned: focus moves in; Esc closes; outside tap closes; Tab stays inside
  useEffect(() => {
    if (!pinned) return undefined;
    box.current?.focus({ preventScroll: true });
    const down = (ev) => {
      if (box.current?.contains(ev.target) || anchor.current?.contains(ev.target)) return;
      onClose(!sheet);
    };
    const key = (ev) => {
      if (ev.key === "Escape") { ev.preventDefault(); onClose(true); return; }
      if (ev.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll("a[href], button")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); };
  }, [pinned, sheet, anchor, onClose]);

  const style = sheet ? undefined : pos ? { left: pos.left, top: pos.top } : { left: 0, top: 0, visibility: "hidden" };
  const internal = e.links.filter((l) => l.href.startsWith("/"));
  const external = e.links.filter((l) => !l.href.startsWith("/")).slice(0, 1);

  return (
    <>
      {sheet && pinned && <div className="gl-backdrop" aria-hidden="true" />}
      <div ref={box} id={popId} role="dialog" aria-modal={sheet && pinned ? true : undefined} aria-labelledby={titleId} tabIndex={-1}
        className={`gl-pop${sheet ? " is-sheet" : ""}${dark ? " is-dark" : ""}${pinned ? " is-pinned" : ""}`} style={style}
        onMouseEnter={() => onHover(true)} onMouseLeave={() => onHover(false)}>
        <div className="gl-pop-head">
          <span className="gl-chip"><Icon name={k.icon} size={14} /> {k.label}</span>
          <button type="button" className="gl-close" aria-label="Close" onClick={() => onClose(true)}><Icon name="close" size={18} /></button>
        </div>
        <p className="gl-pop-term" id={titleId}>{e.term}{e.say && <span className="gl-say"> · say “{e.say}”</span>}</p>
        <p className="gl-pop-short">{e.short}</p>
        <p className="gl-pop-imp"><b>What it implies:</b> {e.connotation}</p>
        {e.image && (
          <figure className="gl-pop-fig">
            <img src={e.image} alt="" loading="lazy" decoding="async" width="96" height="72" />
            <figcaption>{e.imagePage ? <a href={e.imagePage} target="_blank" rel="noopener noreferrer">{e.imageCredit}</a> : e.imageCredit}</figcaption>
          </figure>
        )}
        {(internal.length > 0 || external.length > 0) && (
          <ul className="gl-pop-links">
            {internal.slice(0, 3).map((l) => (
              <li key={l.href}><Link to={l.href} onClick={() => onClose(false)}><Icon name={l.href.startsWith("/atlas") ? "map" : "book"} size={14} /> {l.label}</Link></li>
            ))}
            {external.map((l) => (
              <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer"><Icon name="source" size={14} /> {l.label}<span className="gl-vh"> (opens in a new tab)</span> ↗</a></li>
            ))}
          </ul>
        )}
        <Link className="gl-pop-all" to={`/glossary#g-${e.id}`} onClick={() => onClose(false)}>All words, decoded <Icon name="arrow" size={14} /></Link>
      </div>
    </>
  );
}
