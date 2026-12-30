// Page change: when the reader goes to a new page, the guide leaves (up off the top, or out the left or right edge) and
// comes back in (dropped from above, or flown in from the left or right), landing on the new page's text.
//
// Not a behaviour: there is no default export, so the world loader only runs this file for its side effect (it loads
// every ./*.js here), and nothing is registered as an act. The listener is the smallest possible hook: it patches
// history.pushState and history.replaceState, and listens for popstate (the Back button). When the pathname changes it
// runs one exit and one re-entry on the real sprite element (.gd-sprite), and nothing else on the page is touched.
//
// How it moves the sprite: the Web Animations API (element.animate) drives the CSS individual properties `translate`,
// `rotate` and `scale`. Those add to the `transform` that Guide.jsx sets for the guide's place, so the guide's own
// placement is never overwritten. Off with the Tricks switch (localStorage "relish.guide.tricks" = "off"). Reduced
// motion (or calm levels 1-2): a plain fade, no travel and no landing.
//
// Timing (ms): exit 130, wait until the new page has settled (two frames, longer only while the guide is still placing
// the sprite, at most 300), re-entry 280, landing 200. Total about 610 plus the settle wait. The drop follows the same
// parabola as the world's jumps (y = -H (1 - u)^2, gravity's shape), but its time is squeezed to fit the 700 ms budget:
// a real drop of 600 px under 1800 px/s^2 would take 0.8 s.
import { landingScale, fallStrength, LANDING_SECONDS } from "../landing.js";

export const EXIT_MS = 100, ENTER_MS = 210, LAND_MS = 130, FADE_OUT_MS = 120, FADE_IN_MS = 160;
const SAMPLES = 12;                                    // keyframes per phase: smooth enough to the eye, cheap to play

// Five variants: the exit and the re-entry together. Each navigation picks one that is not the one just played.
export const VARIANTS = [
  { name: "up-drop", exit: "up", enter: "drop" },
  { name: "left-in-right", exit: "left", enter: "fromRight" },
  { name: "right-in-left", exit: "right", enter: "fromLeft" },
  { name: "up-in-left", exit: "up", enter: "fromLeft" },
  { name: "up-in-right", exit: "up", enter: "fromRight" },
];

let last = "";
/** The next variant: random, but never the one played last. rand is injectable for the tests. */
export function pickVariant(rand = Math.random) {
  const pool = VARIANTS.filter((v) => v.name !== last);
  const v = pool[Math.floor(rand() * pool.length) % pool.length];
  last = v.name;
  return v;
}

// Each path: u in 0..1 -> { x, y (px), rot (deg), sx, sy (scale factors) }. Exits accelerate away (u squared); the
// re-entry arrives at u = 1 at the guide's own place (offset 0).
function exitPath(kind, r) {
  if (kind === "up") {
    const D = Math.max(r.bottom + 20, r.height + 40);  // far enough that the whole body is above the top edge
    return (u) => ({ x: 0, y: -D * u * u, rot: 0, sx: 1 - 0.06 * u, sy: 1 + 0.12 * u });
  }
  const side = kind === "left" ? -1 : 1;
  const D = kind === "left" ? Math.max(r.right + 20, r.width + 40) : Math.max(innerWidth - r.left + 20, r.width + 40);
  return (u) => ({ x: side * D * u * u, y: -30 * Math.sin(Math.PI * u), rot: side * 14 * u, sx: 1, sy: 1 + 0.04 * u });
}

function enterPath(kind, r) {
  if (kind === "drop") {
    const H = Math.max(r.bottom + 20, r.height + 40);  // from just above the top edge down to the place
    return (u) => ({ x: 0, y: -H * (1 - u) * (1 - u), rot: 0, sx: 1 - 0.07 * u, sy: 1 + 0.12 * u });
  }
  const side = kind === "fromLeft" ? -1 : 1;
  const D = kind === "fromLeft" ? Math.max(r.right + 20, r.width + 40) : Math.max(innerWidth - r.left + 20, r.width + 40);
  return (u) => ({ x: side * D * (1 - u) * (1 - u), y: -50 * Math.sin(Math.PI * u), rot: -side * 14 * (1 - u), sx: 1, sy: 1 });
}

