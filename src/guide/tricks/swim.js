// Swim: the sprite dives into a paragraph and swims through it like a pool. The letters near its body are pushed
// aside and swirl in its wake (water.js), then drift back to exactly where they were printed. The real text never
// moves: the swimmers' letters are copies (clones.js) over hidden printed ones, dropped once all are home and still.
// Body-agnostic: uses only the adapter (body2d.js today). Not a behaviour; world/tricks.js offers it as "swim".
import { sfx } from "./sfx.js";
import { makePool, swimPath } from "./water.js";
import { OFF, careful, keepOut, clearOf } from "./safe.js";
import { mix, clamp, io } from "./kit.js";

const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Paragraphs to swim through: 3+ whole lines on screen, plain body text, nothing careful near. Best first. */
export function swimSpots(map, outs = keepOut()) {
  const v = map.view, byEl = new Map();
  for (const q of map.lines) {
    const p = q.el.closest("p, li, blockquote");
    if (!p || p.closest(OFF) || careful(p) || p.querySelector("[data-gd-key]")) continue;
    if (q.top < v.top + 24 || q.bottom > v.bottom - 48) continue;
    (byEl.get(p) || byEl.set(p, []).get(p)).push(q);
  }
  const out = [];
  for (const [el, qs] of byEl) {
    // one entry per visual line (a line made of several text nodes has several rects)
    const rows = [];
    for (const q of qs.sort((a, b) => a.top - b.top)) {
      const r = rows.find((x) => Math.abs(x.top - q.top) < 3);
      if (r) { r.left = Math.min(r.left, q.left); r.right = Math.max(r.right, q.right); } else rows.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
    }
    if (rows.length < 3) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 14) continue;
    const mid = Math.floor(rows.length / 2), band = rows.slice(mid - 1, mid + 2);
    const box = el.getBoundingClientRect();
    const left = box.left + scrollX, right = box.right + scrollX;
    const rect = { left, right, top: band[0].top - 6, bottom: band[2].bottom + 6 };
    if (!clearOf(rect, outs)) continue;
    out.push({ el, rows: band, left, right, rect, y: (band[1].top + band[1].bottom) / 2, lh: band[1].bottom - band[1].top, score: Math.random() + (right - left) / 400 });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** every printed character in the band, as map-like entries { node, i, el, ch } */
export function bandChars(spot) {
  const out = [], rg = document.createRange();
  const walk = document.createTreeWalker(spot.el, NodeFilter.SHOW_TEXT);
  const top = spot.rows[0].top - 2 - scrollY, bottom = spot.rows[2].bottom + 2 - scrollY;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest("a, button, gl-t, .gl-term, sup")) continue;
    const t = n.nodeValue;
    for (let i = 0; i < t.length; i++) {
      if (!/\S/.test(t[i])) continue;
      rg.setStart(n, i); rg.setEnd(n, i + 1);
      const r = rg.getBoundingClientRect();
      const cy = (r.top + r.bottom) / 2;
      if (r.width > 0.5 && cy > top && cy < bottom) out.push({ node: n, i, el, ch: t[i] });
    }
  }
  return out;
}

/**
 * The act. k: the kit (body, layer, act); spot from swimSpots; home: { x, y, w, h } where the real sprite stands
 * (centre, document px) or null; full: its normal { w, h }.
 */
