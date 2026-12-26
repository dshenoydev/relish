// An underlined glossary word that opens a small card AT THE WORD: under it, or above when there is no room, kept
// inside the screen, phones included. It never scrolls the page. Cards nest: a word inside a card opens another at that
// word and the first stays. Tap away or Esc closes; hover (mouse) or keyboard focus peeks.
// One stack for the whole page (a tiny module store) drawn by one <TermHost>, mounted once in App.
import { lazy, Suspense, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { BY_ID, KIND } from "./data.js";
import { glossify } from "./glossify.jsx";
import Figure from "./figures.jsx";
import { ZoomPic } from "./ZoomPic.jsx";
import { add as addInsight } from "../insights/store.js";
import { cardForTerm, loadCard } from "../refcards/index.js";
import "./glossary.css";
import SourceButton from "../sources/SourceButton.jsx";

// reference cards (docs/card-depth-schema.md): carousel + tap-to-deepen layers, loaded only for a term that has one
const RefCard = lazy(() => import("../refcards/RefCard.jsx"));

let stack = []; // [{ uid, id, anchor, pinned }], oldest first; anchor = anything with getBoundingClientRect()
const subs = new Set();
const set = (next) => { stack = next; subs.forEach((f) => f()); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const get = () => stack;
const NONE = [];
const canHover = () => typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
/** how many cards sit below a word: 0 on the page, n+1 inside card n */
export const depthOf = (el) => { const d = el?.closest?.(".gl-pop")?.dataset.depth; return d === undefined ? 0 : +d + 1; };

export function openTerm(uid, id, anchor, depth, pinned = true) {
  set([...stack.slice(0, depth), { uid, id, anchor, pinned }]);
}
export function closeFrom(depth, refocus) {
  if (refocus) stack[depth]?.anchor.focus?.({ preventScroll: true });
  if (stack.length > depth) set(stack.slice(0, depth));
}
export const closeAll = () => closeFrom(0);

/** Is the text around the term light (so the page is dark)? */
function onDark(el) {
  if (!(el instanceof Element)) return false;
  const m = getComputedStyle(el).color.match(/[\d.]+/g);
  if (!m) return false;
  const [r, g, b] = m.map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
}

export default function Term({ id, children }) {
  const e = BY_ID.get(id);
  const uid = useId();
  const popId = `gl-pop-${uid.replace(/:/g, "")}`;
  const s = useSyncExternalStore(subscribe, get, () => NONE);
  const mine = s.find((x) => x.uid === uid), open = !!mine;
  const btn = useRef(null), timer = useRef(0);
  const clear = () => clearTimeout(timer.current);
  useEffect(() => () => { clear(); const i = stack.findIndex((x) => x.uid === uid); if (i >= 0) closeFrom(i); }, [uid]);
  // the insights basket: a word that stays open for about 3 seconds counts as read (opening alone does not)
  useEffect(() => {
    if (!open || !e) return undefined;
    const t = setTimeout(() => addInsight({ id: `term:${id}`, kind: "term", ref: id, title: e.term }), 3000);
    return () => clearTimeout(t);
  }, [open, id]);
  if (!e) return children;
  const peek = () => { const d = depthOf(btn.current); if (!stack[d]?.pinned) openTerm(uid, id, btn.current, d, false); };
  const unpeek = () => { const i = stack.findIndex((x) => x.uid === uid); if (i >= 0 && !stack[i].pinned) closeFrom(i); };
  return (
    <button ref={btn} type="button" className="gl-term" aria-expanded={open} aria-controls={open ? popId : undefined} aria-haspopup="dialog" data-pop={popId}
      onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); clear(); const i = stack.findIndex((x) => x.uid === uid); if (i >= 0 && stack[i].pinned) closeFrom(i); else openTerm(uid, id, btn.current, depthOf(btn.current)); }}
      onMouseEnter={() => { if (!canHover()) return; clear(); timer.current = setTimeout(peek, 250); }}
      onMouseLeave={() => { clear(); timer.current = setTimeout(unpeek, 260); }}
      onFocus={(ev) => { try { if (ev.currentTarget.matches(":focus-visible")) peek(); } catch { /* old browsers */ } }}
      onBlur={unpeek}>
      {children}
    </button>
  );
}

