// Three ways to read any page (Amit, 29 Dec 2026), switchable any time and kept on this device:
//   guide  the sprite walks you through (src/guide, unchanged; this only turns it on and off)
//   plain  the whole page, every part open
//   steps  one thing at a time: scrolling down (new pieces arrive as you reach them, the NYT pattern used by
//          src/story/scrollyCore.jsx) or sideways like a book (swipe, arrow keys, tap the edges)
// Units come from the page's own structure (units.js). Nothing is removed from the page: leaving a mode restores it.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";
import { useLocation } from "react-router-dom";
import { loadSteps } from "../guide/steps.js";
import { onTurn, holderNow } from "../ui/turns.js";
import { isStill } from "../ui/still.js";
import { KEEP, mainOf, unitsOf, unitHolding } from "./units.js";
import "./modes.css";

const MODE = "relish.read.mode", DIR = "relish.read.dir", AT = "relish.read.at";
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
// pages that are one tool or one form, not a sequence: one-at-a-time would hide the controls they work with
const NO_STEPS = /^\/(play\/.+|plate\/build|account|survey|hi\/survey|welcome|start|mysteries)\/?$/;
const still = () => isStill() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CONTROL = "a,button,summary,input,label,select,textarea,[role=button],[role=dialog],canvas,video,.gl-pop,.gd-layer";

/** What the page does when the reader has not picked a mode here: the sprite's own switch, then the title-stop choice. */
function defaultMode() {
  if (get("relish.guide") === "on") return "guide";
  return get("relish.guide.read") === "learn" ? "steps" : "page";   // "page": left exactly as it is
}

