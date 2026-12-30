// (b) It ties a red bandana, sets its brows, and scrapes down the edge of the screen: sparks, a scored line, no fun at all.
import { FRAME, scrollAct, span, mix, io, hump, outBack, at } from "./scroll-kit.js";
import { landingScale } from "../landing.js";

const act = {
  name: "scroll-bandana",
  dur: 3.2,
  at(t, env) {
    const y0 = env.lane(0.24), y1 = env.lane(0.7);
    let x = mix(env.out, env.X, outBack(span(t, 0, 0.35))), y = y0, rot = 0, sx = 1, sy = 1, frame = FRAME.idle;
    if (t > 0.9) t += 0.3;                              // (the knot, then straight down: no standing over a line)
    const tug = hump(span(t, 0.82, 1.05));
    sx += 0.14 * tug; sy -= 0.12 * tug;                 // the knot pulled tight
    if (t > 1.0) frame = FRAME.blink;
    if (t > 1.2) frame = FRAME.idle;
    const down = span(t, 1.35, 2.85);
    if (down > 0 && t < 2.85) {                         // stick and slip, pressed to the edge
      const steps = down * 4, i = Math.floor(steps), f = steps - i;
      y = mix(y0, y1, (i + io(f)) / 4) + Math.sin(t * 70) * 1.1;
      x = env.X + Math.sin(t * 53) * 0.9; rot = 14 + Math.sin(t * 31) * 2.5; sy = 1.05; sx = 0.95; frame = FRAME.idle;
    }
    const stop = span(t, 2.85, 3.2);
    if (t >= 2.85) { y = y1; rot = 14 * (1 - stop); ({ sx, sy } = landingScale(t - 2.85, 0.4, -0.05)); }
    const leave = span(t, 3.1, 3.5);
    if (leave > 0) { x = mix(env.X, env.out, leave * leave); rot = -12 * leave; frame = FRAME.blink; }
    return { x, y, rot, sx, sy, frame };
  },
  local(g, t, env) {
    if (t > 0.9) t += 0.3;
    const wrap = io(span(t, 0.4, 0.82));
    if (wrap <= 0) return;
    const c = env.cell, [lx, ly] = at(env, 0.285, 0.325), [rx] = at(env, 0.715, 0.325), h = c * 0.062;
    // the band sweeps round the forehead from one side to the knot
    g.save();
    g.beginPath(); g.rect(lx - 2, ly - h * 3, (rx - lx + 4) * wrap, h * 6); g.clip();
    g.fillStyle = "#c8362b";
    g.beginPath(); g.moveTo(lx, ly - h * 0.2); g.quadraticCurveTo(0, ly - h * 1.25, rx, ly - h * 0.2); g.lineTo(rx, ly + h * 0.8); g.quadraticCurveTo(0, ly - h * 0.15, lx, ly + h * 0.8); g.closePath(); g.fill();
    g.fillStyle = "#fbe7c6";
    for (let i = 1; i < 6; i++) { const u = i / 6; g.beginPath(); g.arc(mix(lx, rx, u), ly + h * 0.3 - hump(u) * h * 0.68, c * 0.008, 0, 7); g.fill(); }
    g.restore();
    const knot = span(t, 0.82, 1.0);
    if (knot > 0) {                                     // knot on the page side (the edge side is off screen), tails streaming up
      const flap = t > 1.35 && t < 2.85 ? 1 : 0.25;
      g.fillStyle = "#a82a22";
      for (const [dir, len] of [[0, 0.17], [1, 0.13]]) {
        const w = Math.sin(t * 24 + dir * 2) * c * 0.025 * flap, ex = lx - c * len * knot * (1 - flap * 0.45), ey = ly + h * (dir ? 1.6 : 0.4) - c * len * flap * knot + w;
        g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo((lx + ex) / 2, (ly + ey) / 2 - w, ex, ey); g.lineTo(ex + c * 0.03, ey + c * 0.055); g.quadraticCurveTo((lx + ex) / 2, (ly + ey) / 2 + h, lx, ly + h * 0.9); g.closePath(); g.fill();
      }
      g.beginPath(); g.arc(lx + c * 0.008, ly + h * 0.4, c * 0.036 * knot, 0, 7); g.fill();
    }
    // determined: two heavy brows over the soft ones, inner ends down
    const set = span(t, 1.05, 1.22);
    if (set > 0 && t < 3.25) {
      g.strokeStyle = "#2f2410"; g.lineWidth = c * 0.026; g.lineCap = "round";
      for (const [outer, inner] of [[0.375, 0.47], [0.625, 0.53]]) {
        const [ox, oy] = at(env, outer, mix(0.385, 0.36, set)), [ix, iy] = at(env, inner, mix(0.385, 0.41, set));
        g.beginPath(); g.moveTo(ox, oy); g.lineTo(ix, iy); g.stroke();
      }
    }
  },
  screen(g, t, env, s) {
    if (t > 0.9) t += 0.3;
    const down = span(t, 1.35, 2.85);
    if (down <= 0) return;
    const ex = env.vw - 2.5, top = env.lane(0.24) + env.W * 0.45, bottom = s.y + env.W * 0.4;
    const fade = 1 - span(t, 2.9, 3.6);
    g.strokeStyle = "rgba(120,96,60,.6)"; g.lineWidth = 2; g.lineCap = "round"; g.globalAlpha = fade;
    if (bottom > top) {                                 // the scored line it leaves on the edge
      g.beginPath(); g.moveTo(ex, top);
      for (let y = top; y < bottom; y += 7) g.lineTo(ex - ((y / 7) % 2 ? 2.5 : 0), y);
      g.stroke();
    }
    if (t < 2.85) {
      g.strokeStyle = "#e59a0c";
      for (let i = 0; i < 5; i++) {
        const u = (t * 4.3 + i / 5) % 1, a = -2.3 - i * 0.24, r = 5 + u * 20;
        g.globalAlpha = 1 - u;
        g.beginPath(); g.moveTo(ex + Math.cos(a) * r, bottom + Math.sin(a) * r); g.lineTo(ex + Math.cos(a) * (r + 6), bottom + Math.sin(a) * (r + 6)); g.stroke();
      }
    }
    g.globalAlpha = 1;
  },
  contacts: [{ t: 1.08, kind: "grab" }, { t: 2.55, kind: "land" }],
};

export default scrollAct(act);
