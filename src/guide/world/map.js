// The collision map: the text and blocks near the viewport as rectangles in document coordinates. It only reads the
// page. It is built when a behaviour asks for it and thrown away on scroll, resize or reflow, so scrolling costs nothing.

export const HOLED = /[OoeadpbqgDPRQ0689]/;
const SKIP = "nav, header.rl-top, footer, button, input, textarea, select, script, style, svg, [aria-hidden='true'], .gd-layer, .gd-bar, .sr-only";

let cached = null, watching = null;
export const stats = { builds: 0, ms: 0, glyphs: 0, lines: 0 };
export const invalidate = () => { cached = null; };

function build() {
  const t0 = performance.now();
  const root = document.querySelector("main") || document.body;
  const vh = window.innerHeight, sx = window.scrollX, sy = window.scrollY;
  const top = document.querySelector(".rl-top")?.getBoundingClientRect().bottom || 0;
  const near = (r) => r.bottom > -40 && r.top < vh + 40 && r.width > 0;
  const doc = (r) => ({ left: r.left + sx, right: r.right + sx, top: r.top + sy, bottom: r.bottom + sy, width: r.width, height: r.height });
  const lines = [], glyphs = [], blocks = [];
  const range = document.createRange(), ok = new Map();
  const shown = (el) => {
    let v = ok.get(el);
    if (v === undefined) {
      // a display:contents wrapper has no box and reports "not visible": ask the box its words are laid out in
      let box = el;
      while (box.parentElement && getComputedStyle(box).display === "contents") box = box.parentElement;
      v = !el.closest(SKIP) && getComputedStyle(el).visibility !== "hidden" && (box.checkVisibility ? box.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : box.offsetParent !== null);
      ok.set(el, v);
    }
    return v;
  };
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const el = node.parentElement, text = node.nodeValue;
    if (!el || !/\S/.test(text)) continue;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter(near);
    if (!rects.length || !shown(el)) continue;            // position first: style questions only for text near the screen
    for (const r of rects) lines.push({ ...doc(r), el });
    for (let i = 0; i < text.length; i++) {
      if (!HOLED.test(text[i])) continue;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width > 1 && near(r) && r.top > top) glyphs.push({ ch: text[i], node, i, el, rect: doc(r) });
    }
  }
  // surfaces for later behaviours (climb a card edge, sit on a picture)
  for (const el of root.querySelectorAll("img, figure, details, h1, h2, h3, [class*='card']")) {
    const r = el.getBoundingClientRect();
    if (near(r) && r.height > 8) blocks.push({ ...doc(r), el });
  }
  stats.builds++; stats.ms = performance.now() - t0; stats.glyphs = glyphs.length; stats.lines = lines.length;
  return { lines, glyphs, blocks, top: top + sy, view: { left: sx, right: sx + document.documentElement.clientWidth, top: sy + top, bottom: sy + vh }, ms: stats.ms };
}

/** The current map (rebuilt only if something moved since the last one). */
export function getMap() { return (cached ||= build()); }

/** Listen for the things that move text. Returns a stop function. */
export function watch(onMove) {
  if (watching) return watching;
  const moved = () => { invalidate(); onMove?.(); };
  const opts = { passive: true, capture: true };
  window.addEventListener("scroll", moved, opts);
  window.addEventListener("resize", moved, opts);
  let first = true;
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (first) { first = false; return; } moved(); });
  ro?.observe(document.body);
  document.fonts?.addEventListener?.("loadingdone", moved);
  watching = () => {
    window.removeEventListener("scroll", moved, opts); window.removeEventListener("resize", moved, opts);
    ro?.disconnect(); document.fonts?.removeEventListener?.("loadingdone", moved);
    watching = null; cached = null;
  };
  return watching;
}
