// The Long Way Down (gut-run). Exploration: steer a bite of dal-chawal down the digestive tract, mouth to colon, and
// touch the glowing orbs to open what happens at each stop. Every fact card is copied from a Relish article's `fact`
// (src/play/games/gut-stops.json, extracted from journey-of-dal-chawal and journey-of-an-apple) with its source link.
// One <canvas>, one requestAnimationFrame loop (stopped while the tab is hidden): a parallax tube in three depth layers
// (far ring, mid band, near wall) plus enzyme sparkles, stomach bubbles, swaying villi, portal blood cells and colon
// microbes. No fail state: walls just nudge you back. Reduced motion: no loop, the ride becomes a stepped walk.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "../../story/motion";
import { useWorld } from "../../ui/world.jsx";
import { burst, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { BY_SLUG } from "../../articles/meta";
import STOPS from "./gut-stops.json";
import "./GutRun.css";

// ---------- the world ----------
// hw = half-width of the tube as a fraction of S (the play width, capped); amp = how far the tube's centre swings.
const ZONES = [
  { id: "mouth", name: "The mouth", sub: "chewing starts it", len: 1100, hw: 0.4, amp: 0.04,
    wall: [236, 128, 120], deep: [150, 52, 62], lumen: [62, 18, 28], glow: [255, 206, 160] },
  { id: "oesophagus", name: "The oesophagus", sub: "a quick slide down", len: 760, hw: 0.17, amp: 0.02,
    wall: [222, 104, 116], deep: [128, 36, 56], lumen: [48, 12, 26], glow: [255, 170, 170] },
  { id: "stomach", name: "The stomach", sub: "pepsin's room", len: 1500, hw: 0.46, amp: 0.1,
    wall: [232, 98, 86], deep: [140, 40, 44], lumen: [56, 14, 20], glow: [255, 184, 120] },
  { id: "small", name: "The small intestine", sub: "the long, winding middle", len: 4300, hw: 0.25, amp: 0.2,
    wall: [240, 138, 128], deep: [160, 64, 80], lumen: [64, 20, 34], glow: [255, 214, 170] },
  { id: "portal", name: "The gut wall", sub: "what's taken in heads for the blood", len: 1150, hw: 0.25, amp: 0.15,
    wall: [214, 92, 124], deep: [116, 30, 70], lumen: [46, 10, 34], glow: [255, 140, 170] },
  { id: "colon", name: "The large intestine", sub: "the microbes' turn", len: 1800, hw: 0.36, amp: 0.08,
    wall: [222, 140, 112], deep: [132, 66, 58], lumen: [52, 24, 22], glow: [210, 230, 170] },
];
{
  let acc = 0;
  for (const z of ZONES) { z.start = acc; acc += z.len; z.end = acc; }
}
const END = ZONES[ZONES.length - 1].end;
const S_MAX = 720;
const BLEND = 240;
// canvas type per world (docs/v2-plan.md "Two worlds"): Grounded = Manrope, Approachable = Fredoka
const faceOf = (v, px) => (v.world === "real" ? `700 ${px}px Manrope, system-ui, sans-serif` : `700 ${px}px Fredoka, Nunito, system-ui, sans-serif`);
const ANCHOR = 0.38; // the bite's height on screen, as a share of the canvas
const N = STOPS.length;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const WHITE = [255, 246, 236];

function zoneIndex(y) {
  for (let i = ZONES.length - 1; i >= 0; i--) if (y >= ZONES[i].start) return i;
  return 0;
}

function shapeMod(z, y) {
  const local = clamp((y - z.start) / z.len, 0, 1);
  switch (z.id) {
    case "mouth": return 1 + 0.35 * (1 - smooth(clamp(local * 2.2, 0, 1)));
    case "stomach": return 0.62 + 0.5 * Math.sin(Math.PI * local);
    case "small": return 1 + 0.06 * Math.sin(y * 0.03);
    case "colon": return 1 - 0.16 * Math.abs(Math.sin(y * 0.0105));
    default: return 1;
  }
}

/** Zone parameters at world y, blended across boundaries. wz = weight of zone i; 1 - wz goes to neighbour o. */
function sample(y) {
  const yy = clamp(y, 0, END - 1);
  const i = zoneIndex(yy);
  const z = ZONES[i];
  let o = i;
  let t = 1;
  if (i > 0 && yy - z.start < BLEND) { o = i - 1; t = smooth(0.5 + (yy - z.start) / (2 * BLEND)); }
  else if (i < ZONES.length - 1 && z.end - yy < BLEND) { o = i + 1; t = smooth(0.5 + (z.end - yy) / (2 * BLEND)); }
  const n = ZONES[o];
  return {
    i, o, wz: t,
    hw: lerp(n.hw * shapeMod(n, yy), z.hw * shapeMod(z, yy), t),
    amp: lerp(n.amp, z.amp, t),
    wall: mixC(n.wall, z.wall, t), deep: mixC(n.deep, z.deep, t), lumen: mixC(n.lumen, z.lumen, t), glow: mixC(n.glow, z.glow, t),
  };
}
const weightOf = (s, id) => (ZONES[s.i].id === id ? s.wz : 0) + (s.o !== s.i && ZONES[s.o].id === id ? 1 - s.wz : 0);

function geom(y, W) {
  const S = Math.min(W, S_MAX);
  const s = sample(y);
  const cx = W / 2 + (s.amp * S * (Math.sin(y * 0.0019) + 0.55 * Math.sin(y * 0.0043 + 1.3))) / 1.55;
  return { cx, hw: s.hw * S, s };
}

// Stops: spread evenly inside their zone, alternating sides so you have to steer for them.
const SIDES = [-0.5, 0.48, -0.22, 0.56, -0.58, 0.3, -0.4];
const STOP_POS = (() => {
  const out = [];
  let k = 0;
  for (const z of ZONES) {
    const here = STOPS.filter((s) => s.zone === z.id);
    here.forEach((s, j) => {
      out.push({ ...s, y: z.start + ((j + 1) * z.len) / (here.length + 1), side: SIDES[k % SIDES.length], n: out.length + 1, zoneName: z.name });
      k++;
    });
  }
  return out;
})();
const ZONE_NAME = Object.fromEntries(ZONES.map((z) => [z.id, z.name]));

// Seeded ambient things (deterministic, so every run looks the same).
function rng(seed) { let x = seed; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }
const R = rng(7);
const COLON = ZONES[ZONES.length - 1];
const STOMACH = ZONES[2];
const SPARKS = Array.from({ length: 280 }, (_, i) => ({
  y: -300 + R() * (COLON.start + 700), u: (R() * 2 - 1) * 0.85, ph: R() * 6.28, size: 1.5 + R() * 2.5, p: i % 3 === 0 ? 1.2 : 0.82,
}));
const BUBBLES = Array.from({ length: 34 }, () => ({ u: R() * 2 - 1, ph: R(), sp: 40 + R() * 70, r: 3 + R() * 9 }));
const MICROBE_COLORS = [[47, 143, 131], [134, 162, 76], [227, 163, 59], [233, 200, 77], [91, 110, 168], [176, 87, 126]];
const MICROBES = Array.from({ length: 52 }, (_, i) => ({
  y: COLON.start - 200 + R() * (COLON.len + 400), u: R() * 2 - 1, ph: R() * 6.28, r: 8 + R() * 8,
  c: MICROBE_COLORS[i % MICROBE_COLORS.length], p: i % 3 === 0 ? 0.84 : 1, tail: i % 4 === 1,
}));

// ---------- drawing ----------
function render(g, v) {
  const { W, H, cam, t, px, py, img } = v;
  const anchor = H * ANCHOR;
  const rows = [];
  for (let sy = -60; sy <= H + 60; sy += 10) {
    const ge = geom(cam + sy, W);
    rows.push({ sy, cx: ge.cx, hw: ge.hw, s: ge.s });
  }
  const rowAt = (sy) => rows[clamp(Math.round((sy + 60) / 10), 0, rows.length - 1)];
  const vgrad = (pick, a = 1) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, rgb(pick(rowAt((H * i) / 4).s), a));
    return gr;
  };
  // world y positions for a layer at parallax p, spaced sp apart, mapped to screen
  const each = (p, sp, fn) => {
    const yTop = cam + anchor + (-60 - anchor) / p;
    const yBot = cam + anchor + (H + 60 - anchor) / p;
    for (let n = Math.ceil(yTop / sp); n <= Math.floor(yBot / sp); n++) {
      const wy = n * sp;
      fn(anchor + (wy - cam - anchor) * p, n, wy);
    }
  };
  const wallPath = (scale, side) => {
    const edge = side < 0 ? -40 : W + 40;
    g.beginPath();
    g.moveTo(edge, rows[0].sy);
    for (const r of rows) g.lineTo(r.cx + side * r.hw * scale, r.sy);
    g.lineTo(edge, rows[rows.length - 1].sy);
    g.closePath();
  };
  const rimPath = (scale, side) => {
    g.beginPath();
    rows.forEach((r, k) => { const x = r.cx + side * r.hw * scale; if (k) g.lineTo(x, r.sy); else g.moveTo(x, r.sy); });
  };
  const layer = (scale, pick) => { g.fillStyle = vgrad(pick); wallPath(scale, -1); g.fill(); wallPath(scale, 1); g.fill(); };

  g.lineCap = "round";
  g.lineJoin = "round";

  // 1. the lumen: darkest, farthest away, with light at the end of the tunnel
  g.fillStyle = vgrad((s) => s.lumen);
  g.fillRect(0, 0, W, H);
  const rb = rowAt(H * 0.9);
  let gr = g.createRadialGradient(rb.cx, H * 0.9, 0, rb.cx, H * 0.9, Math.max(W, H) * 0.6);
  gr.addColorStop(0, rgb(rb.s.glow, 0.3));
  gr.addColorStop(1, rgb(rb.s.glow, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (cam < 260) { // daylight pouring in at the lips
    const a = clamp(1 - cam / 260, 0, 1) * 0.55;
    gr = g.createLinearGradient(0, -cam - 80, 0, -cam + 260);
    gr.addColorStop(0, `rgba(255,236,200,${a})`);
    gr.addColorStop(1, "rgba(255,236,200,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }

  // 2. far layer: the narrow end of the tube, with depth rings sweeping slowly (parallax 0.5)
  layer(0.52, (s) => s.deep);
  each(0.5, 70, (sy) => {
    const r = rowAt(sy);
    const x1 = r.cx - r.hw * 0.52;
    const x2 = r.cx + r.hw * 0.52;
    g.strokeStyle = rgb(mixC(r.s.deep, r.s.glow, 0.25), 0.32);
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(x1, sy); g.quadraticCurveTo(r.cx, sy + r.hw * 0.2, x2, sy); g.stroke();
  });

  // 3. mid band (parallax 0.75)
  layer(0.76, (s) => mixC(s.deep, s.wall, 0.45));
  each(0.75, 56, (sy) => {
    const r = rowAt(sy);
    g.strokeStyle = rgb(mixC(r.s.deep, WHITE, 0.15), 0.3);
    g.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      const a = r.cx + side * r.hw * 0.52;
      const b = r.cx + side * r.hw * 0.76;
      g.beginPath(); g.moveTo(a, sy); g.quadraticCurveTo((a + b) / 2, sy + 9, b, sy + 3); g.stroke();
    }
  });
  // the tongue, a soft cushion low in the mouth (parallax 0.85)
  {
    const sy = anchor + (640 - cam - anchor) * 0.85;
    if (sy > -300 && sy < H + 300) {
      const r = rowAt(sy);
      gr = g.createRadialGradient(r.cx - r.hw * 0.1, sy - 60, 10, r.cx, sy, r.hw * 0.6);
      gr.addColorStop(0, "rgba(255,170,180,0.95)");
      gr.addColorStop(1, "rgba(214,96,120,0.85)");
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(r.cx, sy, r.hw * 0.46, 230, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(160,50,80,0.45)"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(r.cx, sy - 190); g.quadraticCurveTo(r.cx + 6, sy, r.cx, sy + 190); g.stroke();
    }
  }
  // mid villi for depth (small intestine)
  each(0.75, 16, (sy, n) => {
    const r = rowAt(sy);
    const w = weightOf(r.s, "small") + 0.6 * weightOf(r.s, "portal");
    if (w < 0.05) return;
    g.strokeStyle = rgb(mixC(r.s.deep, r.s.wall, 0.75), 0.7 * w);
    g.lineWidth = 3.5;
    for (const side of [-1, 1]) {
      const bx = r.cx + side * r.hw * 0.76;
      const len = (7 + 3 * Math.sin(n * 1.3)) * w;
      g.beginPath(); g.moveTo(bx, sy); g.lineTo(bx - side * len, sy + Math.sin(t * 2 + n * 0.7) * 3 * w); g.stroke();
    }
  });

  // 4. near wall (parallax 1): bright, with a lit rounded rim
  layer(1, (s) => s.wall);
  // folds: stomach rugae are the thick ones
  each(1, 30, (sy, n) => {
    const r = rowAt(sy);
    const ws = weightOf(r.s, "stomach");
    if (n % 2 && ws < 0.3) return; // other zones get half as many folds
    g.lineWidth = 3 + 5 * ws;
    for (const side of [-1, 1]) {
      const rim = r.cx + side * r.hw;
      g.strokeStyle = rgb(mixC(r.s.wall, r.s.deep, 0.45), 0.5);
      g.beginPath(); g.moveTo(rim, sy); g.quadraticCurveTo(rim + side * 40, sy + 16, rim + side * 110, sy + 6); g.stroke();
      g.strokeStyle = rgb(mixC(r.s.wall, WHITE, 0.4), 0.35);
      g.lineWidth = 1.5 + 2 * ws;
      g.beginPath(); g.moveTo(rim + side * 4, sy - 3); g.quadraticCurveTo(rim + side * 42, sy + 12, rim + side * 110, sy + 2); g.stroke();
      g.lineWidth = 3 + 5 * ws;
    }
  });
  // portal stretch: blood vessels in the wall, cells flowing away toward the liver
  each(1, 70, (sy, n) => {
    const r = rowAt(sy);
    const w = weightOf(r.s, "portal");
    if (w < 0.05) return;
    for (const side of [-1, 1]) {
      const rim = r.cx + side * r.hw;
      const P0 = [rim + side * 6, sy];
      const P1 = [rim + side * 60, sy - 26];
      const P2 = [rim + side * 160, sy + 14];
      g.strokeStyle = `rgba(122,22,52,${0.75 * w})`; g.lineWidth = 8;
      g.beginPath(); g.moveTo(P0[0], P0[1]); g.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); g.stroke();
      g.strokeStyle = `rgba(232,86,116,${0.55 * w})`; g.lineWidth = 3;
      g.stroke();
      for (let j = 0; j < 3; j++) {
        const f = (t * 0.3 + n * 0.37 + j / 3) % 1;
        const a = (1 - f) * (1 - f), b = 2 * (1 - f) * f, c = f * f;
        const x = a * P0[0] + b * P1[0] + c * P2[0];
        const y = a * P0[1] + b * P1[1] + c * P2[1];
        g.fillStyle = `rgba(236,60,84,${w})`;
        g.beginPath(); g.ellipse(x, y, 4.6, 3.2, f * 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = `rgba(150,20,44,${0.6 * w})`;
        g.beginPath(); g.ellipse(x, y, 1.8, 1.2, f * 2, 0, Math.PI * 2); g.fill();
      }
    }
  });
  // rim: ambient-occlusion shadow, then lit lip, then a wet highlight
  for (const side of [-1, 1]) {
    rimPath(1, side);
    g.strokeStyle = vgrad((s) => s.deep, 0.35); g.lineWidth = 26; g.stroke();
    g.strokeStyle = vgrad((s) => mixC(s.wall, WHITE, 0.3), 0.6); g.lineWidth = 8; g.stroke();
    g.strokeStyle = "rgba(255,240,230,0.7)"; g.lineWidth = 2.2; g.stroke();
  }
  // teeth along the lips
  each(1, 30, (sy, n, wy) => {
    if (wy < 70 || wy > 360) return;
    const r = rowAt(sy);
    for (const side of [-1, 1]) {
      const x = r.cx + side * (r.hw - 6);
      gr = g.createLinearGradient(x - 10, sy - 12, x + 10, sy + 12);
      gr.addColorStop(0, "#fffdf6"); gr.addColorStop(1, "#e9dcc4");
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(x, sy, 11, 13, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(150,120,90,0.35)"; g.lineWidth = 1.2; g.stroke();
    }
  });
  // near villi: fingers that sway into the tube
  each(1, 13, (sy, n) => {
    const r = rowAt(sy);
    const w = weightOf(r.s, "small") + 0.6 * weightOf(r.s, "portal");
    if (w < 0.05) return;
    const light = mixC(r.s.wall, WHITE, 0.35);
    for (const side of [-1, 1]) {
      const bx = r.cx + side * r.hw;
      const len = (10 + 6 * Math.sin(n * 1.7)) * w;
      const tx = bx - side * len;
      const ty = sy + Math.sin(t * 2.2 + n * 0.6) * 5 * w;
      g.strokeStyle = rgb(light, 0.9 * w); g.lineWidth = 6;
      g.beginPath(); g.moveTo(bx + side * 3, sy); g.quadraticCurveTo(bx - side * len * 0.5, sy, tx, ty); g.stroke();
      g.fillStyle = rgb(mixC(light, WHITE, 0.4), w);
      g.beginPath(); g.arc(tx, ty, 3, 0, Math.PI * 2); g.fill();
    }
  });

  // 5. inside the tube: bubbles (stomach)
  for (const b of BUBBLES) {
    const y = STOMACH.start + ((((b.ph * STOMACH.len - t * b.sp) % STOMACH.len) + STOMACH.len) % STOMACH.len);
    const sy = y - cam;
    if (sy < -20 || sy > H + 20) continue;
    const r = rowAt(sy);
    const w = weightOf(r.s, "stomach");
    if (w < 0.2) continue;
    const x = r.cx + b.u * r.hw * 0.8 + Math.sin(t * 2 + b.ph * 10) * 6;
    g.fillStyle = `rgba(255,236,220,${0.12 * w})`;
    g.strokeStyle = `rgba(255,236,220,${0.55 * w})`;
    g.lineWidth = 1.4;
    g.beginPath(); g.arc(x, sy, b.r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = `rgba(255,255,255,${0.8 * w})`;
    g.beginPath(); g.arc(x - b.r * 0.35, sy - b.r * 0.35, b.r * 0.22, 0, Math.PI * 2); g.fill();
  }

  // microbes (colon): two depths, little eyes that watch the bite go by
  for (const m of MICROBES) {
    let sy = anchor + (m.y - cam - anchor) * m.p;
    if (sy < -30 || sy > H + 30) continue;
    const r = rowAt(sy);
    const w = weightOf(r.s, "colon");
    if (w < 0.2) continue;
    const far = m.p < 1;
    const x = r.cx + m.u * r.hw * (far ? 0.5 : 0.78) + Math.sin(t * 0.9 + m.ph) * 10;
    sy += Math.cos(t * 1.1 + m.ph) * 6;
    const rad = m.r * (far ? 0.65 : 1);
    const sq = 1 + 0.12 * Math.sin(t * 3 + m.ph);
    g.globalAlpha = (far ? 0.55 : 1) * w;
    if (m.tail) {
      g.strokeStyle = rgb(m.c, 0.8); g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + rad, sy);
      for (let k = 1; k <= 4; k++) g.lineTo(x + rad + k * 5, sy + Math.sin(t * 8 + k + m.ph) * 3);
      g.stroke();
    }
    gr = g.createRadialGradient(x - rad * 0.3, sy - rad * 0.35, rad * 0.1, x, sy, rad * 1.1);
    gr.addColorStop(0, rgb(mixC(m.c, WHITE, 0.55)));
    gr.addColorStop(1, rgb(mixC(m.c, [0, 0, 0], 0.2)));
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, sy, rad * sq, rad / sq, 0, 0, Math.PI * 2); g.fill();
    const look = clamp((px - x) / 200, -1, 1) * rad * 0.08;
    for (const e of [-1, 1]) {
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(x + e * rad * 0.34, sy - rad * 0.12, rad * 0.26, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#1a1a17";
      g.beginPath(); g.arc(x + e * rad * 0.34 + look, sy - rad * 0.1, rad * 0.13, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }

  // enzyme sparkles (everywhere before the colon), additive
  g.globalCompositeOperation = "lighter";
  for (const k of SPARKS) {
    const sy = anchor + (k.y - cam - anchor) * k.p;
    if (sy < -10 || sy > H + 10) continue;
    const r = rowAt(sy);
    const w = 1 - weightOf(r.s, "colon");
    if (w < 0.05) continue;
    const near = k.p > 1;
    const x = r.cx + k.u * r.hw * (near ? 0.95 : 0.6);
    const tw = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3 + k.ph))) * w * (near ? 0.4 : 0.85);
    const sz = k.size * (near ? 1.8 : 1);
    g.fillStyle = rgb(r.s.glow, tw);
    g.beginPath(); g.arc(x, sy, sz * 0.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = rgb(r.s.glow, tw * 0.7); g.lineWidth = 1;
    g.beginPath(); g.moveTo(x - sz * 2.2, sy); g.lineTo(x + sz * 2.2, sy); g.moveTo(x, sy - sz * 2.2); g.lineTo(x, sy + sz * 2.2); g.stroke();
  }
  g.globalCompositeOperation = "source-over";

  // 6. fact orbs
  for (const p of STOP_POS) {
    const sy = p.y - cam;
    if (sy < -70 || sy > H + 70) continue;
    const ge = geom(p.y, W);
    const x = ge.cx + p.side * ge.hw;
    if (v.found.has(p.id)) {
      g.strokeStyle = "rgba(233,200,77,0.55)"; g.lineWidth = 2.5;
      g.beginPath(); g.arc(x, sy, 13, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "rgba(233,200,77,0.8)"; g.font = faceOf(v, 13); g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("✓", x, sy + 1);
      continue;
    }
    if (v.missed.has(p.id)) {
      g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 2;
      g.beginPath(); g.arc(x, sy, 11, 0, Math.PI * 2); g.stroke();
      continue;
    }
    const pulse = 1 + 0.12 * Math.sin(t * 4 + p.n);
    g.globalCompositeOperation = "lighter";
    gr = g.createRadialGradient(x, sy, 0, x, sy, 54 * pulse);
    gr.addColorStop(0, "rgba(255,236,140,0.75)");
    gr.addColorStop(0.35, "rgba(233,200,77,0.28)");
    gr.addColorStop(1, "rgba(233,200,77,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, sy, 54 * pulse, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";
    gr = g.createRadialGradient(x - 5, sy - 6, 1, x, sy, 17);
    gr.addColorStop(0, "#fffbe6"); gr.addColorStop(0.5, "#f2d860"); gr.addColorStop(1, "#d9862e");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, sy, 16, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `rgba(255,248,220,${0.5 + 0.3 * Math.sin(t * 4 + p.n)})`; g.lineWidth = 2;
    g.beginPath(); g.arc(x, sy, 23 * pulse, t * 1.5, t * 1.5 + 4.2); g.stroke();
    g.fillStyle = "#5a2a10"; g.font = faceOf(v, 15); g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("?", x, sy + 1);
  }

  // 7. the bite: lantern glow, crumb trail, squash-and-stretch sprite
  const by = py - cam;
  const br = rowAt(by);
  g.globalCompositeOperation = "lighter";
  gr = g.createRadialGradient(px, by, 0, px, by, 140);
  gr.addColorStop(0, rgb(br.s.glow, 0.42));
  gr.addColorStop(1, rgb(br.s.glow, 0));
  g.fillStyle = gr;
  g.beginPath(); g.arc(px, by, 140, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = "source-over";
  for (const c of v.trail) {
    g.fillStyle = `rgba(233,200,77,${c.life * 0.35})`;
    g.beginPath(); g.arc(c.x, c.y - cam, c.r * c.life, 0, Math.PI * 2); g.fill();
  }
  if (v.boost && !v.reduced) {
    g.strokeStyle = "rgba(255,240,220,0.22)"; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const u = Math.sin(i * 12.9898 + Math.floor(t * 12) * 78.233) * 0.5;
      const yy = ((i * 97 + t * 900) % (H + 80)) - 40;
      const rr = rowAt(yy);
      g.beginPath(); g.moveTo(rr.cx + u * rr.hw * 1.6, yy); g.lineTo(rr.cx + u * rr.hw * 1.6, yy - 46); g.stroke();
    }
  }
  g.fillStyle = "rgba(0,0,0,0.25)";
  g.beginPath(); g.ellipse(px + 4, by + 26, 18, 6, 0, 0, Math.PI * 2); g.fill();
  const wob = v.wob * Math.sin(t * 30);
  g.save();
  g.translate(px, by + Math.sin(t * 3) * 2);
  g.rotate(clamp(v.vx * 0.0012, -0.35, 0.35) + wob * 0.22);
  g.scale(1 + 0.2 * wob, 1 - 0.2 * wob);
  const SZ = 50;
  if (img && img.complete && img.naturalWidth) g.drawImage(img, -SZ / 2, -SZ / 2, SZ, SZ);
  else { g.fillStyle = "#e3a33b"; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fill(); }
  g.restore();

  // 8. foreground motes are in SPARKS (p 1.2); finish with a vignette for depth
  gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, "rgba(20,4,8,0.5)"); gr.addColorStop(0.16, "rgba(20,4,8,0)");
  gr.addColorStop(0.84, "rgba(20,4,8,0)"); gr.addColorStop(1, "rgba(20,4,8,0.5)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "rgba(20,4,8,0.35)"); gr.addColorStop(0.12, "rgba(20,4,8,0)");
  gr.addColorStop(0.88, "rgba(20,4,8,0)"); gr.addColorStop(1, "rgba(20,4,8,0.4)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (py > END - 700) { // the exit: a warm fade
    g.fillStyle = `rgba(255,232,196,${clamp((py - (END - 700)) / 700, 0, 1) * 0.45})`;
    g.fillRect(0, 0, W, H);
  }
}

// ---------- the map ----------
function MapView({ found, missed, py, onClose, onOpen }) {
  const shape = useMemo(() => {
    const L = [];
    const Rt = [];
    const C = [];
    for (let i = 0; i <= 160; i++) {
      const y = (END * i) / 160;
      const ge = geom(y, 100);
      const my = (y / END) * 400;
      L.push(`${(ge.cx - ge.hw * 0.85).toFixed(1)},${my.toFixed(1)}`);
      Rt.unshift(`${(ge.cx + ge.hw * 0.85).toFixed(1)},${my.toFixed(1)}`);
      C.push(`${ge.cx.toFixed(1)},${my.toFixed(1)}`);
    }
    return { poly: [...L, ...Rt].join(" "), line: C.join(" ") };
  }, []);
  const you = geom(py, 100);
  return (
    <motion.div className="gr-map" role="dialog" aria-modal="true" aria-labelledby="gr-map-t"
      initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}>
      <svg className="gr-map-svg" viewBox="-14 -10 128 420" aria-hidden="true">
        <defs>
          <linearGradient id="gr-map-g" x1="0" y1="0" x2="0" y2="1">
            {ZONES.map((z) => <stop key={z.id} offset={(z.start + z.len / 2) / END} stopColor={rgb(z.wall)} />)}
          </linearGradient>
        </defs>
        <polygon points={shape.poly} fill="url(#gr-map-g)" stroke="rgba(255,240,230,.45)" strokeWidth="0.8" />
        <polyline points={shape.line} fill="none" stroke="rgba(60,10,20,.35)" strokeWidth="0.8" strokeDasharray="2 3" />
        {ZONES.slice(1).map((z) => <line key={z.id} x1="-12" x2="112" y1={(z.start / END) * 400} y2={(z.start / END) * 400} stroke="rgba(255,255,255,.12)" strokeWidth="0.5" />)}
        {STOP_POS.map((p) => {
          const ge = geom(p.y, 100);
          const got = found.includes(p.id);
          const lost = missed.includes(p.id);
          return (
            <circle key={p.id} cx={ge.cx + p.side * ge.hw * 0.85} cy={(p.y / END) * 400} r={got ? 4 : 3}
              className={got ? "is-got" : lost ? "is-lost" : "is-ahead"} />
          );
        })}
        <circle className="gr-map-you" cx={you.cx} cy={(clamp(py, 0, END) / END) * 400} r="4.5" />
      </svg>
      <div className="gr-map-list">
        <h3 id="gr-map-t">The map</h3>
        <p className="gr-map-sum">{found.length} of {N} glows found. Lit ones you can reopen; dim ones you passed. Ride again to find them all.</p>
        {ZONES.map((z) => {
          const here = STOP_POS.filter((p) => p.zone === z.id);
          return (
            <section key={z.id}>
              <h4>{z.name}</h4>
              {here.length === 0
                ? <p className="gr-map-none">No glow here: the articles have no sourced fact for this stretch.</p>
                : (
                  <ul>
                    {here.map((p) => {
                      const got = found.includes(p.id);
                      const lost = missed.includes(p.id);
                      return (
                        <li key={p.id} className={got ? "is-got" : lost ? "is-lost" : "is-ahead"}>
                          {got
                            ? <button type="button" onClick={() => onOpen(p)}>✦ {p.title}</button>
                            : <span>{lost ? "◌ A glow you passed" : "◌ Still ahead"}</span>}
                        </li>
                      );
                    })}
                  </ul>
                )}
            </section>
          );
        })}
        <button type="button" className="pk-btn gr-map-close" onClick={onClose} autoFocus>Back to the ride</button>
      </div>
    </motion.div>
  );
}

// ---------- the game ----------
export default function GutRun({ onFinish }) {
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const [world] = useWorld();
  const worldRef = useRef(world);
  worldRef.current = world;
  const sectionRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const progRef = useRef(null);
  const imgRef = useRef(null);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const doneRef = useRef(false);
  const st = useRef(null);
  if (!st.current) {
    st.current = {
      W: 0, H: 0, dpr: 1, px: null, py: 0, vx: 0, tx: null, cam: 0, t: 0, wob: 0, boost: false,
      keys: { l: false, r: false, d: false }, found: new Set(), foundOrder: [], missed: new Set(),
      paused: false, ended: false, lastBump: -1, zone: -1, trail: [], offscreen: false,
    };
  }
  const [card, setCard] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [found, setFound] = useState([]);
  const [missed, setMissed] = useState([]);
  const [banner, setBanner] = useState(null);
  const [ended, setEnded] = useState(false);
  const [step, setStep] = useState(0);
  const [sizeTick, setSizeTick] = useState(0);
  const [imgTick, setImgTick] = useState(0);

  const endRun = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const s = st.current;
    const ids = s.foundOrder;
    const pick = ids.length <= 3 ? ids : [ids[0], ids[Math.floor(ids.length / 2)], ids[ids.length - 1]];
    const learned = pick.map((id) => STOPS.find((x) => x.id === id).short);
    finishRef.current?.({ score: ids.length, shiny: ids.length === N, learned });
  };

  const collect = (p, x, sy) => {
    const s = st.current;
    if (s.found.has(p.id)) return;
    s.found.add(p.id);
    s.foundOrder.push(p.id);
    s.paused = true;
    setFound((f) => [...f, p.id]);
    setCard(p);
    sfx.good();
    if (x != null && canvasRef.current) {
      const rc = canvasRef.current.getBoundingClientRect();
      burst(rc.left + x, rc.top + sy, { n: 26, colors: ["#e9c84d", "#e3a33b", "#fff3c4", "#dc7a2e"] });
      pop(rc.left + x, rc.top + sy - 26, "+1 fact", "#e9c84d");
    }
  };

  const closeCard = () => {
    setCard(null);
    sfx.whoosh();
    sectionRef.current?.focus({ preventScroll: true });
  };

  const paint = () => {
    const c = canvasRef.current;
    const s = st.current;
    if (!c || !s.W) return;
    const g = c.getContext("2d");
    g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    render(g, { ...s, img: imgRef.current, reduced: reducedRef.current, world: worldRef.current });
  };

  // pause whenever an overlay is up
  useEffect(() => { st.current.paused = !!card || mapOpen || ended; }, [card, mapOpen, ended]);

  // size (DPR-aware)
  useEffect(() => {
    const c = canvasRef.current;
    const wrap = wrapRef.current;
    const s = st.current;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      s.W = r.width; s.H = r.height; s.dpr = dpr;
      c.width = Math.max(1, Math.round(r.width * dpr));
      c.height = Math.max(1, Math.round(r.height * dpr));
      setSizeTick((x) => x + 1);
    };
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([e]) => { s.offscreen = !e.isIntersecting; }) : null;
    io?.observe(wrap);
    return () => { ro?.disconnect(); io?.disconnect(); };
  }, []);

  // the hero sprite
  useEffect(() => {
    const img = new Image();
    img.onload = () => setImgTick((x) => x + 1);
    img.src = "/story/char-dal.webp";
    imgRef.current = img;
  }, []);

  // banner auto-hide
  useEffect(() => {
    if (banner == null) return undefined;
    const id = setTimeout(() => setBanner(null), 2800);
    return () => clearTimeout(id);
  }, [banner]);

  // the ride (full motion): one rAF loop, stopped while the tab is hidden
  useEffect(() => {
    if (reduced) return undefined;
    const s = st.current;
    const update = (dt) => {
      const { W, H } = s;
      if (s.px == null) s.px = geom(s.py, W).cx;
      for (const c of s.trail) c.life -= dt * 1.8;
      s.trail = s.trail.filter((c) => c.life > 0);
      if (!s.paused) {
        const boosting = s.boost || s.keys.d;
        s.py = Math.min(END, s.py + (boosting ? 300 : 95) * dt);
        if (s.tx != null) {
          const nx = s.px + (s.tx - s.px) * Math.min(1, dt * 9);
          s.vx = dt ? (nx - s.px) / dt : 0;
          s.px = nx;
        } else {
          const dir = (s.keys.r ? 1 : 0) - (s.keys.l ? 1 : 0);
          s.vx = clamp((s.vx + dir * 1700 * dt) * Math.pow(0.03, dt), -420, 420);
          s.px += s.vx * dt;
        }
        const ge = geom(s.py, W);
        const lim = Math.max(8, ge.hw - 24);
        const rel = s.px - ge.cx;
        if (Math.abs(rel) > lim) {
          const sg = Math.sign(rel);
          s.px = ge.cx + sg * (lim - 6);
          s.vx = -sg * 180;
          s.wob = 1;
          if (s.t - s.lastBump > 0.35) {
            s.lastBump = s.t;
            sfx.tap();
            const rc = canvasRef.current.getBoundingClientRect();
            burst(rc.left + ge.cx + sg * ge.hw, rc.top + s.py - s.cam, { n: 8, spread: 0.45, colors: ["#ffd0c4", "#f08a80", "#fff3e8"] });
          }
        }
        if (Math.random() < 0.6) s.trail.push({ x: s.px + (Math.random() - 0.5) * 12, y: s.py - 16, life: 1, r: 3 + Math.random() * 4 });
        for (const p of STOP_POS) {
          if (s.found.has(p.id) || s.missed.has(p.id)) continue;
          const dy = s.py - p.y;
          if (Math.abs(dy) < 30) {
            const og = geom(p.y, W);
            const ox = og.cx + p.side * og.hw;
            if (Math.abs(s.px - ox) < 36) { collect(p, ox, p.y - s.cam); break; }
          } else if (dy > 60) {
            s.missed.add(p.id);
            setMissed((m) => [...m, p.id]);
          }
        }
        const zi = zoneIndex(s.py);
        if (zi !== s.zone) { if (s.zone >= 0) sfx.whoosh(); s.zone = zi; setBanner(zi); }
        if (s.py >= END - 30 && !s.ended) { s.ended = true; s.paused = true; setEnded(true); endRun(); }
      }
      s.wob *= Math.pow(0.04, dt);
      s.cam = s.py - H * ANCHOR;
      if (progRef.current) progRef.current.style.transform = `scaleY(${s.py / END})`;
    };
    let raf = 0;
    let last = 0;
    const frame = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (s.W > 0 && !s.offscreen) {
        s.t += dt;
        update(dt);
        paint();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", vis);
    if (!document.hidden) start();
    return () => { stop(); document.removeEventListener("visibilitychange", vis); };
    // collect/endRun/paint only touch refs and stable setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // the walk (reduced motion): no loop; redraw when something changes
  useEffect(() => {
    if (!reduced) return;
    const s = st.current;
    if (!s.W) return;
    const p = STOP_POS[step];
    if (p) {
      const ge = geom(p.y, s.W);
      s.py = p.y - 70;
      s.px = ge.cx + p.side * ge.hw * 0.25;
    } else {
      s.py = END - 30;
      s.px = geom(s.py, s.W).cx;
    }
    s.vx = 0; s.wob = 0; s.trail = []; s.t = 0;
    s.cam = s.py - s.H * ANCHOR;
    const zi = zoneIndex(s.py);
    if (zi !== s.zone) { s.zone = zi; setBanner(zi); }
    if (progRef.current) progRef.current.style.transform = `scaleY(${s.py / END})`;
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, step, found, missed, sizeTick, imgTick, world]);

  const here = reduced ? STOP_POS[step] : null;
  const openHere = () => {
    if (!here || ended) return;
    if (st.current.found.has(here.id)) { setCard(here); return; }
    const s = st.current;
    const ge = geom(here.y, s.W);
    collect(here, ge.cx + here.side * ge.hw, here.y - s.cam);
  };
  const nextStep = () => {
    if (ended) return;
    const s = st.current;
    if (here && !s.found.has(here.id) && !s.missed.has(here.id)) {
      s.missed.add(here.id);
      setMissed((m) => [...m, here.id]);
    }
    const nx = step + 1;
    setStep(nx);
    sfx.tap();
    if (nx >= N) { s.ended = true; setEnded(true); endRun(); }
  };

  // keyboard
  useEffect(() => {
    const s = st.current;
    const inView = () => {
      const el = sectionRef.current;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > 60 && r.top < window.innerHeight - 60;
    };
    const isField = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    const isControl = (e) => /^(BUTTON|A)$/.test(e.target.tagName);
    const down = (e) => {
      if (isField(e) || !inView()) return;
      const k = e.key;
      if (k === "Escape") {
        if (mapOpen) setMapOpen(false);
        else if (card) closeCard();
        return;
      }
      if (mapOpen) return;
      if (card) {
        if (k === "Enter" && !isControl(e)) { e.preventDefault(); closeCard(); }
        return;
      }
      if (k === "m" || k === "M") { setMapOpen(true); return; }
      if (ended) return;
      if (reduced) {
        if (k === "Enter" && !isControl(e)) { e.preventDefault(); openHere(); }
        else if (k === "ArrowDown" || k === "ArrowRight") { e.preventDefault(); nextStep(); }
        return;
      }
      if (k === "ArrowLeft") { s.keys.l = true; s.tx = null; e.preventDefault(); }
      else if (k === "ArrowRight") { s.keys.r = true; s.tx = null; e.preventDefault(); }
      else if (k === "ArrowDown") { s.keys.d = true; e.preventDefault(); }
    };
    const up = (e) => {
      if (e.key === "ArrowLeft") s.keys.l = false;
      else if (e.key === "ArrowRight") s.keys.r = false;
      else if (e.key === "ArrowDown") s.keys.d = false;
    };
    const blur = () => { s.keys.l = s.keys.r = s.keys.d = false; s.boost = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, card, mapOpen, ended, step]);

  // pointer: the bite follows your finger's x while you hold
  const ptrX = (e) => e.clientX - canvasRef.current.getBoundingClientRect().left;
  const onDown = (e) => {
    if (reduced) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    st.current.tx = ptrX(e);
  };
  const onMove = (e) => { if (!reduced && st.current.tx != null) st.current.tx = ptrX(e); };
  const onUp = () => { st.current.tx = null; };
  const dive = (on) => () => { st.current.boost = on; };

  const zoneNow = banner != null ? ZONES[banner] : null;
  const usedArticles = [...new Set(STOPS.map((s) => s.articleSlug))];

  return (
    <section ref={sectionRef} tabIndex={-1} className="pk-game pk-g-gut-run" aria-label="The Long Way Down: steer a bite of dal-chawal through the gut">
      <div ref={wrapRef} className={`gr-wrap${reduced ? " is-walk" : ""}`}>
        <canvas ref={canvasRef} className="gr-canvas" role="img"
          aria-label="A bite of dal-chawal travelling down a glowing pink tunnel: the digestive tract, with glowing fact orbs along the way."
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />

        <div className="gr-hud">
          <span className="gr-count">
            <motion.b key={found.length} initial={reduced ? false : { scale: 1.8 }} animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 12 }}>{found.length}</motion.b>
            <span> / {N} glows</span>
          </span>
          <button type="button" className="gr-mapbtn" onClick={() => setMapOpen(true)} aria-label="Open the map (M)">🗺 Map</button>
        </div>
        <div className="gr-prog" aria-hidden="true"><i ref={progRef} /></div>

        <AnimatePresence>
          {zoneNow && !card && !mapOpen && (
            <motion.div key={zoneNow.id} className="gr-banner" aria-hidden="true"
              initial={{ opacity: 0, y: -16, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}>
              <b>{zoneNow.name}</b>
              <span>{zoneNow.sub}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="gr-sr" aria-live="polite">{zoneNow ? `Entering ${zoneNow.name}.` : ""}</p>

        {!reduced && !ended && (
          <>
            <p className="gr-hint" aria-hidden="true">Drag, or ← →, to steer · touch the glows · ↓ or hold to dive</p>
            <button type="button" className="gr-dive" aria-label="Hold to dive faster (or hold the down arrow)"
              onPointerDown={dive(true)} onPointerUp={dive(false)} onPointerLeave={dive(false)} onPointerCancel={dive(false)}
              onContextMenu={(e) => e.preventDefault()}>⏬<span>Hold to dive</span></button>
          </>
        )}
        {reduced && !ended && (
          <div className="gr-walk">
            <button type="button" className="pk-btn" onClick={openHere} disabled={!here || !!card}>
              {here && found.includes(here.id) ? "Reread this glow" : "Open the glow ↵"}
            </button>
            <button type="button" className="pk-btn is-ghost" onClick={nextStep} disabled={!!card}>
              {step >= N - 1 ? "To the exit ↓" : "Next stop ↓"}
            </button>
          </div>
        )}

        <AnimatePresence>
          {card && (
            <motion.div key={card.id} className="gr-card" role="dialog" aria-labelledby="gr-card-t"
              initial={{ opacity: 0, y: 50, scale: 0.86, rotateX: 18 }} animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: 24, scale: 0.95 }} transition={{ type: "spring", stiffness: 240, damping: 18 }}>
              <span className="gr-card-k">{ZONE_NAME[card.zone]} · glow {card.n} of {N}</span>
              <h3 id="gr-card-t">{card.title}</h3>
              <p className="gr-card-short">{card.short}</p>
              <blockquote className="gr-card-claim">{card.fact}</blockquote>
              <p className="gr-card-src">Source: <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer">{card.sourceLabel}</a></p>
              <p className="gr-card-art">From the article <Link to={`/articles/${card.articleSlug}`}>{BY_SLUG[card.articleSlug]?.title ?? card.articleSlug}</Link></p>
              <button type="button" className="pk-btn" onClick={closeCard} autoFocus>Keep going ↵</button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mapOpen && (
            <MapView found={found} missed={missed} py={st.current.py}
              onClose={() => { setMapOpen(false); sectionRef.current?.focus({ preventScroll: true }); }}
              onOpen={(p) => { setMapOpen(false); setCard(p); }} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {ended && !mapOpen && !card && (
            <motion.div className="gr-end" role="status" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 16 }}>
              <p className="gr-end-line">…and the rest feeds your gut microbes.</p>
              <p className="gr-end-score">{found.length} of {N} glows found{found.length === N ? ". Every single one." : "."}</p>
              <button type="button" className="pk-btn" onClick={() => setMapOpen(true)}>See the map</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="gr-source">
        Every glow is a fact copied from a Relish article, with its source on the card:{" "}
        {usedArticles.map((slug, i) => (
          <span key={slug}>{i > 0 && " · "}<Link to={`/articles/${slug}`}>{BY_SLUG[slug]?.title ?? slug}</Link></span>
        ))}
        . The oesophagus has no glow because the articles have no sourced fact for it.
      </p>
    </section>
  );
}
