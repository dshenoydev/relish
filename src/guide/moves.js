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
// a hop's crouch lasts this fraction of its 680 ms (0.22 = about 0.15 s, 4-5 frames at 30 fps), before the lift-off
const HOP_CROUCH = 0.22;

/** Text lines (page pixels) inside the band [lo, hi] that a hop could pass over. Read from the real page, once per hop. */
function textLines(lo, hi) {
  const root = document.querySelector("main");
  if (!root) return [];
  const out = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), r = document.createRange();
  let node;
  while ((node = walker.nextNode())) {
    if (!node.data.trim() || node.parentElement?.closest(".gd-layer, .gd-bubble, [aria-hidden='true']")) continue;
    r.selectNodeContents(node);
    for (const b of r.getClientRects()) {
      const t = b.top + scrollY, bt = b.bottom + scrollY;
      if (b.width && bt >= lo && t <= hi) out.push({ l: b.left + scrollX, r: b.right + scrollX, t, b: bt });
    }
  }
  return out;
}

/** The hop's apex. The arc is sampled (x straight, y a parabola); a body box that would cover a text line on the way is
 *  not allowed. The apex is lowered in steps (100%, 60%, 30%, 0%) until the path is clear. If no step is clear, the one
 *  with the fewest covered samples is used and the page's text is left to the move's own rules. Contact (C) is unaffected. */
