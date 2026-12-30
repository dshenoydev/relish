// (e) SANDWICH: a very fast downward scroll drives the top edge of the reading area into the guide. It is pressed flat
// against the first line of text below that edge (a "contact", with the shared dust, sound and shake from contact.js),
// stays paper-thin for a moment, peels off into the blank margin to the right, goes dizzy, falls like a leaf, pops back
// up on a spring, mutters and rolls its eyes, then jumps away. Its words are covered only while it is pressed on the line.
//
// Plain terms used below: "transform" = moving, stretching or rotating a picture without touching the page's layout;
// "passive listener" = a scroll handler promised never to block scrolling; "layout" = the browser measuring the page,
// which is slow and must not happen inside the scroll event itself. See DESIGN.md for the plug-in shell.
import { FRAME, span, mix, io, hump, outBack } from "./scroll-kit.js";
import { META_OF } from "../Sprite.jsx";

// The dizzy pose is a named hook: the eye-bounds check (scripts/guide/three/eyes-check.html) skips any pose tagged this
// way, because its eyes are swirls on purpose. This module's own pose carries the tag; see `eyes` below.
export const DIZZY_HOOK = "dizzy";

export const FAST_PX_S = 3000;     // smoothed downward speed (px per second) that counts as a very fast scroll
export const FAST_EVENTS = 3;      // ... on this many scroll events in a row (one flick is not a fling)
export const COOLDOWN_MS = 25000;  // after a sandwich ends, no new one for this long
const DUR = 3.4;                   // seconds, the whole act

const banner = () => Math.max(0, document.querySelector(".rl-top")?.getBoundingClientRect().bottom ?? 0);
const talking = () => !!window.speechSynthesis?.speaking;   // never over read-aloud

/** The first text line just under the top edge that is visible, or null. Layout work: called from the act's plan only.
 *  Returns the line's own box (a Range over the paragraph's text gives one box per line), not the paragraph's box: the
 *  paragraph box includes its padding and the heading gap above the text, which is where the act used to land (judged
 *  2026-12-30 on the first-time-cook page: the sprite pressed onto empty space and covered no words). */
function firstLine(top) {
  for (const e of document.querySelectorAll("main p, main li")) {
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const p = e.getBoundingClientRect();
    if (p.width < 90 || p.height < 12) continue;
    if (!(p.top >= top + 14 - 60 && p.top <= top + 150 && p.bottom > top + 14)) continue;
    const range = document.createRange();
    range.selectNodeContents(e);
    // a text line is about one line height tall; a taller box is a block wrapper (a list item's own box), not a line
    const frags = [...range.getClientRects()].filter((q) => q.height >= 8 && q.height <= 40);
    const first = frags.find((q) => q.width > 40 && q.top >= top + 14 && q.top <= top + 150);
    if (!first) continue;
    // a line is several fragments (one per run of text or link on it): join the ones on the same line, so the line's
    // right end is where the text really ends, not where its first fragment ends
    const same = frags.filter((q) => Math.abs(q.top - first.top) < 3);
    const left = Math.min(...same.map((q) => q.left)), right = Math.max(...same.map((q) => q.right));
    const bottom = Math.max(...same.map((q) => q.bottom));
    // pitch: the line's full line-height (the distance from this line's top to the line above's top), in px
    let pitch = parseFloat(getComputedStyle(e).lineHeight);
    if (!(pitch > 0)) pitch = 1.2 * parseFloat(getComputedStyle(e).fontSize);
    return { left, right, top: first.top, bottom, height: bottom - first.top, width: right - left, pitch };
  }
  return null;
}

