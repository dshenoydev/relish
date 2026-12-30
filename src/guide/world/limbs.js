// Posable arms and legs for acts the pose sheet has no frame for. The baked-in limbs are thin, the body is thick, so
// "shrink the picture, then grow it back" (a morphological opening) keeps the torso and drops the limbs, for any body or
// costume. The limbs are then drawn as strokes in the colour that was removed. Not a behaviour: no default export.

import { emptyHands } from "./props.js";

const cache = new WeakMap();   // sheet image -> Map(frame -> torso)
const SIDE = 192, CUT = 10;    // working size; anything thinner than about 2 * CUT of 192 is a limb

// steps to the nearest pixel where `zero` is true (chamfer 3-4, divided by 3 when read)
function distance(zero) {
  const d = new Uint16Array(SIDE * SIDE);
  for (let i = 0; i < d.length; i++) d[i] = zero[i] ? 0 : 60000;
  const relax = (i, j, c) => { if (d[j] + c < d[i]) d[i] = d[j] + c; };
  for (let y = 1; y < SIDE - 1; y++) for (let x = 1; x < SIDE - 1; x++) { const i = y * SIDE + x; if (d[i]) { relax(i, i - 1, 3); relax(i, i - SIDE, 3); relax(i, i - SIDE - 1, 4); relax(i, i - SIDE + 1, 4); } }
  for (let y = SIDE - 2; y > 0; y--) for (let x = SIDE - 2; x > 0; x--) { const i = y * SIDE + x; if (d[i]) { relax(i, i + 1, 3); relax(i, i + SIDE, 3); relax(i, i + SIDE + 1, 4); relax(i, i + SIDE - 1, 4); } }
  return d;
}

// what was at the end of an arm (a glove, a ball) is left hanging in the air once the arm is off: keep the biggest piece,
// and whatever reaches above `head` (a hat, a stalk)
function dropLoose(px, head) {
  const seen = new Uint8Array(SIDE * SIDE), pieces = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || px[start * 4 + 3] < 40) continue;
    const at = [start]; seen[start] = 1;
    for (let n = 0; n < at.length; n++) {
      const i = at[n];
      for (const j of [i - 1, i + 1, i - SIDE, i + SIDE]) if (j >= 0 && j < seen.length && !seen[j] && px[j * 4 + 3] >= 40) { seen[j] = 1; at.push(j); }
    }
    pieces.push(at);
  }
  const main = pieces.reduce((a, b) => (b.length > a.length ? b : a), []);
  for (const at of pieces) if (at !== main && !at.some((i) => i < head * SIDE)) for (const i of at) px[i * 4 + 3] = 0;
}

// the faint rim of whatever was taken off (limbs, held things) goes too: a soft pixel stays only beside a solid one
function clearGhosts(px) {
  const solid = new Uint8Array(SIDE * SIDE);
  for (let i = 0; i < solid.length; i++) solid[i] = px[i * 4 + 3] >= 100 ? 1 : 0;
  for (let y = 2; y < SIDE - 2; y++) for (let x = 2; x < SIDE - 2; x++) {
    const i = y * SIDE + x;
    if (solid[i] || !px[i * 4 + 3]) continue;
    if (![-2, -1, 1, 2].some((d) => solid[i + d] || solid[i + d * SIDE]) && ![-SIDE - 1, -SIDE + 1, SIDE - 1, SIDE + 1].some((d) => solid[i + d])) px[i * 4 + 3] = 0;
  }
}

