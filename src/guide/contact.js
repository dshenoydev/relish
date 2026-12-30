// CONTACT: every landing, bump and grab of the guide gets squash, a small dust puff, a tiny shake and a soft sound on
// the contact frame. No timers decide when: the caller's physics step, or the animation's own clock, does.
//
// ---- API (any mover) ---------------------------------------------------------------------------------------------
//
//   import { contact, onContact } from "./contact.js";          // from src/guide/world/: "../contact.js"
//
//   contact({ kind, x, y, speed, el, dir, squash, dust })
//     Call it in the SAME frame you draw the sprite touching (inside your requestAnimationFrame step).
//     kind    "land" (feet on something) | "bump" (hit it with head or side) | "grab" (a hand takes hold)
//             | "pop" (it comes free: marks and a tick, no squash)
//     x, y    the contact point, in PAGE (document) pixels
//     speed   impact speed in px/s; sets the strength (about 150 = gentle, 900 and up = full). Default 500.
//             A number up to 1.5 is read as a strength instead (0 gentle .. 1 full)
//     el      the sprite's element (the .gd-sprite div, or your own holder). Squash and shake go on its first drawn
//             child with the CSS `scale` and `translate` properties, so your `transform` on el is never touched.
//             Without el: dust and sound only. Only the guide's own elements are ever squashed or shaken (.gd-*,
//             anything under .gd-layer / .gd-greeter, or [data-gd-body]): pass a page element and it is left
//             alone. If el is hidden while a canvas.gd-world stands in for the sprite, the canvas takes it
//     dir     bumps only: "up" (head, the default) | "down" | "left" | "right": the side of the sprite that hit
//     squash  false if your own pose already squashes the body. dust: false for no puff
//
//   onContact(animation, markers, { el })       for a Web Animation or CSS animation
//     markers: [{ offset, kind, x, y, speed, dir, squash, dust, then(detail) }]
//     offset is the keyframe offset (0..1) at which the drawn sprite touches: use the very number you gave that
//     keyframe. It is compared each frame with animation.effect.getComputedTiming().progress (derived from
//     animation.currentTime), so the effect cannot drift, even on slow frames, and repeats on each iteration.
//     Add a non-compositable property to the move's keyframes (outlineOffset: "0px"), so the sprite and the
//     effects are drawn by the same thread in the same frame (moves.js does).
//     Give the keyframes linear effect easing (put easing on keyframes instead) if offset should also mean time.
//     x, y may be functions, read at contact. Returns { skip(), done }: skip() when the move is cut short (no
//     effects); done resolves once the last marker has fired or been skipped.
//
// Every contact also dispatches window "relish-contact" with detail { kind, x, y, speed, el, effects, source, final }.
// Nothing shows or sounds under reduced motion or calm levels, on quiet pages, or in a hidden tab. Page text is never
// moved: only the sprite and its own dust layer shake.
//
// ---- Sound -------------------------------------------------------------------------------------------------------
// Three tiny cues synthesized here (sine waves and noise; no samples, no files). Silent unless the reader has turned
// sound on: relish.guide.sound "1", or (when that is unset) read-aloud (relish.guide.voice) or the play area's sound
// switch (relish-play-sound). "0" always silences. The audio context is only made after a tap or key (autoplay rules).
//
// The guide's own CSS hops (guide.css: gd-cheer, gd-hop, gd-fly, gd-dropin, gd-rollin) are wired at the bottom.

import { landingScale, fallStrength, LANDING_SECONDS } from "./landing.js";

const isStill = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  || Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still !== undefined;
const isQuiet = () => !!document.querySelector(".gd-layer.is-quiet");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------------------------------------ sound

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export function soundOn() {
  const own = read("relish.guide.sound");
  if (own != null) return own === "1";
  return read("relish.guide.voice") === "1" || read("relish-play-sound") === "1";
}

