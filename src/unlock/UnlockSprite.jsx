// The "insight unlocked" moment (Amit, 2026-12-22): a whole citrus fruit cracks open at the edge and one glowing segment
// flies into the basket. It is a pre-rendered sprite sheet (Blender, transparent), played frame by frame, about 1 s.
// It never covers text (the parent places it at the edge, pointer-events none) and never moves the page.
// Reduced motion and calm: the last frame only (the segment is in the basket), with no movement.
import { useEffect, useRef } from "react";
import "./unlock.css";

const COLS = 4, ROWS = 6, FRAMES = 24, FPS = 24;

export default function UnlockSprite({ sheet = "/intros/unlock/sheet.webp", cell = 160, onDone, className = "" }) {
  const el = useRef(null);
  useEffect(() => {
    const node = el.current; if (!node) return undefined;
    const pos = (i) => `${-(i % COLS) * cell}px ${-Math.floor(i / COLS) * cell}px`;
    const reduced = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || Number(document.documentElement.dataset.calm) >= 1 || document.documentElement.dataset.still !== undefined;
    if (reduced) { node.style.backgroundPosition = pos(FRAMES - 1); const t = setTimeout(() => onDone?.(), 600); return () => clearTimeout(t); }
    let raf = 0, t0 = 0, last = -1;
    const tick = (now) => {
      if (!t0) t0 = now;
      const i = Math.min(FRAMES - 1, Math.floor(((now - t0) / 1000) * FPS));
      if (i !== last) { last = i; node.style.backgroundPosition = pos(i); }
      if (i >= FRAMES - 1) { onDone?.(); return; }
      raf = requestAnimationFrame(tick);
    };
    node.style.backgroundPosition = pos(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cell, onDone]);
  return (
    <div ref={el} className={`unlock-sprite ${className}`.trim()} aria-hidden="true"
      style={{ width: cell, height: cell, backgroundImage: `url(${sheet})`, backgroundSize: `${cell * COLS}px ${cell * ROWS}px`, backgroundRepeat: "no-repeat" }} />
  );
}
