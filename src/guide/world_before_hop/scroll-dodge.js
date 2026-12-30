// Scroll dodge. The reader scrolls down fast, the top edge of the page closes on the sprite, and it runs. It looks up,
// startles, and runs down the text ahead of the edge, hopping from one line of text to the next. How it ends is decided
// by the scrolling itself, not by a dice roll:
//   (a) it outruns the edge (the reader's scroll eases off), and once the page is still it wipes its brow;
//   (b) the edge catches it: it is pinned just under the top banner and its feet skid while the text slides beneath it;
//   (c) a very fast fling sweeps it off the top; once the fling is over it climbs back in and dusts itself off.
// A slow scroll gets only a glance (nothing here starts). A fast scroll UP startles it at the bottom edge: it ducks and
// hops aside. Screen geometry comes from the planner's own sprite position; line positions are read once, in plan().
// The scroll listener is passive and reads only scrollY and the clock. Everything drawn is on the overlay canvas.
// Test hooks: __gdWorld.play("scroll-dodge", { force: true }) plays it at once; window.__gdDodge holds the last outcome.
import { FRAME, span, mix, io, hump } from "./scroll-kit.js";
import { torso, limb } from "./limbs.js";
import { META_OF } from "../Sprite.jsx";

const FAST = 1.2;        // px per ms (1200 px/s): fast enough to startle it
const FLING = 4.5;       // px per ms (4500 px/s): a fling, swept off
const HOP = 120;         // ms per line hop: about 240 px/s along the text
const STARTLE = 450;     // ms it stands looking up before it runs
const PAD = 4;           // px kept between the banner and the top of the sprite when pinned
const COOL = { down: 14000, up: 9000 };   // ms between plays, per direction
const cooledAt = { down: -Infinity, up: -Infinity };

// the guide's sprite as this build draws it (scroll-kit.js still looks for ".gd-layer > .gd-sprite", which this build lacks)
const sprite = () => document.querySelector(".gd-sprite-art");
const banner = () => Math.max(0, document.querySelector(".rl-top")?.getBoundingClientRect().bottom ?? 0);
const speaking = () => !!window.speechSynthesis?.speaking;          // read-aloud is on: never over the words
const tricksOff = () => { try { return localStorage.getItem("relish.guide.tricks") === "off"; } catch { return false; } };

/** The sprite's body on screen, from its own element (the sheet's body box is a fraction of the cell).
 *  x: body centre (screen px); feet: where its feet stand (screen px); W, H: body size (screen px). */
function geo(el, look) {
  const m = META_OF(look.body), r = el.getBoundingClientRect();
  const W = r.width * (m.box[2] - m.box[0]), H = r.height * (m.feet - m.box[1]);
  const cx = r.left + r.width * (m.box[0] + m.box[2]) / 2, cy = r.top + r.height * (m.box[1] + m.feet) / 2;
  return { W, H, x: cx, feet: cy + H / 2 };
}

/** Line boxes in the sprite's column, as page-px baselines (about 80% down each line box), sorted. Read once in plan(). */
function baselines(x) {
  const out = [], rg = document.createRange();
  for (const el of document.querySelectorAll("main p, main li, main h1, main h2, main h3, main h4, main blockquote")) {
    if (el.closest("a, button, summary, label, [data-gd-key]")) continue;      // never a control, never the words being read
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight * 2) continue;
    rg.selectNodeContents(el);
    for (const q of rg.getClientRects()) {
      if (q.height < 4 || x < q.left - 6 || x > q.right + 6) continue;
      out.push(q.top + q.height * 0.8 + scrollY);
    }
  }
  return out.sort((a, b) => a - b);
}

