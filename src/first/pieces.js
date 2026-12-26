// The fruit pieces of the first visit, on ONE canvas from the first frame to the landing:
//   fly in as "Eat like you mean it" -> swirl and re-spell "Know why" -> travel up and close into a ring, which is the
//   picture of the question screen -> turn a little at each new question -> scatter as the reader lands on a page.
// There is no second layer and no cut: the question's picture is the last frame of the opening.
// A pose is { x, y, w, h, rot, alpha } per piece. The scripted part is a pure function of time (so ?at=ms holds a frame
// for tests); everything after it is a tween from "wherever the pieces are now" to the next picture.
import data from "./pieces.json";

// "Know why" as strokes on a 100-high grid: [x1, y1, x2, y2]
const STROKES = [
  // K n o w
  [0, 0, 0, 100], [46, 0, 0, 56], [16, 42, 48, 100],
  [66, 45, 66, 100], [66, 58, 86, 45], [86, 45, 98, 58], [98, 58, 98, 100],
  [118, 60, 132, 45], [132, 45, 146, 60], [146, 60, 146, 85], [146, 85, 132, 100], [132, 100, 118, 85], [118, 85, 118, 60],
  [166, 45, 178, 100], [178, 100, 190, 62], [190, 62, 202, 100], [202, 100, 214, 45],
  // w h y (second line)
  [30, 135, 42, 190], [42, 190, 54, 152], [54, 152, 66, 190], [66, 190, 78, 135],
  [100, 95, 100, 190], [100, 148, 120, 135], [120, 135, 132, 148], [132, 148, 132, 190],
  [152, 135, 170, 188], [190, 135, 158, 225],
];
const BOX = { w: 214, h: 225 };
// milliseconds: title is spelled by 1.4 s; the swirl runs 2.7 to 4.1 s; "Know why" holds; the ring closes 4.9 to 6.0 s
export const TIME = { swirl: 2700, know: 4100, settle: 4900, ask: 5750, close: 1100, quick: 520, turn: 620, leave: 480 };

/** n points spread evenly along all strokes, each with the stroke's angle. */
function targets(n) {
  const len = STROKES.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  const total = len.reduce((s, l) => s + l, 0);
  const out = [];
  for (let i = 0, k = 0, before = 0; i < n; i++) {
    const at = ((i + 0.5) * total) / n;
    while (at > before + len[k]) before += len[k++];
    const [a, b, c, d] = STROKES[k], t = (at - before) / len[k];
    out.push({ x: a + (c - a) * t, y: b + (d - b) * t, a: Math.atan2(d - b, c - a) });
  }
  return { out, spacing: total / n };
}
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (a, b, t) => a + (b - a) * t;
const P = data.pieces, N = P.length * 3, T = targets(N);
const isLong = (w, h) => Math.max(w, h) / Math.min(w, h) > 1.7;

/** The scripted opening: where piece j is at time t (ms) on a W x H canvas. */
function scripted(j, t, W, H) {
  const i = j % P.length, copy = Math.floor(j / P.length);
  const [, , , , cx, cy, w, h] = P[i];
  const s1 = Math.min((W * 0.96) / data.w, (H * 0.62) / data.h);          // the title
  const s2 = Math.min((W * 0.8) / BOX.w, (H * 0.5) / BOX.h);              // "Know why"
  const home = { x: W / 2 + (cx - data.w / 2) * s1, y: H / 2 + (cy - data.h / 2) * s1 };
  const seed = (i * 137.508 * Math.PI) / 180, far = Math.max(W, H) * 0.7;
  const from = { x: W / 2 + Math.cos(seed) * far, y: H / 2 + Math.sin(seed) * far };
  const a = ease((t - 150 - (i % 12) * 35) / 900);
  let x = mix(from.x, home.x, a), y = mix(from.y, home.y, a), rot = (1 - a) * seed, wd = w * s1, ht = h * s1;
  const sw = ease((t - TIME.swirl) / (TIME.know - TIME.swirl));           // swirl out and round
  if (copy && !sw) return { x, y, w: wd, h: ht, rot, alpha: 0 };
  if (sw > 0) {
    const q = T.out[(j * 67) % T.out.length];                             // 67 shares no factor with the count: sizes mix
    const to = { x: W / 2 + (q.x - BOX.w / 2) * s2, y: H / 2 + (q.y - BOX.h / 2) * s2 };
    const long = isLong(w, h), size = T.spacing * s2 * (long ? 2.1 : 1.35), k = size / Math.max(w, h);
    const turn = Math.sin(sw * Math.PI), ang = turn * (2.4 + (i % 5) * 0.25) + copy * turn * 2.1, ox = home.x - W / 2, oy = home.y - H / 2;
    const spun = { x: W / 2 + (ox * Math.cos(ang) - oy * Math.sin(ang)) * (1 + turn * 0.25), y: H / 2 + (ox * Math.sin(ang) + oy * Math.cos(ang)) * (1 + turn * 0.25) };
    x = mix(spun.x, to.x, sw); y = mix(spun.y, to.y, sw);
    wd = mix(wd, w * k, sw); ht = mix(ht, h * k, sw);
    rot = sw * (long ? (h > w ? q.a - Math.PI / 2 : q.a) : 0);            // long pieces lie along the stroke
  }
  return { x, y, w: wd, h: ht, rot, alpha: copy ? sw : 1 };
}

