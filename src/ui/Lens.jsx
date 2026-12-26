// The UV lens: a draggable circle that shows the page underneath in the OTHER world ("shine a UV light to reveal
// the grounded version", or the friendly one). Works by cloning #root into data-world="<other>" and clipping it to
// a circle; every world difference is CSS (see world.jsx), so the clone renders correctly with no React of its own.
// The slider grows the lens up to the whole screen, so a reader can cross over gradually. "Keep this" switches.
// The button lives in the top bar; the overlay is portalled to <body> (outside #root, so it never clones itself).
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useWorld, other, WORLD_LABEL } from "./world.jsx";
import "./ui.css";

const subs = new Set();
let lensOn = false;
export const toggleLens = (v = !lensOn) => { lensOn = v; subs.forEach((f) => f(v)); };
function useLensOn() {
  const [on, set] = useState(lensOn);
  useEffect(() => { subs.add(set); return () => subs.delete(set); }, []);
  return on;
}

export function LensButton() {
  const on = useLensOn();
  return (
    <button type="button" className="rl-key rl-lens-btn" aria-pressed={on} onClick={() => toggleLens()}
      title="Other look: drag the lens over the page to see the other version underneath over the page to see the other version underneath">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="12" height="12" rx="3" /><rect x="9" y="9" width="12" height="12" rx="3" strokeDasharray="2.5 3" /><path d="M17 3v3M15.5 4.5h3" />
      </svg>
      <span className="rl-sr">Other-look lens</span>
    </button>
  );
}

function copyCanvases(from, to) {
  const a = from.querySelectorAll("canvas"), b = to.querySelectorAll("canvas");
  a.forEach((c, i) => { try { b[i]?.getContext("2d")?.drawImage(c, 0, 0); } catch {} });
}

function LensOverlay() {
  const [world, setWorld] = useWorld();
  const there = other(world);
  const view = useRef(null), clone = useRef(null);
  const [pos, setPos] = useState(() => ({ x: innerWidth / 2, y: Math.min(innerHeight * 0.45, 360) }));
  const [r, setR] = useState(() => Math.min(150, innerWidth * 0.32));
  const maxR = Math.ceil(Math.hypot(innerWidth, innerHeight));

  const sync = useCallback(() => {
    if (clone.current) clone.current.style.transform = `translate(${-scrollX}px, ${-scrollY}px)`;
  }, []);
  const rebuild = useCallback(() => {
    const root = document.getElementById("root");
    if (!root || !view.current) return;
    const c = root.cloneNode(true);
    c.removeAttribute("id");
    c.className = "rl-lens-clone";
    c.setAttribute("aria-hidden", "true");
    c.setAttribute("inert", "");
    c.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    // the real sticky bar stays on top of the lens; the clone's copy would scroll away
    c.querySelectorAll(".rl-top").forEach((el) => { el.style.visibility = "hidden"; });
    c.querySelectorAll("img[loading=lazy]").forEach((el) => el.setAttribute("loading", "eager"));
    copyCanvases(root, c);
    view.current.replaceChildren(c);
    clone.current = c;
    sync();
  }, [sync]);

  useEffect(() => {
    rebuild();
    let t = 0;
    const later = () => { clearTimeout(t); t = setTimeout(rebuild, 250); };
    const mo = new MutationObserver(later);
    mo.observe(document.getElementById("root"), { subtree: true, childList: true, attributes: true, characterData: true });
    const onScroll = () => requestAnimationFrame(sync);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", later);
    const esc = (e) => { if (e.key === "Escape") toggleLens(false); };
    addEventListener("keydown", esc);
    return () => { mo.disconnect(); clearTimeout(t); removeEventListener("scroll", onScroll); removeEventListener("resize", later); removeEventListener("keydown", esc); };
  }, [rebuild, sync]);

  const drag = (e) => {
    e.preventDefault();
    const grip = e.currentTarget;
    grip.setPointerCapture(e.pointerId);
    const off = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    const move = (ev) => setPos({ x: Math.max(0, Math.min(innerWidth, ev.clientX - off.x)), y: Math.max(0, Math.min(innerHeight, ev.clientY - off.y)) });
    const up = () => { grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", up); grip.removeEventListener("pointercancel", up); };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up);
    grip.addEventListener("pointercancel", up);
  };
  const keys = (e) => {
    const d = e.shiftKey ? 40 : 12, k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (k) { e.preventDefault(); setPos((p) => ({ x: p.x + k[0], y: p.y + k[1] })); }
  };

  return (
    <div className="rl-lens" style={{ "--lens-x": pos.x + "px", "--lens-y": pos.y + "px", "--lens-r": r + "px" }}>
      <div className="rl-lens-view" ref={view} data-world={there} />
      <div className="rl-lens-ring" aria-hidden="true" />
      <button type="button" className="rl-lens-grip" onPointerDown={drag} onKeyDown={keys}
        aria-label={`Move the lens (arrow keys). It shows the ${WORLD_LABEL[there]} version.`}>drag</button>
      <div className="rl-lens-size">
        <label>
          <span className="rl-sr">Lens size</span>
          <input type="range" min={50} max={maxR} value={r} onChange={(e) => setR(Number(e.target.value))} />
        </label>
        <button type="button" onClick={() => { setWorld(there); toggleLens(false); }}>Keep {WORLD_LABEL[there]}</button>
        <button type="button" onClick={() => toggleLens(false)} aria-label="Close the lens">✕</button>
      </div>
    </div>
  );
}

export default function Lens() {
  const on = useLensOn();
  if (!on || typeof document === "undefined") return null;
  return createPortal(<LensOverlay />, document.body);
}