// ---- the run down the text -------------------------------------------------------------------------------------------
const down = {
  name: "scroll-dodge",
  scrolls: true, auto: false, needsMap: false, maxMs: 16000,
  features: (map, ctx, opts) => (sprite() && (opts.force || (!tricksOff() && !speaking())) && opts.dir !== "up" ? [{}] : []),
  plan(c, ctx, opts) {
    const el = sprite();
    if (!el) return null;
    const g = geo(el, ctx.look);
    const lines = baselines(g.x);
    if (lines.length < 2 && !opts.force) return null;
    return { fixed: true, W: g.W, H: g.H, x: g.x, feet: g.feet + scrollY, lines, banner: banner(), vw: document.documentElement.clientWidth, v: opts.v || 0 };
  },
  bounds: (p) => ({ left: 0, right: p.vw, top: 0, bottom: innerHeight }),
  async run(p, { actor, tween, contact }) {
    const skin = torso(actor.sheet, 0);
    const S = {
      phase: "startle", at: performance.now(), last: performance.now(),
      P: p.feet,                       // feet, in page px: it stays put on the page while the text moves under it
      hop: null, caught: false, pinned: false, squash: -Infinity, outcome: "",
      lastY: scrollY, lastT: performance.now(), v: 0, fast: 0, quiet: 0, sy: 0, lean: 0,
    };
    const pinAt = () => scrollY + p.banner + p.H + PAD;   // page px of its feet when the top edge has it
    const dust = (now) => (now % 180) / 180;

    /** One frame: the physics, then the draw. Returns true when the act is over. Reads scrollY only. */
    const step = (now) => {
      S.v = (scrollY - S.lastY) / Math.max(1, now - S.lastT); S.lastY = scrollY; S.lastT = now;
      S.fast = Math.abs(S.v) > FLING ? S.fast + 1 : 0;
      const t = now - S.at;
      let feet, rot = 0, sx = 1, sy = 1, frame = FRAME.hop, alpha = 1, over = null, x = p.x;

      if (S.phase === "startle") {
        if (t >= STARTLE) { S.phase = "run"; S.at = now; }
        const k = span(t, 0, STARTLE);
        feet = S.P - scrollY; rot = -9 * io(k); sy = 1 + 0.07 * hump(k); sx = 1 - 0.05 * hump(k);
        x = p.x + Math.sin(t * 0.06) * 1.2 * hump(k); frame = FRAME.idle;
        over = (g) => { g.font = `700 ${Math.max(12, p.W * 0.5)}px Manrope, system-ui, sans-serif`; g.textAlign = "center";
          g.lineWidth = 3; g.strokeStyle = "#fffdf6"; g.strokeText("!", x + p.W * 0.45, feet - p.H * 1.05); g.fillStyle = "#c8362b"; g.fillText("!", x + p.W * 0.45, feet - p.H * 1.05); };
      }

      if (S.phase === "run" || S.phase === "rest") {
        // the edge: a feet position above the banner is pushed down to it, and the sprite is caught
        const minP = pinAt();
        S.pinned = S.P < minP;
        if (S.pinned) { S.P = minP; S.caught = true; S.hop = null; }
        if (S.phase === "run" && S.fast >= 2) { S.phase = "swept"; S.at = now; S.sy = S.P - scrollY; S.hop = null; }
        else if (S.phase === "run" && !S.pinned) {
          if (S.hop) {
            const u = (now - S.hop.at) / HOP;
            if (u >= 1) { S.P = S.hop.to; S.hop = null; S.squash = now; }
            else S.P = mix(S.hop.from, S.hop.to, u);
          } else {
            const next = p.lines.find((b) => b > S.P + 3);
            if (next === undefined) { S.phase = "rest"; S.at = now; }      // the lines are used up
            else S.hop = { from: S.P, to: next, at: now };
          }
        } else if (S.phase === "run") S.hop = null;
        if (S.phase === "rest") {
          S.quiet = Math.abs(S.v) < 0.3 ? S.quiet + (now - (S.last || now)) : 0;
          if (S.quiet > 300 || t > 2600) { S.phase = "wipe"; S.at = now; S.outcome = S.caught ? "caught" : "outran"; }
        }
        if (S.phase === "run" || S.phase === "rest") {
          const hopU = S.hop ? (now - S.hop.at) / HOP : 1;
          const arc = S.hop ? hump(Math.min(1, hopU)) * p.H * 0.16 : 0;
          const landing = now - S.squash < 130 ? hump((now - S.squash) / 130) : 0;
          feet = S.P - scrollY - arc;
          if (S.pinned) { rot = -16; sx = 1.06; frame = FRAME.hop; }                 // feet skidding under the banner
          else if (S.hop) { rot = -6; sx = 0.95; sy = 1.06; frame = FRAME.hop; }
          else { frame = FRAME.idle; }
          sy -= 0.12 * landing; sx += 0.08 * landing;
          over = (g) => {
            if (S.pinned) {                                                          // skid dust, behind the feet
              g.fillStyle = "rgba(122,104,70,.5)";
              for (let i = 0; i < 3; i++) { const dx = x - p.W * (0.45 + 0.12 * i) - dust(now) * 10, dy = feet - 2 - i * 2; g.beginPath(); g.arc(dx, dy, 2.2 - i * 0.4, 0, 7); g.fill(); }
            }
          };
        }
      }

      if (S.phase === "wipe") {                                                    // the brow wipe, once it is still
        const k = span(t, 0, 1100);
        feet = S.P - scrollY; frame = FRAME.idle; rot = 4 * hump(k);
        over = (g) => {
          const hx = x + p.W * 0.02, hy = feet - p.H * 0.84;
          limb(g, skin, { x: x + p.W * 0.22, y: feet - p.H * 0.42 }, { x: hx + p.W * 0.2 * Math.sin(k * Math.PI * 2), y: hy }, Math.max(4, p.W * 0.13), -6);
          g.fillStyle = "#7fb8e6"; g.beginPath(); g.ellipse(x + p.W * 0.42, hy - 4, 2.2, 3.4, 0, 0, 7); g.fill();   // a bead of sweat
        };
        if (t >= 1100) { S.phase = "end"; S.at = now; }
      }

      if (S.phase === "swept") {                                                   // the fling takes it off the top
        const k = span(t, 0, 520);
        feet = mix(S.sy, p.banner - p.H * 1.6, io(k)); rot = 720 * io(k); alpha = 1 - 0.5 * k; frame = FRAME.hop;
        S.quiet = Math.abs(S.v) < 0.3 ? S.quiet + (now - (S.last || now)) : 0;
        if (t > 900 && S.quiet > 300) { S.phase = "climb"; S.at = now; }
        if (t > 4000) { S.phase = "climb"; S.at = now; }
        S.outcome = "swept";
      }
      if (S.phase === "climb") {                                                   // back in from the top, a moment later
        const k = span(t, 0, 900), top = p.banner + p.H + PAD;
        feet = mix(p.banner - p.H * 0.4, top, 1 - (1 - k) ** 3); rot = 0; sy = 1 + 0.1 * hump(k); sx = 1 - 0.05 * hump(k); frame = FRAME.hop;
        if (t >= 900) { S.phase = "dust"; S.at = now; contact("land", x + scrollX, top + scrollY, 0.5); }
      }
      if (S.phase === "dust") {                                                    // dusting itself off
        const k = span(t, 0, 700);
        feet = p.banner + p.H + PAD; frame = FRAME.idle; rot = Math.sin(t * 0.03) * 7 * (1 - k);
        over = (g) => { g.fillStyle = "rgba(122,104,70,.55)";
          for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = p.W * (0.3 + 0.5 * k); g.beginPath(); g.arc(x + Math.cos(a) * r, feet - 4 + Math.sin(a) * r * 0.2 - 6 * hump(k), 2.4 * (1 - k) + 0.6, 0, 7); g.fill(); } };
        if (t >= 700) { S.phase = "end"; S.outcome = "swept"; }
      }
      if (S.phase === "end") { window.__gdDodge = S.outcome || "outran"; return true; }

      const h = p.H * sy;
      actor.draw({ x, y: feet - h / 2, w: p.W * sx, h, rot: (rot * Math.PI) / 180, frame, alpha }, null, { over });
      S.last = now;
      return false;
    };

    let done = false;
    while (!done) await tween(100, () => { done = step(performance.now()); });
  },
};

