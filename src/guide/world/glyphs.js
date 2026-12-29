// What a letter looks like, from the browser's own rasteriser: draw it on a canvas in the element's computed font, then
// flood-fill from the border. Pixels the flood cannot reach and that are not ink are the counters (the holes of O, e, p, 8).
// No font files are read, so variable axes, optical size, synthetic bold and fallback fonts are whatever the page uses.

const INK = 110;                    // alpha (0..255) from which a pixel counts as stroke
const cache = new Map();

export const fontOf = (cs) => ({
  css: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
  size: parseFloat(cs.fontSize), transform: cs.textTransform,
});

/** Components of non-ink pixels not connected to the border, biggest first. a: Uint8 ink flags. */
export function counters(a, w, h) {
  const seen = new Uint8Array(w * h), stack = [];
  const fill = (start, out) => {
    stack.push(start); seen[start] = 1;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w;
      if (out) { out.n++; out.x0 = Math.min(out.x0, x); out.x1 = Math.max(out.x1, x + 1); out.y0 = Math.min(out.y0, y); out.y1 = Math.max(out.y1, y + 1); out.sx += x; out.sy += y; }
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1])
        if (j >= 0 && !seen[j] && !a[j]) { seen[j] = 1; stack.push(j); }
    }
  };
  for (let x = 0; x < w; x++) for (const i of [x, (h - 1) * w + x]) if (!seen[i] && !a[i]) fill(i);
  for (let y = 0; y < h; y++) for (const i of [y * w, y * w + w - 1]) if (!seen[i] && !a[i]) fill(i);
  const found = [];
  for (let i = 0; i < w * h; i++) if (!seen[i] && !a[i]) {
    const c = { n: 0, x0: w, x1: 0, y0: h, y1: 0, sx: 0, sy: 0 };
    fill(i, c);
    if (c.n > 6) found.push(c);
  }
  return found.sort((p, q) => q.n - p.n);
}

/**
 * The glyph `ch` in `font` (from fontOf). CSS pixels relative to the pen origin on the baseline (y down):
 * { asc, desc, adv, box: { x0, y0, x1, y1 } (ink bounds), ink: { canvas, x, y, w, h }, holes: [{ x0, y0, x1, y1, cx, cy }] }
 */
export function glyph(ch, font) {
  const key = font.css + "|" + ch;
  let g = cache.get(key);
  if (g) return g;
  const ss = Math.max(2, Math.min(8, 192 / font.size));   // supersample: a 17 px letter is traced at about 136 px of detail
  const side = Math.ceil(font.size * 2 * ss), pad = font.size * 0.4, base = font.size * 1.4;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = side;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.scale(ss, ss);                                         // the font keeps its real size, so optical sizing matches the page
  c.font = font.css; c.textBaseline = "alphabetic"; c.fillStyle = "#000";
  c.fillText(ch, pad, base);
  const m = c.measureText(ch);
  const data = c.getImageData(0, 0, side, side).data;
  const a = new Uint8Array(side * side);
  let x0 = side, x1 = 0, y0 = side, y1 = 0;
  for (let i = 0; i < a.length; i++) if ((a[i] = data[i * 4 + 3] >= INK ? 1 : 0)) {
    const x = i % side, y = (i - x) / side;
    if (x < x0) x0 = x; if (x >= x1) x1 = x + 1; if (y < y0) y0 = y; if (y >= y1) y1 = y + 1;
  }
  const box = x1 > x0 ? { x0: x0 / ss - pad, x1: x1 / ss - pad, y0: y0 / ss - base, y1: y1 / ss - base } : null;
  const holes = counters(a, side, side).map((h) => ({
    x0: h.x0 / ss - pad, x1: h.x1 / ss - pad, y0: h.y0 / ss - base, y1: h.y1 / ss - base,
    cx: h.sx / h.n / ss - pad, cy: h.sy / h.n / ss - base,
  }));
  g = { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent, adv: m.width, ink: { canvas, x: -pad, y: -base, w: side / ss, h: side / ss }, holes, box };
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  cache.set(key, g);
  return g;
}
