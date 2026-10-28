// One motion driver for the whole garden: a single passive scroll listener and one rAF loop.
// It turns scroll speed into a sprung "wind" value (-1..1, positive while scrolling down) and page progress (0..1),
// then hands both to whichever effects are on screen right now. Effects subscribe while visible and unsubscribe
// when they leave, so a 170k-px page only ever animates a handful of nodes.
//
// Values are written as custom properties on each subscriber's own element, not on the .atlas root: an inherited
// property changed on the root restyles every node in the page on every frame.
//
// The loop parks itself once the wind has settled and restarts on the next scroll; it never runs in a hidden tab,
// and never at all under prefers-reduced-motion (subscribers get one static frame instead).

const subs = new Set();
const state = { wind: 0, progress: 0, y: 0, vh: 0, docH: 1 };
let lastY = 0, lastT = 0, target = 0, raf = 0, idleFrames = 0, started = false;

export const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function measure() {
  state.y = window.scrollY;
  state.vh = window.innerHeight;
  state.docH = Math.max(1, document.documentElement.scrollHeight - state.vh);
  state.progress = clamp(state.y / state.docH, 0, 1);
}

function frame(t) {
  raf = 0;
  measure();
  const dt = Math.max(8, t - (lastT || t - 16));
  const v = (state.y - lastY) / dt; // px per ms
  lastY = state.y; lastT = t;
  // ~3 px/ms is a brisk flick; ease the target so a slow read barely stirs the grass.
  target = clamp(v / 3, -1, 1);
  target = Math.sign(target) * Math.pow(Math.abs(target), 0.8);
  state.wind += (target - state.wind) * 0.14; // spring back toward still air
  if (Math.abs(state.wind) < 0.002 && Math.abs(target) < 0.002) state.wind = 0;
  // read everything first, then write, so no subscriber forces a second layout
  for (const s of subs) s.read?.(state);
  for (const s of subs) s.write(state);
  idleFrames = state.wind === 0 && v === 0 ? idleFrames + 1 : 0;
  if (idleFrames < 6 && !document.hidden) raf = requestAnimationFrame(frame);
}

function kick() {
  if (!raf && !document.hidden && subs.size) { idleFrames = 0; raf = requestAnimationFrame(frame); }
}

function onVis() {
  if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
  else kick();
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastY = window.scrollY;
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick, { passive: true });
  document.addEventListener("visibilitychange", onVis);
}

/** Subscribe { el, read?(state), write(state) }. Returns an unsubscribe function. */
export function subscribe(sub) {
  if (reducedMotion()) {
    // one static frame: no wind, real progress
    measure();
    state.wind = 0;
    sub.read?.(state);
    sub.write(state);
    return () => {};
  }
  start();
  subs.add(sub);
  measure();
  sub.read?.(state);
  sub.write(state);
  kick();
  return () => subs.delete(sub);
}

/** Current values, for effects that need them outside a frame (e.g. a click handler). */
export const windState = () => state;

/** Run fn while el is within margin of the viewport; fn returns its own cleanup. */
export function whileVisible(el, fn, rootMargin = "120px 0px") {
  let stop = null;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !stop) stop = fn() || (() => {});
    else if (!e.isIntersecting && stop) { stop(); stop = null; }
  }, { rootMargin });
  io.observe(el);
  return () => { io.disconnect(); stop?.(); };
}

/** Tiny seeded PRNG so every strip of grass is hand-made but identical across renders. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
