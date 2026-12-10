// Pointer dragging for From Scratch: one hook, mouse + touch + pen.
//  - A drag starts after a few pixels of movement. On a scrolling strip the scroll axis stays the browser's
//    (data-pan="x" | "y" on the draggable, with the matching CSS touch-action), so a finger can still scroll the list.
//  - The thing under the pointer with [data-drop] is the target; stations, beds and tickets also pull the ghost in from
//    a little way off (the magnet), so a near miss still lands.
//  - Near the top or bottom of the window the page scrolls, so a phone can drag from the drawer up to a station.
//  - The ghost is moved straight on the DOM (no React render per move); React only hears when the target changes.
import { useEffect, useRef, useState } from "react";

const MAGNET = 56;   // px: how far a station, bed or ticket reaches out for the ghost
const EDGE = 64;     // px from the window edge where the page starts to scroll

export function parseDrop(el, x, y) {
  if (!el) return null;
  const d = el.dataset.drop || "";
  const [kind, ...rest] = d.split(":");
  const arg = rest.join(":");
  if (kind === "board") {
    const r = el.getBoundingClientRect();
    return { kind, x: Math.min(92, Math.max(8, ((x - r.left) / r.width) * 100)), y: Math.min(88, Math.max(12, ((y - r.top) / r.height) * 100)) };
  }
  if (kind === "tok") return { kind, uid: +arg, id: el.dataset.item };
  if (kind === "bed") return { kind, i: +arg };
  if (kind === "station") return { kind, tool: arg };
  if (kind === "order") return { kind, id: arg };
  if (kind === "inv") return { kind };
  return null;
}
const same = (a, b) => (a && b ? a.kind === b.kind && a.tool === b.tool && a.i === b.i && a.uid === b.uid && a.id === b.id : a === b);

/** useDrag({ onDrop(src, target), describe(src, target) -> preview }) -> { begin, drag, ghostRef } */
export function useDrag({ onDrop, describe }) {
  const ghostRef = useRef(null);
  const st = useRef(null);
  const [drag, setDrag] = useState(null);   // { src, target, preview, near }
  const cbs = useRef({ onDrop, describe });
  cbs.current = { onDrop, describe };

  useEffect(() => {
    let raf = 0;
    const place = () => {
      raf = 0;
      const s = st.current;
      if (!s || !s.on || !ghostRef.current) return;
      ghostRef.current.style.transform = `translate3d(${s.x - 32}px, ${s.y - 40}px, 0)`;
    };
    const find = (x, y) => {
      const under = document.elementFromPoint(x, y);
      let el = under?.closest?.("[data-drop]");
      let near = false;
      const kind = el?.dataset.drop?.split(":")[0];
      // the magnet: a station, bed or ticket close by beats the open counter or nothing
      if (!el || kind === "board" || kind === "inv") {
        let best = null, bd = MAGNET;
        for (const c of document.querySelectorAll('[data-drop^="station:"],[data-drop^="bed:"],[data-drop^="order:"]')) {
          const r = c.getBoundingClientRect();
          if (!r.width) continue;
          const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
          const dd = Math.hypot(dx, dy);
          if (dd < bd) { bd = dd; best = c; }
        }
        if (best) { el = best; near = true; }
      }
      return { target: parseDrop(el, x, y), el, near };
    };
    const scroller = () => {
      const s = st.current;
      if (!s || !s.on) return;
      const v = s.y < EDGE ? -Math.ceil((EDGE - s.y) / 4) : s.y > innerHeight - EDGE / 2 ? Math.ceil((s.y - innerHeight + EDGE / 2) / 4) : 0;
      if (v) { window.scrollBy(0, v); update(s.x, s.y); }
      s.scrollRaf = requestAnimationFrame(scroller);
    };
    const update = (x, y) => {
      const s = st.current;
      const f = find(x, y);
      if (!same(f.target, s.target)) {
        s.target = f.target;
        s.targetEl?.classList.remove("is-target");
        s.targetEl = f.target ? f.el : null;
        s.targetEl?.classList.add("is-target");
        setDrag({ src: s.src, target: f.target, near: f.near, preview: f.target ? cbs.current.describe(s.src, f.target) : null });
      } else if (f.target?.kind === "board") s.target = f.target;   // keep the drop point fresh
    };
    const move = (e) => {
      const s = st.current;
      if (!s || e.pointerId !== s.id) return;
      s.x = e.clientX; s.y = e.clientY;
      if (!s.on) {
        const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
        const far = Math.hypot(dx, dy) > (s.touch ? 10 : 6);
        if (!far) return;
        // the strip's own scroll direction belongs to the browser
        if ((s.pan === "x" && Math.abs(dx) > Math.abs(dy)) || (s.pan === "y" && Math.abs(dy) > Math.abs(dx))) { st.current = null; return; }
        s.on = true;
        s.srcEl?.classList.add("is-lifted");
        document.documentElement.classList.add("fs-dragging");
        setDrag({ src: s.src, target: null, preview: null });
        s.scrollRaf = requestAnimationFrame(scroller);
      }
      e.preventDefault?.();
      update(e.clientX, e.clientY);
      if (!raf) raf = requestAnimationFrame(place);
    };
    const end = (e, cancel) => {
      const s = st.current;
      if (!s || e.pointerId !== s.id) return;
      st.current = null;
      cancelAnimationFrame(s.scrollRaf);
      s.srcEl?.classList.remove("is-lifted");
      s.targetEl?.classList.remove("is-target");
      document.documentElement.classList.remove("fs-dragging");
      if (!s.on) return;
      // swallow the click that follows a drag
      const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      window.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 60);
      const f = cancel ? { target: null } : find(e.clientX, e.clientY);
      setDrag(null);
      if (f.target) cbs.current.onDrop(s.src, f.target, { x: e.clientX, y: e.clientY, el: f.el });
    };
    const up = (e) => end(e, false);
    const cancel = (e) => end(e, true);
    const key = (e) => { if (e.key === "Escape" && st.current?.on) end({ pointerId: st.current.id }, true); };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("fs-dragging");
    };
  }, []);

  /** onPointerDown={(e) => begin(e, src)} on anything draggable */
  const begin = (e, src) => {
    if (e.button != null && e.button !== 0) return;
    const el = e.currentTarget;
    st.current = { src, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType === "touch", pan: el.dataset.pan, srcEl: el, target: null, targetEl: null };
  };
  return { begin, drag, ghostRef };
}