let ac = null, buffers = null, lastSound = 0;
function audio() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ac = new C({ latencyHint: "interactive" }); } catch { return null; }
    buffers = synth(ac);
  }
  if (ac.state === "suspended") ac.resume().catch(() => {});
  return ac;
}
function synth(a) {
  const rate = a.sampleRate;
  let seed = 4321;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  const env = (t, up, decay) => (t < up ? t / up : Math.exp(-(t - up) / decay));
  const make = (sec, fn) => {
    const n = Math.floor(sec * rate), buf = a.createBuffer(1, n, rate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = fn(i / rate) * Math.min(1, (n - i) / (rate * 0.01));
    return buf;
  };
  const sine = (f, t) => Math.sin(2 * Math.PI * f * t);
  let low = 0;
  return {
    // a soft thud: a falling low tone under a muffled puff of noise (the attack is 1 ms, so it starts with the picture)
    land: make(0.2, (t) => { low += 0.08 * (rnd() - low); return (sine(160 - 280 * t, t) * env(t, 0.001, 0.055) + low * 2 * env(t, 0.001, 0.025)) * 0.55; }),
    // a bonk: a hollow knock with one partial, dropping a little
    bump: make(0.22, (t) => (sine(360 - 320 * t, t) + 0.35 * sine(910 - 500 * t, t)) * env(t, 0.001, 0.05) * 0.42),
    // a grab: a small tick and a short rising blip
    grab: make(0.09, (t) => (rnd() * 0.5 * env(t, 0.0005, 0.006) + sine(520 + 2400 * t, t) * env(t, 0.002, 0.025)) * 0.35),
  };
}
function sound(kind, s) {
  if (!soundOn()) return;
  if (!ac && !navigator.userActivation?.hasBeenActive) return;   // never before a gesture
  const a = audio();
  if (!a || a.state !== "running") return;
  const now = performance.now();
  if (now - lastSound < 60) return;                              // two at once are one sound
  lastSound = now;
  const src = a.createBufferSource(), g = a.createGain();
  src.buffer = buffers[kind === "pop" ? "grab" : kind] || buffers.land;
  g.gain.value = 0.08 + 0.2 * s;
  src.connect(g).connect(a.destination);
  src.start();
}
// a tap or key is what browsers require before sound: wake the audio then, so the first landing is not late
if (typeof window !== "undefined") {
  const unlock = () => setTimeout(() => { if (soundOn()) audio(); }, 0);   // after the tap's own handlers (the voice button)
  window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  window.addEventListener("keydown", unlock, { capture: true, passive: true });
}

// ------------------------------------------------------------------------------------------------ pictures

/** the element inside `el` that is the drawn body (never el itself when a mover owns its transform). Page text is
 *  never a body: only the guide's own elements may move. */
const OURS = ".gd-sprite, .gd-model, .gd-sprite-art, .gd-canvas, .gd-world, [data-gd-body], .gd-layer *, .gd-greeter *";
function bodyOf(el) {
  if (!el.matches(OURS)) return null;
  if (getComputedStyle(el).visibility === "hidden") return document.querySelector("canvas.gd-world");
  if (el.matches("canvas, .gd-sprite-art, .gd-model, [data-gd-body]")) return el;
  return el.querySelector(":scope > .gd-model, :scope > .gd-sprite-art, :scope > .gd-canvas") || el.querySelector(".gd-canvas") || el.firstElementChild || el;
}

const SQUASH = {
  // [scale x, scale y] per frame; the first is already squashed, so the contact frame shows it. Landings: landing.js
  bump: [[1.14, 0.86], [0.94, 1.06], [1.02, 0.98], [1, 1]],
  side: [[0.84, 1.13], [1.07, 0.94], [0.98, 1.02], [1, 1]],
  grab: [[0.92, 1.1], [1.05, 0.95], [0.99, 1.01], [1, 1]],
};
const ORIGIN = { up: "50% 14%", down: "50% 88%", left: "20% 60%", right: "80% 60%" };

// a canvas is bigger than the body in it: scale about the point of contact itself
function atPoint(body, x, y) {
  if (!body.matches("canvas") || x == null) return "";
  const r = body.getBoundingClientRect();
  return `${(x - scrollX - r.left).toFixed(0)}px ${(y - scrollY - r.top).toFixed(0)}px`;
}
const footOrigin = (body, x, y) => atPoint(body, x, y) || ORIGIN.down;

function squashBody(body, kind, s, dir, x, y, speed) {
  const side = kind === "bump" && (dir === "left" || dir === "right");
  const amp = (body.matches(".gd-model.is-drawn") ? 0.65 : 1) * (0.45 + 0.55 * s);   // the live model has give of its own
  if (kind === "land") {
    // the shared curve, from the feet: it starts at the shape the fall left (nothing snaps) and settles
    body.animate(Array.from({ length: 19 }, (_, i) => {
      const { sx, sy } = landingScale((i / 18) * LANDING_SECONDS, fallStrength(speed));
      return { scale: `${sx.toFixed(3)} ${sy.toFixed(3)}`, transformOrigin: footOrigin(body, x, y) };
    }), { duration: LANDING_SECONDS * 1000, easing: "linear" });
    return;
  }
  const shape = SQUASH[side ? "side" : kind];
  const origin = atPoint(body, x, y) || ORIGIN[kind === "grab" ? "up" : dir] || ORIGIN.down;
  body.animate(shape.map(([sx, sy], i) => ({ scale: `${1 + (sx - 1) * amp} ${1 + (sy - 1) * amp}`, transformOrigin: origin, offset: [0, 0.38, 0.68, 1][i] })),
    { duration: 210 + 110 * s, easing: "ease-out" });
}

function shake(target, s, sideways) {
  const d = 1.2 + 2.2 * s;
  const at = (a, b) => ({ translate: sideways ? `${a.toFixed(1)}px ${b.toFixed(1)}px` : `${b.toFixed(1)}px ${a.toFixed(1)}px` });
  target.animate([at(d, 0), at(-d * 0.7, d * 0.45), at(d * 0.4, -d * 0.3), at(0, 0)], { duration: 170, composite: "add" });
}

let layer = null;
function dustLayer() {
  if (layer?.isConnected) return layer;
  layer = document.createElement("div");
  layer.className = "gd-contact-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("data-no-gloss", "");
  Object.assign(layer.style, { position: "absolute", left: "0", top: "0", width: "0", height: "0", zIndex: "29", pointerEvents: "none" });
  document.body.appendChild(layer);
  return layer;
}

function puff(kind, x, y, s, dir) {
  const group = document.createElement("div");
  group.style.cssText = "position:absolute;left:0;top:0";
  dustLayer().appendChild(group);
  const vw = document.documentElement.clientWidth;
  const bits = [];
  const bit = (dx, dy, d, colour, ms, css = "border-radius:50%") => {
    const el = document.createElement("span");
    // never past the page's sides: dust must not make the page scroll sideways
    const x0 = clamp(x - d / 2, 0, Math.max(0, vw - d * 1.4)), endX = clamp(x0 + dx, 0, Math.max(0, vw - d * 1.4)) - x0;
    el.style.cssText = `position:absolute;left:${x0}px;top:${y - d * 0.8}px;width:${d}px;height:${d}px;background:${colour};${css}`;
    group.appendChild(el);
    bits.push(el.animate([{ transform: "translate(0,0) scale(.8)", opacity: 1 }, { transform: `translate(${endX}px, ${dy}px) scale(1.2)`, opacity: 0 }],
      { duration: ms, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }));
  };
  const n = s > 0.6 ? 3 : 2, spread = 0.6 + 0.5 * s;
  if (kind === "land") {
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) bit(side * (18 + i * 10) * spread, -(3 + i * 5) * spread, 11 - i * 2.5, "#c9ad7c", 360 + i * 60);
  } else if (kind === "bump" || kind === "pop") {
    // little knock marks fanning away from the side that hit
    const away = { up: Math.PI / 2, down: -Math.PI / 2, left: 0, right: Math.PI }[dir] ?? Math.PI / 2;
    for (let i = -2; i <= 2; i++) {
      const a = away + i * 0.62, r = 16 + 12 * s;
      bit(Math.cos(a) * r, Math.sin(a) * r, i % 2 ? 6 : 8, "#e59a0c", 300, "clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)");
    }
  } else {
    for (const side of [-1, 1]) bit(side * 11, 6, 6, "#c9ad7c", 300);
  }
  Promise.allSettled(bits.map((a) => a.finished)).then(() => group.remove());
  return group;
}

