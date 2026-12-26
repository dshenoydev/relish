// The sprite's mark: a soft brush stroke under the sentence, drawn behind the text from the range's line boxes.
// It lives inside the sentence's own element (the host). The host becomes a stacking context (position relative, z-index 0),
// so the mark at z-index -1 paints above the cards behind it and below the host's text. Colours come from --gd-mark (built from --rl-* tokens). ::highlight is only the fallback.
// Lines of text are drawn one after another, left to right; the strokes have an uneven edge (irregular corner radii).

const CLASS = "gd-mark";
const STROKE_MS = 500;   // the whole stroke, all lines together

/** Remove the mark from its host (called before a new mark, and on leaving the step); the host's own style is restored. */
export function clearMark(host) {
  if (!host) return;
  host.querySelectorAll(`:scope > .${CLASS}`).forEach((n) => n.remove());
  if (host.dataset.gdMarkHost) { host.style.position = host.dataset.gdPos || ""; host.style.zIndex = host.dataset.gdZ || ""; delete host.dataset.gdMarkHost; }
}

/** One rectangle per line of the range: rects on the same line merged. Coordinates are relative to the section. */
export function lineBoxes(range, host) {
  if (!range || !host) return [];
  const cr = host.getBoundingClientRect();
  const rects = [...range.getClientRects()].filter((r) => r.width > 2 && r.height > 2).sort((a, b) => a.top - b.top || a.left - b.left);
  const lines = [];
  for (const r of rects) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.top - r.top) < r.height * 0.5) {
      last.left = Math.min(last.left, r.left); last.right = Math.max(last.right, r.right);
      last.top = Math.min(last.top, r.top); last.bottom = Math.max(last.bottom, r.bottom);
    } else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
  }
  return lines.map((l) => {
    const h = l.bottom - l.top;
    // a brush sits low on the letters: cover the lower two thirds of the line box, a little past the ends
    return { x: l.left - cr.left - 4, y: l.top - cr.top + h * 0.2, w: (l.right - l.left) + 8, h: h * 0.74 };
  });
}

/**
 * Paint the stroke. still: no motion, the finished mark simply appears. Returns the layer (or null when there is no
 * range, e.g. the browser cannot give rects; the caller then falls back to ::highlight).
 */
export function paintMark(host, range, { still = false, flourish = null } = {}) {
  clearMark(host);
  const boxes = lineBoxes(range, host);
  if (!boxes.length) return null;
  if (getComputedStyle(host).position === "static") { host.dataset.gdPos = host.style.position; host.dataset.gdZ = host.style.zIndex; host.style.position = "relative"; }
  host.dataset.gdMarkHost = "1"; host.style.zIndex = "0";
  const layer = document.createElement("div");
  layer.className = CLASS;
  layer.setAttribute("aria-hidden", "true");
  const n = boxes.length;
  const dur = still ? 0 : Math.min(220, STROKE_MS);
  const gap = still || n === 1 ? 0 : (STROKE_MS - dur) / (n - 1);
  const anims = [];
  boxes.forEach((b, i) => {
    const s = document.createElement("span");
    // uneven edge: each line gets its own corner radii, so the wash never reads as a rectangle
    const k = (i * 37) % 5;
    s.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;` +
      `border-radius:${4 + k}px ${9 - k}px ${3 + k}px ${10 - k}px / ${7 - k}px ${4 + k}px ${9 - k}px ${5 + k}px`;
    layer.appendChild(s);
    if (!still && window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) {
      anims.push(s.animate([{ transform: "scaleX(0)", transformOrigin: "0 50%" }, { transform: "scaleX(1)", transformOrigin: "0 50%" }],
        { duration: dur, delay: i * gap, fill: "both", easing: "cubic-bezier(.3,.7,.2,1)" }));
    }
  });
  host.prepend(layer);
  if (flourish && !still && typeof flourish === "function") {
    const last = boxes[n - 1];
    anims.length && anims[anims.length - 1].finished.then(() => flourish(host, last.x + last.w, last.y + last.h / 2), () => {});
  }
  return layer;
}

/** Contrast of the ink on the mark, measured on the real colours (blended over the paper). Used by the walk report. */
export function markContrast(host) {
  const layer = host?.querySelector(`:scope > .${CLASS}`);
  if (!layer) return null;
  const parse = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) || [0, 0, 0]; return m.slice(0, 3); };
  const lum = (rgb) => { const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const span = layer.firstElementChild;
  if (!span) return null;
  const mark = parse(getComputedStyle(span).backgroundColor);
  const ink = parse(getComputedStyle(host).color);
  const L1 = lum(mark), L2 = lum(ink);
  return Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100;
}