export async function swim(k, spot, home, full, { dir = Math.random() < 0.7 ? 1 : -1 } = {}) {
  const { body, layer } = k, tall = body.tall, r = tall * 0.42;
  const letters = bandChars(spot).map((c) => layer.clone(c));
  const pool = makePool(letters.map((L) => ({ cx: L.cx, cy: L.cy, w: L.w })));
  const path = swimPath({ left: spot.left - r * 1.2, right: spot.right + r * 1.2, y: spot.y, amp: spot.lh * 0.85, dir });
  const big = full.h / tall;
  const start = path(0), end = path(1);
  const bubbles = [];
  k.paint((g, t) => {
    g.save(); g.strokeStyle = t.dark; g.lineWidth = 1.2;
    for (const b of bubbles) { g.globalAlpha = b.a; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); }
    g.restore();
  });
  const tickBubbles = (dt, at) => {
    for (const b of bubbles) { b.y -= 22 * dt; b.x += Math.sin(b.y * 0.2) * 0.3; b.a -= dt * 0.9; }
    while (bubbles.length && bubbles[0].a <= 0) bubbles.shift();
    if (at && Math.random() < dt * 1.2) sfx("bubble");
    if (at && Math.random() < dt * 9) bubbles.push({ x: at.x + (Math.random() - 0.5) * r, y: at.y - r * 0.6, r: 1.5 + Math.random() * 2.2, a: 0.8 });
  };
  const show = (L, q) => { L.x = q.x; L.y = q.y; L.rot = q.r; };
  const from = home || { x: start.x - dir * 80, y: start.y - 60, w: full.w, h: full.h };
  // swimming pose: the head leads along the path; legs kick behind, arms stroke in front
  const pose = (c, heading, t, sc = 1) => {
    const rot = heading + Math.PI / 2 + 0.08 * Math.sin(t * 22);
    body.set({ c, rot, sx: sc, sy: sc, face: Math.sin(t * 3) > 0.7 ? "blink" : "cheer", flip: dir < 0 });
    const hx = Math.cos(heading), hy = Math.sin(heading), nx = -hy, ny = hx;
    const kick = Math.sin(t * 26) * tall * 0.12, stroke = Math.cos(t * 9);
    body.legs(
      { x: c.x - hx * tall * 0.78 + nx * (tall * 0.14 + kick), y: c.y - hy * tall * 0.78 + ny * (tall * 0.14 + kick) },
      { x: c.x - hx * tall * 0.78 - nx * (tall * 0.14 - kick), y: c.y - hy * tall * 0.78 - ny * (tall * 0.14 - kick) },
    );
    body.reach(
      { x: c.x + hx * tall * (0.45 + 0.2 * stroke) + nx * tall * 0.34, y: c.y + hy * tall * (0.45 + 0.2 * stroke) + ny * tall * 0.34 },
      { x: c.x + hx * tall * (0.45 - 0.2 * stroke) - nx * tall * 0.34, y: c.y + hy * tall * (0.45 - 0.2 * stroke) - ny * tall * 0.34 },
    );
  };

  // 1. a dive: from where it stands, an arc down into the side of the paragraph, shrinking to swimming size
  let last = 0;
  await k.act(620, (u) => {
    const e = io(u), sc = mix(big, 1, e);
    const c = { x: mix(from.x, start.x, u), y: mix(from.y, start.y, e) - Math.sin(Math.PI * u) * 46 };
    pose(c, start.heading, u * 0.6, sc);
    body.set({ rot: mix(0, norm(start.heading + Math.PI / 2), e) });
    body.reach(null, null); body.legs(undefined);
  });
  letters.forEach((L) => L.lift());
  sfx("splash");
  // 2. the swim
  const width = spot.right - spot.left, ms = clamp(width * 7.5, 2400, 3800);
  last = 0;
  await k.act(ms, (u) => {
    const now = u * ms / 1000, dt = Math.min(0.05, now - last); last = now;
    const p = path(u);
    pose({ x: p.x, y: p.y }, p.heading, now);
    pool.step(dt, [{ x: p.x, y: p.y, r, vx: p.vx / (ms / 1000), vy: p.vy / (ms / 1000) }]);
    pool.floats.forEach((q, i) => show(letters[i], q));
    tickBubbles(dt, p);
  });
  // 3. out of the water and home in one leap, while the letters keep drifting back
  const to = home || { x: end.x + dir * 60, y: end.y - 70 };
  last = 0;
  await k.act(560, (u) => {
    const now = u * 0.56, dt = Math.min(0.05, now - last); last = now;
    const e = io(u), sc = mix(1, big, e);
    const c = { x: mix(end.x, to.x, u), y: mix(end.y, to.y, e) - Math.sin(Math.PI * u) * 50 };
    body.set({ c, rot: norm(end.heading + Math.PI / 2) * (1 - e), sx: sc, sy: sc, face: "cheer", flip: false, alpha: home ? 1 : 1 - Math.max(0, u - 0.7) / 0.3 });
    body.reach(null, null); body.legs(undefined);
    pool.step(dt, []);
    pool.floats.forEach((q, i) => show(letters[i], q));
    tickBubbles(dt, null);
  });
  // 4. wait (up to 3 s) until every letter is home and still, then the printed text shows again
  for (let n = 0; n < 15 && !pool.settled(); n++) {
    last = 0;
    await k.act(200, (u) => {
      const now = u * 0.2, dt = Math.min(0.05, now - last); last = now;
      pool.step(dt, []); pool.floats.forEach((q, i) => show(letters[i], q)); tickBubbles(dt, null);
      body.set({ face: u > 0.5 ? "idle" : "blink" });
    });
  }
  const settled = pool.settled();
  letters.forEach((L) => L.drop());
  k.paint(null);
  return { letters: letters.length, settled, spread: pool.spread() };
}
