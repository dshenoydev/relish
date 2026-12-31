// Shared moves for the letter tricks: where to stand, which letters to borrow, and the reach, tug, fly and
// home-again every trick uses. Works with any body that has the adapter shape (body2d.js now, body3d later).
// Not a behaviour.
import { free } from "../world/room.js";
import { fair, keepOut, clearOf, OFF } from "./safe.js";

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const io = (u) => u * u * (3 - 2 * u);
export const out = (u) => 1 - (1 - u) ** 3;
export const back = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
export const hump = (u) => Math.sin(Math.PI * clamp(u, 0, 1));
/** a damped spring from 1 towards 0: wobble(t seconds, frequency Hz, damping per second) */
export const wobble = (t, f = 3, d = 5) => Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t);

/**
 * Blank paper to perform on, near the screen. Floors: a line's baseline beside its last word, and the top edge of a
 * heading, picture or card. Above the floor there must be no words for the body's height and the trick's width
 * (things thrown higher are only passing). Returns [{ x (centre line), feet, rect, line, score }], best first.
 */
export function stages(map, tall, width, outs = keepOut()) {
  const v = map.view, found = [];
  const h = tall * 1.45;
  const mid = (v.top + v.bottom) / 2;
  const fits = (rect) => rect.left >= v.left + 4 && rect.right <= v.right - 4 && rect.top >= v.top + 12 && rect.bottom <= v.bottom - 36
    && free(map, rect) && clearOf(rect, outs);
  const add = (x, feet, line, bonus) => found.push({ x, feet, line, rect: { left: x - width / 2, right: x + width / 2, top: feet - h, bottom: feet - 1 }, score: bonus - Math.abs(feet - mid) * 0.15 + Math.random() * 20 });
  // beside the last (or first) word of a line, standing on its baseline
  for (const line of map.lines) {
    if (line.el.closest(OFF)) continue;
    const lh = line.bottom - line.top;
    if (lh < 12) continue;
    const feet = line.bottom - lh * 0.2;
    for (const side of [1, -1]) {
      const left = side > 0 ? line.right + 6 : line.left - 6 - width;
      const rect = { left, right: left + width, top: feet - h, bottom: feet + 2 };
      if (fits(rect)) add(left + width / 2, feet, line, lh * 3);
    }
  }
  // on the top edge of a heading, picture or card: slide along it to the first place with nothing above
  for (const b of map.blocks) {
    if (b.el.closest(OFF) || b.right - b.left < width + 8) continue;
    const feet = b.top;
    for (let left = Math.max(v.left + 4, b.left + 4); left + width <= Math.min(v.right - 4, b.right - 4); left += 14) {
      const rect = { left, right: left + width, top: feet - h, bottom: feet - 1 };
      if (fits(rect)) { add(left + width / 2, feet, { el: b.el, top: b.top, bottom: b.top + 1, left: b.left, right: b.right }, 40); break; }
    }
  }
  return found.sort((a, b) => b.score - a.score);
}

/** The sprite's own spot: where it stands now is already its place, so a trick there covers nothing new.
 *  from: its body centre (document px); full: its { w, h }. */
export function homeStage(from, full, width) {
  const feet = from.y + full.h / 2;
  return { x: from.x, feet, home: true, line: null, rect: { left: from.x - Math.max(width, full.w) / 2, right: from.x + Math.max(width, full.w) / 2, top: from.y - full.h / 2, bottom: feet }, score: 0 };
}

/** Standing on the tops of a line's letters (as the greeter's letter pull does). Only when the reader asked for a
 *  trick (the lab, the console): the words under it are covered while it plays. Never on careful text or controls. */
export function coverStages(map, tall, width, outs = keepOut()) {
  const v = map.view, h = tall * 1.45, found = [];
  const controls = [...document.querySelectorAll("main :is(button, summary, label, input, select, textarea, a[href])")].map((e) => e.getBoundingClientRect()).filter((r) => r.width)
    .map((r) => ({ left: r.left + scrollX, right: r.right + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY }));
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  // whole visual lines (a line broken by a link or a glossary word is several rects in the map)
  const rows = [];
  for (const q of map.lines) {
    if (q.el.closest(OFF)) continue;
    const r = rows.find((x) => Math.abs(x.top - q.top) < 3 && x.left < q.right + 12 && q.left < x.right + 12);
    if (r) { r.left = Math.min(r.left, q.left); r.right = Math.max(r.right, q.right); } else rows.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right, el: q.el });
  }
  for (const line of rows) {
    if (line.right - line.left < width) continue;
    const feet = line.top + 2;
    if (feet - h < v.top + 12 || feet > v.bottom - 36) continue;
    // along the line, from a random start, the first place clear of careful text and controls
    const lo = Math.max(v.left + 4, line.left) + width / 2, hi = Math.min(v.right - 4, line.right) - width / 2;
    const off = Math.random() * Math.max(1, hi - lo);
    for (let d = 0; d <= hi - lo; d += 20) {
      const x = lo + ((off + d) % Math.max(1, hi - lo + 1));
      const rect = { left: x - width / 2, right: x + width / 2, top: feet - h, bottom: feet };
      if (!clearOf(rect, outs) || controls.some((c) => hit(rect, c))) continue;
      found.push({ x, feet, line, rect, cover: true, score: -Math.abs(feet - (v.top + v.bottom) / 2) + Math.random() * 30 });
      break;
    }
  }
  return found.sort((a, b) => b.score - a.score);
}