/** The question's picture: the pieces as a ring (a plate's rim) inside `slot`, turned by `turn` radians. */
function ring(j, slot, turn) {
  const i = j % P.length, copy = Math.floor(j / P.length);
  const [, , , , , , w, h] = P[i];
  const R = Math.min(slot.w, slot.h) / 2 - 12, ang = turn - Math.PI / 2 + (2 * Math.PI * ((i * 19) % P.length)) / P.length;   // 19: neighbours differ in colour
  const long = isLong(w, h), size = R * (long ? 0.56 : 0.4), k = size / Math.max(w, h);
  return { x: slot.x + slot.w / 2 + Math.cos(ang) * R, y: slot.y + slot.h / 2 + Math.sin(ang) * R, w: w * k, h: h * k,
    rot: long ? (h > w ? ang : ang + Math.PI / 2) : ang * 0.15, alpha: copy ? 0 : 1 };
}
/** Off the edges, in the direction each piece is already heading from the middle. */
function gone(j, W, H) {
  const i = j % P.length, seed = (i * 137.508 * Math.PI) / 180, far = Math.max(W, H) * 0.75;
  return { x: W / 2 + Math.cos(seed) * far, y: H / 2 + Math.sin(seed) * far, w: 30, h: 30, rot: seed, alpha: 0 };
}
const blend = (a, b, p) => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p), rot: mix(a.rot, b.rot, p), alpha: mix(a.alpha, b.alpha, p) });

/**
 * Drive the canvas. slot(): the picture's box in viewport px (the element the ring is drawn in).
 * opts: { opening: play the scripted opening, hold: ms to freeze at (tests), onAsk: called once when the question may appear }.
 * Returns { skip, turnTo(n), leave(), redraw(), destroy() }.
 */
export function stage(canvas, slot, { opening, hold = 0, onAsk }) {
  const g = canvas.getContext("2d"), atlas = new Image();
  let W = 0, H = 0, raf = 0, dead = false, ready = false, t0 = 0, asked = false;
  let mode = opening ? "script" : "rest", turn = 0, from = null, toKind = "ring", began = 0, dur = 0, now = [];
  const box = () => { const c = canvas.getBoundingClientRect(), s = slot(); return s ? { x: s.left - c.left, y: s.top - c.top, w: s.width, h: s.height } : { x: W / 2 - 70, y: 40, w: 140, h: 140 }; };
  const size = () => {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
  };
  const askOnce = () => { if (!asked) { asked = true; onAsk?.(); } };
  const tween = (kind, ms) => { from = now.length ? now.slice() : null; toKind = kind; began = performance.now(); dur = ms; mode = "tween"; loop(); };
  const poseAt = (t) => {
    const b = box();
    if (mode === "script") return Array.from({ length: N }, (_, j) => scripted(j, t, W, H));
    const target = (j) => (toKind === "gone" ? gone(j, W, H) : ring(j, b, turn));
    if (mode === "tween" && from) { const p = ease((performance.now() - began) / dur); return from.map((a, j) => blend(a, target(j), p)); }
    return Array.from({ length: N }, (_, j) => target(j));
  };
  const paint = (t) => {
    now = poseAt(t);
    g.clearRect(0, 0, W, H);
    for (let j = 0; j < N; j++) {
      const q = now[j]; if (q.alpha < 0.01) continue;
      const [ax, ay, aw, ah] = P[j % P.length];
      g.globalAlpha = q.alpha; g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.drawImage(atlas, ax, ay, aw, ah, -q.w / 2, -q.h / 2, q.w, q.h); g.restore();
    }
    g.globalAlpha = 1;
  };
  const frame = (ts) => {
    raf = 0; if (dead || !ready) return;
    if (mode === "script") {
      if (!t0) t0 = ts;
      const t = hold || ts - t0;
      paint(t);
      if (!hold && t >= TIME.settle) { tween("ring", TIME.close); setTimeout(askOnce, TIME.ask - TIME.settle); return; }
      if (hold && hold >= TIME.ask) askOnce();
    } else {
      paint(0);
      if (mode === "tween" && performance.now() - began >= dur) { mode = "rest"; paint(0); return; }
      if (mode === "rest") return;
    }
    loop();
  };
  function loop() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
  const redraw = () => { if (dead) return; size(); if (ready && !raf) paint(0); };

  size();
  window.addEventListener("resize", redraw);
  atlas.onload = () => { if (dead) return; ready = true; loop(); };
  atlas.onerror = () => askOnce();                                    // no picture: the question still appears
  atlas.src = "/story/fruit-pieces.webp";
  if (!opening) askOnce();
  const give = setTimeout(() => { if (!ready) { mode = "rest"; askOnce(); } }, 2500);   // slow network: do not hold the reader

  return {
    /** End the opening now: the pieces go straight from where they are to the ring. */
    skip() { if (mode === "script") { tween("ring", TIME.quick); askOnce(); } },
    /** A new question: the ring turns a sixth of a circle per step (no motion when `still`). */
    turnTo(n, still) { const next = (n * Math.PI) / 3; if (next === turn) { redraw(); return; } turn = next; if (mode === "script") return; if (still || !ready) { mode = "rest"; redraw(); } else tween("ring", TIME.turn); },
    /** Landing: the pieces leave the way they came. */
    leave(still) { if (still || !ready) return; tween("gone", TIME.leave); },
    redraw,
    destroy() { dead = true; cancelAnimationFrame(raf); clearTimeout(give); window.removeEventListener("resize", redraw); },
  };
}
