// Where the real edges are, for contact: the top of the printed ink (and of drawn card and picture edges) under a
// sprite's feet, the left face of a letter at a given height, and the underside of the drawn body. Not a behaviour.
import { charsAt, edges } from "./ledge.js";
import { edgesOf } from "./perch-kit.js";

/** The highest surface under document columns [x0, x1] between y0 and y1: { x, y } or null. Standing on it, one foot
 *  is on it exactly and none is inside anything. Words count by their glyph outlines, not their line boxes. */
export function ground(map, x0, x1, y0, y1, { text = true } = {}) {
  let best = null;
  const take = (y, x) => { if (y >= y0 && y <= y1 && (!best || y < best.y)) best = { x, y }; };
  // text: false = blank paper and drawn edges only (a behaviour that must never stand on a word passes it)
  for (const q of text ? map.lines : []) {
    if (q.right <= x0 || q.left >= x1 || q.bottom < y0 || q.top > y1) continue;
    for (const c of charsAt(map, q.el, x0, x1, (q.top + q.bottom) / 2)) {
      const a = Math.max(x0, c.ink.left), b = Math.min(x1, c.ink.right);
      const e = b > a && edges(c, a, b);
      if (e) take(e.top, (a + b) / 2);
    }
  }
  for (const e of edgesOf(map)) if (e.over && e.right > x0 && e.left < x1) take(e.top, (Math.max(x0, e.left) + Math.min(x1, e.right)) / 2);
  return best;
}

/** Centre of the body to the lowest painted row, px, for a frame of the sheet drawn `h` tall. `study`: warmRig's. */
export const solesOf = (study, meta, frame, h) => (study.poses[frame].soles / (meta.feet - meta.box[1])) * h;

/** The left face of a placed letter (map.place) at document height y. */
export function leftInk(p, y) {
  const c = p.mask.ink, k = c.width / p.mask.w, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  const at = Math.round((Math.max(p.ink.top + 1, Math.min(p.ink.bottom - 1, y)) - p.mask.y) * k);
  for (let x = 0; x < c.width; x++) if (d[(at * c.width + x) * 4 + 3] >= 110) return p.mask.x + x / k;
  return p.ink.left;
}

/** How far below the body's centre the torso art is painted in the document column x (state s, not turned). */
export function underside(meta, art, s, x) {
  const dw = s.w / (meta.box[2] - meta.box[0]), dh = s.h / (meta.feet - meta.box[1]), n = art.width;
  const col = Math.max(0, Math.min(n - 1, Math.round(((x - (s.x - s.w / 2 - meta.box[0] * dw)) / dw) * n)));
  const d = art.getContext("2d").getImageData(col, 0, 1, n).data;
  let y = n - 1;
  while (y > 0 && d[y * 4 + 3] <= 128) y--;
  return -s.h / 2 - meta.box[1] * dh + ((y + 1) / n) * dh;
}

/** Can the eye see this picture's left (side -1) or right (1) edge? A white photo on white paper has nothing to hold. */
export function sideSeen(img, side) {
  if (!img.complete || !img.naturalWidth) return false;
  try {
    const page = [document.body, document.documentElement].map((e) => getComputedStyle(e).backgroundColor).find((c) => !/,\s*0\)$/.test(c) && c !== "transparent") || "rgb(255,255,255)";
    const c = document.createElement("canvas"); c.width = 1; c.height = 32;
    const g = c.getContext("2d", { willReadFrequently: true });
    const nw = img.naturalWidth, nh = img.naturalHeight, strip = (3 * nw) / Math.max(1, img.clientWidth);
    g.fillStyle = page; g.fillRect(0, 0, 1, 32);
    const bg = g.getImageData(0, 0, 1, 1).data;
    g.drawImage(img, side > 0 ? nw - strip : 0, 0, strip, nh, 0, 0, 1, 32);
    const d = g.getImageData(0, 0, 1, 32).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 36) n++;
    return n > 26;                       // nearly all of its height: a hand may take hold anywhere along it
  } catch { return false; }
}
