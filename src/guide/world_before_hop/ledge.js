// Shared by bonk.js and slide.js: where a letter's ink really is (top and bottom per column, and its tall stem), and
// where the drawn sprite really is inside its frame (head, feet, eyes), so a touch is a touch to the pixel.

import { sheet } from "../Sprite.jsx";

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const io = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function alphaOf(g) {
  if (!g.alpha) {
    const c = g.ink.canvas;
    g.alpha = { d: c.getContext("2d").getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, k: c.width / g.ink.w };
  }
  return g.alpha;
}

/** Highest and lowest ink of a character between document x0 and x1: { top, bottom } or null. */
export function edges(c, x0, x1) {
  const a = alphaOf(c.g);
  const from = clamp(Math.floor((x0 - c.mask.x) * a.k), 0, a.w), to = clamp(Math.ceil((x1 - c.mask.x) * a.k), 0, a.w);
  let top = a.h, bottom = -1;
  for (let px = from; px < to; px++) for (let py = 0; py < a.h; py++) if (a.d[(py * a.w + px) * 4 + 3] >= 110) { if (py < top) top = py; if (py > bottom) bottom = py; }
  return bottom < 0 ? null : { top: c.mask.y + top / a.k, bottom: c.mask.y + (bottom + 1) / a.k };
}

/** The tallest upright stroke of a character that stands on the baseline: { x0, x1, top } (document px) or null. */
export function stem(c) {
  const a = alphaOf(c.g);
  const base = Math.round((c.base - c.mask.y) * a.k);
  const cols = [];
  for (let px = 0; px < a.w; px++) {
    // walk up from just above the baseline while there is ink
    let py = base - 1, gap = 0;
    while (py > 0 && a.d[(py * a.w + px) * 4 + 3] < 110 && gap < 2 * a.k) { py--; gap++; }
    const start = py;
    while (py > 0 && a.d[(py * a.w + px) * 4 + 3] >= 110) py--;
    cols.push(start > py ? { px, len: base - py - 1, top: py + 1 } : { px, len: 0, top: base });
  }
  const best = Math.max(...cols.map((q) => q.len));
  if (best <= 0) return null;
  let i = cols.findIndex((q) => q.len >= best * 0.9), j = i;
  while (j + 1 < cols.length && cols[j + 1].len >= best * 0.8) j++;
  return { x0: c.mask.x + i / a.k, x1: c.mask.x + (j + 1) / a.k, top: c.mask.y + Math.min(...cols.slice(i, j + 1).map((q) => q.top)) / a.k };
}

/** The inked characters of `el`'s own text on the line whose middle is `y` that meet [x0, x1], placed by the map. */
export function charsAt(map, el, x0, x1, y) {
  const out = [], r = document.createRange();
  for (const node of el.childNodes) {
    if (node.nodeType !== 3) continue;
    for (let i = 0; i < node.nodeValue.length; i++) {
      if (!/\S/.test(node.nodeValue[i])) continue;
      r.setStart(node, i); r.setEnd(node, i + 1);
      const q = r.getBoundingClientRect();
      if (q.right + scrollX <= x0 || q.left + scrollX >= x1 || Math.abs((q.top + q.bottom) / 2 + scrollY - y) > q.height / 2) continue;
      const entry = { ch: node.nodeValue[i], node, i, el, rect: { left: q.left + scrollX, right: q.right + scrollX, top: q.top + scrollY, bottom: q.bottom + scrollY, width: q.width, height: q.height } };
      const p = map.place(entry);
      if (p) out.push({ ...p, entry });
    }
  }
  return out;
}

/** Nothing to tap, no picture and nothing of the guide's under this document point. */
export function clear(x, y) {
  const hit = document.elementFromPoint(x - scrollX, y - scrollY);
  return !!hit && !hit.closest("a, button, summary, label, input, select, textarea, img, video, .gd-layer, nav, header.rl-top");
}

// the pose sheet's pixels, read once per sheet on a canvas of our own: cheap, and the actor's canvas is left alone
const sheets = new Map();
function pixels(url) {
  let p = sheets.get(url);
  if (!p) {
    p = new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
        const n = img.height;
        res({ n, frames: [0, 1, 2, 3, 4].map((f) => g.getImageData(f * n, 0, n, n).data) });
      };
      img.onerror = () => { sheets.delete(url); rej(new Error("no sheet")); };
      img.src = url;
    });
    sheets.set(url, p);
  }
  return p;
}

