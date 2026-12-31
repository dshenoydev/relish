// Water for letters: each letter is a little float tied to its printed place by a soft spring. A swimmer's body
// pushes the letters near it aside and drags them along in its wake; the spring and the water's drag bring each one
// back to exactly where it was printed. Pure numbers, no page access, so it is tested on its own
// (scripts/guide/tricks/test-tricks.mjs). Not a behaviour.

export const WATER = {
  k: 30,          // spring back to the printed place, per s^2: about 1.2 s per sway
  zeta: 0.5,      // damping ratio: under 1, so a letter overshoots a little and sways, like a float
  push: 3200,     // px/s^2 at the swimmer's edge
  wake: 3.2,      // how much of the swimmer's speed the water near it picks up, per s
  reach: 1.7,     // the push is felt out to this many body radii
  spin: 0.012,    // a sideways shove turns a letter this many radians per px/s
  max: 34,        // px: no letter goes further than this from home
};

/** letters: [{ cx, cy, w }] printed centres. Returns the floats: same order, { x, y, vx, vy, r, vr } offsets. */
export function makePool(letters, opts = {}) {
  const P = { ...WATER, ...opts };
  const c = 2 * P.zeta * Math.sqrt(P.k);
  const f = letters.map((L) => ({ hx: L.cx, hy: L.cy, w: L.w || 8, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, awake: false }));
  return {
    floats: f,
    /** advance dt seconds. swimmers: [{ x, y, r, vx, vy }] (centre, radius, velocity, document px) */
    step(dt, swimmers = []) {
      const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
      for (let s = 0; s < n; s++) {
        for (const q of f) {
          let ax = -P.k * q.x - c * q.vx, ay = -P.k * q.y - c * q.vy;
          let near = false;
          for (const w of swimmers) {
            const dx = q.hx + q.x - w.x, dy = q.hy + q.y - w.y, d = Math.hypot(dx, dy) || 0.001;
            const R = (w.r + q.w * 0.4) * P.reach;
            if (d >= R) continue;
            near = true;
            const fall = (1 - d / R) ** 2;
            ax += (dx / d) * P.push * fall + (w.vx - q.vx) * P.wake * fall;
            ay += (dy / d) * P.push * fall * 0.8 + (w.vy - q.vy) * P.wake * fall;
            q.vr += (w.vx * Math.sign(dy) * P.spin * fall) * h * 6;
          }
          if (!near && !q.awake) continue;
          q.vx += ax * h; q.vy += ay * h;
          q.x += q.vx * h; q.y += q.vy * h;
          const m = Math.hypot(q.x, q.y);
          if (m > P.max) { q.x *= P.max / m; q.y *= P.max / m; q.vx *= 0.5; q.vy *= 0.5; }
          q.vr += (-P.k * 1.4 * q.r - c * 1.2 * q.vr) * h; q.r += q.vr * h;
          q.awake = near || Math.abs(q.x) + Math.abs(q.y) > 0.05 || Math.abs(q.vx) + Math.abs(q.vy) > 0.3 || Math.abs(q.r) > 0.001;
          if (!q.awake) { q.x = q.y = q.vx = q.vy = q.r = q.vr = 0; }
        }
      }
    },
    /** every letter is home and still (within 0.05 px; then set exactly to 0) */
    settled() { return f.every((q) => !q.awake); },
    /** the furthest any letter is from home, px */
    spread() { return f.reduce((m, q) => Math.max(m, Math.hypot(q.x, q.y)), 0); },
  };
}

/** The swimmer's path across a block: in from one side, a lazy wave across the lines, out the far side.
 *  u 0..1 -> { x, y, vx, vy (px per unit u), heading } */
export function swimPath({ left, right, y, amp, waves = 1.3, dir = 1 }) {
  const w = right - left;
  return (u) => {
    const t = dir > 0 ? u : 1 - u;
    const x = left + w * t;
    const ph = u * Math.PI * 2 * waves;
    const yy = y + amp * Math.sin(ph);
    const vx = w * dir, vy = amp * Math.PI * 2 * waves * Math.cos(ph);
    return { x, y: yy, vx, vy, heading: Math.atan2(vy, vx) };
  };
}