// Where the sprite is at act time t (seconds). Screen px for x and feet (feet = the sole on the line); sx, sy are stretch.
function pose(t, e) {
  const p = { x: e.xs, feet: e.lineTop, sx: 1, sy: 1, rot: 0, frame: FRAME.idle, dizzy: false, roll: 0, cloud: 0 };
  if (t < 0.22) {                                   // SANDWICH in: from under the edge, straight down onto the line
    const u = t / 0.22;
    p.feet = mix(e.top + e.H * 0.35, e.lineTop, u * u); p.sy = 1 + 0.1 * u; p.sx = 1 - 0.05 * u; p.frame = FRAME.hop;
  } else if (t < 0.55) {                            // FLAT: the impact (squash to 0.55), then thin paper, wobbling
    const hit = span(t, 0.22, 0.3), wob = Math.sin((t - 0.22) * 34);
    p.sy = mix(0.55, 0.12, hit) + 0.02 * wob * hit; p.sx = mix(0.85, 1.5, hit); p.rot = 4 * wob * hit;
  } else if (t < 0.75) {                            // PEEL: lifts clear of the ink, slides across in the air, drops into the margin
    // Plain terms: "ink" = the dark part of the letters; a strip that stays above the ink covers no letter. The old PEEL
    // slid sideways along the line while flat, so it covered the last two words for 0.2 s (judged 2026-12-30).
    if (t < 0.59) {                                 // lift: a thin strip rises off the line (about 0.04 s on the words)
      const u = io(span(t, 0.55, 0.59));
      p.feet = mix(e.lineTop, e.lineTop - e.lift, u); p.sy = 0.12; p.sx = 1.5; p.frame = FRAME.hop;
    } else if (t < 0.69) {                          // slide: still thin, in the air above the line, over no letters
      const u = io(span(t, 0.59, 0.69));
      // stays thin (0.12 of the body) so its box does not reach down into the line above's text (wave 6, 2026-12-30)
      p.x = mix(e.xs, e.xm, u); p.feet = e.lineTop - e.lift; p.sy = 0.12; p.sx = mix(1.5, 1.2, u); p.frame = FRAME.hop;
    } else {                                        // drop: in the margin, unthickening to full height as it lands
      const u = io(span(t, 0.69, 0.75));
      // no margin (full-width line): it stays hovering above the line instead of landing on the last word
      p.x = e.xm; p.feet = e.margin ? mix(e.lineTop - e.lift, e.lineTop, u) : e.lineTop - e.lift;
      p.sy = mix(0.12, 1, u); p.sx = mix(1.2, 1, u); p.frame = FRAME.hop;
    }
  } else if (t < 1.35) {                            // DIZZY: stands in the margin, swirl eyes, stars circling
    const u = t - 0.75;
    p.x = e.xm + Math.sin(u * 5) * e.W * 0.06; p.feet = e.lineTop - 3 * Math.abs(Math.sin(u * 9));
    p.rot = Math.sin(u * 5) * 12; p.dizzy = true;
  } else if (t < 1.95) {                            // FALLS like a leaf: sways side to side, drifts down to the floor
    const u = span(t, 1.35, 1.95), s = Math.sin((t - 1.35) * 7);
    p.x = e.xm + s * e.W * 0.55; p.feet = mix(e.lineTop, e.floor, u * (1.4 - 0.4 * u)); p.rot = s * 30;
  } else if (t < 2.35) {                            // POPS back: a spring from the floor, overshoots the line, settles
    const u = span(t, 1.95, 2.35);
    p.x = e.xm; p.feet = mix(e.floor, e.lineTop, outBack(u)); p.sy = 1 + 0.12 * hump(u); p.sx = 1 - 0.06 * hump(u); p.frame = FRAME.cheer;
  } else if (t < 2.95) {                            // MUTTERS and rolls its eyes; a small scribble cloud over its head
    const u = span(t, 2.35, 2.95);
    p.x = e.xm; p.frame = FRAME.speak; p.roll = u * Math.PI * 2;
    p.cloud = Math.min(1, u * 5) * (1 - span(u, 0.8, 1));
  } else {                                          // JUMPS away: up and off the top of the screen
    const u = span(t, 2.95, DUR);
    p.x = e.xm; p.feet = e.lineTop - (e.lineTop + e.H * 2.5) * u * u; p.sy = 1 + 0.15 * hump(u); p.sx = 1 - 0.08 * hump(u); p.frame = FRAME.hop;
  }
  return p;
}

/** Which of the eight segments a time t (seconds) falls in: the name the judge driver reports per step. */
function stepOf(t) {
  return t < 0.22 ? "SANDWICH" : t < 0.55 ? "FLAT" : t < 0.75 ? "PEEL" : t < 1.35 ? "DIZZY" : t < 1.95 ? "FALLS"
    : t < 2.35 ? "POPS" : t < 2.95 ? "MUTTERS" : "JUMPS";
}

/** Five-point star, filled, at (x, y). */
function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.fillStyle = "#f4c542"; g.fill(); g.lineWidth = 1; g.strokeStyle = "#7a3b12"; g.stroke();
}

