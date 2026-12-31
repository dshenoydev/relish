// What both entrances share (the live model's and the pre-drawn one's): where the guide stands, the path it flies,
// and the bubble that opens once it has landed. No three.js here, so the flat entrance never downloads it.
import { useLayoutEffect } from "react";

export const MET = "relish.guide.met";
export const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Where the guide stands: beside the title, clear of its letters. Page pixels of the cell's corner, and its size. */
export function homeBeside(h1) {
  const vw = document.documentElement.clientWidth, narrow = vw < 720;
  const r = document.createRange(); r.selectNodeContents(h1);
  const lines = [...r.getClientRects()].filter((q) => q.width > 2);
  const box = h1.getBoundingClientRect(), last = lines[lines.length - 1] || box;
  let size = narrow ? 118 : 196;
  let x = narrow ? vw - 4 - size * 0.86 : Math.min(vw - 4 - size * 0.86, Math.max(...lines.map((q) => q.right)) - size * 0.1);
  let feet = last.bottom - (narrow ? 0 : 10);
  // a long title reaches under the guide: stand on top of its first line instead, a little smaller
  const hits = lines.some((q) => q.right > x + size * 0.27 && q.bottom > feet - size * 0.7 && q.top < feet);
  if (hits) { size = narrow ? 96 : 150; x = vw - (narrow ? 6 : Math.max(6, vw - box.right - size * 0.2)) - size * 0.82; feet = (lines[0] || box).top + 4; }
  return { x: Math.round(x + scrollX), y: Math.round(feet + scrollY - size * 0.875), size, above: hits };
}

/** May a teasing act play here? Only where the guide stands beside the title (not on top of its first line), and its
 *  whole box sits under the top banner, so the act never reaches a word or the banner. */
export function teaseSpot(h1) {
  const h = homeBeside(h1), banner = document.querySelector(".rl-top")?.getBoundingClientRect().bottom ?? 0;
  return !h.above && h.y - scrollY >= banner;
}

/** Across from the right, one loop, round to the title. u 0..1 -> body centre in viewport pixels. */
export function flight(h, vw, H) {
  const c = h.size, R = Math.min(vw * 0.17, H * 0.11, 130);
  const top = scrollY;
  const loop = { x: vw * 0.42, y: clamp(h.y - top + c * 1.9, R * 2 + 70, H - R - 40) };
  const rest = { x: h.x + c / 2, y: h.y - top + c * 0.52 };          // body centre at home
  const bez = (a, b, d, e, u) => { const v = 1 - u; return { x: v ** 3 * a.x + 3 * v * v * u * b.x + 3 * v * u * u * d.x + u ** 3 * e.x, y: v ** 3 * a.y + 3 * v * v * u * b.y + 3 * v * u * u * d.y + u ** 3 * e.y }; };
  const low = { x: loop.x, y: loop.y + R };
  const path = (u) => {
    if (u < 0.34) return bez({ x: vw + c * 0.7, y: loop.y - R }, { x: vw * 0.85, y: loop.y - R * 0.4 }, { x: low.x + R * 2.2, y: low.y }, low, u / 0.34);
    if (u < 0.68) { const a = ((u - 0.34) / 0.34) * Math.PI * 2; return { x: loop.x - Math.sin(a) * R, y: loop.y + Math.cos(a) * R }; }
    return bez(low, { x: low.x - R * 2.4, y: low.y }, { x: rest.x - c * 1.5, y: rest.y + c * 0.1 }, { x: rest.x - c * 0.35, y: rest.y }, (u - 0.68) / 0.32);
  };
  return { path, rest, top };
}

export const FLY = 1.85;

/** Where the bubble opens from a guide standing at h. */
export function placeBubble(h, h1) {
  const vw = document.documentElement.clientWidth;
  if (vw - (h.x + h.size * 0.86) > 250) return { x: h.x + h.size * 0.9, y: h.y + h.size * 0.22, w: Math.min(350, vw - (h.x + h.size * 0.9) - 14), tail: "left" };
  const b = h1.getBoundingClientRect(), y = b.bottom + scrollY + 14, x = Math.max(8, b.left + scrollX - 6);
  const w = Math.min(vw - 16, 420);
  return { x, y, w, tail: "up", at: clamp(h.x + h.size / 2 - x, 24, w - 24), room: true };
}

/** Tells a screen reader, once, that the hello has opened. It is in the page (empty) from the start, as a live region
 *  must be; it is never painted and never part of a copied selection. */
export function Said({ say, first }) {
  return (
    <span role="status" data-no-gloss style={{ position: "fixed", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", userSelect: "none" }}>
      {say ? `${first ? "Hi, I'm your guide." : "Good to see you again."} I can walk you through this page. The choices are under Reading guide.` : ""}
    </span>
  );
}

export function Bubble({ say, first, h1Ref, box, onWalk, onRead }) {
  // on a phone the words make room under the title, so the bubble never sits on them
  useLayoutEffect(() => {
    const h1 = h1Ref.current;
    if (!say?.room || !h1 || !box.current) return undefined;
    const before = h1.style.marginBottom;
    h1.style.transition = "margin-bottom .25s ease";
    h1.style.marginBottom = `${box.current.offsetHeight + 24}px`;
    return () => { h1.style.marginBottom = before; h1.style.transition = ""; };
  }, [say]);  // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <aside ref={box} className="gd-hello" data-tail={say.tail} aria-label="Reading guide" data-no-gloss style={{ left: say.x, top: say.y, width: say.w, "--tail": `${say.at || 24}px` }}>
      <p><b>{first ? "Hi, I'm your guide." : "Good to see you again."}</b> Want me to walk you through this page, one bit at a time? Tap Next, no scrolling.</p>
      <div className="gd-offer-actions">
        <button type="button" className="gd-next" onClick={onWalk}>Walk me through</button>
        <button type="button" className="gd-plain" onClick={onRead}>I'll read myself</button>
      </div>
    </aside>
  );
}
