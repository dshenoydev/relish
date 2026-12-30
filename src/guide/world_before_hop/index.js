// The page as a world: the planner. Behaviours are modules in this folder, found by themselves (no list to edit);
// this file owns which one runs and when, the frame clock, cancelling, and giving the real sprite back. See DESIGN.md.
import { getMap, prepare, breathe, invalidate, watch, stats } from "./map.js";
import { makeActor, warm } from "./actor.js";
import { warmRig } from "./ledge.js";
import { torso } from "./limbs.js";
import { META_OF } from "../Sprite.jsx";
import { getLook } from "../look.js";
import { isStill } from "../three/support.js";

const behaviours = new Map();
export function register(b) { behaviours.set(b.name, b); }

// every other module here whose default export has a name and run() is a behaviour; one that fails to load is left out
const modules = import.meta.glob(["./*.js", "!./index.js", "!./map.js", "!./actor.js", "!./glyphs.js"]);
let loading = null;
const loadAll = () => (loading ||= Promise.all(Object.entries(modules).map(([path, load]) => load()
  .then((m) => { for (const b of [].concat(m.default || [])) if (b?.name && b.run) register(b); })
  .catch((e) => console.warn("guide world: left out", path, e.message)))));

// the contact-effects module is another part of the guide: used when it is there
const contactMods = import.meta.glob("../contact.js");
let contactFn = null;
contactMods["../contact.js"]?.().then((m) => { contactFn = m.contact || m.default; }).catch(() => {});
// x, y in page pixels; speed up to 1.5 is a strength. The act draws its own squash, so none is asked for.
function contact(kind, x, y, speed, el = null, dir) {
  try { contactFn?.({ kind, x, y, speed, el, dir, squash: false, source: "world" }); } catch { /* an effect must never stop the act */ }
}

// how rarely it plays on its own
const IDLE_MS = 9000;      // no scroll, tap or key for this long
const GAP_MS = 60000;      // and this long since the last act
const PER_PAGE = 2;        // acts per page, each a different behaviour on a different spot
const CLEAR = 28;          // px kept free above and below the sentence being read

let getCtx = () => null;
let running = null;        // { cancel() }
let last = { state: "idle" };
const history = [];        // names, newest last
// how often each has played in this visit (kept for the tab, so a reload does not start the same show again)
const SEEN = "relish.world.seen";
const seen = (() => { try { return JSON.parse(sessionStorage.getItem(SEEN)) || {}; } catch { return {}; } })();
function note(name) {
  history.push(name); if (history.length > 8) history.shift();
  seen.n = { ...seen.n, [name]: (seen.n?.[name] || 0) + 1 }; seen.last = name;
  try { sessionStorage.setItem(SEEN, JSON.stringify(seen)); } catch { /* private mode */ }
}
// the reader's own switch ("Make it yours", Tricks on the page): nothing starts by itself when it is off
const playOff = () => { try { return localStorage.getItem("relish.guide.tricks") === "off"; } catch { return false; } };
const usedSpots = new WeakSet();

const quietNow = () => !!getCtx()?.quiet || !!document.querySelector(".gd-layer.is-quiet");
const blocked = () => (isStill() ? "still" : quietNow() ? "quiet" : document.hidden ? "hidden" : getCtx()?.moving ? "moving" : [...document.querySelectorAll(".gd-stage, .gd-hello, .gd-look, .gd-vc, .rl-ask, [aria-modal='true'], dialog[open]")].some(onScreen) ? "busy" : "");
// on its own only on pages that are for reading, never over a form, a tool or a game
const READING = /^\/(articles|nutrients)\//;
// some pages keep closed sheets and dialogs in the document: only one the reader can see counts
const onScreen = (e) => {
  if (e.classList.contains("gd-stage")) return true;
  if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
  const r = e.getBoundingClientRect();
  return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
};

export function cancel(why = "cancel") { running?.cancel(why); }

