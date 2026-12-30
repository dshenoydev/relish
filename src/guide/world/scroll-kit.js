// Shared by the scroll acts (scroll-*.js): easing, the plug-in shell, the trigger. Screen pixels for movement; "local" coordinates for props: the sprite's own
// cell pixels, origin at the centre of its body, so a prop drawn there moves, turns and squashes with the sprite.
// Face places are fractions of the cell from the pose sheet (brows .375, eyes .47, mouth .57), not from any model's bones.
import { META_OF } from "../Sprite.jsx";
import { FRAME } from "./actor.js";
import { torso } from "./limbs.js";
import { MIN_BODY } from "./room.js";
export { FRAME };
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const span = (t, a, b) => clamp01((t - a) / (b - a));          // 0..1 while t goes from a to b
export const mix = (a, b, u) => a + (b - a) * u;
export const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
export const outBack = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
export const hump = (u) => Math.sin(Math.PI * u);
export const at = (env, fx, fy) => [(fx - env.cx) * env.cell, (fy - env.cy) * env.cell];

/** "ha ha" bubbling out toward the page side of the sprite, small and short-lived. Screen coordinates. */
export function laughMarks(g, env, s, u) {
  if (u <= 0 || u >= 1) return;
  g.save();
  g.font = `700 ${Math.max(9, Math.round(env.W * 0.28))}px Manrope, system-ui, sans-serif`;
  g.textAlign = "center";
  [[0.0, -0.5, -0.55], [0.22, -0.72, -0.1], [0.44, -0.42, -0.9]].forEach(([from, dx, dy]) => {
    const v = span(u, from, from + 0.5);
    if (v <= 0 || v >= 1) return;
    // above its head, inside the margin: the words are to the left
    const x = env.vw - 9 + dx * 6, y = s.y + (dy - 0.3) * env.W - v * 12;
    g.globalAlpha = hump(v);
    g.lineWidth = 3; g.strokeStyle = "#fffdf6"; g.strokeText("ha", x, y);
    g.fillStyle = "#7a3b12"; g.fillText("ha", x, y);
  });
  g.restore();
}

// ---- the plug-in shell and the trigger -------------------------------------------------------------------------------
// Scroll acts play only while the guide's spot is off screen (the reader has scrolled past it), so the real sprite is
// never hidden and there are never two of them in view: the moment the spot comes back, the act is dropped. They live on a
// fixed strip at the right edge, come and go across that edge, and are drawn from the current skin's pose sheet.

const NAMES = ["scroll-slide", "scroll-bandana", "scroll-robe", "scroll-fall"];
export const COOLDOWN_MS = 18000;
const TRIGGER_PX = 180;         // this much downward scrolling by the reader's own hand
let api = null;

// the guide's own sprite element (the one whose transform moves it). Found as the planner finds it: the layer's sprite,
// or, if the layer's markup changes, the sprite that wraps the drawn picture (.gd-sprite-art). Read only, no layout.
const sprite = () => document.querySelector(".gd-layer > .gd-sprite") || document.querySelector(".gd-sprite-art")?.closest(".gd-sprite") || null;
const banner = () => Math.max(0, document.querySelector(".rl-top")?.getBoundingClientRect().bottom ?? 0);
const floor = () => { const r = document.querySelector(".gd-bar")?.getBoundingClientRect(); return r && r.height ? r.top : innerHeight; };
/** Has the reader left the spot behind entirely? (from Guide's own transform; the element is only read) */
function spotGone() {
  const el = sprite();
  if (!el) return false;
  const t = getComputedStyle(el).transform, y = (t === "none" ? 0 : new DOMMatrix(t).m42) - scrollY, cell = el.offsetHeight;
  return y + cell * 0.875 <= Math.min(banner(), cell * 0.35) || y + cell * 0.18 >= innerHeight;
}
/** How wide the empty strip right of the reading column is. */
function margin() {
  const vw = document.documentElement.clientWidth;
  let right = 0;
  for (const e of document.querySelectorAll("main p, main li, main h1, main h2, main h3")) {
    const r = e.getBoundingClientRect();
    if (r.width > 40 && r.bottom > 0 && r.top < innerHeight) right = Math.max(right, r.right);
  }
  return right ? Math.max(0, vw - right) : 20;
}