function clearLift(from, to, lift0, C, ctx) {
  const c = ctx.c, [bx0, by0, bx1] = ctx.m.box, feet = ctx.m.feet;
  const lo = Math.min(from.y, to.y) - lift0 - c, hi = Math.max(from.y, to.y) + c * feet + c * 0.2;
  const lines = textLines(lo, hi);
  if (!lines.length) return lift0;
  let best = lift0, fewest = Infinity;
  for (const f of [1, 0.6, 0.3, 0]) {
    const L = lift0 * f, top = Math.min(from.y, to.y) - L, up = from.y - top, down = to.y - top;
    const split = Math.sqrt(up) / (Math.sqrt(up) + Math.sqrt(down));
    let hits = 0;
    for (let a = 0.04; a <= 0.9; a += 0.02) {                      // the body near take-off and touchdown is handled by the contact
      const v = a < split ? 1 - a / split : (a - split) / (1 - split), y = top + (a < split ? up : down) * v * v;
      const x = from.x + (to.x - from.x) * a;
      const L2 = x + c * bx0, R2 = x + c * bx1, T2 = y + c * ctx.m.box[1], B2 = y + c * feet;
      if (lines.some((l) => R2 > l.l + 2 && L2 < l.r - 2 && B2 > l.t + 2 && T2 < l.b - 2)) hits++;
    }
    if (hits === 0) return L;
    if (hits < fewest) { fewest = hits; best = L; }
  }
  return best;
}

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
  // ---- the ground. The model's shadow would ride along in mid-air, so during a move it is put out (stage.js) and one is
  // drawn on the page where the floor is: smaller and fainter the higher the body is over it
  const air = el.querySelector(".gd-model.is-drawn") ? {} : null;
  let shade = [];
  /** a moment of the shadow: the body's corner is at (x, y) over a floor at page y `floor`; see: 0 hides it */
  const under = (offset, x, y, floor, see = 1, easing) => {
    if (!air) return;
    const w = ctx.c * 0.57, h = ctx.c * 0.14, high = Math.max(0, Math.min(1, (floor - (y + ctx.c * ctx.m.feet)) / 180)), s = 1 - 0.55 * high;
    shade.push({ offset, transform: T(x + (ctx.c - w) / 2, floor - h / 2, ` scale(${s.toFixed(3)})`), opacity: see * (1 - 0.9 * high), ...(easing ? { easing } : {}) });
  };
  const floorOf = (p) => p.y + ctx.c * ctx.m.feet;
  const ground = (opts) => {
    if (!air || !shade.length) return;
    const s = document.createElement("span");
    s.className = "gd-ground"; s.setAttribute("aria-hidden", "true");
    Object.assign(s.style, { width: `${ctx.c * 0.57}px`, height: `${ctx.c * 0.14}px` });
    el.before(s);
    el.dataset.air = ""; el.gdAir = air;
    const down = () => { s.remove(); if (el.gdAir === air) delete el.dataset.air; };
    add(s, shade, opts).finished.then(down, down);
  };
  /** a thing drawn on the page for the length of a move */
  const scenery = (css, html, where) => {
    const s = document.createElement("span");
    s.className = "gd-scene"; s.setAttribute("aria-hidden", "true"); s.innerHTML = html;
    Object.assign(s.style, css);
    el[where](s);
    return s;
  };
  const gone = (s, anim) => anim.finished.then(() => s.remove(), () => s.remove());
  // the vine is rooted to the page: it unrolls from the top, stays put while the body climbs it, and fades afterwards
  const vine = (x, y0, y1, D) => {
    const w = Math.round(ctx.c * 0.34), h = Math.round(y1 - y0), step = Math.round(ctx.c * 0.25), m = w / 2;
    let d = `M${m} 0`, leaves = "";
    for (let i = 0; i * step < h; i++) {
      const y = i * step, s = i % 2 ? 1 : -1;
      d += ` Q${m + s * w * 0.16} ${y + step / 2} ${m} ${y + step}`;
      leaves += `<ellipse cx="${m + s * w * 0.27}" cy="${y + step / 2}" rx="${w * 0.2}" ry="${w * 0.1}" fill="#8db65a" transform="rotate(${s * -28} ${m + s * w * 0.27} ${y + step / 2})"/>`;
    }
    const s = scenery({ left: `${x - w / 2}px`, top: `${y0}px`, width: `${w}px`, height: `${h}px` },
      `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" focusable="false"><path d="${d}" fill="none" stroke="#5f8a3a" stroke-width="3" stroke-linecap="round"/>${leaves}</svg>`, "before");
    gone(s, add(s, [{ opacity: 0, clipPath: "inset(0 0 100% 0)" }, { opacity: 1, clipPath: "inset(0 0 0% 0)", offset: 0.14 }, { opacity: 1, clipPath: "inset(0 0 0% 0)", offset: 0.9 }, { opacity: 0, clipPath: "inset(0 0 0% 0)" }], { duration: D + 250 }));
  };
  // the water is cut to the picture's own box, so it never lies over words; its wave follows the swimmer
  const water = (p, level, D) => {
    const w = Math.round(ctx.c * 1.5), h = Math.round(ctx.c * 0.34), y = h * 0.45, step = w / 6;
    let d = `M0 ${y}`;
    for (let i = 0; i < 6; i++) d += ` q${step / 2} ${i % 2 ? h * 0.3 : -h * 0.3} ${step} 0`;
    const box = scenery({ left: `${p.left}px`, top: `${p.top}px`, width: `${p.width}px`, height: `${p.height}px`, overflow: "hidden", borderRadius: "12px" },
      `<span style="position:absolute;left:0;top:${level - p.top - y}px;line-height:0"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" focusable="false"><path d="${d} L${w} ${h} Q${w / 2} ${h * 1.1} 0 ${h} Z" fill="#7cc4ea" fill-opacity=".72"/><path d="${d}" fill="none" stroke="#2f86b8" stroke-width="2.5" stroke-linecap="round"/></svg></span>`, "after");
    const span = p.width - ctx.c, at = (u, bob) => `translate(${(span * u - ctx.c * 0.25).toFixed(1)}px, ${bob}px)`;
    const wave = [{ transform: at(0, 0), offset: 0 }];
    for (let i = 0; i <= 6; i++) wave.push({ transform: at(i / 6, i % 2 ? -4 : 4), offset: 0.15 + 0.1 * i });
    wave.push({ transform: at(1, 0), offset: 1 });
    add(box.firstChild, wave, { duration: D });
    gone(box, add(box, [{ opacity: 0 }, { opacity: 0, offset: 0.08 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.72 }, { opacity: 0, offset: 0.86 }, { opacity: 0 }], { duration: D }));
  };
  if (mv.kind === "drop") {
    onPose("hop");
    // it shows up, gathers itself for a tenth of a second (a little dip and a lift), then falls under gravity, stretched by
    // its speed; it touches at C, and the squash is contact.js's from that frame
    const D = 760, W = 150 / D, C = (150 + 480) / D, H = 220, top = to.y - H, frames = [
      { transform: sq(to.x, top, 1, 1), opacity: 0, offset: 0, easing: "ease-out" },
      { transform: sq(to.x, top + 6, 1.1, 0.87), opacity: 1, offset: W * 0.55, easing: "ease-in-out" },
      { transform: sq(to.x, top - 5, 0.95, 1.07), opacity: 1, offset: W },
    ];
    under(0, to.x, top, floorOf(to), 0); under(W, to.x, top - 5, floorOf(to));
    for (let i = 1; i <= 10; i++) {
      const u = i / 10, y = top - 5 * (1 - u) + H * u * u;
      frames.push({ transform: sq(to.x, y, 1 - 0.07 * u, 1 + 0.12 * u), opacity: 1, offset: lerp(W, C, u) });
      under(lerp(W, C, u), to.x, y, floorOf(to));
    }
    frames.push({ transform: sq(to.x, to.y, 1, 1), offset: C + 0.05 }, { transform: sq(to.x, to.y, 1, 1), offset: 1 });
    under(1, to.x, to.y, floorOf(to));
    a = add(el, frames, { duration: D, easing: "linear" });
    ground({ duration: D, easing: "linear" });
    marks = [{ offset: C, kind: "land", speed: (2 * H) / (((C - W) * D) / 1000), ...feet(to.x, to.y) }];
  } else if (mv.kind === "hop") {
    onPose("hop");
    // crouch, then a true arc (x steady, y a parabola) that lands at C. The crouch is 0.15 s (go * 680 ms): it sinks to 0.86
    // of the height in the first 40% and holds for the rest, so the lift waits for it. Contact (C) is unchanged.
    const C = 0.82, go = HOP_CROUCH, D = 680;
    const lift = clearLift(from, to, Math.min(150, 50 + Math.abs(to.y - from.y) * 0.18), C, ctx);
    const top = Math.min(from.y, to.y) - lift, tilt = to.x > from.x ? 8 : -8;
    const up = from.y - top, down = to.y - top, split = Math.sqrt(up) / (Math.sqrt(up) + Math.sqrt(down));
    const frames = [{ transform: sq(from.x, from.y, 1, 1), offset: 0 }, { transform: sq(from.x, from.y, 1.1, 0.86), offset: go * 0.4 }, { transform: sq(from.x, from.y, 1.1, 0.86), offset: go }];
    under(0, from.x, from.y, floorOf(from)); under(go, from.x, from.y, floorOf(from));
    for (let i = 1; i <= 16; i++) {
      const u = i / 16, v = u < split ? 1 - u / split : (u - split) / (1 - split);     // v: how fast, 0 at the top
      const y = top + (u < split ? up : down) * v * v;
      under(go + (C - go) * u, lerp(from.x, to.x, u), y, lerp(floorOf(from), floorOf(to), u));
      frames.push({ transform: T(lerp(from.x, to.x, u), y, ` rotate(${(tilt * Math.sin(Math.PI * u)).toFixed(1)}deg) scale(${(1 - 0.06 * v).toFixed(3)}, ${(1 + 0.11 * v).toFixed(3)})`), offset: go + (C - go) * u });
    }
    frames.push({ transform: sq(to.x, to.y, 1, 1), offset: C + 0.04 }, { transform: sq(to.x, to.y, 1, 1), offset: 1 });
    under(1, to.x, to.y, floorOf(to));
    a = add(el, frames, { duration: D, easing: "linear" });
    ground({ duration: D, easing: "linear" });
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
    // up in 660 ms, 300 ms looking, over the edge by 1360, the hop down lands at 1830
    const D = 1950, RISE = 660 / D, HOLD = 960 / D, UP = 1360 / D, TOP = 1600 / D, DOWN = 1830 / D;
    const mid = { x: (sx + to.x) / 2, y: Math.min(stand, to.y) - 60 };
    a = add(el, [
      { transform: T(sx, below), clipPath: clip(below), easing: io },
      { transform: T(sx, eyes), clipPath: clip(eyes), offset: RISE, easing: io },
      { transform: T(sx, eyes), clipPath: clip(eyes), offset: HOLD, easing: io },
      { transform: T(sx, stand), clipPath: open, offset: UP, easing: "ease-out" },
      { transform: T(mid.x, mid.y, " rotate(6deg)"), clipPath: open, offset: TOP, easing: GRAVITY },
      { transform: T(to.x, to.y), clipPath: open, offset: DOWN },
      { transform: T(to.x, to.y), clipPath: open },
    ], { duration: D, easing: "linear" });
    // no shadow until it is over the edge; then on the picture, then under the hop down
    under(0, sx, stand, p.top, 0); under((HOLD + UP) / 2, sx, stand, p.top, 0); under(UP, sx, stand, p.top, 1, "ease-out");
    under(TOP, mid.x, mid.y, (p.top + floorOf(to)) / 2, 1, GRAVITY); under(DOWN, to.x, to.y, floorOf(to)); under(1, to.x, to.y, floorOf(to));
    ground({ duration: D, easing: "linear" });
    marks = [
      { offset: RISE, kind: "grab", speed: 250, x: sx + ctx.c / 2, y: p.top },          // paws on the edge
      { offset: UP, kind: "land", speed: 300, ...feet(sx, stand) },                    // up on the picture
      { offset: DOWN, kind: "land", speed: 700, ...feet(to.x, to.y) },
    ];
  } else if (mv.kind === "crawl") {
    // down the left margin, small side-to-side steps, then a hop onto the word
    onPose("hop");
    const gx = ctx.keyLeft - ctx.c * ctx.m.box[2] - 6, steps = 8, frames = [{ transform: T(from.x, from.y) }, { transform: T(gx, from.y, " rotate(-12deg)"), offset: 0.12 }];
    for (let i = 1; i < steps; i++) frames.push({ transform: T(gx + (i % 2 ? 4 : -4), from.y + ((to.y - from.y) * i) / steps, ` rotate(${i % 2 ? -14 : -6}deg)`), offset: 0.12 + (0.7 * i) / steps });
    frames.push({ transform: T(gx, to.y - 40, " rotate(-8deg)"), offset: 0.86, easing: GRAVITY }, { transform: T(to.x, to.y), offset: 0.95 }, { transform: T(to.x, to.y) });
    a = add(el, frames, { duration: 1500, easing: "linear" });
    vine(gx + ctx.c / 2, Math.min(from.y, to.y) - ctx.c * 0.2, Math.max(from.y, to.y) + ctx.c * ctx.m.feet, 1500);
    under(0, from.x, from.y, floorOf(from)); under(0.1, gx, from.y, floorOf(from), 0); under(0.72, gx, to.y - 40, floorOf(to), 0);
    under(0.86, gx, to.y - 40, floorOf(to)); under(0.95, to.x, to.y, floorOf(to)); under(1, to.x, to.y, floorOf(to));
    ground({ duration: 1500, easing: "linear" });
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
    under(0, from.x, from.y, floorOf(from)); under(0.12, from.x, from.y - 30, floorOf(from)); under(0.26, from.x, from.y - 30, floorOf(from), 0);
    under(0.74, to.x, to.y, floorOf(to), 0); under(0.95, to.x, to.y, floorOf(to)); under(1, to.x, to.y, floorOf(to));
    ground({ duration: 1400, easing: "linear" });
    marks = [{ offset: 0.95, kind: "land", speed: 220, ...feet(to.x, to.y) }];
  } else if (mv.kind === "swim") {
    // a wave path past the wide picture, body tilted forward like a swimmer
    onPose("hop");
    const p = mv.pic, sy = (p.top + p.bottom) / 2 - ctx.c / 2, frames = [{ transform: T(from.x, from.y) }];
    for (let i = 0; i <= 6; i++) frames.push({ transform: T(p.left + ((p.right - p.left - ctx.c) * i) / 6, sy + (i % 2 ? -14 : 14), ` rotate(${i % 2 ? 14 : 22}deg)`), offset: 0.15 + 0.1 * i });
    frames.push({ transform: T(to.x, to.y), offset: 0.95 }, { transform: T(to.x, to.y) });
    a = add(el, frames, { duration: 1600, easing: "linear" });
    water(p, sy + ctx.c * 0.6, 1600);
    under(0, from.x, from.y, floorOf(from)); under(0.12, from.x, from.y, floorOf(from), 0); under(0.8, to.x, to.y, floorOf(to), 0);
    under(0.95, to.x, to.y, floorOf(to)); under(1, to.x, to.y, floorOf(to));
    ground({ duration: 1600, easing: "linear" });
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
