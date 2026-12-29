// The page as a world: the planner. Behaviours are small modules (through.js); this file owns when they may run, the
// frame clock, cancelling, and giving the real sprite back. See DESIGN.md.
import { getMap, invalidate, watch, stats } from "./map.js";
import { makeActor } from "./actor.js";
import through from "./through.js";
import { getLook } from "../look.js";
import { isStill } from "../three/support.js";

const behaviours = new Map([[through.name, through]]);
export const register = (b) => behaviours.set(b.name, b);

// the contact-effects module is another part of the guide: used when it is there
const contactMods = import.meta.glob("../contact.js");
let contactFn = null;
contactMods["../contact.js"]?.().then((m) => { contactFn = m.contact || m.default; }).catch(() => {});
// x, y in page pixels; speed up to 1.5 is a strength. The act draws its own squash, so none is asked for.
function contact(kind, x, y, speed, el = null, dir) {
  try { contactFn?.({ kind, x, y, speed, el, dir, squash: false, source: "world" }); } catch { /* an effect must never stop the act */ }
}

const IDLE_MS = 9000;
let getCtx = () => null;
let running = null;        // { cancel(), done }
let last = { state: "idle" };

const quietNow = () => !!getCtx()?.quiet || !!document.querySelector(".gd-layer.is-quiet");
const blocked = () => (isStill() ? "still" : quietNow() ? "quiet" : document.hidden ? "hidden" : [...document.querySelectorAll(".gd-stage, .gd-hello, .gd-look, .gd-vc, [aria-modal='true'], dialog[open]")].some(onScreen) ? "busy" : "");
// some pages keep closed sheets and dialogs in the document: only one the reader can see counts
const onScreen = (e) => {
  if (e.classList.contains("gd-stage")) return true;
  if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
  const r = e.getBoundingClientRect();
  return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
};

export function cancel(why = "cancel") { running?.cancel(why); }

/** Where the real sprite is (centre of its body, document px), or null if it is not on screen. */
function realSprite() {
  const el = getCtx()?.sprite;
  if (!el?.isConnected || el.classList.contains("is-tucked")) return { el: null, from: null };
  const r = el.getBoundingClientRect(), m = getCtx().m;
  const x = r.left + r.width * (m.box[0] + m.box[2]) / 2, y = r.top + r.height * (m.box[1] + m.feet) / 2;
  if (y < 0 || y > innerHeight) return { el: null, from: null };
  return { el, from: { x: x + scrollX, y: y + scrollY } };
}

/** Run a behaviour now. Resolves { ok, reason?, ch?, size?, stuck?, hole?, mapMs, planMs } when it ends. */
export async function play(name = "through-o", opts = {}) {
  const b = behaviours.get(name);
  if (!b) return { ok: false, reason: "unknown" };
  const no = blocked();
  if (no) return { ok: false, reason: no };
  if (running) return { ok: false, reason: "running" };

  let why = "", raf = 0, reject = null, actor = null, el = null, guard = 0;
  const run = { cancel: (reason) => { why ||= reason; cancelAnimationFrame(raf); reject?.(new Error("cut")); } };
  running = run;
  const offs = [];
  const on = (target, type) => { const f = () => run.cancel(type); target.addEventListener(type, f, { passive: true, capture: true }); offs.push(() => target.removeEventListener(type, f, { capture: true })); };
  try {
    await document.fonts?.ready;
    const t0 = performance.now();
    const map = getMap();
    const sprite = realSprite();
    el = sprite.el;
    const ctx = getCtx() || {};
    const cell = ctx.cell || (innerWidth < 720 ? 150 : 172);
    const look = ctx.look || getLook();
    const world = { from: sprite.from, cell };
    let plan = null;
    for (const c of b.features(map, world, opts).slice(0, 12)) if ((plan = b.plan(c, world, opts))) break;
    if (!plan) return (last = { ok: false, reason: "no candidate", mapMs: map.ms });
    Object.assign(plan, { from: sprite.from, viewLeft: map.view.left });
    const info = { ok: true, ch: plan.ch, size: plan.size, stuck: plan.stuck, hole: plan.hole && { w: plan.hole.x1 - plan.hole.x0, h: plan.hole.y1 - plan.hole.y0 }, mapMs: map.ms, planMs: performance.now() - t0 };
    for (const t of ["scroll", "pointerdown", "touchstart", "keydown", "resize", "wheel"]) on(window, t);
    on(document, "visibilitychange");
    actor = await makeActor(look, cell, b.bounds(plan, world));
    if (why) throw new Error("cut");
    last = { state: "running", ...info };

    // the frame clock: every tween in an act goes through here, so one cancel stops the whole act
    let n = 0;
    const where = () => { const r = document.createRange(); r.setStart(plan.glyph.node, plan.glyph.i); r.setEnd(plan.glyph.node, plan.glyph.i + 1); const q = r.getBoundingClientRect(); return [q.left + scrollX, q.top + scrollY]; };
    const home = plan.glyph && where();
    guard = setTimeout(() => run.cancel("timeout"), 12000);
    const tween = (ms, fn) => new Promise((res, rej) => {
      if (why) return rej(new Error("cut"));
      reject = rej;
      let t0f = 0;
      const step = (now) => {
        t0f ||= now;
        // the text moved under us (a fold opened, a card loaded): stop rather than crawl through empty paper
        if (home && ++n % 8 === 0) { const [x, y] = where(); if (Math.abs(x - home[0]) > 1 || Math.abs(y - home[1]) > 1) return run.cancel("reflow"); }
        const t = Math.min(1, (now - t0f) / ms);
        fn(t);
        if (t < 1) raf = requestAnimationFrame(step); else { reject = null; res(); }
      };
      raf = requestAnimationFrame(step);
    });
    actor.draw({ x: sprite.from?.x ?? -999, y: sprite.from?.y ?? -999, w: actor.full.w, h: actor.full.h, frame: 0 });
    if (el) el.style.visibility = "hidden";
    await b.run(plan, { actor, tween, contact });
    if (el) { el.style.visibility = ""; if (sprite.from) contact("land", sprite.from.x, sprite.from.y + actor.full.h / 2, 0.6, el); }
    return (last = { ...info, state: "done" });
  } catch (e) {
    if (e.message !== "cut") console.warn("guide world stopped:", e.message);
    return (last = { ok: false, reason: why || e.message, state: "cut" });
  } finally {
    clearTimeout(guard); cancelAnimationFrame(raf);
    offs.forEach((f) => f());
    actor?.remove();
    if (el) el.style.visibility = "";
    running = null;
  }
}

/** Start with a getter for the guide's state: { sprite, cell, m, look, quiet, active, moving }. Returns a stop function. */
export function startWorld(get) {
  getCtx = get || (() => null);
  const stopWatch = watch();
  const done = new Set();
  let timer = 0;
  // on its own, once per page: after the reader has been still for a while, and only with the walk on
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const c = getCtx();
      if (c?.active && !c.moving && !done.has(location.pathname) && !blocked() && realSprite().el) {
        play("through-o").then((r) => { if (r.ok) done.add(location.pathname); });
      }
      arm();
    }, IDLE_MS);
  };
  const events = ["scroll", "pointerdown", "keydown"];
  events.forEach((t) => window.addEventListener(t, arm, { passive: true, capture: true }));
  arm();
  window.__gdWorld = { play, cancel, state: () => last, map: () => { invalidate(); getMap(); return { ...stats }; }, register };
  return () => {
    clearTimeout(timer); cancel("unmount"); stopWatch();
    events.forEach((t) => window.removeEventListener(t, arm, { capture: true }));
    delete window.__gdWorld;
  };
}
