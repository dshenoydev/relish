// How the sprite gets from one sentence to the next. It looks at the real page (pictures, margins, distance) and picks
// a move that fits; a move that will not fit is never chosen. Everything is the Web Animations API on transforms and
// clip paths only (no layout, so it stays smooth on a mid-range phone). Reduced motion and calm: no moves at all.
// Each move returns an Animation-like handle with finish(), so a tap on Next skips straight to the end.
//
// Contact (contact.js): every move marks the keyframe offsets where the drawn guide touches something, and the squash,
// dust, shake and sound fire from the animation's own progress on that frame. `handle.landed` resolves there too.
//
// Coordinates are page (document) pixels for the sprite's top-left corner; `c` is the cell size; `m` is the body's
// measured box in the cell (src/guide/sprites.json): m.box = [left, top, right, bottom] fractions, m.feet.

import { onContact } from "./contact.js";

const T = (x, y, extra = "") => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${extra}`;

const GRAVITY = "cubic-bezier(.55,0,1,.45)";   // speeding up into the contact

/** Pictures on the page, in page coordinates, that are on screen or near it. */
export function pictures(root = document.querySelector("main")) {
  if (!root) return [];
  const out = [];
  for (const el of root.querySelectorAll("img, picture, video, canvas, figure svg")) {
    if (el.closest("[data-gd-dim] .gl-pop")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 90 || r.height < 70) continue;
    out.push({ el, left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY, width: r.width, height: r.height });
  }
  return out;
}

/** Choose a move. from/to: { x, y } sprite corners; ctx: { c, m, first, still, phone, gutter, keyLeft, pics }. */
export function plan(from, to, ctx) {
  if (ctx.still) return { kind: "appear" };
  const dy = to.y - (from?.y ?? to.y), vh = innerHeight;
  const bodyH = ctx.c * (ctx.m.feet - ctx.m.box[1]);
  if (!from || ctx.first) {
    // a picture just above the target (on screen once we scroll there) that the sprite can hide behind
    // the picture must still be on screen after the scroll to the spot (the scroll target is the same one place() uses)
    const top = Math.max(0, Math.min(to.by ?? to.y, to.y + ctx.c * ctx.m.box[1]) - Math.min(120, vh * 0.16));
    const pic = ctx.pics.filter((p) => p.top < to.y + bodyH && p.top > to.y - vh * 0.7 && p.top > top + 70 && p.top < top + vh * 0.8 && p.width > ctx.c * 0.8).sort((a, b) => b.top - a.top)[0];
    if (pic) return { kind: "peek", pic };
    return { kind: "drop" };
  }
  if (Math.abs(dy) < vh * 0.85) return { kind: "hop" };
  // far: a wide picture in between → swim past it; a real margin → crawl down it; else float
  const lo = Math.min(from.y, to.y), hi = Math.max(from.y, to.y);
  const wide = ctx.pics.find((p) => p.top > lo && p.bottom < hi + bodyH && p.width > (innerWidth < 720 ? innerWidth * 0.7 : 420));
  if (wide) return { kind: "swim", pic: wide };
  if (!ctx.phone && ctx.gutter >= ctx.c * (ctx.m.box[2] - ctx.m.box[0]) + 8) return { kind: "crawl" };
  return { kind: "float" };
}

/** Long moves start just outside the view they travel to, so the sprite is never off screen mid-flight. */
export function nearStart(from, to, vh) {
  const dy = from.y - to.y;
  if (Math.abs(dy) < vh * 0.85) return from;
  return { ...from, y: to.y + Math.sign(dy) * vh * 0.6 };
}

/** Run a move on the sprite element `el` (absolutely placed, transform-origin set by CSS). Returns { finish, done }. */
export function run(el, mv, from, to, ctx, onPose) {
  const anims = [], watching = [];
  // outline-offset (no visible outline) keeps the move off the compositor thread: a composited move runs ahead of the
  // main thread when it is busy, and the sprite was seen touching 1 to 2 frames before its squash and dust
  const add = (target, frames, opts) => { const a = target.animate(frames.map((f) => ({ ...f, outlineOffset: "0px" })), { fill: "none", ...opts }); anims.push(a); return a; };
  const handle = {
    finish: () => { watching.forEach((w) => w.skip()); anims.forEach((a) => { try { a.finish(); } catch { /* done */ } }); },   // cut short: no impact
    done: Promise.resolve(),
  };
  el.style.transform = T(to.x, to.y);
  el.style.clipPath = "";
  el.dispatchEvent(new CustomEvent("gd-move", { bubbles: true, detail: { kind: mv.kind } }));   // the 3D body acts it out (three/Live3D.jsx)
  // still / calm: nothing moves, so the landing is now (the caller waits on it, so it must be a promise)
  if (mv.kind === "appear") { onPose("idle"); handle.landed = Promise.resolve(); return handle; }
  const sq = (x, y, sx, sy) => T(x, y, ` scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`);
  const feet = (x, y) => ({ x: x + ctx.c / 2, y: y + ctx.c * ctx.m.feet });   // the point under the body whose corner is at x, y
  const lerp = (a, b, u) => a + (b - a) * u;
  let a, marks = [];
  if (mv.kind === "drop") {
    onPose("hop");
    // a fall under gravity, stretched by its speed; it touches at C, and the squash is contact.js's from that frame
    const C = 0.75, H = 220, frames = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      frames.push({ transform: sq(to.x, to.y - H * (1 - u * u), 1 - 0.07 * u, 1 + 0.12 * u), opacity: Math.min(1, u * 2.5), offset: C * u });
    }
    frames.push({ transform: sq(to.x, to.y, 1, 1), offset: C + 0.05 }, { transform: sq(to.x, to.y, 1, 1), offset: 1 });
    a = add(el, frames, { duration: 640, easing: "linear" });
    marks = [{ offset: C, kind: "land", speed: (2 * H) / (C * 0.64), ...feet(to.x, to.y) }];
  } else if (mv.kind === "hop") {
    onPose("hop");
    // crouch, then a true arc (x steady, y a parabola) that lands at C
    const C = 0.82, go = 0.12, D = 680;
    const lift = Math.min(150, 50 + Math.abs(to.y - from.y) * 0.18), top = Math.min(from.y, to.y) - lift, tilt = to.x > from.x ? 8 : -8;
    const up = from.y - top, down = to.y - top, split = Math.sqrt(up) / (Math.sqrt(up) + Math.sqrt(down));
    const frames = [{ transform: sq(from.x, from.y, 1, 1), offset: 0 }, { transform: sq(from.x, from.y, 1.1, 0.84), offset: go }];
    for (let i = 1; i <= 16; i++) {
      const u = i / 16, v = u < split ? 1 - u / split : (u - split) / (1 - split);     // v: how fast, 0 at the top
      const y = top + (u < split ? up : down) * v * v;
      frames.push({ transform: T(lerp(from.x, to.x, u), y, ` rotate(${(tilt * Math.sin(Math.PI * u)).toFixed(1)}deg) scale(${(1 - 0.06 * v).toFixed(3)}, ${(1 + 0.11 * v).toFixed(3)})`), offset: go + (C - go) * u });
    }
    frames.push({ transform: sq(to.x, to.y, 1, 1), offset: C + 0.04 }, { transform: sq(to.x, to.y, 1, 1), offset: 1 });
    a = add(el, frames, { duration: D, easing: "linear" });
    marks = [{ offset: C, kind: "land", speed: (2 * down) / (((C - go) * (1 - split) * D) / 1000), ...feet(to.x, to.y) }];
  } else if (mv.kind === "peek") {
    // behind the picture's top edge: clip away everything below the edge, rise until the eyes show, pause, climb over
    const p = mv.pic;
    const sx = Math.min(Math.max(p.left + 10, to.x), p.right - ctx.c);   // peek where the picture is
    const below = p.top - ctx.c * ctx.m.box[1] + 4;            // fully hidden: head just under the edge
    const eyes = p.top - ctx.c * (ctx.m.box[1] + 0.38);        // up to the eyes (lowered from 0.22 so the peek shows: relish-sprite, 27 Dec)
    const stand = p.top - ctx.c * ctx.m.feet;
    const clip = (y) => `inset(0 0 ${Math.max(0, ctx.c - (p.top - y))}px 0)`;
    const open = "inset(0 0 0 0)", io = "ease-in-out";
    onPose("idle");
    a = add(el, [
      { transform: T(sx, below), clipPath: clip(below), easing: io },
      { transform: T(sx, eyes), clipPath: clip(eyes), offset: 0.3, easing: io },
      { transform: T(sx, eyes), clipPath: clip(eyes), offset: 0.55, easing: io },
      { transform: T(sx, stand), clipPath: open, offset: 0.75, easing: "ease-out" },
      { transform: T((sx + to.x) / 2, Math.min(stand, to.y) - 60, " rotate(6deg)"), clipPath: open, offset: 0.85, easing: GRAVITY },
      { transform: T(to.x, to.y), clipPath: open, offset: 0.95 },
      { transform: T(to.x, to.y), clipPath: open },
    ], { duration: 2200, easing: "linear" });
    marks = [
      { offset: 0.3, kind: "grab", speed: 250, x: sx + ctx.c / 2, y: p.top },          // paws on the edge
      { offset: 0.75, kind: "land", speed: 300, ...feet(sx, stand) },                  // up on the picture
      { offset: 0.95, kind: "land", speed: 700, ...feet(to.x, to.y) },
    ];
  } else if (mv.kind === "crawl") {
    // down the left margin, small side-to-side steps, then a hop onto the word
    onPose("hop");
    const gx = ctx.keyLeft - ctx.c * ctx.m.box[2] - 6, steps = 8, frames = [{ transform: T(from.x, from.y) }, { transform: T(gx, from.y, " rotate(-12deg)"), offset: 0.12 }];
    for (let i = 1; i < steps; i++) frames.push({ transform: T(gx + (i % 2 ? 4 : -4), from.y + ((to.y - from.y) * i) / steps, ` rotate(${i % 2 ? -14 : -6}deg)`), offset: 0.12 + (0.7 * i) / steps });
    frames.push({ transform: T(gx, to.y - 40, " rotate(-8deg)"), offset: 0.86, easing: GRAVITY }, { transform: T(to.x, to.y), offset: 0.95 }, { transform: T(to.x, to.y) });
    a = add(el, frames, { duration: 1500, easing: "linear" });
    marks = [
      { offset: 0.12, kind: "grab", speed: 250, x: gx + ctx.c / 2, y: from.y + ctx.c * ctx.m.box[1] },   // takes the vine
      { offset: 0.95, kind: "land", speed: 500, ...feet(to.x, to.y) },
    ];
  } else if (mv.kind === "float") {
    onPose("blink");
    const frames = [{ transform: T(from.x, from.y) }, { transform: T(from.x, from.y - 30, " scale(1.04)"), offset: 0.12 }];
    for (let i = 1; i <= 5; i++) frames.push({ transform: T(from.x + (to.x - from.x) * (i / 6) + (i % 2 ? 16 : -16), from.y - 30 + (to.y - from.y) * (i / 6), ` rotate(${i % 2 ? 5 : -5}deg)`), offset: 0.12 + 0.13 * i });
    frames.push({ transform: T(to.x, to.y), offset: 0.95 }, { transform: T(to.x, to.y) });
    a = add(el, frames, { duration: 1400, easing: "linear" });
    marks = [{ offset: 0.95, kind: "land", speed: 220, ...feet(to.x, to.y) }];
  } else if (mv.kind === "swim") {
    // a wave path past the wide picture, body tilted forward like a swimmer
    onPose("hop");
    const p = mv.pic, sy = (p.top + p.bottom) / 2 - ctx.c / 2, frames = [{ transform: T(from.x, from.y) }];
    for (let i = 0; i <= 6; i++) frames.push({ transform: T(p.left + ((p.right - p.left - ctx.c) * i) / 6, sy + (i % 2 ? -14 : 14), ` rotate(${i % 2 ? 14 : 22}deg)`), offset: 0.15 + 0.1 * i });
    frames.push({ transform: T(to.x, to.y), offset: 0.95 }, { transform: T(to.x, to.y) });
    a = add(el, frames, { duration: 1600, easing: "linear" });
    marks = [{ offset: 0.95, kind: "land", speed: 350, ...feet(to.x, to.y) }];
  }
  handle.done = a ? a.finished.then(() => { el.style.clipPath = ""; }, () => {}) : Promise.resolve();
  if (a) watching.push(onContact(a, marks, { el, source: "move" }));
  // the landing moment: the frame of the last mark (the caller dips the word then)
  handle.landed = a ? watching[0].done : Promise.resolve();
  return handle;
}

/** The word under the sprite's feet dips and springs back, without moving the lines around it: a copy of the word is
 *  laid exactly over it and that copy moves (transforms never change layout). */
export function dipWord(range, still) {
  if (still || !range) return;
  const rects = [...range.getClientRects()];
  if (!rects.length) return;
  const r = rects[0], host = range.startContainer.parentElement;
  if (!host) return;
  const cs = getComputedStyle(host);
  const word = range.toString().split(/\s+/)[0];
  if (!word) return;
  const probe = document.createRange();
  probe.setStart(range.startContainer, range.startOffset);
  probe.setEnd(range.startContainer, Math.min(range.startContainer.length, range.startOffset + word.length));
  const wr = probe.getBoundingClientRect();
  if (!wr.width) return;
  const s = document.createElement("span");
  s.className = "gd-dip"; s.textContent = probe.toString(); s.setAttribute("aria-hidden", "true");
  Object.assign(s.style, { left: `${wr.left + scrollX}px`, top: `${wr.top + scrollY}px`, width: `${wr.width}px`, height: `${wr.height}px`,
    font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color, lineHeight: `${wr.height}px` });
  document.body.appendChild(s);
  s.animate([{ transform: "translateY(0)" }, { transform: "translateY(4px) scaleY(.9)", offset: 0.35 }, { transform: "translateY(-1px)", offset: 0.7 }, { transform: "translateY(0)" }],
    { duration: 420, easing: "ease-out" }).finished.then(() => s.remove(), () => s.remove());
  void r;
}

/** A small burst of sparkles at a point: only for real moments (a finished part, points earned). */
export function sparkle(x, y, still, colour = "#ffd34d") {
  if (still) return;
  for (let i = 0; i < 9; i++) {
    const s = document.createElement("span");
    s.className = "gd-spark"; s.setAttribute("aria-hidden", "true");
    s.style.left = `${x}px`; s.style.top = `${y}px`; s.style.background = colour;
    document.body.appendChild(s);
    const a = (i / 9) * Math.PI * 2, d = 34 + (i % 3) * 14;
    s.animate([{ transform: "translate(0,0) scale(.4)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(1) rotate(45deg)`, opacity: 0 }],
      { duration: 700 + (i % 3) * 120, easing: "cubic-bezier(.2,.8,.3,1)" }).finished.then(() => s.remove(), () => s.remove());
  }
}

