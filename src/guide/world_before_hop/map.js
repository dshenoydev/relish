// The collision map: the text and blocks near the viewport as rectangles in document coordinates. It only reads the
// page. It is built when a behaviour asks for it and thrown away on scroll, resize or reflow, so scrolling costs nothing.
// The build is a generator: prepare() runs it in short slices between frames; getMap() runs what is left at once.
import { glyph, fontOf } from "./glyphs.js";

export const HOLED = /[OoeadpbqgDPRQ0689]/;
const SKIP = "nav, header.rl-top, footer, button, input, textarea, select, script, style, svg, [aria-hidden='true'], .gd-layer, .gd-bar, .sr-only";
const SLICE_MS = 5;          // how long one slice may work before it gives the frame back
const BAND = 40;             // px above and below the viewport that are still mapped

/** A card the eye can see the edge of. */
export function edged(el) {
  if (el.tagName === "IMG") return true;           // a figure or details has only the edge its own style gives it
  if (/^H[1-6]$/.test(el.tagName)) return false;
  const cs = getComputedStyle(el);
  return (parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0) || cs.boxShadow !== "none" || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && parseFloat(cs.borderTopLeftRadius) > 0);
}

let cached = null, watching = null, job = null, version = 0;
export const stats = { builds: 0, ms: 0, slices: 0, maxSlice: 0, glyphs: 0, lines: 0 };
export const invalidate = () => { cached = null; job = null; version++; };

const near = (r, vh) => r.bottom > -BAND && r.top < vh + BAND && r.width > 0;
const doc = (r, sx = window.scrollX, sy = window.scrollY) => ({ left: r.left + sx, right: r.right + sx, top: r.top + sy, bottom: r.bottom + sy, width: r.width, height: r.height });

// yields often; the driver decides whether to stop there
function* builder() {
  const root = document.querySelector("main") || document.body;
  const vh = window.innerHeight, sx = window.scrollX, sy = window.scrollY;
  const top = document.querySelector(".rl-top")?.getBoundingClientRect().bottom || 0;
  const lines = [], glyphs = [], blocks = [], texts = [];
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
  // only the band near the screen: a whole section far above or below is skipped without visiting its words
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (n.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
      if (n.matches("script, style, svg")) return NodeFilter.FILTER_REJECT;
      if (!n.firstElementChild) return NodeFilter.FILTER_SKIP;          // a leaf: its own text is measured anyway
      const r = n.getBoundingClientRect();
      return r.height > 0 && (r.bottom < -vh / 2 || r.top > vh * 1.5) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
    },
  });
  let count = 0;
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (++count % 12 === 0) yield;
    const el = node.parentElement, text = node.nodeValue;
    if (!el || !/\S/.test(text)) continue;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => near(r, vh));
    if (!rects.length || !shown(el)) continue;            // position first: style questions only for text near the screen
    for (const r of rects) lines.push({ ...doc(r, sx, sy), el });
    texts.push({ node, el });
    for (let i = 0; i < text.length; i++) {
      if (!HOLED.test(text[i])) continue;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width > 1 && near(r, vh) && r.top > top) glyphs.push({ ch: text[i], node, i, el, rect: doc(r, sx, sy) });
      if (glyphs.length % 16 === 0) yield;
    }
  }
  yield;
  // surfaces (climb a card edge, sit on a picture)
  for (const el of root.querySelectorAll("img, figure, details, h1, h2, h3, [class*='card'], section, aside, div, li, blockquote, table")) {
    const r = el.getBoundingClientRect();
    if (++count % 12 === 0) yield;
    if (!near(r, vh) || r.height <= 8) continue;
    // not there to the eye (a reading mode holding it back): nothing to stand on
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    // a plain box is a surface only if it is big enough to hold on to and has an edge to hold
    if (!el.matches("img, figure, details, h1, h2, h3, [class*='card']") && (r.width < 140 || r.height < 70 || !shown(el) || !edged(el))) continue;
    blocks.push({ ...doc(r, sx, sy), el });
  }
  const found = new Map();
  return {
    lines, glyphs, blocks, top: top + sy,
    view: { left: sx, right: sx + document.documentElement.clientWidth, top: sy + top, bottom: sy + vh },
    /** Every character matching `re` (not global) near the screen, as { ch, node, i, el, rect }. Scanned when first asked. */
    chars(re) {
      let out = found.get(String(re));
      if (out) return out;
      out = [];
      const rg = document.createRange();
      for (const { node, el } of texts) {
        const text = node.nodeValue;
        for (let i = 0; i < text.length; i++) {
          if (!re.test(text[i])) continue;
          rg.setStart(node, i); rg.setEnd(node, i + 1);
          const r = rg.getBoundingClientRect();
          if (r.width > 1 && near(r, vh) && r.top > top) out.push({ ch: text[i], node, i, el, rect: doc(r) });
        }
      }
      found.set(String(re), out);
      return out;
    },
    place,
  };
}