// ---- the small flinch for a fast scroll UP (the bottom edge) -------------------------------------------------------
const up = {
  name: "scroll-dodge-up",
  scrolls: true, auto: false, needsMap: false, maxMs: 4000,
  features: (map, ctx, opts) => (sprite() && (opts.force || (!tricksOff() && !speaking())) && opts.dir === "up" ? [{}] : []),
  plan(c, ctx) {
    const el = sprite();
    if (!el) return null;
    const g = geo(el, ctx.look);
    return { fixed: true, W: g.W, H: g.H, x: g.x, feet: g.feet, vw: document.documentElement.clientWidth };
  },
  bounds: (p) => ({ left: 0, right: p.vw, top: 0, bottom: innerHeight }),
  async run(p, { actor, tween }) {
    const T = 1200;
    await tween(T, (k) => {
      const t = k * T, crouch = hump(span(t, 0, 320)), hop = span(t, 320, 820), back = span(t, 820, 1200);
      const x = p.x + p.W * 0.45 * io(hop) * (1 - io(back));
      const arc = hump(hop) * p.H * 0.3;
      const sy = 1 - 0.14 * crouch + 0.05 * hump(hop), sx = 1 + 0.1 * crouch - 0.04 * hump(hop);
      const h = p.H * sy;
      actor.draw({ x, y: p.feet - arc - h / 2, w: p.W * sx, h, rot: ((-5 * crouch) * Math.PI) / 180, frame: hop > 0 && hop < 1 ? FRAME.hop : FRAME.idle, alpha: 1 },
        null, { over: (g) => { if (t < 320) { g.font = `700 ${Math.max(12, p.W * 0.5)}px Manrope, system-ui, sans-serif`; g.textAlign = "center"; g.fillStyle = "#c8362b"; g.fillText("!", x + p.W * 0.45, p.feet - p.H * 1.05); } } });
    });
  },
};

// ---- the trigger: watch the reader's own scrolling, never inside the listener -------------------------------------
function watch(api) {
  let y = scrollY, t = performance.now(), queued = null;
  const busy = { down: false, up: false };
  const go = (dir, v) => {
    const now = performance.now();
    if (busy[dir] || now - cooledAt[dir] < COOL[dir] || api.blocked()) return;
    const el = sprite();
    if (!el) return;
    const r = el.getBoundingClientRect();                                      // a layout read, but in a frame, not the listener
    const near = dir === "down" ? r.width > 0 && r.bottom > banner() + 10 && r.top < innerHeight * 0.5
                                : r.width > 0 && r.bottom > innerHeight * 0.6 && r.top < innerHeight;
    if (!near) return;
    busy[dir] = true; cooledAt[dir] = now;
    api.play(dir === "down" ? "scroll-dodge" : "scroll-dodge-up", { dir, v }).finally(() => { busy[dir] = false; });
  };
  const onScroll = () => {
    const now = performance.now(), dt = Math.max(1, now - t), v = (scrollY - y) / dt;
    y = scrollY; t = now;
    if (Math.abs(v) < FAST || queued) return;
    queued = requestAnimationFrame(() => { queued = null; go(v > 0 ? "down" : "up", Math.abs(v)); });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => { window.removeEventListener("scroll", onScroll); if (queued) cancelAnimationFrame(queued); };
}
down.setup = watch;

export default [down, up];