export default function Modes() {
  const { pathname } = useLocation();
  const [picked, setPicked] = useState(() => get(MODE));
  const [dir, setDirState] = useState(() => get(DIR) || "down");
  const [, bump] = useState(0);
  const [open, setOpen] = useState(false);
  const [units, setUnits] = useState([]);
  const [at, setAt] = useState(0);
  const [hasGuide, setHasGuide] = useState(false);
  const asking = useSyncExternalStore(onTurn, () => holderNow() === "welcome", () => false);
  const atRef = useRef(0), unitsRef = useRef([]), ownScroll = useRef(0), panel = useRef(null), chip = useRef(null);
  atRef.current = at; unitsRef.current = units;

  const canStep = !NO_STEPS.test(pathname);
  let mode = picked || defaultMode();
  if (mode === "steps" && !canStep) mode = "plain";
  const stepping = mode === "steps", side = stepping && dir === "side";

  useEffect(() => { let live = true; setHasGuide(false); loadSteps(pathname).then((l) => live && setHasGuide(!!l?.stops?.length)); return () => { live = false; }; }, [pathname]);

  // the sprite has its own Off and "Walk me through" buttons: follow them
  useEffect(() => {
    const on = (e) => {
      const now = get(MODE);
      if (e.detail === "on" && now !== "guide") { put(MODE, "guide"); setPicked("guide"); }
      else if (e.detail === "off" && now === "guide") { put(MODE, "plain"); setPicked("plain"); }
      else bump((n) => n + 1);
    };
    const again = () => bump((n) => n + 1);
    window.addEventListener("relish-guide-mode", on); window.addEventListener("relish-guide-read", again);
    return () => { window.removeEventListener("relish-guide-mode", on); window.removeEventListener("relish-guide-read", again); };
  }, []);

  const choose = (m) => {
    put(MODE, m); setPicked(m);
    window.dispatchEvent(new CustomEvent("relish-guide-set", { detail: m === "guide" ? "on" : "off" }));
  };
  const setDir = (d) => { put(DIR, d); setDirState(d); };

  // every part open in plain and one-at-a-time; what this opened is closed again on the way out
  useEffect(() => {
    if (mode !== "plain" && mode !== "steps") return undefined;
    const opened = new Set();
    const openAll = () => mainOf()?.querySelectorAll("details.rl-fold:not([open])").forEach((d) => {
      if (opened.has(d) || d.closest(".fin-more") || d.id === "sources") return;
      d.open = true; opened.add(d);
    });
    openAll();
    const mo = new MutationObserver(openAll); mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); opened.forEach((d) => { d.open = false; }); };
  }, [mode, pathname]);

  // cut the page into units, and again when its content changes (lazy routes, a part opening)
  useEffect(() => {
    setUnits([]); setAt(0);
    if (!stepping) return undefined;
    let t = 0, first = true;
    const cut = () => {
      const main = mainOf(); if (!main || main.matches("[aria-busy=true]")) return;
      clearMarks();   // measure the page as it is, not with our own spacing and hiding on it
      const next = unitsOf(main);
      const prev = unitsRef.current[atRef.current]?.els[0];
      let i = prev?.isConnected ? unitHolding(next, prev) : -1;
      if (first && next.length) {
        first = false;
        const target = location.hash && document.getElementById(location.hash.slice(1));
        if (target) i = unitHolding(next, target);
        else { try { i = JSON.parse(sessionStorage.getItem(AT) || "{}")[pathname] ?? 0; } catch { i = 0; } }
      }
      flushSync(() => { setUnits(next); setAt(Math.min(Math.max(i, 0), Math.max(0, next.length - 1))); });
    };
    const later = () => { clearTimeout(t); t = setTimeout(cut, first ? 200 : 500); };
    later();
    // our own marks are attributes, so they never wake this
    const mo = new MutationObserver((recs) => { if (recs.some((r) => r.target.closest?.("main"))) later(); });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", later); window.addEventListener("hashchange", later);
    return () => { clearTimeout(t); mo.disconnect(); window.removeEventListener("resize", later); window.removeEventListener("hashchange", later); clearMarks(); };
  }, [stepping, dir, pathname]);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!stepping) return undefined;
    document.documentElement.setAttribute("data-rm", dir);
    return () => document.documentElement.removeAttribute("data-rm");
  }, [stepping, dir]);

  // mark the page for the current unit
  useLayoutEffect(() => {
    if (!stepping || !units.length) return;
    const main = mainOf(); if (!main) return;
    clearMarks();
    const now = units[at] || units[0];
    now.els.forEach((e) => e.setAttribute("data-rm-now", ""));
    main.querySelectorAll(KEEP).forEach((e) => e.setAttribute("data-rm-keep", ""));
    if (side) {
      const path = new Set();
      [...now.els, ...main.querySelectorAll("[data-rm-keep]")].forEach((e) => { for (let x = e; x && x !== main; x = x.parentElement) path.add(x); });
      path.forEach((e) => { if (!now.els.includes(e)) e.setAttribute("data-rm-path", ""); });
      [main, ...path].forEach((p) => {
        if (now.els.includes(p) || p.matches("[data-rm-keep]")) return;
        for (const k of p.children) if (!path.has(k)) k.setAttribute("data-rm-off", "");
      });
    } else {
      units.forEach((u, i) => {
        if (i) u.els[0].setAttribute("data-rm-gap", "");
        if (i < at) u.els.forEach((e) => e.setAttribute("data-rm-past", ""));
        if (i > at) u.els.forEach((e) => { if (!e.querySelector(KEEP) && !e.matches(KEEP)) e.setAttribute("data-rm-wait", ""); });
      });
    }
    try { const all = JSON.parse(sessionStorage.getItem(AT) || "{}"); all[pathname] = at; sessionStorage.setItem(AT, JSON.stringify(all)); } catch { /* private mode */ }
  }, [stepping, side, units, at, pathname]);

  const go = useCallback((i, move = true) => {
    const list = unitsRef.current;
    const next = Math.min(Math.max(i, 0), list.length - 1);
    if (next === atRef.current || next < 0) return;
    document.documentElement.dataset.rmGo = next > atRef.current ? "fwd" : "back";
    atRef.current = next; setAt(next);
    if (!move) return;
    requestAnimationFrame(() => {
      const el = list[next]?.els[0]; if (!el) return;
      ownScroll.current = Date.now() + 900;
      if (dir === "side") window.scrollTo(0, 0);
      else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.22, behavior: still() ? "auto" : "smooth" });
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    });
  }, [dir]);

  // down: a piece arrives when the reader scrolls it up to two thirds of the screen
  useEffect(() => {
    if (!stepping || side || !units.length) return undefined;
    let raf = 0, last = scrollY;
    const look = () => {
      raf = 0;
      const down = scrollY > last, up = scrollY < last; last = scrollY;
      const line = innerHeight * 0.68, list = unitsRef.current;
      if (Date.now() < ownScroll.current) return;
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      let i = 0;
      for (let j = 0; j < list.length; j++) if (list[j].els[0].getBoundingClientRect().top < line) i = j;
      if (atEnd) i = list.length - 1;
      if ((down && i > atRef.current) || (up && i < atRef.current)) go(i, false);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(look); };
    // the reader's own wheel or finger takes over at once
    const mine = () => { ownScroll.current = 0; };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("wheel", mine, { passive: true }); window.addEventListener("touchstart", mine, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("wheel", mine); window.removeEventListener("touchstart", mine); };
  }, [stepping, side, units, go]);

  // arrows everywhere in one-at-a-time; sideways also swipes and taps at the edges
  useEffect(() => {
    if (!stepping) return undefined;
    const layered = () => !!document.querySelector(".gl-pop,[role=dialog][aria-modal=true],dialog[open],.lb-back,.gl-zoom");
    const key = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input,textarea,select,[contenteditable],[role=slider],[role=tablist],[role=radiogroup]") || layered()) return;
      const d = e.key === "ArrowRight" || (side && e.key === "PageDown") ? 1 : e.key === "ArrowLeft" || (side && e.key === "PageUp") ? -1 : 0;
      if (d) { e.preventDefault(); go(atRef.current + d); }
    };
    document.addEventListener("keydown", key);
    if (!side) return () => document.removeEventListener("keydown", key);
    let from = null, swiped = 0;
    const sideways = (el) => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; };
    const start = (e) => { const t = e.touches[0]; from = e.touches.length === 1 && !layered() && !e.target.closest("canvas,input,[role=slider]") && !sideways(e.target) ? [t.clientX, t.clientY] : null; };
    const end = (e) => {
      if (!from) return;
      const t = e.changedTouches[0], dx = t.clientX - from[0], dy = t.clientY - from[1]; from = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) { swiped = Date.now(); go(atRef.current + (dx < 0 ? 1 : -1)); }
    };
    const tap = (e) => {
      if (Date.now() - swiped < 400 || e.defaultPrevented || layered() || e.target.closest(CONTROL) || String(getSelection())) return;
      if (!e.target.closest("main,.rl-page")) return;
      const x = e.clientX / innerWidth;
      if (x > 0.8) go(atRef.current + 1); else if (x < 0.2) go(atRef.current - 1);
    };
    document.addEventListener("touchstart", start, { passive: true }); document.addEventListener("touchend", end, { passive: true }); document.addEventListener("click", tap);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("touchstart", start); document.removeEventListener("touchend", end); document.removeEventListener("click", tap); };
  }, [stepping, side, go]);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    panel.current?.querySelector("[aria-pressed=true],button")?.focus();
    const off = (e) => { if (!panel.current?.contains(e.target) && !chip.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") { setOpen(false); chip.current?.focus(); } };
    document.addEventListener("pointerdown", off); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [open]);

  if (typeof document === "undefined" || asking) return null;
  const n = units.length;
  const nextCheck = units.findIndex((u, i) => i > at && u.check);
  const toCheck = nextCheck < 0 ? n - 1 - at : nextCheck - at;
  const shown = mode === "page" ? "plain" : mode;
  const NAME = { guide: "Guide", plain: "Whole page", steps: "One at a time" };
  const opt = (value, current, label, onClick) => <button key={value} type="button" aria-pressed={current === value} onClick={onClick}>{label}</button>;
  const chooser = (
    <button ref={chip} type="button" className="rm-chip" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)} aria-label={`How to read: ${NAME[shown]}. Change`}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      <span>{stepping && n > 0 ? "" : NAME[shown]}</span>
    </button>
  );
  return createPortal(
    <div data-no-gloss>
      {open && (
        <div ref={panel} className="rm-panel" role="dialog" aria-label="How to read">
          <div className="rm-row" role="group" aria-label="How to read">
            {hasGuide && opt("guide", shown, NAME.guide, () => choose("guide"))}
            {opt("plain", shown, NAME.plain, () => choose("plain"))}
            {canStep && opt("steps", shown, NAME.steps, () => choose("steps"))}
          </div>
          {stepping && (
            <div className="rm-row" role="group" aria-label="Direction">
              {opt("down", dir, "Scroll down", () => setDir("down"))}
              {opt("side", dir, "Turn pages", () => setDir("side"))}
            </div>
          )}
        </div>
      )}
      {stepping && n > 0 ? (
        <nav className="rm-bar" aria-label="One thing at a time">
          {chooser}
          <button type="button" className="rm-back" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Back">←</button>
          <div className="rm-mid">
            <div className="rm-track" aria-hidden="true">
              <span style={{ width: `${((at + 1) / n) * 100}%` }} />
              {units.map((u, i) => (u.check && i ? <i key={i} style={{ left: `${(i / n) * 100}%` }} /> : null))}
            </div>
            <p aria-live="polite">
              <b>{at + 1} of {n}</b>
              {toCheck > 0 ? ` · ${toCheck} to ${nextCheck < 0 ? "the end" : units[nextCheck].head || "the next part"}` : at === n - 1 ? " · The end" : " · New part next"}
            </p>
          </div>
          <button type="button" className="rm-next" onClick={() => go(at + 1)} disabled={at === n - 1}>Next →</button>
        </nav>
      ) : <div className="rm-float">{chooser}</div>}
    </div>,
    document.body,
  );
}

function clearMarks() {
  for (const a of ["data-rm-now", "data-rm-keep", "data-rm-path", "data-rm-off", "data-rm-past", "data-rm-wait", "data-rm-gap"])
    document.querySelectorAll(`[${a}]`).forEach((e) => e.removeAttribute(a));
}
