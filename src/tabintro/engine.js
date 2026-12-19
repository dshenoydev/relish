// The drawing for the tab intros: five scene types on one 2D canvas with our own perspective maths (no WebGL, so it
// costs nothing to load and runs on a weak phone). draw() is a pure function of time: the same t always gives the
// same frame, which is what lets ?at=ms hold a frame for a screenshot test.
//   orbit  things circle the viewer, fly outward, then land as a grouped grid      (nutrients, glossary, foods)
//   fan    pages flip across like a book, then lie out as cards                     (articles, audiences)
//   plate  the plate's sections rise in at their true angles, foods drop on         (plate, plate builder)
//   path   stepping stones recede into the distance; we travel along them           (certified, digestion, tracks)
//   wall   a wall of tiles flips over in a wave                                     (arcade, atlas, missions)
export const FULL = 4400;      // ms; the last 1.3 s is the "landed" picture
export const SHORT = 800;
const LAND = 3000;             // when the landing starts in the full version

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const out3 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3);
const back = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const mix = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => (t - a) / (b - a);
const rnd = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const HUES = {
  real: ["#2f6b4f", "#b0782a", "#3f6a8c", "#8a4f6d", "#5d7a2e", "#a4553a", "#4d5f8f"],
  cozy: ["#e2674a", "#f0a63a", "#58a567", "#5b8fd0", "#c868a4", "#8f6bd1", "#3fa7a0"],
};
export function palette() {
  const el = document.documentElement, cs = getComputedStyle(document.body);
  const v = (n, d) => (cs.getPropertyValue(n) || "").trim() || d;
  const high = el.dataset.contrast === "high";
  const world = el.dataset.world === "cozy" ? "cozy" : "real";
  if (high) return { high, bg: "#fff", ink: "#000", soft: "#fff", hues: ["#fff"], on: "#000", line: "#000", world };
  return { high, bg: v("--rl-paper", "#fbfaf7"), ink: v("--rl-ink", "#16211b"), soft: v("--rl-accent-soft", "#e8efe9"), hues: HUES[world], on: "#fff", line: v("--rl-accent", "#1f3d2e"), world };
}
const hue = (pal, g) => pal.hues[(g || 0) % pal.hues.length];
/** Text colour for a fill: dark ink on light fills, white on dark ones (WCAG relative luminance). */
function onCol(pal, fill) {
  if (pal.high || !/^#[0-9a-f]{6}$/i.test(fill)) return pal.on;
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(fill.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.27 ? "#16211b" : "#fff";
}
const FONT = '"Manrope", "Nunito Sans", system-ui, sans-serif';

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function fitText(g, text, maxW, size, weight = 700, min = 7) {
  let s = size; g.font = `${weight} ${s}px ${FONT}`;
  while (s > min && g.measureText(text).width > maxW) { s -= 1; g.font = `${weight} ${s}px ${FONT}`; }
  return s;
}
function wrap(g, text, maxW, maxLines) {
  const words = String(text).split(" "), lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/.{2}$/, "") + "…"; }
  return lines;
}

/** A shaded ball with a mark on it (a nutrient, a step number). */
function bead(g, pal, x, y, r, label, colour, alpha = 1) {
  if (r < 1.2 || alpha <= 0.01) return;
  g.globalAlpha = alpha;
  if (pal.high) { g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = Math.max(1, r * 0.08); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.stroke(); }
  else {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, "#ffffffcc"); gr.addColorStop(0.28, colour); gr.addColorStop(1, colour);
    g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    g.globalAlpha = alpha * 0.55; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    g.globalAlpha = alpha * 0.18; g.fillStyle = "#000"; g.beginPath(); g.ellipse(x, y + r * 1.05, r * 0.8, r * 0.16, 0, 0, 6.2832); g.fill();
    g.globalAlpha = alpha;
  }
  if (r > 7 && label) {
    g.fillStyle = onCol(pal, colour); g.textAlign = "center"; g.textBaseline = "middle";
    fitText(g, label, r * 1.55, r * (label.length > 2 ? 0.72 : 0.95), 800, 6);
    g.fillText(label, x, y + r * 0.04);
  }
  g.globalAlpha = 1;
}
/** A word on a rounded tag. */
function pill(g, pal, x, y, w, h, label, colour, alpha = 1) {
  if (w < 6 || alpha <= 0.01) return;
  g.globalAlpha = alpha; rr(g, x - w / 2, y - h / 2, w, h, h / 2);
  g.fillStyle = pal.high ? "#fff" : colour; g.fill();
  if (pal.high) { g.strokeStyle = "#000"; g.lineWidth = 1; g.stroke(); }
  if (h > 9) { g.fillStyle = onCol(pal, colour); g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, label, w - h * 0.6, h * 0.56, 700, 6); g.fillText(label, x, y + 0.5); }
  g.globalAlpha = 1;
}

