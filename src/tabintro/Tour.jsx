// First-visit tour: after a page's intro (or straight away when nothing plays), two or three pointers at what is on
// the page. One at a time, each beside the thing it describes. Shown once per kind of page; "Skip" ends this one,
// "No more tours" ends all of them; the menu's "Show the tour again" brings it back. It does not take keyboard focus
// and does not block the page: you can ignore it and carry on. Not started under "Plainer" or "One thing at a time".
import { useEffect, useRef, useState } from "react";
import { PAGE, SHARED } from "./tours.js";
import "./tabintro.css";   // the pointer's own styles; nothing else loads this file
import { take, done as turnDone } from "../ui/turns.js";
import "./tabintro.css";   // .tt styles: TabIntro, which used to import them, is no longer mounted

const KEY = "relish.tour.v1";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode: shows again next time */ } };
const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== "hidden"; };
// the menu's panel is never a stop: when it is open it covers the page and repeats its links, so a pointer would land on the menu copy
const find = (sel) => [...document.querySelectorAll(sel)].find((el) => visible(el) && !el.closest(".rl-menu-pop")) || null;
// the first-visit questions (src/first/First.jsx) cover the whole page: nothing on it may be pointed at until they close
const asking = () => !!document.querySelector(".fv-overlay");
const closeMenus = () => document.querySelectorAll("details.rl-menu[open]").forEach((d) => { d.open = false; });

export default function Tour() {
  const [stops, setStops] = useState(null);     // [{ sel, title, text }]
  const [at, setAt] = useState(0);
  const [box, setBox] = useState(null);
  const pending = useRef(0);

  useEffect(() => {
    const begin = (key, force) => {
      clearTimeout(pending.current);
      closeMenus();
      const st = read();
      if (!force && (st.off || (st.seen || []).includes(key))) return;
      if (!force && Number(document.documentElement.dataset.calm) >= 2) return;
      if (new URLSearchParams(window.location.search).get("tour") === "0") return;
      // wait for the lazily loaded page to be there
      let tries = 0, waits = 0;
      const look = () => {
        // one question at a time: while the first-visit "which look?" card is up, the tour waits for it to be answered
        if (!force && find(".rl-ask") && waits++ < 60) { pending.current = setTimeout(look, 1000); return; }
        if (asking()) { pending.current = setTimeout(look, 600); return; }     // no limit: the reader takes the time they need
        // a guide that walks this page (html[data-guide], docs/first-visit-path.md) does the tour's job: the tour stays away
        if (!force && document.documentElement.dataset.guide) { turnDone("tour"); return; }
        // one thing at a time (src/ui/turns.js): wait while the landing note or another card has the page's turn
        if (!force && !take("tour")) { if (waits++ < 90) pending.current = setTimeout(look, 700); else turnDone("tour"); return; }
        const page = (PAGE[key] || []).filter(([sel]) => find(sel));
        if (!page.length && !force && tries++ < 8) { pending.current = setTimeout(look, 400); return; }
        const shared = force || !st.shared ? SHARED.filter(([sel]) => find(sel)) : [];
        const list = [...page, ...shared].slice(0, 5).map(([sel, title, text]) => ({ sel, title, text }));
        if (!list.length) { turnDone("tour"); return; }
        write({ ...st, shared: st.shared || shared.length > 0, seen: [...new Set([...(st.seen || []), key])] });
        setAt(0); setStops(list);
      };
      pending.current = setTimeout(look, 450);
    };
    const onDone = (ev) => { turnDone("tour"); setStops(null); begin(ev.detail.key, false); };
    const onAgain = () => begin(document.documentElement.dataset.intro || window.location.pathname, true);
    window.addEventListener("relish:tabintro-done", onDone);
    window.addEventListener("relish:tour-replay", onAgain);
    return () => { clearTimeout(pending.current); window.removeEventListener("relish:tabintro-done", onDone); window.removeEventListener("relish:tour-replay", onAgain); };
  }, []);

  useEffect(() => { if (!stops) turnDone("tour"); }, [stops]);

  // place the pointer beside its target, and keep it there while the page scrolls or resizes
  useEffect(() => {
    if (!stops) { setBox(null); return undefined; }
    closeMenus();
    const el = find(stops[at].sel);
    if (!el) { if (at < stops.length - 1) setAt(at + 1); else setStops(null); return undefined; }
    const r0 = el.getBoundingClientRect();
    if (r0.top < 70 || r0.bottom > window.innerHeight - 200) el.scrollIntoView({ block: "center", behavior: "auto" });
    // a menu open on top of the page (src/ui/TopBar.jsx) covers what the pointer points at: pause the tour until it closes
    const menuOpen = () => asking() || !!document.querySelector("details.rl-menu[open]");
    const sync = () => (menuOpen() ? setBox(null) : place());
    const place = () => {
      if (menuOpen()) { setBox(null); return; }
      const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, w = Math.min(304, W - 19), h = 190;
      const below = r.bottom + 12 + h < H || r.top < h + 12;
      setBox({
        ring: { left: r.left - 5, top: r.top - 5, width: r.width + 10, height: Math.min(r.height + 10, H * 0.7) },
        tip: { left: Math.max(9, Math.min(W - w - 9, r.left + r.width / 2 - w / 2)), ...(below ? { top: Math.max(70, Math.min(H - h, Math.min(r.bottom, r.top + H * 0.7) + 12)) } : { bottom: H - r.top + 12 }) },
      });
    };
    place();
    const watch = setInterval(sync, 500);     // the questions load late, so they can open after the tour has started
    window.addEventListener("scroll", sync, { passive: true }); window.addEventListener("resize", sync);
    document.addEventListener("toggle", sync, true); // a menu opening or closing (toggle does not bubble)
    const key = (ev) => { if (ev.key === "Escape") setStops(null); };
    document.addEventListener("keydown", key);
    return () => { clearInterval(watch); window.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); document.removeEventListener("toggle", sync, true); document.removeEventListener("keydown", key); };
  }, [stops, at]);

  if (!stops || !box) return null;
  const s = stops[at], lastOne = at === stops.length - 1;
  return (
    <>
      <div className="tt-ring" style={box.ring} aria-hidden="true" />
      <aside className="tt" style={box.tip} aria-label={`Tour, ${at + 1} of ${stops.length}`} aria-live="polite" data-no-gloss>
        <b>{s.title}</b>
        <p>{s.text}</p>
        <div className="tt-row">
          <span className="tt-n">{at + 1} of {stops.length}</span>
          {!lastOne && <button type="button" onClick={() => setStops(null)}>Skip</button>}
          <button type="button" className="tt-next" onClick={() => (lastOne ? setStops(null) : setAt(at + 1))}>{lastOne ? "Got it" : "Next"}</button>
        </div>
        <button type="button" className="tt-never" onClick={() => { write({ ...read(), off: true }); setStops(null); }}>No more tours</button>
      </aside>
    </>
  );
}