export function scrollAct(act, extra = {}) {
  return {
    name: act.name, scrolls: true, auto: false, needsMap: false, maxMs: act.dur * 1000 + 3000,
    features: (map, ctx, opts) => (sprite() && (opts.force || spotGone()) ? [{}] : []),
    plan(c, ctx, opts) {
      const el = sprite(), m = META_OF(ctx.look.body);
      const bw = m.box[2] - m.box[0], bh = m.feet - m.box[1];
      const vw = document.documentElement.clientWidth, gap = margin();
      const W = gap >= 72 ? Math.min(76, gap - 8) : Math.round((MIN_BODY * bw) / bh);   // body width on screen
      const seen = W + 3;                                                            // all of it this side of the edge
      const top = banner(), bottom = floor();
      const env = { cell: el.offsetWidth, cx: (m.box[0] + m.box[2]) / 2, cy: (m.box[1] + m.feet) / 2, W, H: (W * bh) / bw, k: W / (el.offsetWidth * bw), vw, margin: gap, seen,
        X: vw - seen + W / 2, out: vw + W * 1.1, lane: (f) => top + W + (bottom - top - 2 * W) * f };
      return { fixed: true, env, forced: !!opts.force };
    },
    bounds: ({ env }) => ({ left: env.vw - 240, right: env.vw, top: 0, bottom: innerHeight }),
    async run({ env, forced }, { actor, tween, contact, cancelled }) {
      env.skin = torso(actor.sheet, 0);                 // this skin's own limb colours, for drawn arms
      const offs = [];
      const on = (type, f) => { window.addEventListener(type, f, { passive: true, capture: true }); offs.push(() => window.removeEventListener(type, f, { capture: true })); };
      const end = (why) => { if (!cancelled()) api?.cancel(why); };
      // a tap ends it at once. A finger that moves is a scroll, and the act goes on through it
      let down = null, fired = 0;
      on("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
      on("pointerup", (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 && performance.now() - down.t < 450) end("tap"); down = null; });
      on("keydown", (e) => { if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) end("key"); });
      on("popstate", () => end("route"));
      // the reader scrolling back over the spot ends the act; checked once per frame, never inside the scroll event
      let check = 0;
      on("scroll", () => { if (!forced && !check) check = requestAnimationFrame(() => { check = 0; if (!spotGone()) end("spot back"); }); });
      try {
        await tween(act.dur * 1000, (u) => {
          const t = u * act.dur, s = act.at(t, env), rot = (s.rot * Math.PI) / 180;
          actor.draw({ x: s.x, y: s.y, w: env.W * s.sx, h: env.H * s.sy, rot, frame: s.frame }, null, {
            over: (g) => {
              if (act.local) { g.save(); g.translate(s.x, s.y); g.rotate(rot); g.scale(env.k * s.sx, env.k * s.sy); act.local(g, t, env, s); g.restore(); }
              act.screen?.(g, t, env, s);
            },
          });
          while (fired < act.contacts.length && t >= act.contacts[fired].t) contact(act.contacts[fired++].kind, Math.min(env.vw - 6, s.x) + scrollX, s.y + env.H / 2 + scrollY, 0.4);
        });
      } finally {
        offs.forEach((f) => f());
        cancelAnimationFrame(check);
      }
    },
    ...extra,
  };
}

/** Watch for the reader scrolling down past the guide, and play the acts in turn. */
export function scrollTrigger(planner) {
  api = planner;
  let y = scrollY, gone = 0, turn = 0, busy = false, endedAt = -Infinity, hand = -Infinity, tapped = -Infinity, path = location.pathname;
  const offs = [];
  const on = (type, f) => { window.addEventListener(type, f, { passive: true, capture: true }); offs.push(() => window.removeEventListener(type, f, { capture: true })); };
  // the reader's own scrolling only: Next scrolls the page too, and that is the guide travelling
  const byHand = () => { hand = performance.now(); };
  for (const t of ["wheel", "touchmove", "touchend"]) on(t, byHand);
  on("keydown", (e) => { if (["ArrowDown", "PageDown", "End", " "].includes(e.key)) byHand(); });
  on("click", (e) => { if (e.target.closest?.("button, a, summary")) { tapped = performance.now(); gone = 0; } });
  // the scroll event only adds up the distance (scrollY and the clock: no layout). The decision, which reads the guide's
  // place and the page's state, runs once in the next frame, however many scroll events came before it.
  let frame = 0;
  const decide = () => {
    frame = 0;
    if (busy || gone < TRIGGER_PX || performance.now() - endedAt < COOLDOWN_MS || api.blocked() || !spotGone()) return;
    busy = true;
    api.play(NAMES[turn % NAMES.length]).then((r) => {
      busy = false;
      if (r.ok || r.state === "cut") { turn++; gone = 0; endedAt = performance.now(); }
    });
  };
  on("scroll", () => {
    const d = scrollY - y, now = performance.now(); y = scrollY;
    if (path !== location.pathname) { path = location.pathname; gone = 0; return; }
    if (d <= 0 || now - hand > 1500 || now - tapped < 900) { if (d < 0) gone = 0; return; }
    gone += d;
    if (!busy && gone >= TRIGGER_PX && !frame) frame = requestAnimationFrame(decide);
  });
  return () => { offs.forEach((f) => f()); cancelAnimationFrame(frame); api = null; };
}
