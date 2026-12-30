// THE landing: one curve that every touchdown shares (the 3D body in three/acts.js, the drawn art in contact.js, the
// behaviours in world/). A damped spring: it starts at the fall's own stretch (so nothing snaps), the feet stay where
// they landed, the body gives in proportion to the fall speed, comes up a little past rest, and settles.

const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const DECAY = 9, WAVE = 14;                                  // peak at 70 ms; the overshoot is an eighth of the dip
const PEAK_AT = Math.atan(WAVE / DECAY) / WAVE;
const PEAK = Math.exp(-DECAY * PEAK_AT) * Math.sin(WAVE * PEAK_AT) / WAVE;

export const LANDING_SECONDS = 0.6;
/** 0 gentle .. 1 hard, from a fall speed in px/s (a number up to 1.5 is already a strength, as in contact.js). A short
 *  hop of the walk lands near 400 px/s; a drop of most of a screen near 3000, and only that puts the hands down */
export const fallStrength = (speed) => clamp(speed <= 1.5 ? speed : (speed - 150) / 2800);

/**
 * t: seconds since the feet touched; s: strength 0..1; from: the squash it arrives with (negative = stretched by the fall).
 * Returns { q: squash (+ short and wide, - tall), give: 0..1 how deep the knees are now, hands: 0..1 (hard falls only) }.
 */
export function landing(t, s = 0.5, from = 0) {
  if (t <= 0) return { q: from, give: 0, hands: 0 };
  const peak = 0.05 + 0.17 * s;
  const q = Math.exp(-DECAY * t) * (from * Math.cos(WAVE * t) + ((peak / PEAK + DECAY * from) / WAVE) * Math.sin(WAVE * t));
  const end = smooth((LANDING_SECONDS - t) / 0.15);
  const give = clamp(q / peak) * end;
  return { q: q * end, give, hands: give * smooth((s - 0.7) / 0.2) };
}

/** Width and height factors for a drawn body, volume kept about the same. */
export function landingScale(t, s, from) {
  const { q } = landing(t, s, from);
  return { sx: 1 + q * 0.6, sy: 1 - q };
}
