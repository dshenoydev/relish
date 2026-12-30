// The things a costume holds (bat, book, gloves...), for the acts that pose the arms: they are cut out of the frame with
// the arms (limbs.js), and drawn again in the posed hand. Pictures and palm places come from the models
// (scripts/guide/three/props.mjs). Not a behaviour: no default export.
import DATA from "./props.json";

const SIDE = 192;
let atlas = null;
const picture = (url) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("no picture")); i.src = url; });

/** Give a costume's sheet what posing needs: `sheetImg.held`. A sheet with nothing in its hands is left alone. */
export async function equip(sheetImg) {
  const [, body, costume] = /\/guide\/three\/([a-z]+)-([a-z]+)-poses\.webp/.exec(sheetImg.src) || [];
  const item = DATA.items[costume], palms = DATA.palms[body]?.[item?.like];
  if (!palms) return sheetImg;
  try {
    atlas ||= await picture("/guide/three/props.webp");
    // the same body with empty hands: what is behind a held thing comes from here
    const bare = await picture(`/guide/three/${body}-poses.webp`);
    sheetImg.held = { item, palms, bare, atlas };
  } catch { /* without them the act still plays, only with nothing in the hands */ }
  return sheetImg;
}

// one held thing, its grip on (x, y); `unit`: px on screen (or canvas) of one px of the pictures
function put(g, held, h, x, y, unit, turn = 0, flip = false, grow = 0) {
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.rotate(turn);
  for (let i = 0; i < (grow ? 9 : 1); i++) {
    const dx = grow ? ((i % 3) - 1) * grow : 0, dy = grow ? (((i / 3) | 0) - 1) * grow : 0;
    g.drawImage(held.atlas, h.x, 0, h.w, h.h, -h.gx * unit + dx, -h.gy * unit + dy, h.w * unit, h.h * unit);
  }
  g.restore();
}

/** Take the held things out of a frame (canvas `c`, SIDE square): their pixels become the empty-handed body's. */
export function emptyHands(c, sheetImg, frame) {
  const held = sheetImg.held;
  if (!held) return;
  const make = () => { const e = document.createElement("canvas"); e.width = e.height = SIDE; return e; };
  const mask = make(), m = mask.getContext("2d"), palm = held.palms[frame] || held.palms[0];
  for (const h of held.item.hands) {
    const [x, y, a] = palm.slice(h.side * 3, h.side * 3 + 3);
    // gloves turn with the arm; everything else is held level
    put(m, held, h, x / 1000 * SIDE, y / 1000 * SIDE, SIDE / DATA.cell, held.item.like === "boxing" ? a - h.a : 0, false, 3);
  }
  // a hard-edged mask: a soft one would leave a pale seam across the body
  const soft = m.getImageData(0, 0, SIDE, SIDE);
  for (let i = 3; i < soft.data.length; i += 4) soft.data[i] = soft.data[i] > 12 ? 255 : 0;
  m.putImageData(soft, 0, 0);
  const under = make(), u = under.getContext("2d"), fw = held.bare.height;
  u.drawImage(held.bare, frame * fw, 0, fw, fw, 0, 0, SIDE, SIDE);
  u.globalCompositeOperation = "destination-in"; u.drawImage(mask, 0, 0);
  c.save();
  c.globalCompositeOperation = "destination-out"; c.drawImage(mask, 0, 0);
  c.globalCompositeOperation = "source-over"; c.drawImage(under, 0, 0);
  c.restore();
}

/**
 * Draw what the hands hold. s: the actor's state; ends: [left, right], each { x, y (the hand), from: {x, y} (the
 * shoulder) } or null. A single thing goes to the other hand if its own is not drawn.
 */
export function inHands(g, actor, s, ends) {
  const held = actor.sheet.held;
  if (!held) return;
  const unit = s.w / (actor.meta.box[2] - actor.meta.box[0]) / DATA.cell;       // one cell of the frame, as drawn
  for (const h of held.item.hands) {
    const end = ends[h.side] || (held.item.hands.length === 1 && ends[1 - h.side]);
    if (!end) continue;
    let turn = (s.rot || 0) * (s.flip ? -1 : 1);
    if (held.item.like === "boxing") {          // a glove points the way its arm does
      const dx = (end.x - end.from.x) * (s.flip ? -1 : 1), dy = end.y - end.from.y;
      turn = Math.atan2(dy, dx) - h.a;
    }
    put(g, held, h, end.x, end.y, unit, turn, !!s.flip);
  }
}