/**
 * Letters for a trick, near a stage. want: a list, one entry per letter, each a string of the characters that will
 * do (e.g. ["o", "o"]). pair: the first two should come from one word, side by side if possible.
 * Returns map characters (see safe.js fair) or null.
 */
export function borrow(map, stage, want, { pair = false, reach = 300 } = {}) {
  const chars = [...new Set(want.join(""))].join("").replace(/[\\^\]-]/g, "\\$&");
  const pool = fair(map.chars(new RegExp(`[${chars}]`)))
    .filter((c) => c.rect.top > map.view.top + 8 && c.rect.bottom < map.view.bottom - 30)
    .map((c) => ({ c, d: Math.hypot((c.rect.left + c.rect.right) / 2 - stage.x, (c.rect.top + c.rect.bottom) / 2 - stage.feet) }))
    .filter((p) => p.d < reach && !(p.c.rect.right > stage.rect.left && p.c.rect.left < stage.rect.right && p.c.rect.bottom > stage.rect.top && p.c.rect.top < stage.rect.bottom))
    .sort((a, b) => a.d - b.d).map((p) => p.c);
  if (pair && want.length >= 2) {
    for (const a of pool) {
      if (!want[0].includes(a.ch)) continue;
      const b = pool.find((q) => q !== a && q.node === a.node && Math.abs(q.i - a.i) <= 2 && want[1].includes(q.ch));
      if (b) {
        const rest = pickEach(pool.filter((q) => q !== a && q !== b), want.slice(2));
        if (rest) return [a, b, ...rest];
      }
    }
  }
  return pickEach(pool, want);
}
function pickEach(pool, want) {
  const used = new Set(), out = [];
  for (const w of want) {
    const c = pool.find((q) => !used.has(q) && w.includes(q.ch));
    if (!c) return null;
    used.add(c); out.push(c);
  }
  return out;
}

/**
 * The moves. body: the adapter; layer: cloneLayer(); tween: the world's clock.
 */
