// Pointer handlers for a chart you can tap or drag along to pick a point (a day, a frame).
// A mouse or pen picks at once and follows while the button is held. A finger picks only by a tap or a sideways drag:
// a chart that picked the moment a finger landed changed under every scroll that happened to start on it (on
// /foods/egg the day changed, the panel's height changed with it and the page jumped 152px; relish-motion-qa,
// 1 Jan 2027). The chart needs `touch-action: pan-y`.
import { useRef } from "react";

/** pick(e) is called with the pointer event whenever a point should be picked; spread the result on the element */
export function useScrub(pick) {
  const touch = useRef(null);
  return {
    onPointerDown: (e) => { if (e.pointerType === "touch") touch.current = { x: e.clientX, y: e.clientY, side: false }; else pick(e); },
    onPointerMove: (e) => {
      if (e.pointerType !== "touch") { if (e.buttons) pick(e); return; }
      const t = touch.current;
      if (!t) return;
      const dx = Math.abs(e.clientX - t.x), dy = Math.abs(e.clientY - t.y);
      if (!t.side && dx > 10 && dx > dy * 1.5) t.side = true;
      if (t.side) pick(e);
    },
    // a tap (the finger moved under 10px) or the end of a sideways drag; not the end of a scroll, since a browser
    // does not always send pointercancel when it turns a touch into a scroll
    onPointerUp: (e) => {
      const t = touch.current;
      if (e.pointerType !== "touch" || !t) return;
      touch.current = null;
      if (t.side || Math.hypot(e.clientX - t.x, e.clientY - t.y) < 10) pick(e);
    },
    onPointerCancel: () => { touch.current = null; },
  };
}
