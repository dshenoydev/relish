// (a) Scrolling down: it jumps in from the edge, up, and slides down the edge with the page, leaning back, delighted.
import { FRAME, scrollAct, scrollTrigger, span, mix, io, hump, at } from "./scroll-kit.js";
import { landingScale } from "../landing.js";

const act = {
  name: "scroll-slide",
  dur: 3.1,
  at(t, env) {
    const y0 = env.lane(0.6), peak = env.lane(0.2), y1 = env.lane(0.74);
    const jump = span(t, 0.3, 0.85), down = span(t, 0.95, 2.35), leave = span(t, 2.65, 3.1);
    let x = mix(env.out, env.X, io(span(t, 0, 0.25))), y = y0, rot = 0, sx = 1, sy = 1, frame = FRAME.idle;
    const crouch = hump(span(t, 0.12, 0.34));
    sx += 0.18 * crouch; sy -= 0.2 * crouch; y += crouch * env.W * 0.1;
    if (jump > 0) { y = mix(y0, peak, 1 - (1 - jump) ** 2) - hump(jump) * env.W * 0.3; sx -= 0.12 * hump(jump); sy += 0.18 * hump(jump); rot = -10 * hump(jump); frame = FRAME.hop; }
    if (t >= 0.85) { y = peak; frame = FRAME.hop; }
    if (down > 0) { y = mix(peak, y1, down * down * (2 - down)); rot = -22 * Math.min(1, down * 6); sy = 1.04; sx = 0.97; frame = FRAME.cheer; x += Math.sin(t * 19) * 1.2; }
    const land = span(t, 2.35, 2.65);
    if (t >= 2.35) { y = y1; rot = -22 * (1 - land); ({ sx, sy } = landingScale(t - 2.35, 0.8, -0.04)); frame = FRAME.cheer; }
    if (leave > 0) { x = mix(env.X, env.out, leave * leave); y = y1 - hump(leave) * env.W * 0.7; rot = 20 * leave; frame = FRAME.hop; }
    return { x, y, rot, sx, sy, frame };
  },
  local(g, t, env) {                                    // cheeks flushed with the speed
    const u = span(t, 1.1, 2.4);
    if (u <= 0 || u >= 1) return;
    g.fillStyle = "rgba(236,96,84,.45)";
    for (const fx of [0.36, 0.63]) { const [x, y] = at(env, fx, 0.535); g.beginPath(); g.ellipse(x, y, env.cell * 0.04, env.cell * 0.025, 0, 0, 7); g.fill(); }
  },
  screen(g, t, env, s) {                                // wind streaks trailing above
    const u = span(t, 1.0, 2.35);
    if (u <= 0 || u >= 1) return;
    g.strokeStyle = "rgba(122,104,70,.55)"; g.lineWidth = 2; g.lineCap = "round";
    [-0.34, 0.02, 0.34].forEach((dx, i) => {
      const len = env.W * (0.35 + 0.25 * ((t * 5 + i * 0.37) % 1)), x = s.x + dx * env.W, y = s.y - env.W * 0.78 - (i === 1 ? 8 : 0);
      g.globalAlpha = hump(u); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - len); g.stroke();
    });
    g.globalAlpha = 1;
  },
  contacts: [{ t: 0.88, kind: "grab" }, { t: 2.35, kind: "land" }],
};

export default scrollAct(act, { setup: scrollTrigger });
