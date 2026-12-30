// Every jump in the world acts: one gravity, a crouch before it, stretch along the flight, and (when asked) the shared
// landing spring after it. x moves evenly, the feet follow a parabola. Not a behaviour: no default export.
import { landingScale } from "../landing.js";

export const G = 1800;                       // px per second squared, the same for every jump
const CROUCH = 0.09, DIP = 0.14, PUSH = 0.07; // s of anticipation, how deep, s to uncoil
const ARRIVE = -0.1;                         // the squash it lands with (negative: still stretched by the fall)
const mix = (a, b, t) => a + (b - a) * t;
const cl = (v) => Math.max(0, Math.min(1, v));

/** a, b: { x, feet, w, h, rot }. draw gets the same plus sx, sy, frame, alpha. opts: { lift, frame, settle, fade } */
export async function leapFeet(tween, a, b, { lift = 30, frame = 3, rest = 0, settle = false, fade = "", crouch = true } = {}, draw) {
  const apex = Math.min(a.feet, b.feet) - lift;
  const t1 = Math.sqrt((2 * (a.feet - apex)) / G), T = t1 + Math.sqrt((2 * (b.feet - apex)) / G);
  const dir = Math.sign(b.x - a.x), alpha = (u) => (fade === "in" ? cl(u * 4) : fade === "out" ? cl((1 - u) * 4) : 1);
  // gather: the feet stay put while the body goes down
  if (crouch) await tween(CROUCH * 1000, (k) => {
    const q = DIP * Math.sin((k * Math.PI) / 2);
    draw({ x: a.x, feet: a.feet, w: a.w, h: a.h, sx: 1 + q * 0.7, sy: 1 - q, rot: a.rot || 0, frame: rest, alpha: alpha(0) });
  });
  await tween(T * 1000, (u) => {
    const t = u * T, vy = G * (t - t1);
    const along = 0.04 + 0.1 * cl(Math.abs(vy) / 700);                  // longest when fastest, round at the top
    const q = mix(DIP, -along, cl(t / PUSH));                           // uncoils out of the crouch
    draw({ x: mix(a.x, b.x, u), feet: apex + (G / 2) * (t - t1) ** 2, w: mix(a.w, b.w, u), h: mix(a.h, b.h, u),
      sx: 1 + q * 0.6, sy: 1 - q, rot: mix(a.rot || 0, b.rot || 0, u) + 0.14 * Math.sin(Math.PI * u) * dir, frame: u < 1 ? frame : rest, alpha: alpha(u) });
  });
  if (settle) await tween(420, (k) => draw({ x: b.x, feet: b.feet, w: b.w, h: b.h, ...landingScale(k * 0.42, 0.4, ARRIVE), rot: (b.rot || 0) + 0.04 * dir * Math.exp(-7 * k) * Math.sin(k * 11) * (1 - k), frame: rest, alpha: 1 }));
}

/** The same jump for actor states { x, y (centre of the body), w, h }. */
export function leap(tween, actor, a, b, opts) {
  const at = (s) => ({ ...s, feet: s.y + s.h / 2 });
  return leapFeet(tween, at(a), at(b), opts, (s) => actor.draw({ x: s.x, y: s.feet - (s.h * s.sy) / 2, w: s.w * s.sx, h: s.h * s.sy, rot: s.rot, frame: s.frame, alpha: s.alpha }));
}