/** Is this rectangle (document px) well away from the sentence the reader is on? */
function clearOfSentence(r, margin = CLEAR) {
  for (const k of document.querySelectorAll("[data-gd-key]")) for (const q of k.getClientRects()) {
    if (r.right > q.left + scrollX - 4 && r.left < q.right + scrollX + 4 && r.bottom > q.top + scrollY - margin && r.top < q.bottom + scrollY + margin) return false;
  }
  return true;
}

/** Where the real sprite is (centre of its body, document px), or null if it is not on screen. */
function realSprite() {
  const el = getCtx()?.sprite;
  if (!el?.isConnected || el.classList.contains("is-tucked")) return { el: null, from: null };
  const r = el.getBoundingClientRect(), m = getCtx().m;
  const x = r.left + r.width * (m.box[0] + m.box[2]) / 2, y = r.top + r.height * (m.box[1] + m.feet) / 2;
  if (y < 0 || y > innerHeight) return { el: null, from: null };
  return { el, from: { x: x + scrollX, y: y + scrollY } };
}

/** The first of a behaviour's spots that works, or null. Slices itself; `check` throws when the act is cut. */
async function choose(b, map, world, opts, check) {
  let t = performance.now();
  for (const c of b.features(map, world, opts).slice(0, 12)) {
    if (performance.now() - t > 5) { await breathe(); check(); t = performance.now(); }
    if (opts.auto && c.el && usedSpots.has(c.el)) continue;
    const p = b.plan(c, world, opts);
    if (!p) continue;
    const area = p.area || p.glyph?.rect;
    if (area && !opts.allowKey && !clearOfSentence(area)) continue;
    p.spot = c.el || p.glyph?.el || null;
    return p;
  }
  return null;
}

/** Testing: would this behaviour find a spot on the screen as it is now? Nothing is drawn. */
async function probe(name, opts = {}) {
  await loadAll();
  const b = behaviours.get(name), ctx = getCtx() || {};
  const map = await prepare();
  if (!b || !map) return false;
  const cell = ctx.cell || (innerWidth < 720 ? 150 : 172);
  const plan = await choose(b, map, { from: realSprite().from, cell, look: ctx.look || getLook(), clear: clearOfSentence, sprite: null }, opts, () => {});
  return plan ? { ch: plan.ch, what: plan.what, roomy: plan.roomy } : false;
}