// ------------------------------------------------------------------------------------------------ the contact

export function contact({ kind = "land", x, y, speed = 500, el = null, dir = "up", squash = true, dust = true, source = "", final = true } = {}) {
  if (typeof window === "undefined") return;
  const effects = !document.hidden && !isStill() && !isQuiet();
  if (effects) {
    const s = clamp(speed <= 1.5 ? speed : (speed - 100) / 800, 0, 1);
    const at = x != null && y != null;
    const body = el?.isConnected ? bodyOf(el) : null;
    const group = dust && at ? puff(kind, x, y, s, dir) : null;
    if (body) {
      // a move's landing on the live model is acted by the model itself (three/travel.js): not twice
      const acted = kind === "land" && source === "move" && final && body.matches(".gd-model.is-drawn");
      if (squash && kind !== "pop" && !acted) squashBody(body, kind, s, dir, x, y, speed);
      if (kind === "bump") {   // a landing never shakes: the feet stay where they touched
        const sideways = kind === "bump" && (dir === "left" || dir === "right");
        shake(body, s, sideways);
        if (group) shake(group, s, sideways);
      }
    }
    sound(kind, s);
  }
  window.dispatchEvent(new CustomEvent("relish-contact", { detail: { kind, x, y, speed, el, effects, source, final } }));
}

