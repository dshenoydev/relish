// Clicking the Relish logo or any link to Home ("/") from another page plays a citrus slice (Amit, 2026-12-22): eight
// wedges fly in from the edges and close into one whole slice centred on the logo, with a slight zoom towards it. The
// new page mounts behind the closed slice, which is held closed until the page has text (at most 2.5 s, so never a
// blank screen). Then the wedges part along their own lines and slide away: about 0.9 s in all. Built in SVG, not video.
// Not played: on back or forward (no click), on first load (the opening plays), and when already on Home (that just
// scrolls to the top). Reduced motion, "Keep things still" or the overstimulated button: a plain fade.
// A click during the slice is never lost: a link clicked meanwhile is queued and taken as soon as the slice opens.
// The overlay ignores pointers, so the link under it still receives the click.
// Stages: pre (wedges outside, no motion yet) -> in -> wait (held closed, the new page loads) -> out -> gone.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CITRUS_MARK } from "./citrusMark.js";
import { FORCE_MOTION } from "../story/motion";
import "./citrus.css";

const N = 8;                          // segments of the slice
const IN = 420, OUT = 420, WAIT_MAX = 2500;
const TURN = (2 * Math.PI) / N;
const START = -Math.PI / 2;           // the first segment starts at the top

const isReduced = () => {
  const d = document.documentElement.dataset;
  if (d.still !== undefined) return true;
  if (Number(d.calm) >= 1) return true;
  return !FORCE_MOTION && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
};
const isHome = (p) => p.replace(/\/+$/, "") === "";
const pageReady = () => { const m = document.querySelector("main"); return !!m && m.innerText.trim().length > 80; };

// one segment of a disc of radius r, from its centre (0,0), between angles a0 and a1
const seg = (r, a0, a1) => {
  const p = (a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  return `M0 0 L${p(a0)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p(a1)} Z`;
};

export default function CitrusHome() {
  useLocation();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);     // { mode, cx, cy, R, stage }
  const busy = useRef(false), pending = useRef(null), timers = useRef([]), frame = useRef(0);

  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); cancelAnimationFrame(frame.current); }, []);

  function finish() {
    setShow(null);
    busy.current = false;
    delete document.documentElement.dataset.citrus;
    const next = pending.current; pending.current = null;
    if (next && next !== location.pathname + location.search + location.hash) navigate(next);
  }

  function start(cx, cy, dest) {
    busy.current = true;
    document.documentElement.dataset.citrus = "1";    // RouteTransition keeps its tiles off while this runs
    const W = window.innerWidth, H = window.innerHeight;
    const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 24;   // closed, the slice covers the screen
    const mode = isReduced() ? "fade" : "slice";
    setShow({ mode, cx, cy, R, stage: "pre" });
    // next frame: the wedges are outside; now let them fly in
    frame.current = requestAnimationFrame(() => frame.current = requestAnimationFrame(() => setShow((s) => s && { ...s, stage: "in" })));
    later(() => {
      navigate(dest);                                  // the page mounts behind the closed slice
      setShow((s) => s && { ...s, stage: "wait" });
      const t0 = performance.now();
      const poll = () => {
        if (pageReady() || performance.now() - t0 > WAIT_MAX) { setShow((s) => s && { ...s, stage: "out" }); later(finish, OUT); return; }
        later(poll, 60);
      };
      later(poll, 80);
    }, IN);
  }

  useEffect(() => {
    const onClick = (ev) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = ev.target.closest?.("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let u; try { u = new URL(a.href, location.href); } catch { return; }
      if (u.origin !== location.origin) return;
      const dest = u.pathname + u.search + u.hash;
      if (busy.current) { ev.preventDefault(); pending.current = dest; return; }   // never lost: taken when the slice opens
      if (!isHome(u.pathname)) return;
      ev.preventDefault();
      if (isHome(location.pathname)) { window.scrollTo({ top: 0, behavior: isReduced() ? "auto" : "smooth" }); return; }
      const r = a.getBoundingClientRect();
      start(r.left + r.width / 2, r.top + r.height / 2, dest);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  if (!show) return null;
  const { mode, cx, cy, R, stage } = show;

  if (mode === "fade") {
    return <div className={`rl-cit-fade is-${stage}`} aria-hidden="true" />;
  }

  const W = window.innerWidth, H = window.innerHeight;
  const open = stage === "out", closed = stage === "wait";
  // where each wedge sits: far outside (pre), on the slice (in, wait), pulled apart outward (out)
  const offset = (r) => (stage === "pre" ? 2.4 * R : open ? 1.25 * R : 0);
  const zoom = stage === "in" || closed ? 1.05 : 1;

  return (
    <svg className={`rl-cit is-${stage}`} width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <g className="rl-cit-zoom" style={{ transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px` }}>
        {Array.from({ length: N }, (_, i) => {
          const a0 = START + i * TURN, a1 = a0 + TURN, mid = (a0 + a1) / 2;
          const o = offset(R);
          const tx = Math.cos(mid) * o, ty = Math.sin(mid) * o;
          return (
            <g key={i} className="rl-cit-w" style={{ transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)` }}>
              <g transform={`translate(${cx} ${cy})`}>
                <path className="rl-cit-rind" d={seg(R, a0, a1)} />
                <path className="rl-cit-pulp" d={seg(R * 0.9, a0, a1)} />
                <path className="rl-cit-juice" d={seg(R * 0.8, a0, a1)} />
              </g>
            </g>
          );
        })}
      </g>
      <g className={`rl-cit-centre${open ? " is-gone" : ""}`}>
        <circle cx={cx} cy={cy} r="34" />
        <image href={CITRUS_MARK} x={cx - 24} y={cy - 24} width="48" height="48" />
      </g>
    </svg>
  );
}
