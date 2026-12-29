// (d) It wobbles, "falls", shoots out one long arm to the screen's edge, swings there, and laughs at you for worrying.
import { FRAME, scrollAct, span, mix, io, hump, outBack, at, laughMarks } from "./scroll-kit.js";

const act = {
  name: "scroll-fall",
  dur: 3.8,
  at(t, env) {
    const y0 = env.lane(0.28), y1 = env.lane(0.62);
    let x = mix(env.out, env.X, outBack(span(t, 0, 0.3))), y = y0, rot = 0, sx = 1, sy = 1, frame = FRAME.idle;
    const wobble = span(t, 0.4, 1.0);
    if (wobble > 0) { rot = Math.sin(wobble * Math.PI * 5) * 24 * wobble; frame = FRAME.speak; }
    const drop = span(t, 1.0, 1.42);
    if (drop > 0) { y = mix(y0, y1, drop * drop); rot = -150 * drop; x = env.X - hump(drop) * env.W * 0.15; sy = 1.12; sx = 0.92; frame = FRAME.hop; }
    const hang = span(t, 1.42, 2.4);
    if (t >= 1.42) {                                    // caught: a jerk, then a dying swing
      const d = t - 1.42, damp = Math.exp(-d * 2.6);
      y = y1 + Math.sin(d * 15) * env.W * 0.3 * damp;
      rot = -360 * io(span(t, 1.42, 1.75)) * 0.58 - 150 * (1 - io(span(t, 1.42, 1.75))) + Math.sin(d * 9) * 26 * damp;
      if (t >= 1.75) rot = -209 + 209 * io(span(t, 1.75, 2.05)) + Math.sin(d * 9) * 14 * damp;
      x = env.X; sy = 1 + 0.2 * Math.max(0, Math.sin(d * 15)) * damp; sx = 1 / sy;
      frame = hang < 0.6 ? FRAME.blink : FRAME.idle;
    }
    if (t > 2.4 && t < 3.3) { frame = FRAME.cheer; const k = Math.abs(Math.sin(t * 17)); y -= k * env.W * 0.08; rot = Math.sin(t * 8.5) * 8; sy = 1 + 0.07 * k; sx = 1 - 0.04 * k; }
    const leave = span(t, 3.4, 3.8);
    if (leave > 0) { x = mix(env.X, env.out, leave * leave); y -= hump(leave) * env.W * 0.5; rot = 0; frame = FRAME.hop; }
    return { x, y, rot, sx, sy, frame };
  },
  screen(g, t, env, s) {
    if (t > 0.55 && t < 1.15) {                         // alarm
      const x = Math.min(env.vw - 8, s.x), y = s.y - env.W * 0.95;
      g.strokeStyle = "#c8362b"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 1, y); g.moveTo(x + 1.6, y + 6); g.lineTo(x + 1.6, y + 6.2); g.stroke();
    }
    const reach = io(span(t, 1.26, 1.42)), letGo = span(t, 2.3, 2.5);
    if (reach > 0 && letGo < 1) {                       // the arm: from its side to the edge, straight while it takes the weight
      const hx = env.vw - 3, hy = env.lane(0.62) - env.W * 0.75;
      const fx = s.x + env.W * 0.2, fy = s.y - env.W * 0.05;
      const u = reach * (1 - letGo), ex = mix(fx, hx, u), ey = mix(fy, hy, u);
      g.strokeStyle = env.skin.colour; g.lineWidth = Math.max(3, env.W * 0.09); g.lineCap = "round";
      g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo((fx + ex) / 2 + 7 * letGo, (fy + ey) / 2, ex, ey); g.stroke();
      g.fillStyle = env.skin.dark; g.beginPath(); g.arc(ex, ey, Math.max(3.5, env.W * 0.11), 0, 7); g.fill();
    }
    laughMarks(g, env, s, span(t, 2.4, 3.45));
  },
  contacts: [{ t: 1.43, kind: "grab" }],
};

export default scrollAct(act);
