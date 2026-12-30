// (c) A ghost robe (a bedsheet with a hood and a wavy hem) drops over it; it floats down, laughs, folds it, puts it away.
import { FRAME, scrollAct, span, mix, io, hump, outBack, at, laughMarks } from "./scroll-kit.js";

const act = {
  name: "scroll-robe",
  dur: 3.8,
  at(t, env) {
    const y0 = env.lane(0.26), y1 = env.lane(0.66);
    let x = mix(env.out, env.X, outBack(span(t, 0, 0.35))), y = y0, rot = 0, sx = 1, sy = 1, frame = FRAME.idle;
    const on = hump(span(t, 0.62, 0.9));
    sx += 0.12 * on; sy -= 0.12 * on;
    const float = span(t, 0.95, 2.9);
    y = mix(y0, y1, io(float)) - Math.sin(span(t, 0.95, 1.4) * Math.PI / 2) * env.W * 0.18 * (1 - float);
    if (float > 0 && float < 1) { rot = Math.sin((t - 0.95) * 4.2) * 9; x += Math.sin((t - 0.95) * 4.2) * 2.5; frame = FRAME.blink; }
    if (t > 1.85 && t < 2.75) { frame = FRAME.cheer; const k = Math.abs(Math.sin(t * 17)); y -= k * env.W * 0.07; sy += 0.07 * k; sx -= 0.04 * k; }
    const stow = span(t, 3.1, 3.5);
    if (stow > 0) { frame = FRAME.idle; const k = hump(span(t, 3.3, 3.55)); sx += 0.12 * k; sy -= 0.1 * k; }
    const leave = span(t, 3.4, 3.8);
    if (leave > 0) { x = mix(env.X, env.out, leave * leave); y -= hump(leave) * env.W * 0.4; frame = FRAME.hop; }
    return { x, y, rot, sx, sy, frame };
  },
  local(g, t, env) {
    const c = env.cell, drop = io(span(t, 0.35, 0.72)), off = io(span(t, 2.85, 3.2));
    if (drop > 0 && off < 1) {
      g.save();
      g.translate(0, -(1 - drop) * c * 0.75);
      if (off > 0) { const [, ny] = at(env, 0.5, 0.64); g.translate(0, ny); g.scale(1 - 0.78 * off, 1 - 0.86 * off); g.translate(0, -ny); g.rotate(off * 0.5); }
      const [, top] = at(env, 0.5, 0.17), [, hem] = at(env, 0.5, 0.86), w = c * 0.34;
      const [fx, fy] = at(env, 0.5, 0.475);
      const sheet = new Path2D();
      sheet.moveTo(0, top);
      sheet.bezierCurveTo(w * 0.8, top, w * 0.82, top + c * 0.24, w, hem);
      for (let i = 0; i < 6; i++) {                     // the hem waves as it floats
        const a = w - (i * w) / 3, b = a - w / 3;
        sheet.quadraticCurveTo((a + b) / 2, hem + (i % 2 ? -1 : 1) * c * 0.04 + Math.sin(t * 9 + i * 1.7) * c * 0.022, b, hem);
      }
      sheet.bezierCurveTo(-w * 0.82, top + c * 0.24, -w * 0.8, top, 0, top);
      const face = new Path2D(sheet);
      face.ellipse(fx, fy, c * 0.19, c * 0.16, 0, 0, 7);
      g.fillStyle = "rgba(244,241,255,.93)"; g.fill(face, "evenodd");
      g.lineWidth = c * 0.012; g.strokeStyle = "#8d82b8"; g.stroke(sheet);
      g.beginPath(); g.ellipse(fx, fy, c * 0.19, c * 0.16, 0, 0, 7); g.lineWidth = c * 0.022; g.strokeStyle = "#b9b0da"; g.stroke();
      g.restore();
    }
    if (off >= 1 && t < 3.5) {                          // the folded square, tucked behind its back
      const u = io(span(t, 3.2, 3.5)), [ax, ay] = at(env, 0.5, 0.66), [bx, by] = at(env, 0.72, 0.6);
      const s = c * 0.13 * (1 - u * 0.8);
      g.save(); g.translate(mix(ax, bx, u), mix(ay, by, u) - hump(u) * c * 0.08); g.rotate(u * 2);
      g.fillStyle = "#f4f1ff"; g.strokeStyle = "#8d82b8"; g.lineWidth = c * 0.012;
      g.fillRect(-s / 2, -s / 2, s, s); g.strokeRect(-s / 2, -s / 2, s, s);
      g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(s / 2, 0); g.stroke();
      g.restore();
    }
  },
  screen(g, t, env, s) { laughMarks(g, env, s, span(t, 1.85, 2.95)); },
  contacts: [],
};

export default scrollAct(act);