/** { art (the frame without limbs), box: {x0,y0,x1,y1} (fractions of a cell), colour, dark } */
export function torso(sheetImg, frame = 0) {
  let per = cache.get(sheetImg);
  if (!per) cache.set(sheetImg, (per = new Map()));
  let out = per.get(frame);
  if (out) return out;
  const art = document.createElement("canvas"); art.width = art.height = SIDE;
  const c = art.getContext("2d", { willReadFrequently: true });
  const fw = sheetImg.height;
  c.drawImage(sheetImg, frame * fw, 0, fw, fw, 0, 0, SIDE, SIDE);
  emptyHands(c, sheetImg, frame);                 // a held thing is drawn again in the posed hand (props.js)
  const img = c.getImageData(0, 0, SIDE, SIDE), px = img.data;
  const clear = new Uint8Array(SIDE * SIDE);
  for (let i = 0; i < clear.length; i++) clear[i] = px[i * 4 + 3] < 100 ? 1 : 0;
  const inner = distance(clear), core = new Uint8Array(SIDE * SIDE);
  for (let i = 0; i < core.length; i++) core[i] = inner[i] > CUT * 3 ? 1 : 0;
  const grown = distance(core);
  let x0 = SIDE, x1 = 0, y0 = SIDE, y1 = 0;
  for (let i = 0; i < core.length; i++) if (!clear[i] && grown[i] <= (CUT + 1) * 3) {
    const x = i % SIDE, y = (i - x) / SIDE;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  // the limb's own colour: the middle value of what comes off the left side (props are held on the right), outlines
  // left out. A mean of everything removed went brown or olive on pale bodies (guitar, ball, outlines)
  const lift = [], any = [];
  for (let i = 0; i < core.length; i++) {
    if (clear[i] || grown[i] <= (CUT + 1) * 3) continue;
    const x = i % SIDE, y = (i - x) / SIDE;
    if (y > y0 && px[i * 4 + 3] > 240 && px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2] > 200) {
      const v = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
      any.push(v); if (x < x0 + (x1 - x0) * 0.2 && y < y1) lift.push(v);
    }
    if (y >= y0) px[i * 4 + 3] = 0;                 // a stalk or hat above the head stays
  }
  // the legs go as well (the acts draw their own): cut under the lowest row where the body is whole across its middle
  const mid = (x0 + x1) >> 1, solid = (x, y) => px[(y * SIDE + x) * 4 + 3] > 120;
  for (let y = y1; y > y0 + (y1 - y0) / 2; y--) {
    let a = mid, b = mid;
    if (!solid(mid, y)) continue;
    while (a > x0 && solid(a - 1, y)) a--;
    while (b < x1 && solid(b + 1, y)) b++;
    if (b - a < (x1 - x0) * 0.34) continue;
    for (let i = (y + 1) * SIDE * 4 + 3; i < px.length; i += 4) px[i] = 0;
    y1 = y;
    break;
  }
  dropLoose(px, y0 + (y1 - y0) * 0.25);
  clearGhosts(px);
  c.putImageData(img, 0, 0);
  const from = lift.length > 40 ? lift : any;
  const rgb = from.length ? [0, 1, 2].map((k) => from.map((v) => v[k]).sort((a, b) => a - b)[from.length >> 1]) : [120, 140, 60];
  out = {
    art, box: { x0: x0 / SIDE, x1: (x1 + 1) / SIDE, y0: y0 / SIDE, y1: (y1 + 1) / SIDE },
    // one colour for every pose, taken from the idle one (arms raised, a hat or headphones would win the count)
    ...(frame ? (({ colour, dark }) => ({ colour, dark }))(torso(sheetImg, 0)) : { colour: `rgb(${rgb.map((v) => v | 0)})`, dark: `rgb(${rgb.map((v) => (v * 0.7) | 0)})` }),
  };
  per.set(frame, out);
  return out;
}

/** A point given as fractions of the torso box (0,0 top left), for state s: document px, rotation and flip applied. */
export function pointOn(actor, s, t, fx, fy) {
  const m = actor.meta, dw = s.w / (m.box[2] - m.box[0]), dh = s.h / (m.feet - m.box[1]);
  let x = -s.w / 2 + (t.box.x0 + fx * (t.box.x1 - t.box.x0) - m.box[0]) * dw;
  const y = -s.h / 2 + (t.box.y0 + fy * (t.box.y1 - t.box.y0) - m.box[1]) * dh;
  if (s.flip) x = -x;
  const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0);
  return { x: s.x + x * c - y * n, y: s.y + x * n + y * c };
}

/** One limb from a to b, bowed sideways by `bend` px: thick at the body, tapering, with a round mitt or a boot. */
export function limb(g, t, a, b, size, bend = 0, foot = false) {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const mx = (a.x + b.x) / 2 - ((b.y - a.y) / len) * bend, my = (a.y + b.y) / 2 + ((b.x - a.x) / len) * bend;
  const n = Math.max(8, Math.min(24, Math.ceil(len / 2)));
  const end = () => {
    g.beginPath();
    if (foot) g.ellipse(b.x + size * 0.25, b.y, size * 1.15, size * 0.75, 0, 0, 7);
    else g.arc(b.x, b.y, size * 0.85, 0, 7);
  };
  g.lineJoin = "round";
  // the outline first, all of it, then the fill over it: one smooth shape
  g.strokeStyle = t.dark; g.lineWidth = 1.8; end(); g.stroke();
  for (const [grow, paint] of [[0.9, t.dark], [0, t.colour]]) {
    g.fillStyle = paint; g.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, r = size * (0.74 - 0.24 * u) + grow;
      const x = v * v * a.x + 2 * v * u * mx + u * u * b.x, y = v * v * a.y + 2 * v * u * my + u * u * b.y;
      g.moveTo(x + r, y); g.arc(x, y, r, 0, 7);
    }
    g.fill();
  }
  g.fillStyle = foot ? t.dark : t.colour; end(); g.fill();
}

/** A frame with its right arm taken off (legs and left arm kept), for an act that draws that arm somewhere else. */
export function oneArm(sheetImg, frame = 0) {
  const t = torso(sheetImg, frame);
  if (t.one) return t.one;
  const c = document.createElement("canvas"); c.width = c.height = SIDE;
  const g = c.getContext("2d"), fw = sheetImg.height, half = SIDE / 2, low = Math.round(t.box.y1 * SIDE);
  g.drawImage(sheetImg, frame * fw, 0, fw, fw, 0, 0, SIDE, SIDE);
  g.clearRect(half, 0, half, low);
  g.drawImage(t.art, half, 0, half, low, half, 0, half, low);
  return (t.one = c);
}
