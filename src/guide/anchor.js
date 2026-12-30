// How the guide's sprite follows the spot it stands on when the page changes size under it (an animating card, a bubble
// that grows, a font loading). Two rules, plus a spring:
//   ride   a small change (under rideLimit, about a fifth of the sprite's size) is followed by the drawn sprite at once.
//          The drawn position is a spring (see stepSpring): it overshoots a little and settles, so it looks balanced, not
//          glued to the pixel.
//   step   a large change is noticed first. If it is still there after RIDE_WAIT_MS, the sprite leaves and lands on the
//          new spot (the shared move code in moves.js: hop, crawl or float). If the page settles back inside the limit
//          before then, nothing moves.
// The settled spot only changes on a step (or a plain placement), so a slow drift cannot creep the sprite along
// one small ride at a time. The sprite's size never comes from here: it is the cell size, whatever the card does.

export const RIDE_WAIT_MS = 300;

/** px: how far the anchor may move (from where the sprite is planted) and still count as a small change. */
export function rideLimit(cell) {
  return Math.max(12, cell * 0.22);
}

/**
 * One step of a damped spring toward target, per axis. k: stiffness; zeta < 1: underdamped (a small overshoot, the
 * "balance wobble"). State p = { x, y, vx, vy } is changed in place. dt in seconds, capped so a stalled tab cannot blow up.
 */
export function stepSpring(p, target, dt, k = 180, zeta = 0.45) {
  const h = Math.min(dt, 1 / 30) / 2;          // two half-steps: smoother than one Euler step
  const c = 2 * zeta * Math.sqrt(k);
  for (let i = 0; i < 2; i++) {
    p.vx += (k * (target.x - p.x) - c * p.vx) * h; p.x += p.vx * h;
    p.vy += (k * (target.y - p.y) - c * p.vy) * h; p.y += p.vy * h;
  }
  return Math.abs(target.x - p.x) < 0.2 && Math.abs(target.y - p.y) < 0.2 && Math.abs(p.vx) < 0.5 && Math.abs(p.vy) < 0.5;
}
