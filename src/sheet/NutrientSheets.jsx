// Tapping any link to /nutrients/<id>, anywhere on the site, opens that nutrient over the page you are on.
// The open stack lives in history.state.rlNut, so the Back button (and a phone's back gesture) closes one layer, and
// going Back after following a link out of a sheet brings the sheet back at the same scroll position.
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import index from "../nutrients/data/index.json";
import { closeAll as closeWords } from "../glossary/stack.js";
import "./sheet.css";

const NutrientPage = lazy(() => import("../nutrients/NutrientPage.jsx"));
const NAMES = new Map(index.nutrients.map((n) => [n.id, n.name]));
// an entry is "<id>" or "<id>#foods" (open at the list of foods)
const idOf = (s) => s.split("#")[0];
const read = () => (window.history.state?.rlNut || []).filter((s) => NAMES.has(idOf(s)));
const scrolls = new Map(); // "<depth>:<id>" -> scrollTop

export default function NutrientSheets() {
  const [stack, setStack] = useState([]);
  const { key, pathname } = useLocation();
  const opener = useRef([]);
  useEffect(() => { setStack(read()); }, [key, pathname]);
  useEffect(() => {
    const pop = () => {
      const next = read();
      setStack((was) => {
        if (next.length < was.length) { const el = opener.current[next.length]; setTimeout(() => el?.isConnected && el.focus({ preventScroll: true }), 0); }
        return next;
      });
    };
    // on window in the capture phase: a glossary word inside the link ("vitamin") must not take the tap, and the router must not move
    const click = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("data-full")) return;
      const id = /^\/nutrients\/([a-z0-9-]+(?:#foods)?)$/.exec(a.getAttribute("href"))?.[1];
      if (!id || !NAMES.has(idOf(id))) return;
      e.preventDefault();
      e.stopPropagation();
      const cur = read();
      if (cur[cur.length - 1] === id || (!cur.length && window.location.pathname === `/nutrients/${id}`)) return;
      opener.current[cur.length] = a;
      scrolls.delete(`${cur.length}:${id}`);
      closeWords(); // a link inside a word card: the card closes, the nutrient opens
      window.history.pushState({ ...window.history.state, rlWord: undefined, rlNut: [...cur, id] }, "");
      setStack([...cur, id]);
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("click", click, true);
    return () => { window.removeEventListener("popstate", pop); window.removeEventListener("click", click, true); };
  }, []);

  const n = stack.length;
  const back = useCallback(() => window.history.back(), []);
  useEffect(() => {
    if (!n) return undefined;
    const root = document.documentElement, was = root.style.overflow;
    root.style.overflow = "hidden";
    // the source panel and word cards take Escape first and mark it handled
    const esc = (e) => { if (e.key === "Escape" && !e.defaultPrevented) back(); };
    window.addEventListener("keydown", esc);
    return () => { root.style.overflow = was; window.removeEventListener("keydown", esc); };
  }, [n, back]);

  if (!n) return null;
  return createPortal(
    <div className="ns-root">
      <div className="ns-scrim" onClick={back} />
      {stack.map((id, i) => (
        <Sheet key={`${i}:${id}`} k={`${i}:${id}`} id={idOf(id)} focus={id.split("#")[1]} top={i === n - 1} level={i} back={back}
          from={i ? NAMES.get(idOf(stack[i - 1])) : "Back"} home={() => window.history.go(-n)} />
      ))}
    </div>, document.body);
}

function Sheet({ k, id, focus, top, level, back, home, from }) {
  const box = useRef(null), body = useRef(null);
  useLayoutEffect(() => { if (top) box.current?.focus({ preventScroll: true }); }, [top]);
  // put the reader back where they were once the page has its content again
  useEffect(() => {
    const want = scrolls.get(k);
    if (!want) return undefined;
    let tries = 0;
    const t = setInterval(() => {
      const el = body.current;
      if (el) el.scrollTop = want;
      if (++tries > 30 || (el && Math.abs(el.scrollTop - want) < 2)) clearInterval(t);
    }, 100);
    return () => clearInterval(t);
  }, [k]);
  return (
    <div ref={box} className="ns-sheet" role="dialog" aria-modal="true" aria-label={NAMES.get(id)} tabIndex={-1} style={{ zIndex: 2 + level }} {...(top ? {} : { inert: "" })}>
      <div className="ns-bar">
        <button type="button" onClick={back}><Icon name="back" size={18} /> <span>{from}</span></button>
        <Link to={`/nutrients/${id}`} data-full="" className="ns-full" aria-label={`Open ${NAMES.get(id)} as a full page`}><Icon name="external" size={18} /></Link>
        <button type="button" aria-label="Close" onClick={level ? home : back}><Icon name="close" size={18} /></button>
      </div>
      <div ref={body} className="ns-body" onScroll={(e) => scrolls.set(k, e.currentTarget.scrollTop)}>
        <Suspense fallback={<div className="np-skeleton" />}><NutrientPage sheetId={id} focus={focus} /></Suspense>
      </div>
    </div>
  );
}
