// Tap nudge: the sprite reacts from the exact point it was tapped. A tap near the head squashes it down, on the feet
// it hops, on a side it is pushed away and wobbles back, in the middle it giggles; three quick taps and it spins.
// It never stops the tap: the click still does what it did (the guide's Look panel), and taps on anything that is
// not the sprite are not touched. The tally per spot stays on this device (seen.js), never sent.
// Moves are transform-only Web Animations added on top of the sprite's own (composite "add"), or on its inner art.
// When the 3D model lands, window.__gdNudge3d({ fx, fy, zone, strength }) may take over; return true to say so.
// Not a behaviour.
import { isStill } from "../three/support.js";
import { markTap, favourite } from "./seen.js";
import { wobble } from "./kit.js";
import { sfx } from "./sfx.js";

const SOUND_OF = { head: "squish", feet: "boing", middle: "giggle", left: "boing", right: "boing" };

const POKES = ".gd-poke, .gd-greeter-poke";
const canAdd = typeof KeyframeEffect !== "undefined" && "composite" in KeyframeEffect.prototype;

/** where on the body: fx, fy are 0..1 across the sprite's box */
export function zoneOf(fx, fy) {
  if (fy < 0.36) return "head";
  if (fy > 0.8) return "feet";
  if (fx < 0.36) return "left";
  if (fx > 0.64) return "right";
  return "middle";
}

/** keyframes for one reaction (transforms only). strength 0..1. Pure: tested by scripts/guide/tricks/test-tricks.mjs */
export function reaction(zone, fx, fy, strength = 1, spin = false, n = 26) {
  const frames = [];
  const dx = 0.5 - fx, dy = 0.55 - fy, len = Math.hypot(dx, dy) || 1;
  const push = 9 * strength, px = (dx / len) * push, py = (dy / len) * push * 0.6;
  const ms = spin ? 820 : zone === "feet" ? 640 : 720;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (ms / 1000), u = i / n;
    let x = 0, y = 0, r = 0, sx = 1, sy = 1;
    if (spin) {
      r = 360 * (1 - (1 - u) ** 3);                       // one whole turn, slowing to a stop
      y = -14 * Math.sin(Math.PI * u) * strength;
      sx = sy = 1 - 0.08 * Math.sin(Math.PI * u);
    } else if (zone === "head") {
      const w = wobble(t, 3.2, 6);
      sy = 1 - 0.16 * strength * w; sx = 1 + 0.12 * strength * w;
      x = px * 0.3 * w;
    } else if (zone === "feet") {
      const air = Math.max(0, Math.sin(Math.PI * Math.min(1, u / 0.55)));
      y = -18 * strength * air;
      const land = u > 0.55 ? wobble(t - 0.35, 4, 9) : 0;
      sy = 1 + 0.08 * air - 0.12 * land; sx = 1 - 0.05 * air + 0.1 * land;
    } else if (zone === "middle") {
      const w = wobble(t, 5, 5);
      sx = 1 + 0.1 * strength * w; sy = 1 - 0.08 * strength * w;
      r = 4 * strength * Math.sin(t * 40) * Math.exp(-5 * t);   // a giggle
    } else {
      // pushed away from the side tapped, leaning back about the feet, then wobbling home
      const w = wobble(t, 2.4, 4.5);
      x = px * w; y = py * 0.4 * w;
      r = Math.sign(dx) * 12 * strength * w;            // tapped on the left: leans right, and back
    }
    frames.push({ transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`, offset: u });
  }
  frames[frames.length - 1].transform = "translate(0px,0px) rotate(0deg) scale(1,1)";
  return { frames, ms };
}

/** Start listening. Returns a stop function. */
export function startNudge() {
  let recent = [], live = [];
  const onDown = (e) => {
    const poke = e.target?.closest?.(POKES);
    if (!poke || isStill() || e.button > 0) return;
    const holder = poke.closest(".gd-sprite") || poke.parentElement?.querySelector(".gd-greeter") || poke;
    // the point is measured across the part that takes taps (the poke button), which can be smaller than the art,
    // so every zone, head to feet, is reachable; the whole sprite moves
    const r = poke.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), fy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    const now = performance.now();
    recent = recent.filter((t) => now - t < 1200); recent.push(now);
    const spin = recent.length >= 3;
    if (spin) recent = [];
    const zone = zoneOf(fx, fy);
    const fav = favourite() === zone;
    markTap(zone);
    const strength = fav ? 1.25 : 1;
    sfx(spin ? "spin" : SOUND_OF[zone]);
    try { if (window.__gdNudge3d?.({ fx, fy, zone, strength, spin })) return; } catch { /* fall back to the 2D move */ }
    const { frames, ms } = reaction(zone, fx, fy, strength, spin);
    // what moves: the sprite's own box when animations can add to its transform, else its picture inside
    const targets = canAdd ? [holder] : [...holder.children].filter((c) => c !== poke && !c.matches?.("button"));
    live.forEach((a) => a.cancel());
    live = targets.map((t) => t.animate(frames, { duration: ms, easing: "linear", composite: canAdd ? "add" : "replace" }));
    holder.dataset.gdTapped = zone;
    setTimeout(() => { if (holder.dataset.gdTapped === zone) delete holder.dataset.gdTapped; }, ms);
  };
  // capture and passive: seen first, never blocks, never prevents the click
  document.addEventListener("pointerdown", onDown, { capture: true, passive: true });
  return () => { document.removeEventListener("pointerdown", onDown, { capture: true }); live.forEach((a) => a.cancel()); };
}