/** A small spiral of ink (a swirl eye), in screen px. */
function swirl(g, x, y, r, a0) {
  g.beginPath();
  for (let i = 0; i <= 14; i++) { const a = a0 + i * 0.7, q = (r * i) / 14; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.strokeStyle = "#3d2a6b"; g.lineWidth = 1.2; g.lineCap = "round"; g.stroke();
}

/** The scribble cloud: a bubble with three wiggles inside, drawn with alpha a. */
function cloud(g, x, y, w, a) {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a; g.fillStyle = "#fffdf6"; g.strokeStyle = "#7a3b12"; g.lineWidth = 1.2;
  g.beginPath(); g.ellipse(x, y, w * 0.5, w * 0.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - w * 0.3, y + w * 0.3); g.lineTo(x - w * 0.36, y + w * 0.42); g.lineTo(x - w * 0.2, y + w * 0.3); g.fill(); g.stroke();
  g.strokeStyle = "#5b4a2a"; g.beginPath();
  for (let i = 0; i <= 12; i++) g.lineTo(x - w * 0.32 + (i * w * 0.64) / 12, y + Math.sin(i * 1.3) * w * 0.09);
  g.stroke(); g.restore();
}

/** The fast-scroll trigger. Passive listener; the handler reads numbers only and defers anything that needs layout. */
function watch(api) {
  let lastY = scrollY, lastT = 0, v = 0, fast = 0, busy = false, pending = false, endedAt = -Infinity, lastScrollAt = -Infinity;
  const onScroll = () => {
    const now = performance.now(), dt = now - lastT, dy = scrollY - lastY;
    lastY = scrollY; lastT = now; lastScrollAt = now;
    if (dt <= 0 || dt > 150) { v = 0; fast = 0; return; }        // a pause, or the first event: start again
    v = 0.6 * v + 0.4 * ((dy / dt) * 1000);                        // smoothed px per second, downward is positive
    fast = dy > 0 && v >= FAST_PX_S ? fast + 1 : 0;
    if (fast < FAST_EVENTS || busy || pending || now - endedAt < COOLDOWN_MS) return;
    pending = true; fast = 0;
    // The line is measured only once the page has come to rest: the act pins the sprite in the viewport at plan time,
    // so measuring mid-fling would pin it where the text was, not where it ends up (judged 2026-12-30: the sprite was
    // placed on empty space). A fling still going after 3 s is not a sandwich: give up, no cooldown.
    const began = now;
    const rest = () => {
      const t = performance.now();
      if (t - began > 3000) { pending = false; return; }
      if (t - lastScrollAt < 120) return requestAnimationFrame(rest);
      pending = false;
      if (busy || talking() || api.blocked()) return;              // off with Tricks, reduced motion, quiet pages, read-aloud
      busy = true;
      api.play("scroll-sandwich", { auto: true }).then((r) => {
        busy = false;
        if (r.ok || r.state === "cut") endedAt = performance.now();
      });
    };
    requestAnimationFrame(rest);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

export default {
  name: "scroll-sandwich",
  auto: false,            // never on the idle timer: only a very fast scroll (or play()) starts it
  scrolls: true,          // survives the scrolling that started it
  needsMap: false,
  eyes: DIZZY_HOOK,       // the eye-bounds check exempts this act's dizzy pose by name
  maxMs: DUR * 1000 + 3000,

  features: () => [{}],

  plan(c, ctx) {
    const top = banner(), vw = document.documentElement.clientWidth, vh = innerHeight;
    const r = firstLine(top);
    if (!r) return null;
    const m = META_OF(ctx.look.body), bw = m.box[2] - m.box[0], bh = m.feet - m.box[1];
    const W = Math.round(Math.max(44, Math.min(70, vw * 0.16)));       // body width on screen
    const H = (W * bh) / bw;
    const bar = document.querySelector(".gd-bar")?.getBoundingClientRect();
    const right = Math.min(vw - 4, r.right);
    // the sole sits about 80% down the line box, where the letters sit (the same rule as scroll-dodge's terrain)
    const base = r.top + r.height * 0.8;
    const env = {
      cell: ctx.cell, bw, cx: (m.box[0] + m.box[2]) / 2, cy: (m.box[1] + m.feet) / 2, W, H, k: W / (ctx.cell * bw),
      // xm: the body's centre sits half its width past the text, plus a small gap, so it is in the margin, not over the words
      // PEEL: how far the strip rises so its bottom sits 3 px above the line's box (the box, not just the ink, is what counts)
      // lift: the strip's feet rise until they sit 2 px above the top of the line above (its top is one line-height up
      // from this line's top). At 390 px and 1280 px alike; the old 3 px lift left the strip inside the line above's box.
      top, lineTop: base, lift: Math.max(3, base - (r.top - r.pitch - 2)),
      // margin: the strip can land right of the line's end without touching its last word (false on a full-width line)
      margin: Math.min(vw - W * 0.5 - 2, right + W * 0.5 + 6) - W * 0.6 >= right + 2,
      xs: right - W * 0.25, xm: Math.min(vw - W * 0.5 - 2, right + W * 0.5 + 6),
      floor: bar && bar.height ? bar.top : vh,
    };
    return {
      fixed: true, env, spot: null,
      // the words it may sit on: the first line and the strip above it the body passes through (document px)
      area: { left: r.left + scrollX, right: r.right + scrollX, top: r.top + scrollY - H, bottom: r.top + scrollY + Math.min(r.height, 40) },
    };
  },

  bounds: () => ({ left: 0, right: document.documentElement.clientWidth, top: 0, bottom: innerHeight }),

  async run({ env }, { actor, tween, contact }) {
    const { W, H, k, cell, cx, cy } = env;
    const contacts = [{ t: 0.22, kind: "bump", dir: "up", s: 0.8 }, { t: 1.95, kind: "pop", s: 0.5 }];
    let fired = 0;
    // the two eyes, in screen px for a given body centre and x (from the sheet's eye place, fraction of the cell)
    const eyes = (p, yc) => [[0.43, 0.47], [0.57, 0.47]].map(([fx, fy]) => [p.x + (fx - cx) * cell * k, yc + (fy - cy) * cell * k]);
    await tween(DUR * 1000, (u) => {
      const t = u * DUR, p = pose(t, env);
      const sy = H * p.sy, yc = p.feet - sy / 2;                    // the body's centre: its sole stays on the line
      // judge hook (test only; absent on a reader's page): one row per frame, where the body is and when, in wall-clock ms
      const trace = window.__gdSandwichTrace;
      if (trace) trace.push({ t, step: stepOf(t), x: p.x, feet: p.feet, w: W * p.sx, h: sy, at: Date.now() });
      actor.draw({ x: p.x, y: yc, w: W * p.sx, h: sy, rot: (p.rot * Math.PI) / 180, frame: p.frame, alpha: 1 }, null, {
        over: (g) => {
          if (p.dizzy) {                                            // stars circle the head; swirls in the eyes
            const hx = p.x, hy = p.feet - H * 0.85;
            for (let i = 0; i < 3; i++) { const a = t * 5 + (i * Math.PI * 2) / 3; star(g, hx + Math.cos(a) * W * 0.42, hy + Math.sin(a) * W * 0.14, W * 0.09); }
            for (const [ex, ey] of eyes(p, yc)) swirl(g, ex, ey, Math.max(2.5, cell * 0.035 * k), t * 9);
          }
          if (p.roll) {                                             // rolling eyes: white with a pupil that goes round once
            for (const [ex, ey] of eyes(p, yc)) {
              const rr = Math.max(2.5, cell * 0.035 * k);
              g.fillStyle = "#fffdf6"; g.beginPath(); g.arc(ex, ey, rr, 0, Math.PI * 2); g.fill();
              g.fillStyle = "#3d2a6b"; g.beginPath(); g.arc(ex + Math.cos(p.roll) * rr * 0.5, ey + Math.sin(p.roll) * rr * 0.5, rr * 0.45, 0, Math.PI * 2); g.fill();
            }
          }
          cloud(g, p.x + W * 0.55, p.feet - H * 1.05, W * 0.9, p.cloud);
        },
      });
      while (fired < contacts.length && t >= contacts[fired].t) {   // on the frame the picture shows the touch
        const c = contacts[fired++];
        contact(c.kind, p.x + scrollX, p.feet + scrollY, c.s, null, c.dir);
      }
    });
  },

  setup: (api) => watch(api),
};
