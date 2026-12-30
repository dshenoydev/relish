// The sprite as a puppet on its own canvas, so it can be stretched like putty and hidden behind a printed stroke.
// The canvas is an overlay (pointer-events none); "behind" means erasing the sprite where the letter's ink is, which lets
// the real printed letter show through. The page's text is never touched.
import { sheet, META_OF } from "../Sprite.jsx";
import { equip } from "./props.js";

export const FRAME = { idle: 0, blink: 1, speak: 2, hop: 3, cheer: 4 };
const images = new Map();
function load(url) {
  let p = images.get(url);
  if (!p) {
    p = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(equip(i)); i.onerror = () => { images.delete(url); rej(new Error("no sheet")); }; i.src = url; });
    images.set(url, p);
  }
  return p;
}

/** Fetch and decode the skin's sheet before an act needs it (called in idle time). Resolves to the image. */
export async function warm(look) {
  const img = await load(sheet(look.body, look.costume));
  await img.decode?.().catch(() => {});
  const c = document.createElement("canvas"); c.width = c.height = 8;
  c.getContext("2d").drawImage(img, 0, 0, 8, 8);
  return img;
}

/** box: the area of the document the act happens in. */
export async function makeActor(look, cell, box, fixed = false) {
  const img = await load(sheet(look.body, look.costume));
  const m = META_OF(look.body);
  const bw = m.box[2] - m.box[0], bh = m.feet - m.box[1];
  const full = { w: cell * bw, h: cell * bh };
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const root = document.documentElement;
  const left = Math.max(0, Math.floor(box.left)), top = Math.max(0, Math.floor(box.top));
  const maxH = fixed ? window.innerHeight : root.scrollHeight;
  const width = Math.ceil(Math.min(root.clientWidth, box.right) - left), height = Math.ceil(Math.min(maxH, box.bottom) - top);   // never widens the page
  const canvas = document.createElement("canvas");
  canvas.className = "gd-world"; canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.max(1, width * dpr); canvas.height = Math.max(1, height * dpr);
  canvas.style.cssText = `position:${fixed ? "fixed" : "absolute"};left:${left}px;top:${top}px;width:${width}px;height:${height}px;pointer-events:none;z-index:1390;margin:0`;
  document.body.appendChild(canvas);
  const g = canvas.getContext("2d");

  /**
   * One frame. s: { x, y (centre of the body, document px), w, h, rot, frame, alpha, flip, art }.
   * art: a square picture framed like one cell of the sheet, drawn instead of the frame.
   * under(g), over(g): extra drawing behind and in front of the body (limbs, props), in the same coordinates.
   * behind: { ink: canvas, x, y, w, h (document px), splitX } — the part of the ink left of splitX is in front of the sprite.
   */
  function draw(s, behind, { under, over } = {}) {
    g.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
    g.clearRect(left, top, width, height);
    const fw = img.height, dw = s.w / bw, dh = s.h / bh;
    if (under) { g.save(); under(g); g.restore(); }
    g.save();
    g.globalAlpha = s.alpha ?? 1;
    g.translate(s.x, s.y); g.rotate(s.rot || 0); if (s.flip) g.scale(-1, 1);
    if (s.art) g.drawImage(s.art, -s.w / 2 - m.box[0] * dw, -s.h / 2 - m.box[1] * dh, dw, dh);
    else g.drawImage(img, (s.frame || 0) * fw, 0, fw, fw, -s.w / 2 - m.box[0] * dw, -s.h / 2 - m.box[1] * dh, dw, dh);
    g.restore();
    if (behind) occlude(behind);
    if (over) { g.save(); over(g); g.restore(); }
  }
  function occlude(behind) {
    const { ink, x, y, w, h, splitX } = behind;
    g.save();
    g.beginPath(); g.rect(x - 4, y - 4, splitX - x + 4, h + 8); g.clip();
    g.globalCompositeOperation = "source-atop";       // the stroke's shadow on the body: depth
    g.globalAlpha = 0.3; g.drawImage(ink, x + 1.8, y + 1.2, w, h);
    g.globalAlpha = 1; g.globalCompositeOperation = "destination-out";
    for (const [ox, oy] of [[0, 0], [-0.4, 0], [0.4, 0], [0, 0.4]]) g.drawImage(ink, x + ox, y + oy, w, h);
    g.restore();
  }
  return { draw, full, canvas, sheet: img, meta: m, dpr, remove: () => canvas.remove() };
}