const images = new Map();
function img(src) {
  let im = images.get(src);
  if (!im) { im = new Image(); im.decoding = "async"; im.src = src; images.set(src, im); }
  return im.complete && im.naturalWidth ? im : null;
}
export function preload(scene, pal) { for (const a of scene.actors) if (a.img) img(pal.world === "cozy" && a.imgCozy ? a.imgCozy : a.img); }

// ---------------------------------------------------------------- the stage: where things may be drawn
function stage(W, H) {
  const top = Math.max(84, H * 0.16), bottom = H - Math.max(132, H * 0.24);
  return { x0: W * 0.05, x1: W * 0.95, y0: top, y1: bottom, cx: W / 2, cy: (top + bottom) / 2, w: W * 0.9, h: bottom - top };
}

// ---------------------------------------------------------------- orbit
function gridLayout(scene, S, g) {
  const key = `${S.w | 0}x${S.h | 0}`;
  if (scene._grid?.key === key) return scene._grid;
  const A = scene.actors, long = A.some((a) => !a.img && [...a.t].length > 4), pics = A.some((a) => a.img);
  const one = scene.groups.length < 2;                       // no groups: everything in one block, whatever colour each actor has
  const groups = (one ? [{ label: "" }] : scene.groups).map((gr, gi) => ({ ...gr, items: A.map((a, i) => i).filter((i) => one || (A[i].g || 0) === gi) })).filter((gr) => gr.items.length);
  const head = groups.length > 1 ? (S.w > 800 ? 26 : 20) : 0;
  const wide = S.w > 800;
  let cell = pics ? (wide ? 170 : 120) : long ? (wide ? 40 : 30) : wide ? 62 : 46, cw = 0, cols = 1;
  for (; cell > 9; cell -= 1) {
    cw = pics ? cell : long ? cell * 3.5 : cell; cols = Math.max(1, Math.floor(S.w / cw));
    const hgt = groups.reduce((s, gr) => s + head + Math.ceil(gr.items.length / cols) * cell, 0) + (groups.length - 1) * 6;
    if (hgt <= S.h) break;
  }
  const slots = [], heads = []; let y = S.y0 + Math.max(0, (S.h - (groups.reduce((s, gr) => s + head + Math.ceil(gr.items.length / cols) * cell, 0) + (groups.length - 1) * 6)) / 2);
  for (const gr of groups) {
    if (head) { heads.push({ x: S.x0, y: y + head / 2, label: gr.label, n: gr.n ?? gr.items.length, g: A[gr.items[0]].g || 0 }); y += head; }
    const rowW = Math.min(gr.items.length, cols) * cw, x0 = groups.length > 1 ? S.x0 : S.cx - rowW / 2;
    gr.items.forEach((i, k) => { slots[i] = { x: x0 + (k % cols + 0.5) * cw, y: y + (Math.floor(k / cols) + 0.5) * cell }; });
    y += Math.ceil(gr.items.length / cols) * cell + 6;
  }
  return (scene._grid = { key, slots, heads, cell, cw, long, pics });
}
function orbit(g, scene, t, W, H, pal) {
  const S = stage(W, H), A = scene.actors, N = A.length, G = gridLayout(scene, S, g);
  const F = Math.min(W, H) * 0.62, rings = N > 40 ? 3 : N > 12 ? 2 : 1;
  const fly = ease(seg(t, 2100, LAND)), land = ease(seg(t, LAND, LAND + 900)), come = out3(seg(t, 150, 900));
  const list = [];
  for (let i = 0; i < N; i++) {
    const ring = i % rings, dir = ring % 2 ? -1 : 1, per = Math.ceil(N / rings);
    const th = (Math.floor(i / rings) / per) * 6.2832 + ring * 0.7 + dir * (t / 1000) * (1.15 - ring * 0.18) + dir * fly * 1.2;
    const R = (0.72 + ring * 0.24) * mix(2.6, 1, come);
    const x = Math.sin(th) * R, z = Math.cos(th) * R + 0.25, y = (ring - (rings - 1) / 2) * 0.42 + Math.sin(th * 2 + i) * 0.05;
    const slot = G.slots[i];
    let sx, sy, sc, vis;
    const burst = 1 + fly * fly * 3.2;                                           // outward, past you, off the screen
    if (z > 0.2) { sx = S.cx + (x / z) * F * burst; sy = S.cy + (y / z) * F * burst; sc = Math.min(1 / z, 3.2) * (1 + fly * 1.4); vis = Math.min(1, (z - 0.2) * 4) * come; }
    else { sx = S.cx + Math.sign(x || 1) * W; sy = S.cy + y * F; sc = 3; vis = 0; }      // behind you: comes back in from the side
    const d = (i % 9) * 0.03, l = ease((land - d) / (1 - 0.27));
    list.push({ i, x: mix(sx, slot.x, l), y: mix(sy, slot.y, l), sc: mix(sc, 1, l), a: mix(vis, 1, l), z: mix(z, 0, l), l });
  }
  list.sort((p, q) => q.z - p.z);
  const base = G.cell * 0.42, far = Math.min(W, H) * 0.036;      // bead size while circling, and once landed
  for (const p of list) {
    const a = A[p.i], col = a.c || hue(pal, a.g);
    if (a.img) {
      const im = img(pal.world === "cozy" && a.imgCozy ? a.imgCozy : a.img), s = G.cell * 0.86 * p.sc;
      if (im) { g.globalAlpha = p.a; const k = Math.min(s / im.naturalWidth, s / im.naturalHeight); g.drawImage(im, p.x - im.naturalWidth * k / 2, p.y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); g.globalAlpha = 1; }
      else bead(g, pal, p.x, p.y, s * 0.3, "", col, p.a);
      if (p.l > 0.6) { g.globalAlpha = (p.l - 0.6) / 0.4; g.fillStyle = pal.ink; g.textAlign = "center"; g.textBaseline = "top"; g.font = `700 12px ${FONT}`; g.fillText(a.t, p.x, p.y + s * 0.42); g.globalAlpha = 1; }
    } else if (G.long) pill(g, pal, p.x, p.y, (G.cw - 6) * mix(Math.min(p.sc, 2.2), 1, p.l), (G.cell - 6) * mix(Math.min(p.sc, 2.2), 1, p.l), a.t, col, p.a);
    else bead(g, pal, p.x, p.y, mix(far * p.sc, base, p.l), a.t, col, p.a);
  }
  if (land > 0.35) {
    g.globalAlpha = ease((land - 0.35) / 0.5); g.textAlign = "left"; g.textBaseline = "middle";
    for (const h of G.heads) { g.fillStyle = pal.high ? "#000" : hue(pal, h.g); g.font = `800 ${S.w > 800 ? 16 : 13}px ${FONT}`; g.fillText(`${h.label} · ${h.n}`, h.x, h.y); }
    g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- fan (a book of pages)
function cardGrid(scene, S) {
  const N = scene.actors.length, cols = S.w < 560 ? (N > 12 ? 4 : 3) : N > 12 ? 6 : 5, rows = Math.ceil(N / cols);
  const cw = S.w / cols, ch = Math.min(S.h / rows, cw * 1.05);
  const y0 = S.y0 + (S.h - rows * ch) / 2;
  return { cw, ch, at: (i) => ({ x: S.x0 + (i % cols + 0.5) * cw, y: y0 + (Math.floor(i / cols) + 0.5) * ch }) };
}
function card(g, pal, x, y, w, h, a, col, flat, alpha) {
  // flat: 1 = facing us, 0 = edge on (a page seen mid-turn)
  const hw = (w / 2) * Math.max(0.02, Math.abs(flat));
  g.globalAlpha = alpha; rr(g, x - hw, y - h / 2, hw * 2, h, Math.min(8, hw));
  g.fillStyle = pal.high ? "#fff" : col; g.fill();
  if (pal.high) { g.strokeStyle = "#000"; g.lineWidth = 1; g.stroke(); }
  else if (Math.abs(flat) < 0.98) { g.globalAlpha = alpha * (1 - Math.abs(flat)) * 0.45; g.fillStyle = "#000"; g.fill(); g.globalAlpha = alpha; }
  if (Math.abs(flat) > 0.55) {
    g.save(); g.translate(x, y); g.scale(Math.abs(flat), 1); g.fillStyle = onCol(pal, col); g.textAlign = "center"; g.textBaseline = "middle";
    const big = Math.min(h * 0.34, w * 0.36); g.font = `800 ${big}px ${FONT}`; g.fillText(a.t, 0, -h * 0.14);
    const fs = Math.max(8, Math.min(12, w * 0.12)); g.font = `600 ${fs}px ${FONT}`;
    wrap(g, a.n, w - 10, 2).forEach((ln, k) => g.fillText(ln, 0, h * 0.2 + k * fs * 1.15));
    g.restore();
  }
  g.globalAlpha = 1;
}
function fan(g, scene, t, W, H, pal) {
  const S = stage(W, H), A = scene.actors, N = A.length, C = cardGrid(scene, S);
  const pw = Math.min(S.w * 0.42, 190), ph = Math.min(S.h * 0.72, pw * 1.35), land = seg(t, LAND - 250, LAND + 900), come = out3(seg(t, 100, 600));
  const stepMs = Math.min(150, 1900 / N), order = [];
  for (let i = 0; i < N; i++) {
    const turn = ease(seg(t, 350 + i * stepMs, 350 + i * stepMs + 520));       // 0 on the right-hand stack, 1 turned to the left
    const flat = Math.cos(turn * Math.PI);                                       // 1 … 0 (edge on) … -1
    const side = flat >= 0 ? 1 : -1, lift = Math.sin(turn * Math.PI);
    const depth = flat >= 0 ? (N - i) : i;                                       // position in whichever stack it lies on
    const bx = S.cx + side * (pw / 2) * Math.abs(flat) + side * depth * 0.6, by = S.cy - lift * ph * 0.1 + mix(H * 0.5, 0, come) - depth * 0.5;
    const to = C.at(i), l = ease((land - (i % 6) * 0.05) / 0.75);
    order.push({ i, x: mix(bx, to.x, l), y: mix(by, to.y, l), w: mix(pw, C.cw - 8, l), h: mix(ph, C.ch - 8, l), flat: mix(flat >= 0 ? Math.max(flat, 0.02) : flat, 1, l), z: l > 0 ? 0 : lift > 0.02 ? 9999 : flat >= 0 ? -depth : depth - N });
  }
  order.sort((p, q) => p.z - q.z);
  for (const p of order) card(g, pal, p.x, p.y, p.w, p.h, A[p.i], A[p.i].c || hue(pal, p.i), p.flat, come);
}

// ---------------------------------------------------------------- plate
function plate(g, scene, t, W, H, pal) {
  const S = stage(W, H), Z = scene.zones, A = scene.actors, foods = A.length > Z.length;
  const R = Math.min(S.w * 0.42, S.h * 0.5), tilt = mix(0.5, 0.86, ease(seg(t, 1600, LAND + 600))), spin = (1 - out3(seg(t, 0, 2200))) * 1.6;
  const cx = S.cx, cy = S.cy + R * 0.05, come = out3(seg(t, 80, 700));
  const pt = (deg, r) => { const a = ((deg - 90) * Math.PI) / 180 + spin; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * tilt]; };
  const disc = (r, dy, fill, stroke) => { g.beginPath(); g.ellipse(cx, cy + dy, r, r * tilt, 0, 0, 6.2832); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
  g.globalAlpha = come;
  if (!pal.high) { g.globalAlpha = come * 0.16; disc(R * 1.1 * come, R * 0.2, "#000"); g.globalAlpha = come; }
  disc(R * 1.1 * come, R * 0.07 * (1 - tilt) * 2, pal.high ? "#fff" : "#d9d4c8", pal.high ? "#000" : null);   // the rim's underside
  disc(R * 1.1 * come, 0, pal.high ? "#fff" : "#f7f4ec", pal.high ? "#000" : "#e3ddd0");
  Z.forEach((z, i) => {
    const grow = back(seg(t, 500 + i * 380, 500 + i * 380 + 520)); if (grow <= 0) return;
    const r = R * grow, lift = (1 - Math.min(1, grow)) * R * 0.3;
    g.beginPath(); g.moveTo(cx, cy - lift);
    for (let d = z.a0; d <= z.a1; d += 3) { const [x, y] = pt(d, r); g.lineTo(x, y - lift); }
    const [ex, ey] = pt(z.a1, r); g.lineTo(ex, ey - lift); g.closePath();
    g.fillStyle = pal.high ? "#fff" : hue(pal, i); g.fill(); g.strokeStyle = pal.high ? "#000" : pal.bg; g.lineWidth = 2; g.stroke();
  });
  g.globalAlpha = 1;
  // food dropping onto its section
  if (foods) A.forEach((a, i) => {
    const z = Z[a.g], k = A.filter((b, j) => b.g === a.g && j < i).length, n = A.filter((b) => b.g === a.g).length;
    const deg = z.a0 + ((k % 4) + 0.5) * (z.a1 - z.a0) / Math.min(4, n), rad = R * (k < 4 ? 0.72 : 0.38);
    const [x, y] = pt(deg, rad), drop = seg(t, 1500 + i * 55, 1500 + i * 55 + 420); if (drop <= 0) return;
    const b = drop >= 1 ? 0 : (1 - out3(drop)) * H * 0.5, sq = drop > 0.8 && drop < 1 ? 1 - Math.sin((drop - 0.8) * 5 * Math.PI) * 0.18 : 1;
    const s = Math.max(16, R * 0.2);
    g.save(); g.translate(x, y - b); g.scale(1 / sq, sq); g.font = `${s}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(a.t, 0, 0); g.restore();
  });
  // names, once the plate has stopped turning
  const name = ease(seg(t, foods ? LAND : 2100, (foods ? LAND : 2100) + 500));
  if (name > 0) Z.forEach((z, i) => {
    let [x, y] = pt((z.a0 + z.a1) / 2, R * (foods ? 1.24 : 0.6));
    g.globalAlpha = name; g.textAlign = "center"; g.textBaseline = "middle";
    const fs = Math.max(11, Math.min(17, R * 0.11)); g.font = `800 ${fs}px ${FONT}`;
    const share = `${Math.round(((z.a1 - z.a0) / 360) * 100)}%`;
    if (foods) { const w = g.measureText(z.label).width + 14; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); pill(g, pal, x, y, w, fs * 1.7, z.label, hue(pal, i), name); }
    else { g.fillStyle = onCol(pal, hue(pal, i)); wrap(g, z.label, R * 0.6, 2).forEach((ln, k) => g.fillText(ln, x, y + k * fs * 1.15)); g.font = `600 ${fs * 0.85}px ${FONT}`; g.fillText(share, x, y - fs * 1.1); }
    g.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- path
function path(g, scene, t, W, H, pal) {
  const S = stage(W, H), A = scene.actors, N = A.length, F = Math.min(W, H) * 0.75;
  const gap = 0.95, travel = ease(seg(t, 250, LAND - 150)), cam = travel * Math.max(0, (N - 1) * gap - 0.6), come = out3(seg(t, 80, 700));
  const land = seg(t, LAND - 100, LAND + 900), rowH = Math.min(S.w > 800 ? 58 : 46, S.h / N), listY = S.y0 + (S.h - rowH * N) / 2;
  const colX = S.w < 560 ? S.x0 + 26 : S.cx - 230, pts = [];
  for (let i = 0; i < N; i++) {
    const x = Math.sin(i * 1.15 + 0.4) * 0.55, z = 1.15 + i * gap - cam, y = 0.42;
    const near = z > 0.18, sc = near ? Math.min(1 / z, 2.6) : 2.6;
    const sx = S.cx + (x / Math.max(z, 0.18)) * F * 0.8, sy = S.cy - S.h * 0.18 + (y / Math.max(z, 0.18)) * F * 0.55;
    const fog = near ? Math.min(1, (z - 0.18) * 5) * Math.max(0.12, 1 - Math.max(0, z - 1.6) / 5.5) : 0;
    const l = ease((land - i * 0.035) / 0.7);
    pts.push({ i, x: mix(sx, colX, l), y: mix(sy, listY + (i + 0.5) * rowH, l), sc: mix(sc, 1, l), a: mix(fog * come, 1, l), z, l });
  }
  // the road between the stones
  for (let i = N - 2; i >= 0; i--) {
    const p = pts[i], q = pts[i + 1], a = Math.min(p.a, q.a) * (1 - Math.max(p.l, q.l)); if (a <= 0.02) continue;
    g.globalAlpha = a * 0.5; g.strokeStyle = pal.high ? "#000" : pal.line; g.lineWidth = Math.max(1, 5 * Math.min(p.sc, q.sc)); g.lineCap = "round"; g.setLineDash([g.lineWidth * 1.5, g.lineWidth * 2]);
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]);
  }
  g.globalAlpha = 1;
  const r0 = Math.min(S.w > 800 ? 22 : 18, rowH * 0.4);
  for (const p of [...pts].sort((m, n) => n.z - m.z)) {
    const a = A[p.i], r = r0 * mix(p.sc * 1.5, 1, p.l);
    bead(g, pal, p.x, p.y, r, a.t, a.c || hue(pal, a.g ?? p.i), p.a);
    const showLabel = p.l > 0.05 || (p.z > 0.5 && p.z < 2.6);
    if (showLabel && p.a > 0.1) {
      g.globalAlpha = p.a * (p.l > 0.05 ? 1 : 1 - Math.abs(p.z - 1.4) / 1.3);
      g.fillStyle = pal.ink; g.textAlign = "left"; g.textBaseline = "middle";
      const fs = mix(Math.max(12, Math.min(22, 15 * p.sc)), Math.max(11, Math.min(S.w > 800 ? 21 : 16, rowH * 0.36)), p.l);
      g.font = `700 ${fs}px ${FONT}`; const maxW = S.x1 - (p.x + r + 10);
      const lines = wrap(g, a.n, Math.max(80, maxW), p.l > 0.5 && rowH < 34 ? 1 : 2);
      lines.forEach((ln, k) => g.fillText(ln, p.x + r + 10, p.y + (k - (lines.length - 1) / 2) * fs * 1.15));
      g.globalAlpha = 1;
    }
  }
}

// ---------------------------------------------------------------- wall
function wall(g, scene, t, W, H, pal) {
  const S = stage(W, H), A = scene.actors, N = A.length;
  const cols = S.w < 560 ? 3 : N > 20 ? 6 : 5, rows = Math.ceil(N / cols), cw = S.w / cols, ch = Math.min(S.h / rows, cw * 0.8), y0 = S.y0 + (S.h - rows * ch) / 2;
  const zoom = mix(0.72, 1, out3(seg(t, 0, LAND + 400))), sway = (1 - ease(seg(t, 0, LAND))) * 0.22;
  for (let i = 0; i < N; i++) {
    const c = i % cols, r = Math.floor(i / cols), a = A[i];
    const wave = 250 + (c + r) * 150, slide = out3(seg(t, wave - 200, wave + 350)), flip = seg(t, wave + 250, wave + 800);
    // the wall is seen from an angle at first: the far (right-hand) columns are smaller
    const depth = 1 - sway * (c / Math.max(1, cols - 1) - 0.2);
    const x = S.cx + ((c + 0.5) * cw - S.w / 2) * zoom * depth + (1 - slide) * W * 0.6, y = S.cy + (y0 + (r + 0.5) * ch - S.cy) * zoom * depth;
    const w = (cw - 6) * zoom * depth, h = (ch - 6) * zoom * depth, f = Math.cos(Math.min(1, Math.max(0, flip)) * Math.PI);      // 1 back … -1 front
    const hh = h * Math.max(0.03, Math.abs(f)), col = a.c || hue(pal, a.g ?? i), front = f < 0;
    g.globalAlpha = slide; rr(g, x - w / 2, y - hh / 2, w, hh, Math.min(8, hh / 2));
    g.fillStyle = pal.high ? "#fff" : front ? col : pal.soft; g.fill();
    if (pal.high) { g.strokeStyle = "#000"; g.lineWidth = 1; g.stroke(); }
    else if (!front) { g.strokeStyle = col; g.lineWidth = 2; g.stroke(); }
    if (front && Math.abs(f) > 0.5) {
      g.save(); g.translate(x, y); g.scale(1, Math.abs(f)); g.fillStyle = onCol(pal, col); g.textAlign = "center"; g.textBaseline = "middle";
      const fs = Math.max(8.5, Math.min(14, h * 0.26, w * 0.14)); g.font = `700 ${fs}px ${FONT}`;
      const lines = wrap(g, a.t, w - 8, Math.max(1, Math.floor(h / (fs * 1.2))));
      lines.forEach((ln, k) => g.fillText(ln, 0, (k - (lines.length - 1) / 2) * fs * 1.15));
      g.restore();
    }
    g.globalAlpha = 1;
  }
}

const CHOREO = { orbit, fan, plate, path, wall };

/** Draw one frame. mode "short" plays only the landing, quickly. */
export function draw(g, scene, t, W, H, pal, mode) {
  g.clearRect(0, 0, W, H);
  const tt = mode === "short" ? LAND - 150 + (Math.min(t, SHORT) / SHORT) * 1250 : Math.min(t, FULL);
  (CHOREO[scene.choreo] || orbit)(g, scene, tt, W, H, pal);
}