// Keyframes from a path: the CSS individual properties, so the guide's transform is left alone.
function frames(f) {
  const out = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES, s = f(u);
    out.push({ offset: u, translate: `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`, rotate: `${s.rot.toFixed(2)}deg`, scale: `${s.sx.toFixed(3)} ${s.sy.toFixed(3)}` });
  }
  return out;
}

// The landing: the shared spring (landing.js), its 0.6 s ring squeezed into LAND_MS. The fall's impact speed sets how hard.
function landingFrames(strength, from) {
  const out = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const t = (i / SAMPLES) * LANDING_SECONDS, { sx, sy } = landingScale(t, strength, from);
    out.push({ offset: i / SAMPLES, translate: "0px 0px", rotate: "0deg", scale: `${sx.toFixed(3)} ${sy.toFixed(3)}` });
  }
  return out;
}

const frame = () => new Promise((res) => requestAnimationFrame(() => res()));

// React takes the guide's sprite out as soon as the route changes, and the new one arrives once the page's steps have
// loaded (about a third of a second later). So the exit runs on a copy (the "clone") that the page does not own, and the
// re-entry waits for the new sprite to appear and stop moving: two frames at least, at most WAIT_MAX ms.
const WAIT_MAX = 1500;
const findSprite = () => {
  const el = document.querySelector(".gd-sprite[data-gd-motion]");
  if (!el?.isConnected || el.classList.contains("is-tucked") || document.hidden) return null;
  return el.getBoundingClientRect().width > 1 ? el : null;
};
async function waitForSprite() {
  const t0 = performance.now();
  let el = null, prev = null;
  for (;;) {
    await frame();
    el = findSprite();
    if (el) {
      const now = el.style.transform;
      if (now === prev) return { el, waitMs: performance.now() - t0 };
      prev = now;
    }
    if (performance.now() - t0 > WAIT_MAX) return { el, waitMs: performance.now() - t0 };
  }
}

// A copy of the sprite as it stands now: the flat picture only (the 3D model is not copied), at the same place on the page.
function cloneAt(el, r) {
  const c = el.cloneNode(true);
  c.classList.remove("is-moving", "is-cheer", "is-tucked");
  c.querySelectorAll("canvas, .gd-poke").forEach((n) => n.remove());
  c.querySelectorAll(".is-drawn").forEach((n) => n.classList.remove("is-drawn"));
  c.removeAttribute("data-gd-motion");
  c.setAttribute("aria-hidden", "true");
  c.dataset.pageChange = "clone";
  Object.assign(c.style, { position: "absolute", left: `${r.left + scrollX}px`, top: `${r.top + scrollY}px`, width: `${r.width}px`,
    height: `${r.height}px`, margin: "0", transform: "", zIndex: "1390", pointerEvents: "none", visibility: "visible", transformOrigin: "50% 86%" });
  document.body.appendChild(c);
  return c;
}

const reduced = () => {
  const d = document.documentElement.dataset;
  return !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || d.calm === "1" || d.calm === "2" || "still" in d;
};
const tricksOff = () => { try { return localStorage.getItem("relish.guide.tricks") === "off"; } catch { return false; } };

let run = 0;
let current = null;

/**
 * One exit and one re-entry for a navigation. el: the sprite as the route changed (null when there was none, e.g. the
 * page before had no guide on it: then only the re-entry plays). Resolves the run record (also on window.__gdPageChange.last).
 */