export function TermHost() {
  const s = useSyncExternalStore(subscribe, get, () => NONE);
  useEffect(() => {
    if (!s.length) return undefined;
    const key = (ev) => { if (document.querySelector(".lb-back")) return; if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeFrom(stack.length - 1, true); } };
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

// terms with a layered page of their own (src/deepterms)
const DEEP = { "s-niacin": "niacin", "nad-carrier": "nad", "electron-transport-chain": "chain", "s-electron": "nad", "s-coenzyme": "niacin", "s-mitochondria": "chain", "s-pellagra": "pellagra" };

// text inside a card: every known word in it is a term again, except the card's own
const deeper = (text, self) => glossify(text, { seen: new Map([[self, "-"]]), key: "card", budget: { left: 99 } });

function Card({ uid, id, anchor, pinned, depth, top }) {
  const e = BY_ID.get(id);
  const popId = `gl-pop-${uid.replace(/:/g, "")}`;
  const box = useRef(null);
  const [dark] = useState(() => onDark(anchor));
  const [pos, setPos] = useState(null);
  const k = KIND[e.kind] || KIND.food;
  const close = useCallback(() => closeFrom(depth, true), [depth]);
  const rcId = cardForTerm(id), [rc, setRc] = useState(null), side = useRef(null);
  useEffect(() => { let on = true; if (rcId) loadCard(rcId).then((c) => { if (on) setRc(c); }); return () => { on = false; }; }, [rcId]);

  useLayoutEffect(() => {
    let raf = 0;
    const place = () => {
      const a = anchor.getBoundingClientRect(), el = box.current; if (!el) return;
      const w = el.offsetWidth, h = el.scrollHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const under = vh - a.bottom - 14, over = a.top - 14; if (side.current === null) side.current = h <= under || under >= over; const below = side.current; // the side is chosen once, so a card that grows does not jump
      const height = Math.min(h, vh * .78, Math.max(140, below ? under : over));
      const left = Math.min(Math.max(8, a.left + a.width / 2 - w / 2), vw - w - 8);
      setPos({ left, top: Math.max(8, Math.min(below ? a.bottom + 8 : a.top - 8 - height, vh - height - 8)), maxHeight: height + 2 });
    };
    place();
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", again, { passive: true, capture: true }); window.addEventListener("resize", again);
    const mo = typeof MutationObserver !== "undefined" && box.current ? new MutationObserver(again) : null; mo?.observe(box.current, { childList: true, subtree: true }); // a layer opened inside
    return () => { cancelAnimationFrame(raf); mo?.disconnect(); window.removeEventListener("scroll", again, { capture: true }); window.removeEventListener("resize", again); };
  }, [anchor, id]);
  useEffect(() => { if (pinned && top && pos) box.current?.focus({ preventScroll: true }); }, [pinned, !!pos]); // eslint-disable-line react-hooks/exhaustive-deps

  const internal = e.links.filter((l) => l.href.startsWith("/"));
  const external = e.links.filter((l) => !l.href.startsWith("/")).slice(0, 1);
  return (
    <div ref={box} id={popId} role="dialog" aria-label={e.term} tabIndex={-1} data-depth={depth}
      className={`gl-pop${dark ? " is-dark" : ""}${pinned ? " is-pinned" : ""}${rc ? " has-rc" : ""}`} style={pos ? { ...pos, zIndex: 1000 + depth } : { left: 8, top: 0, visibility: "hidden" }}>
      <div className="gl-pop-head">
        <span className="gl-chip"><Icon name={k.icon} size={14} /> {k.label}</span>
        <button type="button" className="gl-close" aria-label="Close" onClick={close}><Icon name="close" size={18} /></button>
      </div>
      <p className="gl-pop-term">{e.term}{e.say && <span className="gl-say"> · say “{e.say}”</span>}</p>
      {rc ? <Suspense fallback={<p className="gl-pop-short">{e.short}</p>}><RefCard card={rc} part="base" compact /></Suspense> : <p className="gl-pop-short">{deeper(e.short, e.id)}</p>}
      {e.figure && <Figure name={e.figure} />}
      {e.how && <p className="gl-pop-short">{deeper(e.how, e.id)}</p>}
      {e.connotation && <p className="gl-pop-imp"><b>Key idea:</b> {deeper(e.connotation, e.id)}</p>}
      {e.image && <ZoomPic src={e.image} alt={e.term} credit={e.imageCredit} creditUrl={e.imagePage} width="96" height="72" />}
      {rc && <Suspense fallback={null}><RefCard card={rc} part="carousel" compact /><Link className="gl-pop-full" to={`/deep/${rcId}`} onClick={closeAll}>Open the whole card <Icon name="arrow" size={14} /></Link></Suspense>}
      {DEEP[e.id] && <p><Link className="gl-pop-deep" to={`/deep/niacin#${DEEP[e.id]}`} onClick={closeAll}>Go deeper <Icon name="arrow" size={14} /></Link></p>}
      {(internal.length > 0 || external.length > 0) && (
        <ul className="gl-pop-links">
          {internal.slice(0, 3).map((l) => <li key={l.href}><Link to={l.href} onClick={closeAll}><Icon name={l.href.startsWith("/atlas") ? "map" : "book"} size={14} /> {l.label}</Link></li>)}
          {external.map((l) => <li key={l.href}><SourceButton className="gl-pop-src" src={{ url: l.href, title: l.label }} rest={e.short}><Icon name="source" size={14} /> {l.label}</SourceButton></li>)}
        </ul>
      )}
      <Link className="gl-pop-all" to={`/glossary#g-${e.id}`} onClick={closeAll}>All words, decoded <Icon name="arrow" size={14} /></Link>
    </div>
  );
}
