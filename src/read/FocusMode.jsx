// Reading help for people who walk the page themselves (the sprite guide in src/guide does the same job for those who
// want company). Two small pieces, both opt-in and kept on this device:
//   <FocusToggle/>  "Focus": while on, everything in the article except the block near the middle of the screen is
//                   softened (still readable, same 78% ink as the guide). Off by default; nothing changes until tapped.
//   <NextPart i n/> a button at the end of a part: opens the next part and takes you there. No scrolling needed.
// Neither runs while the guide is walking (body[data-gd-on]).
import { useEffect, useState } from "react";
import { isStill } from "../ui/still.js";
import "./focus.css";

const KEY = "relish.focus";
const get = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };

export function FocusToggle() {
  const [on, setOn] = useState(get);
  const flip = () => { const v = !on; setOn(v); try { localStorage.setItem(KEY, v ? "1" : "0"); } catch { /* private mode */ } };
  useEffect(() => {
    if (!on) return undefined;
    let raf = 0, marked = [];
    const clear = () => { marked.forEach((e) => e.removeAttribute("data-fx-dim")); marked = []; };
    const run = () => {
      raf = 0; clear();
      if (document.body.hasAttribute("data-gd-on")) return;
      const blocks = [...document.querySelectorAll(".ar2-secs .ar2-text > p, .ar2-secs .ar2-full-btn, .ar2-secs .rl-fold-sum")]
        .filter((el) => el.offsetParent !== null);
      const line = window.innerHeight * 0.4;
      let best = null, bd = Infinity;
      for (const el of blocks) {
        const r = el.getBoundingClientRect();
        const d = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
        if (d < bd) { bd = d; best = el; }
      }
      for (const el of blocks) if (el !== best) { el.setAttribute("data-fx-dim", ""); marked.push(el); }
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", tick, { passive: true }); window.addEventListener("resize", tick);
    document.addEventListener("toggle", tick, true);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", tick); window.removeEventListener("resize", tick); document.removeEventListener("toggle", tick, true); clear(); };
  }, [on]);
  return (
    <p className="fx-bar">
      <button type="button" className="fx-btn" aria-pressed={on} onClick={flip}>{on ? "Focus is on" : "Focus"}</button>
      <span>{on ? "Only the part you are on is full strength. Tap to turn off." : "Softens everything except the part you are reading."}</span>
    </p>
  );
}

export function NextPart({ i, n }) {
  if (i >= n - 1) return null;
  const go = () => {
    const f = document.getElementById(`part-${i + 2}`); if (!f) return;
    f.open = true;
    const sum = f.querySelector("summary");
    f.scrollIntoView({ behavior: isStill() || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    sum?.focus({ preventScroll: true });
  };
  return <p className="fx-next"><button type="button" onClick={go}>Next part: {i + 2} of {n} <span aria-hidden="true">↓</span></button></p>;
}