export async function pageChange(el, variant = pickVariant()) {
  const my = ++run;
  if (current) current.cancel();                       // a navigation during a move: the new one takes over
  const rec = { variant: variant.name, mode: "motion", exitMs: 0, waitMs: 0, enterMs: 0, landMs: 0, totalMs: 0, ok: false };
  window.__gdPageChange = { ...(window.__gdPageChange || {}), last: rec };
  const t0 = performance.now();
  const poke = el?.querySelector(".gd-poke");
  const pokeWas = poke?.style.pointerEvents ?? "";
  const visWas = el?.style.visibility ?? "";
  let clone = null, anim = null;
  const setPoke = (v) => { if (poke) poke.style.pointerEvents = v; };
  current = { cancel: () => { anim?.cancel(); clone?.remove(); if (el) el.style.visibility = visWas; setPoke(pokeWas); } };
  setPoke("none");                                      // the move never takes a tap
  try {
    const fade = reduced();
    rec.mode = fade ? "fade" : "motion";
    if (el) {
      const r0 = el.getBoundingClientRect();
      clone = cloneAt(el, r0);
      el.style.visibility = "hidden";                   // the copy stands in for it while it leaves
      const exitFrames = fade ? [{ opacity: 1 }, { opacity: 0 }] : frames(exitPath(variant.exit, r0));
      anim = clone.animate(exitFrames, { duration: fade ? FADE_OUT_MS : EXIT_MS, easing: "linear", fill: "forwards" });
      rec.exitMs = await timed(anim);
      if (my !== run) return rec;
    }
    const w = await waitForSprite();
    rec.waitMs = w.waitMs;
    if (my !== run) return rec;
    if (!w.el) { clone?.remove(); clone = null; rec.error = "no sprite on the new page"; return rec; }
    // the new sprite is in its place: the copy goes and the real one comes in, in one task (nothing painted between)
    const r1 = w.el.getBoundingClientRect();
    clone?.remove(); clone = null;
    w.el.style.visibility = "";
    const p2 = w.el.querySelector(".gd-poke");
    if (p2) p2.style.pointerEvents = "none";
    w.el.style.pointerEvents = "none";
    if (fade) {
      anim = w.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_IN_MS, easing: "linear", fill: "none" });
      rec.enterMs = await timed(anim);
    } else {
      const H = Math.max(r1.bottom + 20, r1.height + 40);
      const dropSpeed = variant.enter === "drop" ? (2 * H) / (ENTER_MS / 1000) : 0;   // average impact speed of the parabola
      const strength = variant.enter === "drop" ? fallStrength(dropSpeed) : 0.2;
      const from = variant.enter === "drop" ? -0.12 : -0.05;
      anim = w.el.animate(frames(enterPath(variant.enter, r1)), { duration: ENTER_MS, easing: "linear", fill: "none" });
      rec.enterMs = await timed(anim);
      if (my !== run) return rec;
      anim = w.el.animate(landingFrames(strength, from), { duration: LAND_MS, easing: "linear", fill: "none" });
      rec.landMs = await timed(anim);
    }
    rec.ok = my === run;
  } catch (e) {
    rec.error = e?.name === "AbortError" ? "cut" : String(e?.message || e);
  } finally {
    clone?.remove();
    if (my === run) { current = null; if (el) el.style.visibility = ""; setPoke(""); }
    const live = findSprite();
    if (live) { live.style.visibility = ""; live.style.pointerEvents = ""; }
    rec.totalMs = performance.now() - t0;
  }
  return rec;
}

// Resolves the animation's real duration in ms, or the time it was cut at (a cancel is not an error here).
function timed(anim) {
  const t = performance.now();
  return anim.finished.then(() => performance.now() - t, () => performance.now() - t);
}

// The route listener: a change of pathname (a link, the Back button, a script) starts a page change. A hash or a query
// change on the same page does nothing.
let lastPath = location.pathname;
function onRoute() {
  const p = location.pathname;
  if (p === lastPath) return;
  lastPath = p;
  if (tricksOff()) return;
  pageChange(findSprite(), pickVariant());            // no sprite yet (the page before had none): only the re-entry plays
}

if (!window.__gdPageChangeHooked) {
  window.__gdPageChangeHooked = true;
  for (const k of ["pushState", "replaceState"]) {
    const orig = history[k];
    history[k] = function (...args) { const out = orig.apply(this, args); onRoute(); return out; };
  }
  window.addEventListener("popstate", onRoute);
  window.__gdPageChange = { ...(window.__gdPageChange || {}), log: [] };
}
