// <Words> gives any text its term buttons; <WordsProvider> holds the cards they open, at the word. A card's definition
// has term buttons too, so a reader can follow a chain without leaving the page.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icon.jsx";
import { TERMS, TERM } from "./terms.js";
import { SOURCES } from "./sources.js";
import "./words.css";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FORMS = TERMS.flatMap((t) => t.match.map((m) => [m, t.id])).sort((a, b) => b[0].length - a[0].length);
const BY_FORM = new Map(FORMS.map(([m, id]) => [m.toLowerCase(), id]));
const RE = new RegExp(`(?<![\\p{L}\\p{N}])(${FORMS.map(([m]) => esc(m)).join("|")})(?![\\p{L}\\p{N}])`, "giu");

// each term once per piece of text; abbreviations only in their own capitals
export function split(text, skip) {
  const out = [], seen = new Set(skip ? [skip] : []); let last = 0;
  for (const m of String(text).matchAll(RE)) {
    const id = BY_FORM.get(m[0].toLowerCase()); if (!id || seen.has(id)) continue;
    const form = TERM[id].match.find((f) => f.toLowerCase() === m[0].toLowerCase());
    if (form === form.toUpperCase() && m[0] !== form) continue;
    seen.add(id); out.push(text.slice(last, m.index), [id, m[0]]); last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

const Ctx = createContext(null);
const draw = (parts, onTerm) => parts.map((p, i) => (typeof p === "string" ? p
  : <button key={i} type="button" className="wd-term" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onTerm(p[0], e.currentTarget); }}>{p[1]}</button>));

export function Words({ text }) {
  const open = useContext(Ctx);
  return open && typeof text === "string" ? <>{draw(split(text), open)}</> : text ?? null;
}

// The card sits at the tapped word: under it, or above when there is no room, kept inside the screen. It never moves the
// page. Cards nest: a word inside a card opens another at that word and leaves the first where it is.
function Card({ id, anchor, depth, top, onTerm, onClose }) {
  const term = TERM[id], box = useRef(null), [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    let raf = 0;
    const place = () => {
      const a = anchor.getBoundingClientRect(), el = box.current; if (!el) return;
      const w = el.offsetWidth, h = el.scrollHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const under = vh - a.bottom - 16, over = a.top - 16, below = h <= under || under >= over;
      const height = Math.min(h, Math.max(120, below ? under : over));
      setPos({ left: Math.min(Math.max(8, a.left + a.width / 2 - w / 2), vw - w - 8), top: Math.max(8, below ? a.bottom + 8 : a.top - 8 - height), maxHeight: height + 2 });
    };
    place();
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", again, { passive: true, capture: true }); window.addEventListener("resize", again);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", again, { capture: true }); window.removeEventListener("resize", again); };
  }, [anchor, id]);
  useEffect(() => { if (top && pos) box.current?.focus({ preventScroll: true }); }, [top, !!pos]); // eslint-disable-line react-hooks/exhaustive-deps
  const src = term.src && SOURCES[term.src];
  return (
    <div ref={box} tabIndex={-1} className="wd-card" role="dialog" aria-label={term.t} data-depth={depth} style={pos ? { ...pos, zIndex: 90 + depth } : { left: 8, top: 0, visibility: "hidden" }}>
      <div className="wd-head">
        <strong>{term.t}</strong>
        <button type="button" className="wd-btn" aria-label="Close" onClick={onClose}><Icon name="close" size={18} /></button>
      </div>
      <p>{draw(split(term.d, term.id), onTerm)}</p>
      <p className="wd-src">{src ? <a href={src[2]} target="_blank" rel="noopener noreferrer">{src[0]}: {src[1]}</a> : "Our plain-words definition."}</p>
    </div>
  );
}

export function WordsProvider({ children }) {
  const [stack, setStack] = useState([]), ref = useRef(stack);
  ref.current = stack;
  const push = (depth, id, el) => setStack((s) => [...s.slice(0, depth), { id, el }]);
  const open = useCallback((id, el) => push(0, id, el), []);
  const closeFrom = useCallback((depth) => {
    ref.current[depth]?.el.focus({ preventScroll: true });
    setStack((s) => s.slice(0, depth));
  }, []);
  useEffect(() => {
    if (!stack.length) return undefined;
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); closeFrom(ref.current.length - 1); } };
    // tap away: a tap on a card closes only the cards above it; a tap anywhere else closes all
    const down = (e) => {
      if (e.target.closest?.(".wd-term")) return;
      const card = e.target.closest?.(".wd-card");
      setStack((s) => s.slice(0, card ? +card.dataset.depth + 1 : 0));
    };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", down, true);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down, true); };
  }, [stack.length, closeFrom]);
  return (
    <Ctx.Provider value={open}>
      {children}
      {stack.length > 0 && createPortal(stack.map((c, i) => (
        <Card key={i + c.id} id={c.id} anchor={c.el} depth={i} top={i === stack.length - 1} onTerm={(id, el) => push(i + 1, id, el)} onClose={() => closeFrom(i)} />
      )), document.body)}
    </Ctx.Provider>
  );
}