/** Run a behaviour now. Resolves { ok, reason?, name, mapMs, planMs, ... } when it ends. opts.auto: apply the variety rules. */
export async function play(name = "through-o", opts = {}) {
  await loadAll();
  const b = behaviours.get(name);
  if (!b) return { ok: false, reason: "unknown" };
  const no = blocked();
  if (no) return { ok: false, reason: no };
  if (running) return { ok: false, reason: "running" };

  let why = "", raf = 0, reject = null, actor = null, el = null, guard = 0;
  const run = { cancel: (reason) => { why ||= reason; cancelAnimationFrame(raf); reject?.(new Error("cut")); } };
  running = run;
  const offs = [];
  // a phone's address bar collapsing changes only the height: that must not end an act; a new width moves the text
  const width = innerWidth;
  const on = (target, type) => { const f = () => { if (type !== "resize" || innerWidth !== width) run.cancel(type); }; target.addEventListener(type, f, { passive: true, capture: true }); offs.push(() => target.removeEventListener(type, f, { capture: true })); };
  const check = () => { if (why) throw new Error("cut"); };
  try {
    // a reader who moves on while we are still looking must stop us too
    for (const t of b.scrolls ? ["resize"] : ["scroll", "pointerdown", "touchstart", "keydown", "resize", "wheel"]) on(window, t);
    on(document, "visibilitychange");
    on(window, "popstate");
    await document.fonts?.ready;
    const t0 = performance.now();
    const map = b.needsMap === false ? null : await prepare();
    check();
    if (b.needsMap !== false && !map) return (last = { ok: false, reason: "page moving", name });
    const sprite = realSprite();
    el = sprite.el;
    const ctx = getCtx() || {};
    const cell = ctx.cell || (innerWidth < 720 ? 150 : 172);
    const look = ctx.look || getLook();
    const world = { from: sprite.from, cell, look, clear: clearOfSentence, sprite: el };
    const plan = await choose(b, map, world, opts, check);
    if (!plan) return (last = { ok: false, reason: "no candidate", name, mapMs: map?.ms });
    Object.assign(plan, { from: sprite.from, viewLeft: map ? map.view.left : scrollX });
    const info = { ok: true, name, ch: plan.ch, size: plan.size, stuck: plan.stuck, hole: plan.hole && { w: plan.hole.x1 - plan.hole.x0, h: plan.hole.y1 - plan.hole.y0 }, mapMs: map?.ms, planMs: performance.now() - t0 };
    actor = await makeActor(look, cell, b.bounds(plan, world), plan.fixed);
    check();
    last = { state: "running", ...info };

    // the frame clock: every tween in an act goes through here, so one cancel stops the whole act
    let n = 0;
    const where = plan.watch || (plan.glyph && (() => { if (!plan.glyph.node.isConnected) return [-1e9, -1e9]; const r = document.createRange(); r.setStart(plan.glyph.node, plan.glyph.i); r.setEnd(plan.glyph.node, plan.glyph.i + 1); const q = r.getBoundingClientRect(); return [q.left + scrollX, q.top + scrollY]; }));
    const home = where && where();
    // the words it is on: gone, rewritten, hidden by a reading mode or pushed elsewhere, and it leaves at once
    const on_ = plan.spot, text = on_?.textContent, box = on_?.getBoundingClientRect();
    // (a display:contents wrapper reports itself invisible from the start, so only a change counts)
    const seenNow = () => !on_?.checkVisibility || on_.checkVisibility({ opacityProperty: true, visibilityProperty: true }), was = seenNow();
    const moved = () => {
      if (!on_) return false;
      if (!on_.isConnected || on_.textContent !== text || seenNow() !== was) return true;
      const r = on_.getBoundingClientRect();
      return Math.abs(r.left - box.left) > 1 || Math.abs(r.top - box.top) > 1 || Math.abs(r.width - box.width) > 1;
    };
    guard = setTimeout(() => run.cancel("timeout"), b.maxMs || 12000);
    const stage = document.getElementsByClassName("gd-stage");
    const tween = (ms, fn) => new Promise((res, rej) => {
      if (why) return rej(new Error("cut"));
      reject = rej;
      let t0f = 0;
      const step = (now) => {
        t0f ||= now;
        // one show at a time: the guide setting off, or a letter trick starting, ends this one
        if (getCtx()?.moving || stage.length) return run.cancel("guide");
        // the text moved under us (a fold opened, a card loaded): stop rather than crawl through empty paper
        if (!b.scrolls && ++n % 4 === 0) {
          if (moved()) return run.cancel("reflow");
          if (home) { const [x, y] = where(); if (Math.abs(x - home[0]) > 1 || Math.abs(y - home[1]) > 1) return run.cancel("reflow"); }
        }
        const k = Math.min(1, (now - t0f) / ms);
        fn(k);
        if (k < 1) raf = requestAnimationFrame(step); else { reject = null; res(); }
      };
      raf = requestAnimationFrame(step);
    });
    // (a fixed canvas is in screen px, the sprite's place in page px)
    if (!plan.fixed) actor.draw({ x: sprite.from?.x ?? -999, y: sprite.from?.y ?? -999, w: actor.full.w, h: actor.full.h, frame: 0 });
    if (el) el.style.visibility = "hidden";
    // the one slow frame (a new canvas, the page restyled around it, its first upload) happens here, while the sprite
    // still stands where it was, not in the middle of the first jump. (The timer: a hidden tab draws no frames.)
    await new Promise((res) => { setTimeout(res, 300); requestAnimationFrame(() => requestAnimationFrame(res)); });
    check();
    note(name);
    if (plan.spot) usedSpots.add(plan.spot);
    const out = await b.run(plan, { actor, tween, contact, look, sprite: el, cancelled: () => !!why });
    if (el) { el.style.visibility = ""; if (sprite.from && !b.scrolls && !out?.silent) contact("land", sprite.from.x, sprite.from.y + actor.full.h / 2, 0.6, el); }
    return (last = { ...info, state: "done" });
  } catch (e) {
    if (e.message !== "cut") console.warn("guide world stopped:", name, e.message);
    return (last = { ok: false, name, reason: why || e.message, state: "cut" });
  } finally {
    clearTimeout(guard); cancelAnimationFrame(raf);
    offs.forEach((f) => f());
    actor?.remove();
    if (el) el.style.visibility = "";
    running = null;
  }
}