/** What each body's flourish is made of, so the burst at the end of the stroke comes from the body itself. */
const MATERIAL = {
  cardamom: "seed", staranise: "star", turmeric: "dot", cinnamon: "sliver", cumin: "sliver", mustard: "dot", chilli: "fleck",
  clove: "nail", vanilla: "speck", peppercorn: "dot", laddoo: "crumb", jalebi: "drop", mochi: "puff", samosa: "tri", popcorn: "puff", pretzel: "salt",
};
const SHAPE_CSS = {
  seed: "width:7px;height:3.5px;border-radius:50%",
  star: "width:8px;height:8px;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)",
  dot: "width:4px;height:4px;border-radius:50%",
  sliver: "width:9px;height:2px;border-radius:2px",
  fleck: "width:5px;height:5px;border-radius:1px",
  nail: "width:3px;height:8px;border-radius:2px",
  speck: "width:2px;height:2px;border-radius:50%",
  crumb: "width:4px;height:4px;border-radius:1px",
  drop: "width:5px;height:6px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%",
  puff: "width:8px;height:8px;border-radius:50%",
  tri: "width:8px;height:7px;clip-path:polygon(50% 0,100% 100%,0 100%)",
  salt: "width:4px;height:4px;border-radius:1px",
};

/** The flourish at the end of the stroke: a few pieces of the body's own material, out and down, under 500 ms. */
export function burst(x, y, body, still, colour = "#ffd34d") {
  if (still) return;
  const shape = SHAPE_CSS[MATERIAL[body]] || SHAPE_CSS.dot;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("span");
    s.className = "gd-spark"; s.setAttribute("aria-hidden", "true");
    s.style.cssText += `;left:${x}px;top:${y}px;background:${colour};${shape};box-shadow:none;margin:0`;
    document.body.appendChild(s);
    const a = -Math.PI / 2 + (i - 3) * 0.42, d = 22 + (i % 2) * 10;
    s.animate([{ transform: "translate(0,0) scale(.5)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 8}px) rotate(${i * 50}deg)`, opacity: 0 }],
      { duration: 420 + (i % 3) * 30, easing: "cubic-bezier(.2,.7,.3,1)" }).finished.then(() => s.remove(), () => s.remove());
  }
}

// a number that carries the sentence: a figure with a unit or a percentage (the first one only, once per step)
const KEY_NUMBER = /\d[\d.,]*\s?(?:%|mg|mcg|µg|g|kg|ml|kcal|IU|hours?|minutes?|days?|weeks?|years?|times?|°C)(?![A-Za-z])/;

/** Pop the one key number of a sentence: a copy of it laid over the original, grows and settles. Returns false if none. */
export function popNumber(range, sentence, still) {
  if (still || !range || !sentence || range.toString() !== sentence) return false;
  const m = KEY_NUMBER.exec(sentence);
  if (!m) return false;
  const root = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let pos = 0, node, hit = null;
  while ((node = walker.nextNode())) {
    if (!range.intersectsNode(node)) continue;
    const from = node === range.startContainer ? range.startOffset : 0;
    const to = node === range.endContainer ? range.endOffset : node.length;
    const text = node.data.slice(from, to);
    const at = m.index - pos;
    if (!hit && at >= 0 && at + m[0].length <= text.length) hit = { node, start: from + at, len: m[0].length };
    pos += text.length;
  }
  if (!hit) return false;
  const probe = document.createRange();
  probe.setStart(hit.node, hit.start); probe.setEnd(hit.node, hit.start + hit.len);
  const wr = probe.getBoundingClientRect();
  if (!wr.width) return false;
  const host = hit.node.parentElement, cs = getComputedStyle(host);
  const s = document.createElement("span");
  s.className = "gd-pop"; s.textContent = probe.toString(); s.setAttribute("aria-hidden", "true");
  Object.assign(s.style, { left: `${wr.left + scrollX}px`, top: `${wr.top + scrollY}px`, width: `${wr.width}px`, height: `${wr.height}px`,
    font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color, lineHeight: `${wr.height}px` });
  document.body.appendChild(s);
  s.animate([{ transform: "scale(.96)" }, { transform: "scale(1.22)", offset: 0.4 }, { transform: "scale(1)" }],
    { duration: 480, easing: "cubic-bezier(.3,.7,.3,1)" }).finished.then(() => s.remove(), () => s.remove());
  return true;
}