// what rig() reads off the pose sheet's pixels, once per sheet
const studies = new Map();
async function measure(url, meta) {
  const { box, feet } = meta;
  const mid = { x: (box[0] + box[2]) / 2, y: (box[1] + feet) / 2 };       // centre of the body, in cells of the frame
  const { n, frames } = await pixels(url);
  // soles: the lowest painted row. crown: the first row wide enough to be the head, not the curl of a stalk
  const poses = frames.map((d) => {
    let crown = -1, soles = -1, tip = -1;
    for (let y = 0; y < n; y++) {
      let count = 0;
      for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 60) count++;
      if (count) { soles = y + 1; if (tip < 0) tip = y; }
      if (crown < 0 && count > n * 0.16) crown = y;
    }
    return { tip: tip / n - mid.y, crown: crown / n - mid.y, soles: soles / n - mid.y };          // in cells, from the centre of the body
  });
  const idle = frames[0];

  // the whites of the eyes: two small bright patches, one each side. Not found (pale body) = no drawn daze
  const eyes = [], cx = Math.round(mid.x * n);
  for (const side of [-1, 1]) {
    let x0 = n, x1 = 0, y0 = n, y1 = 0, count = 0;
    for (let y = Math.round(n * 0.3); y < n * 0.6; y++) for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      if ((x - cx) * side < 0 || Math.abs(x - cx) > n * 0.2 || idle[i + 3] < 230 || Math.min(idle[i], idle[i + 1], idle[i + 2]) < 190) continue;
      count++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    if (count > n * n * 0.001 && x1 - x0 < n * 0.17 && y1 - y0 < n * 0.17) eyes.push({ x: (x0 + x1) / 2 / n - mid.x, y: (y0 + y1) / 2 / n - mid.y, r: Math.max(x1 - x0, y1 - y0) / 2 / n });
  }
  if (eyes.length === 1) eyes.pop();
  // two eyes are level and mirror each other: a pale book or bat caught as one of them draws a dazed eye off the face
  if (eyes.length === 2 && (Math.abs(eyes[0].y - eyes[1].y) > 0.012 || Math.abs(eyes[0].x + eyes[1].x) > 0.03)) eyes.length = 0;

  // the arm that will rub: its colour, and whether it can be lifted off the body without cutting the body
  let r = 0, gg = 0, b = 0, count = 0, tall = 0;
  for (let y = Math.round(n * 0.45); y < n * 0.75; y++) {
    for (let x = Math.round(n * 0.78); x < n; x++) { const i = (y * n + x) * 4; if (idle[i + 3] > 240) { r += idle[i]; gg += idle[i + 1]; b += idle[i + 2]; count++; } }
    if (idle[(y * n + Math.round(n * 0.75)) * 4 + 3] > 60) tall++;
  }
  const lift = count > 20 && tall < n * 0.12;
  if (!count) { const i = (Math.round(n * 0.68) * n + Math.round(n * 0.42)) * 4; r = idle[i]; gg = idle[i + 1]; b = idle[i + 2]; count = 1; }
  const arm = { colour: `rgb(${Math.round(r / count)},${Math.round(gg / count)},${Math.round(b / count)})`, lift };

  return { poses, eyes, arm };
}
function study(url, meta) {
  let p = studies.get(url);
  if (!p) { studies.set(url, (p = measure(url, meta))); p.catch(() => studies.delete(url)); }
  return p;
}
/** Measure a skin before an act needs it (called in idle time). */
export const warmRig = (look, meta) => study(sheet(look.body, look.costume), meta);

/**
 * The puppet, measured from its own pixels: each pose of the sheet is read once.
 * size: the height from crown to soles, in px. Returns { H, unit, pose(), eyes, arm, ctx }.
 */
export async function rig(actor, look, size) {
  const { box, feet } = actor.meta;
  const { poses, eyes, arm } = await study(sheet(look.body, look.costume), actor.meta);
  const unit = size / (poses[0].soles - poses[0].crown);          // the frame's side, in px, at this size
  const ratio = { w: box[2] - box[0], h: feet - box[1] };

  /**
   * Draw the sprite with its soles at `soles` (or its crown at `crown`), centred on x. sx, sy stretch it.
   * Returns at(dx, dy): a point given in cells from the body's centre, as document px (follows stretch and tilt).
   */
  // (standing on its soles it turns about its feet, so a sway never slides them)
  const pose = ({ x, soles, crown, tip, sx = 1, sy = 1, rot = 0, frame = 0, k = 1, art, alpha }, mask = null, over = null) => {
    const m = poses[frame], u = unit * k;
    const c = Math.cos(rot), s = Math.sin(rot);
    let y = tip != null ? tip - m.tip * u * sy : crown - m.crown * u * sy;
    if (soles != null) { const d = m.soles * u * sy; x += d * s; y = soles - d * c; }
    const at = (dx, dy) => [x + dx * u * sx * c - dy * u * sy * s, y + dx * u * sx * s + dy * u * sy * c];
    Object.assign(at, { x, y, u, rot, sx, sy, crown: m.crown, soles: m.soles });
    actor.draw({ x, y, w: ratio.w * u * sx, h: ratio.h * u * sy, rot, frame, art, alpha }, mask, over ? { over: (g) => over(g, at) } : undefined);
    return at;
  };
  return { H: size, unit, pose, eyes, arm, reach: (poses[0].soles - poses[0].tip) * unit };      // soles to the very top, standing
}
