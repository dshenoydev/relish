// The 3D sprite switch (relish-sprite-3d). OFF by default: it only turns on when the page is opened with ?sprite3d=1,
// the phone can run WebGL (canLive), and the reader has not asked for reduced motion or calm (isStill). Otherwise the
// 2D sprite is drawn exactly as before, and that is also the fallback when this fails to load.
// relish-sprite-world decides when it is turned on for readers; this file only provides the body and the tap hook.
import { canLive, isStill } from "./support.js";
import { body3d } from "./body3d.js";

export function sprite3dWanted() {
  if (typeof window === "undefined" || typeof location === "undefined") return false;
  return /[?&]sprite3d=1\b/.test(location.search) && !isStill() && canLive();
}

let current = null;

/** Make the 3D body for the sprite. Resolves null when the switch is off or the model fails (the 2D sprite stays). */
export async function startSprite3d(opts = {}) {
  if (!sprite3dWanted()) return null;
  try {
    current?.dispose();
    current = await body3d(opts);
    // the tap nudge (tricks/nudge.js) hands taps to the 3D body while it is on; returning true says it took the tap
    window.__gdNudge3d = (o) => { if (!current) return false; current.nudge(o); return true; };
    return current;
  } catch (e) {
    console.warn("sprite3d: falling back to the 2D sprite", e?.message || e);
    stopSprite3d();
    return null;
  }
}

export function stopSprite3d() {
  current?.dispose();
  current = null;
  if (typeof window !== "undefined") delete window.__gdNudge3d;
}

export const activeSprite3d = () => current;