export function makeKit({ body, layer, tween, stage, rand = Math.random }) {
  const tall = body.tall;
  const K = {
    body, layer, stage, tall, rand, tween,
    /** one stretch of time: fn(k) sets bodies and letters, then everything is drawn once */
    act(ms, fn = () => {}) { return tween(ms, (k) => { fn(k); body.render(); layer.applyAll(); }); },
    wait(ms) { return K.act(ms); },
    /** how much bigger a letter must be to read as a thing in the sprite's hand: its height to `share` of the body */
    big(L, share = 0.4) { return clamp((tall * share) / Math.max(8, L.h * 0.62), 1, 5); },
    /** a rubber arm stretches out, takes hold, tugs (the letter resists, then gives) and the letter flies to the hand */
    async pluck(L, side = "R", { s = K.big(L), keep = true } = {}) {
      const R = side === "R";
      const arm = () => ({ x: L.cx, y: L.cy });
      const rest = body.hand(side);
      await K.act(200, (k) => { const e = io(k), a = arm(); K.armTo(side, lerpP(rest, a, e)); body.set({ face: "speak" }); });
      L.lift();
      const sx = L.x, sy = L.y, away = Math.sign(L.cx - body.st.x) || 1;
      await K.act(300, (k) => {
        const pull = io(k) * (0.75 + 0.25 * Math.sin(k * 14));
        L.x = sx - away * pull * 4; L.y = sy - pull * 7; L.sy = 1 + pull * 0.45; L.sx = 1 - pull * 0.2;
        L.rot = Math.sin(k * 40) * 0.1 * k;
        body.set({ rot: -away * 0.06 * pull });
      });
      // it gives: the letter springs to the hand, the arm snaps back
      const from = { x: L.cx, y: L.cy }, s0 = L.sy;
      await K.act(260, (k) => {
        const e = out(k), h = { x: mix(from.x, rest.x, e), y: mix(from.y, rest.y, e) - hump(k) * 18 };
        L.at(h.x, h.y); L.sx = mix(0.8, s, e); L.sy = mix(s0, s, e); L.rot = mix(L.rot, 0, e);
        K.armTo(side, { x: h.x, y: h.y }); body.set({ rot: mix(body.st.rot, 0, e), face: "cheer" });
      });
      L.held = side;
      if (keep) K.holding[side] = L; else K.holding[side] = null;
      K.grip();
      return L;
    },
    /** which letter each hand holds; grip() points the arms at them (a free arm rests) */
    holding: { L: null, R: null },
    grip() {
      const f = (L) => (L ? () => ({ x: L.cx, y: L.cy + L.h * L.sy * 0.25 }) : null);
      body.reach(f(K.holding.L), f(K.holding.R));
    },
    armTo(side, p) {
      const f = (L) => (L ? () => ({ x: L.cx, y: L.cy + L.h * L.sy * 0.25 }) : null);
      body.reach(side === "L" ? p : f(K.holding.L), side === "R" ? p : f(K.holding.R));
    },
    letGo(side) { K.holding[side] = null; K.grip(); },
    /** fly a letter to a point (or a function giving one) */
    fly(L, to, ms, { arc = 0, s, rot, ease = io, spin = 0 } = {}) {
      const f = { x: L.cx, y: L.cy, s: L.sx, r: L.rot };
      return K.act(ms, (k) => {
        const e = ease(k), t = typeof to === "function" ? to() : to;
        L.at(mix(f.x, t.x, e), mix(f.y, t.y, e) - hump(k) * arc);
        if (s !== undefined) L.sx = L.sy = mix(f.s, s, e);
        L.rot = mix(f.r, rot ?? f.r, e) + spin * Math.PI * 2 * e;
      });
    },
    /** back where it was printed, with a little bounce; then the printed letter shows again */
    home(L) { return K.homeAll([L]); },
    /** every borrowed letter home, one after another in quick order, in ONE stretch of time (the world's clock runs
     *  one tween at a time: never run two acts at once) */
    async homeAll(list = layer.letters.filter((L) => !L.ghost && L.o > 0)) {
      K.holding.L = K.holding.R = null;
      body.reach(null, null);
      const ghosts = layer.letters.filter((L) => L.ghost && L.o > 0);
      if (ghosts.length) await K.act(160, (k) => ghosts.forEach((g) => { g.o = 1 - k; }));
      if (!list.length) return;
      const T = 320, B = 200, gap = 90, total = T + B + gap * (list.length - 1);
      const from = list.map((L) => ({ x: L.cx, y: L.cy, sx: L.sx, sy: L.sy, r: L.rot, spin: Math.max(L.sx, L.sy) > 1.5 ? 1 : 0 }));
      const arc = Math.min(40, tall * 0.5);
      await K.act(total, (k) => list.forEach((L, i) => {
        const ms = k * total - i * gap, f = from[i];
        const hx = L.home.x + L.w / 2, hy = L.home.y + L.h / 2;
        if (ms <= 0) return;
        if (ms < T) {
          const u = ms / T, e = out(u);
          L.at(mix(f.x, hx, e), mix(f.y, hy, e) - hump(u) * arc);
          L.sx = mix(f.sx, 1, e); L.sy = mix(f.sy, 1, e); L.rot = mix(f.r, 0, e) + e * Math.PI * 2 * f.spin;
        } else {
          const u = Math.min(1, (ms - T) / B), b = Math.sin(u * Math.PI * 2) * (1 - u);
          L.at(hx, hy - Math.max(0, b) * 5); L.sy = 1 - Math.max(0, -b) * 0.25; L.sx = 1 + Math.max(0, -b) * 0.15; L.rot = 0;
        }
      }));
      for (const L of list) { L.at(L.home.x + L.w / 2, L.home.y + L.h / 2); L.drop(); L.held = null; }
    },
    /** a word beside the head ("hee", "whee") drawn on the sprite's canvas, k 0..1 */
    words: null,
    say(text, k) { K.words = text ? { text, k } : null; },
  };
  // speech and per-trick drawing share the body's over() slot
  let paint = null;
  K.paint = (fn) => { paint = fn; };
  body.over((g, t) => {
    paint?.(g, t);
    if (K.words) {
      const hd = body.head(), { text, k } = K.words;
      g.save(); g.globalAlpha = Math.min(1, Math.sin(Math.PI * clamp(k, 0, 1)) * 1.8);
      g.font = "700 12px system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = t.dark;
      g.fillText(text, hd.x + tall * 0.55, hd.y - 4 - 4 * k);
      g.restore();
    }
  });
  return K;
}
const lerpP = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

/** little circles (bubbles, confetti, raindrops): p = [{x, y, r, a}] */
export function dots(g, p, colour) {
  g.save();
  for (const d of p) {
    g.globalAlpha = d.a ?? 1; g.strokeStyle = colour; g.fillStyle = d.fill || "transparent"; g.lineWidth = 1.4;
    g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7);
    if (d.fill) g.fill(); else g.stroke();
  }
  g.restore();
}