/**
 * Where a character's ink really is, document px: { ch, size, base, g (see glyphs.js), ink: {left,right,top,bottom},
 * mask: {ink,x,y,w,h} } — or null if its box cannot be lined up with the glyph or something lies over it.
 */
export function place(c) {
  const font = fontOf(getComputedStyle(c.el));
  const ch = font.transform === "uppercase" ? c.ch.toUpperCase() : font.transform === "lowercase" ? c.ch.toLowerCase() : c.ch;
  const g = glyph(ch, font);
  const r = c.rect;
  if (!g.box || r.width < g.adv * 0.85 || r.width > g.adv * 1.4) return null;
  const hit = document.elementFromPoint(r.left - window.scrollX + r.width / 2, r.top - window.scrollY + r.height / 2);
  if (!hit || (hit !== c.el && !c.el.contains(hit) && !hit.contains(c.el))) return null;
  const base = r.top + (r.height - g.asc - g.desc) / 2 + g.asc;
  return {
    ch, size: font.size, base, g,
    ink: { left: r.left + g.box.x0, right: r.left + g.box.x1, top: base + g.box.y0, bottom: base + g.box.y1 },
    mask: { ink: g.ink.canvas, x: r.left + g.ink.x, y: base + g.ink.y, w: g.ink.w, h: g.ink.h },
  };
}

// run one slice; true when the map is finished
function slice(budget) {
  const t0 = performance.now();
  let step;
  do step = job.gen.next(); while (!step.done && performance.now() - t0 < budget);
  const dt = performance.now() - t0;
  job.ms += dt; job.n++; job.max = Math.max(job.max, dt);
  if (!step.done) return false;
  cached = step.value;
  cached.ms = job.ms;
  Object.assign(stats, { builds: stats.builds + 1, ms: job.ms, slices: job.n, maxSlice: job.max, glyphs: cached.glyphs.length, lines: cached.lines.length });
  job = null;
  return true;
}
const start = () => (job ||= { gen: builder(), ms: 0, n: 0, max: 0 });

/** The current map, finished now if need be (rebuilt only if something moved since the last one). */
export function getMap() {
  if (cached) return cached;
  start(); slice(Infinity);
  return cached;
}

/** Give the browser a turn: an idle moment if there is one, soon anyway. */
export const breathe = () => new Promise((res) => (window.requestIdleCallback ? requestIdleCallback(() => res(), { timeout: 60 }) : setTimeout(res, 16)));

/** Build the map in slices of a few milliseconds. Resolves to the map, or null if the page kept moving. */
export async function prepare() {
  for (let tries = 0; tries < 3; tries++) {
    const v = version;
    while (!cached && v === version) {
      await breathe();
      if (cached || v !== version) break;
      start(); slice(SLICE_MS);
    }
    if (cached && v === version) return cached;
  }
  return null;
}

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
  // words change, a reading mode turns a page or brings a piece in, a fold opens: none of these need resize anything
  // (only the finished map is dropped, not a build under way: a page that keeps ticking must still get a map)
  const stale = () => { cached = null; };
  const mo = new MutationObserver(stale);
  const main = document.getElementById("root");
  if (main) mo.observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden", "open", "data-rm-now", "data-rm-past", "data-rm-wait", "data-rm-off"] });
  window.addEventListener("transitionend", stale, opts);
  watching = () => {
    window.removeEventListener("scroll", moved, opts); window.removeEventListener("resize", moved, opts);
    ro?.disconnect(); mo.disconnect(); window.removeEventListener("transitionend", stale, opts); document.fonts?.removeEventListener?.("loadingdone", moved);
    watching = null; invalidate();
  };
  return watching;
}