export function onContact(anim, markers, { el = null, source = "" } = {}) {
  const list = [...markers].sort((a, b) => a.offset - b.offset);
  let raf = 0, next = 0, iteration = 0, over = false, resolve;
  const done = new Promise((r) => { resolve = r; });
  const stop = () => { if (over) return; over = true; cancelAnimationFrame(raf); resolve(); };
  const fire = (m) => {
    const x = typeof m.x === "function" ? m.x() : m.x, y = typeof m.y === "function" ? m.y() : m.y;
    const detail = { ...m, x, y, el, source, final: m === list[list.length - 1] };
    contact(detail);
    m.then?.(detail);
  };
  const tick = () => {
    if (over) return;
    const state = anim.playState;
    if (state === "idle") return stop();                     // cancelled, or its element is gone
    const timing = anim.effect.getComputedTiming();
    const finished = state === "finished";
    const p = finished ? 1 : timing.progress;
    if (!finished && timing.currentIteration != null && timing.currentIteration !== iteration) { iteration = timing.currentIteration; next = 0; }
    while (p != null && next < list.length && p >= list[next].offset - 1e-4) fire(list[next++]);
    if (finished) return stop();
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { skip: stop, done };
}

// ------------------------------------------------------------------------------------------------ the guide's CSS hops

// keyframe offset at which each one touches down (guide.css). The idle hop is not here: a thud every 1.5 s is noise.
const CSS_LANDINGS = {
  "gd-cheer": { offset: 0.65, speed: 350 },
  "gd-hop": { offset: 0.6, speed: 400 },
  "gd-fly": { offset: 0.55, speed: 600 },
  "gd-dropin": { offset: 0.7, speed: 600 },
  "gd-rollin": { offset: 0.98, speed: 400 },
};
if (typeof document !== "undefined") {
  document.addEventListener("animationstart", (e) => {
    const c = CSS_LANDINGS[e.animationName], t = e.target;
    if (!c || !t.getAnimations) return;
    const anim = t.getAnimations().find((a) => a.animationName === e.animationName);
    const art = t.matches(".gd-sprite-art") ? t : t.querySelector(".gd-sprite-art");
    if (!anim || !art) return;
    const box = () => art.getBoundingClientRect();
    // the body's feet are a little above the bottom of its square
    onContact(anim, [{ offset: c.offset, kind: "land", speed: c.speed, x: () => box().left + box().width / 2 + scrollX, y: () => box().top + box().height * 0.875 + scrollY }], { el: art, source: "css" });
  });
}
