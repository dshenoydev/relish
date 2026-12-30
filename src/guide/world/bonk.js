// Behaviour "bonk": stand in the blank paper under a line, jump, hit the head on the letters above, fall, sit there
// dazed, rub the sore spot, shake it off. The ceiling is the real ink of the letters over the head, the floor the real
// ink below (or blank paper), and the sprite is only as big as the gap, so no word is covered while it is there.
import { FRAME } from "./actor.js";
import { mix, clamp, io, charsAt, edges, clear, rig } from "./ledge.js";

const MIN_GAP = 40, RISE = 14;            // px: less room than this and there is nothing to jump in

export default {
  name: "bonk",

  /** Blank spots under a line, best first. opts: { in: css selector, allowKey } */
  features(map, ctx, opts = {}) {
    const used = new Set();
    const out = [], v = map.view;
    const mid = ctx.from ? ctx.from.y : (v.top + v.bottom) / 2;
    const pics = map.blocks.filter((b) => b.el.matches("img, figure"));
    for (const L of map.lines) {
      if (opts.in && !L.el.closest(opts.in)) continue;
      if (!opts.allowKey && L.el.closest("[data-gd-key], a, summary, label")) continue;
      if (L.top < v.top + 2 || L.bottom > v.bottom - 110) continue;
      for (let x = L.left + 10; x < L.right - 6; x += 14) {
        // how far down is blank, for a sprite this wide
        let h = 56, depth = 0, floorLine = null;
        for (let pass = 0; pass < 3; pass++) {
          const half = h * 0.6;
          let y = Math.min(v.bottom - 60, L.bottom + 110);
          floorLine = null;
          for (const o of [...map.lines, ...pics]) {
            if (o === L || o.right <= x - half || o.left >= x + half || o.top < L.top + L.height * 0.6 || o.top >= y) continue;
            y = o.top; floorLine = o;
          }
          depth = y - L.bottom;
          h = clamp(depth - RISE + 4, 30, Math.min(h, 56));
        }
        const half = h * 0.6;
        if (depth < MIN_GAP - 6 || x - half < v.left + 2 || x + half > v.right - 2) continue;
        out.push({ map, el: L.el, L, x, h, depth, floorLine, score: Math.min(depth, 66) + (L.bottom - L.top) * 0.3 - Math.abs(L.bottom - mid) / 40 });
      }
    }
    // best spot of each element first, so the planner's twelve tries are not twelve steps along one line
    out.sort((a, b) => b.score - a.score);
    const first = out.filter((c) => !used.has(c.el) && used.add(c.el));
    return [...first, ...out.filter((c) => !first.includes(c))];
  },

  plan(c, ctx) {
    const { map, L, x, floorLine } = c;
    let { h } = c;
    const chars = charsAt(map, L.el, x - h * 0.14, x + h * 0.14, (L.top + L.bottom) / 2);
    let ceil = -Infinity, hit = null;
    for (const ch of chars) { const e = edges(ch, x - h * 0.14, x + h * 0.14); if (e && e.bottom > ceil) { ceil = e.bottom; hit = ch; } }
    if (!hit) return null;                               // only a space overhead: nothing to hit
    let floor = ceil + h + RISE + 8;
    if (floorLine?.el && !floorLine.el.matches("img, figure")) {
      // stand on the ink of the words below, not on their line box
      let top = Infinity;
      for (const ch of charsAt(map, floorLine.el, x - h * 0.3, x + h * 0.3, floorLine.top + floorLine.height / 2)) { const e = edges(ch, x - h * 0.3, x + h * 0.3); if (e) top = Math.min(top, e.top); }
      floor = Math.min(floor, (top < Infinity ? top : floorLine.top) - 0.5);
    } else if (floorLine) floor = Math.min(floor, floorLine.top - 1);
    for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) for (let y = ceil + h * 0.6; y < floor; y += 3) if (!clear(x + k * h, y)) { floor = y - 2; break; }
    h = Math.min(h, floor - ceil - RISE);
    if (h < 28 || floor - ceil < MIN_GAP) return null;
    // nothing to tap or look at where it will stand
    if (![-0.5, 0, 0.5].every((k) => clear(x + k * h, ceil + h * 0.7))) return null;
    return { ch: hit.ch, size: hit.size, glyph: hit.entry, area: { left: x - h * 0.6, right: x + h * 0.6, top: ceil, bottom: floor }, x, ceil, floor, h };
  },

  bounds(p, ctx) {
    const fx = ctx.from?.x ?? p.x, fy = ctx.from?.y ?? p.floor - 120, pad = ctx.cell;
    return { left: Math.min(p.x, fx) - pad, right: Math.max(p.x, fx) + pad, top: Math.min(p.ceil, fy) - pad, bottom: Math.max(p.floor, fy) + pad };
  },

  async run(p, { actor, tween, contact, look }) {
    const r = await rig(actor, look, p.h), { full } = actor, H = r.H;
    const big = full.h / H;                                      // the size it is at home, relative to here
    const { x, ceil, floor } = p;
    const home = p.from || { x: -full.w, y: floor - 80 };
    const homeSoles = home.y + full.h / 2;
    r.pose({ x: home.x, soles: homeSoles, k: big });
    const hop = (ax, ay, bx, by, ak, bk, ms, lift) => tween(ms, (t) => {
      const u = io(t), s = Math.sin(Math.PI * t);
      r.pose({ x: mix(ax, bx, u), soles: mix(ay, by, u) - s * lift, k: mix(ak, bk, u), sx: 1 - 0.08 * s, sy: 1 + 0.12 * s, rot: 0.14 * s * Math.sign(bx - ax), frame: t < 1 ? FRAME.hop : FRAME.idle });
    });

    // 1. hop into the gap
    await hop(home.x, homeSoles, x, floor, big, 1, 520, 34);
    contact("land", x, floor, 0.45);
    await tween(170, (t) => { const s = Math.sin(Math.PI * t); r.pose({ x, soles: floor, sx: 1 + 0.14 * s, sy: 1 - 0.16 * s }); });
    // 2. crouch, looking pleased with itself, and jump
    await tween(230, (t) => r.pose({ x, soles: floor, sx: 1 + 0.2 * io(t), sy: 1 - 0.22 * io(t), frame: FRAME.cheer }));
    const tall = 1.1, hitSoles = ceil + H * tall;                // soles when the stretched head meets the ink
    await tween(150, (t) => {
      const u = 1.5 * t - 0.5 * t * t;                           // slowing, but still moving when it hits
      const sy = mix(0.82, tall, Math.min(1, t * 2));
      r.pose({ x, soles: mix(floor, hitSoles, u), sx: 2 - sy > 1.1 ? 1.1 : 2 - sy, sy, frame: FRAME.idle });
      if (t === 1) contact("bump", x, ceil, 0.85, null, "up");   // this frame: crown on the ink
    });
    // 3. flattened against the underside of the words for a moment, then down on its seat
    await tween(90, (t) => r.pose({ x, crown: ceil, sx: 1 + 0.24 * t, sy: tall - 0.34 * t, frame: FRAME.blink }));
    const offCeil = ceil + H * 0.76;
    await tween(210, (t) => {
      const u = t * t;
      r.pose({ x, soles: mix(offCeil, floor, u), sx: mix(1.24, 0.96, t), sy: mix(0.76, 1.06, t), rot: 0.12 * t, frame: FRAME.blink });
      if (t === 1) contact("land", x, floor, 0.6);
    });

    // what is drawn on top of the puppet: a swelling, stars going round, spiral eyes, the rubbing hand
    const bump = (g, at, size, throb = 0) => {
      const [bx, by] = at(0.07, at.crown + 0.035), rad = H * 0.085 * size * (1 + 0.16 * throb);
      const paint = g.createRadialGradient(bx - rad * 0.3, by - rad * 0.4, rad * 0.1, bx, by, rad);
      paint.addColorStop(0, "#ffd3c9"); paint.addColorStop(1, "#e4655f");
      g.fillStyle = paint; g.beginPath(); g.ellipse(bx, by, rad * 1.15, rad, 0, Math.PI, 0); g.quadraticCurveTo(bx, by + rad * 0.7, bx - rad * 1.15, by); g.fill();
    };
    const stars = (g, at, turn, show) => {
      const [sx, sy] = at(0, at.crown + 0.03);
      for (let i = 0; i < 3; i++) {
        const a = turn + (i * Math.PI * 2) / 3, px = sx + Math.cos(a) * H * 0.42, py = sy + Math.sin(a) * H * 0.11;
        const rad = H * 0.09 * show * (1 + 0.25 * Math.sin(a));
        g.beginPath();
        for (let k = 0; k < 10; k++) { const q = (k * Math.PI) / 5 - Math.PI / 2 + turn, d = k % 2 ? rad * 0.45 : rad; g[k ? "lineTo" : "moveTo"](px + Math.cos(q) * d, py + Math.sin(q) * d); }
        g.closePath(); g.fillStyle = "#ffc83d"; g.strokeStyle = "#a86a00"; g.lineWidth = 0.6; g.fill(); g.stroke();
      }
    };
    const daze = (g, at, turn) => {
      for (let n = 0; n < r.eyes.length; n++) {
        const e = r.eyes[n], [ex, ey] = at(e.x, e.y), rad = Math.max(2.6, e.r * at.u * 1.3);
        g.fillStyle = "#fffdf6"; g.beginPath(); g.arc(ex, ey, rad, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#2f1a0c"; g.lineCap = "round"; g.beginPath();
        const spin = turn * (n ? -1 : 1) * 0.5;
        if (rad < 5) {                                              // too small for a spiral to read: crossed eyes, turning
          g.lineWidth = Math.max(1, rad * 0.34);
          for (const a of [spin + Math.PI / 4, spin - Math.PI / 4]) { g.moveTo(ex - Math.cos(a) * rad * 0.7, ey - Math.sin(a) * rad * 0.7); g.lineTo(ex + Math.cos(a) * rad * 0.7, ey + Math.sin(a) * rad * 0.7); }
        } else {
          g.lineWidth = rad * 0.2;
          for (let i = 0; i <= 40; i++) { const q = i / 40, a = q * Math.PI * 4.4 + spin * 3.2, d = q * rad * 0.85; g[i ? "lineTo" : "moveTo"](ex + Math.cos(a) * d, ey + Math.sin(a) * d); }
        }
        g.stroke();
      }
    };

    // 4. dazed: it sways, the stars go round
    await tween(1150, (t) => {
      const sway = Math.sin(t * Math.PI * 3.2) * (1 - 0.4 * t);
      const squash = Math.max(0, 1 - t * 6);                     // settling from the fall
      r.pose({ x: x + sway * H * 0.05, soles: floor, sx: 1 + 0.26 * squash, sy: 1 - 0.3 * squash, rot: 0.13 * sway, frame: r.eyes.length ? FRAME.idle : FRAME.blink }, null, (g, at) => {
        daze(g, at, t * 14);
        bump(g, at, Math.min(1, t * 2.5), Math.max(0, Math.sin(t * 24)));
        stars(g, at, t * 9, Math.min(1, t * 5));
      });
    });
    // 5. rub it
    await tween(1250, (t) => {
      const circle = t * Math.PI * 7, up = io(clamp(t / 0.18, 0, 1)) * io(clamp((1 - t) / 0.14, 0, 1));
      r.pose({ x, soles: floor, sy: 1 - 0.03 * Math.abs(Math.sin(circle)), rot: -0.07 * up, frame: FRAME.blink }, null, (g, at) => {
      const u = at.u;
      // the near arm leaves the side and goes to the top of the head
      if (r.arm.lift && !actor.sheet.held) {        // lifting it off would take the held thing too
        g.save(); g.globalCompositeOperation = "destination-out";
        g.translate(at.x, at.y); g.rotate(at.rot); g.scale(at.sx, at.sy);
        g.fillRect(0.232 * u, -0.05 * u, 0.3 * u, 0.3 * u); g.restore();
      }
      bump(g, at, 1 - 0.3 * t, Math.max(0, Math.sin(circle * 0.5)) * 0.6);
      const from = at(0.22, 0.04);
      const rest = at(0.36, 0.16), on = at(0.09 + Math.cos(circle) * 0.06, at.crown + 0.035 + Math.sin(circle) * 0.018);
      const to = [mix(rest[0], on[0], up), mix(rest[1], on[1], up)];
      const elbow = at(mix(0.3, 0.4, up), mix(0.12, -0.08, up));
      g.lineCap = "round"; g.strokeStyle = r.arm.colour; g.lineWidth = Math.max(1.6, u * 0.034);
      g.beginPath(); g.moveTo(...from); g.quadraticCurveTo(elbow[0], elbow[1], to[0], to[1]); g.stroke();
      g.fillStyle = r.arm.colour; g.strokeStyle = "rgba(40,50,10,.45)"; g.lineWidth = 0.7;
      g.beginPath(); g.arc(to[0], to[1], Math.max(2.2, u * 0.052), 0, Math.PI * 2); g.fill(); g.stroke();
      if (t < 0.45) stars(g, at, 10 + t * 9, 1 - t / 0.45);
      });
    });
    // 6. shake it off and go home
    await tween(300, (t) => r.pose({ x: x + Math.sin(t * Math.PI * 8) * H * 0.05 * (1 - t), soles: floor, rot: Math.sin(t * Math.PI * 8) * 0.1 * (1 - t), frame: FRAME.blink }));
    await tween(240, (t) => r.pose({ x, soles: floor - Math.sin(Math.PI * t) * 4, frame: FRAME.cheer }));
    await hop(x, floor, home.x, homeSoles, 1, big, 540, 40);
  },
};