/** Behaviours in the order to try them: the ones seen least this visit first (weighted chance among those), never the last one. */
export function pickOrder(rand = Math.random) {
  const last1 = history[history.length - 1] || seen.last;
  return [...behaviours.values()]
    .filter((b) => b.auto !== false && b.name !== last1)
    .map((b) => ({ b, k: rand() ** (1 / (b.weight || 1)) - (seen.n?.[b.name] || 0) * 2 }))
    .sort((p, q) => q.k - p.k).map((p) => p.b.name);
}

// the picture work an act would otherwise do in its first frames (decode, pixel reading, limb cutting), done in
// idle time, one small piece at a time, once per skin
let warmed = "";
async function prewarm() {
  const look = getCtx()?.look || getLook(), key = look.body + "|" + look.costume;
  if (key === warmed || playOff() || isStill() || !READING.test(location.pathname)) return;
  warmed = key;
  try {
    await loadAll();
    await breathe();
    const img = await warm(look);
    await breathe();
    await warmRig(look, META_OF(look.body));
    for (const frame of [0, 1, 2, 4]) { await breathe(); torso(img, frame); }
  } catch { warmed = ""; /* no picture yet: the act will fetch it itself */ }
}

/** Start with a getter for the guide's state: { sprite, cell, m, look, quiet, active, moving }. Returns a stop function. */
export function startWorld(get) {
  getCtx = get || (() => null);
  const stopWatch = watch();
  const count = new Map();            // path -> acts played on their own
  let timer = 0, soon = 0, lastEnd = 0, gone = false;
  const stops = [];
  const own = (name, opts) => (playOff() ? Promise.resolve({ ok: false, reason: "off", name }) : play(name, opts));
  const api = { play: own, cancel, get: () => getCtx(), blocked: () => (playOff() ? "off" : READING.test(location.pathname) ? blocked() : "page") };
  loadAll().then(() => { if (!gone) for (const b of behaviours.values()) { const off = b.setup?.(api); if (off) stops.push(off); } });
  // on its own: rarely, after the reader has been still for a while, and only with the walk on
  const arm = () => {
    clearTimeout(timer);
    if (!soon) soon = setTimeout(() => { soon = 0; prewarm(); }, 2500);
    timer = setTimeout(async () => {
      const c = getCtx(), path = location.pathname;
      if (c?.active && !c.moving && !playOff() && READING.test(path) && (count.get(path) || 0) < PER_PAGE && performance.now() - lastEnd > (lastEnd ? GAP_MS : 0) && !blocked() && realSprite().el) {
        await loadAll();
        for (const name of pickOrder()) {
          const r = await play(name, { auto: true });
          if (r.ok) { count.set(path, (count.get(path) || 0) + 1); lastEnd = performance.now(); }
          if (r.reason !== "no candidate") break;
        }
      }
      if (!gone) arm();
    }, IDLE_MS);
  };
  const events = ["scroll", "pointerdown", "keydown"];
  events.forEach((t) => window.addEventListener(t, arm, { passive: true, capture: true }));
  arm();
  window.__gdWorld = {
    play, cancel, register, pickOrder, probe, state: () => last,
    names: async () => { await loadAll(); return [...behaviours.keys()]; },
    map: () => { invalidate(); getMap(); return { ...stats }; },
    prepare: async () => { invalidate(); await prepare(); return { ...stats }; },
  };
  return () => {
    gone = true; clearTimeout(timer); clearTimeout(soon); warmed = ""; cancel("unmount"); stopWatch(); stops.forEach((f) => f());
    events.forEach((t) => window.removeEventListener(t, arm, { capture: true }));
    delete window.__gdWorld;
  };
}
