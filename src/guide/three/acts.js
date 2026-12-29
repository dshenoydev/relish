// Every move the guide can make, as small functions over one skeleton (scripts/guide/three/build_body.py), so a new body
// gets all of them for free. An action adds to a pose at time t with weight k (0..1, for fading in and out).
// Bone values are [rx, ry, rz, px, py, pz, sx, sy, sz]; every bone's axes are the world's (Y up, +Z to the reader).
// L is the reader's left.

const sin = Math.sin, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const pulse = (t, a, b, edge = 0.12) => ease((t - a) / edge) * ease((b - t) / edge);

export function blank() {
  return { bones: {}, face: { open: 0, grin: 0, oh: 0, flat: 0, lid: 0, happy: 0, brow: 0, browTilt: 0, lookX: 0, lookY: 0, wink: 0 } };
}
const bone = (p, n) => p.bones[n] || (p.bones[n] = [0, 0, 0, 0, 0, 0, 1, 1, 1]);
const rot = (p, n, x, y, z) => { const b = bone(p, n); b[0] += x; b[1] += y; b[2] += z; };
const move = (p, n, x, y, z) => { const b = bone(p, n); b[3] += x; b[4] += y; b[5] += z; };
const size = (p, n, x, y, z = x) => { const b = bone(p, n); b[6] *= x; b[7] *= y; b[8] *= z; };
const face = (p, o, k) => { for (const n in o) p.face[n] += o[n] * k; };
const side = (S) => (S === "L" ? -1 : 1);
/** up: raise the arm out to the side (radians); fwd: swing it to the front; bend: curl the forearm up; inw: forearm towards the middle */
export function arm(p, S, k, { up = 0, fwd = 0, bend = 0, inw = 0, hand = 0 }) {
  const s = side(S);
  rot(p, "arm_" + S, -fwd * k, 0, s * Math.min(up, 1.8) * k);
  rot(p, "fore_" + S, 0, -s * inw * k, s * bend * k);
  rot(p, "hand_" + S, 0, 0, s * hand * k);
}
/** squash (q > 0) or stretch (q < 0), keeping the volume about the same */
const squash = (p, q) => { size(p, "body", 1 + q * 0.6, 1 - q, 1 + q * 0.6); move(p, "body", 0, -q * 0.12, 0); };
/** a whole-body hop: height h over 0..1 */
function hop(p, u, h, k) {
  if (u < 0 || u > 1) return;
  const air = u > 0.18 && u < 0.82 ? sin(((u - 0.18) / 0.64) * PI) : 0;
  move(p, "root", 0, h * air * k, 0);
  squash(p, (pulse(u, 0, 0.2, 0.1) * 0.13 + pulse(u, 0.8, 1, 0.09) * 0.14 - air * 0.07) * k);
  for (const S of ["L", "R"]) rot(p, "leg_" + S, -air * 0.5 * k, 0, side(S) * air * 0.25 * k);
}

/** The base: breathing, weight shifting from foot to foot, looking round, blinking. Always on. */
export function breathe(p, t) {
  const b = sin(t * 2.1);
  size(p, "body", 1 - b * 0.007, 1 + b * 0.014);
  const w = sin(t * 0.55);
  move(p, "hips", w * 0.022, -Math.abs(w) * 0.008, 0); rot(p, "body", 0, sin(t * 0.37) * 0.07, -w * 0.022);
  rot(p, "arm_L", 0, 0, -b * 0.045); rot(p, "arm_R", 0, 0, b * 0.045);
  // a glance now and then: quick to move, slow to leave
  const g = Math.floor(t / 2.9), r = (n) => (sin(g * 127.1 + n * 311.7) * 43758.5) % 1;
  const on = ease(((t % 2.9) - 0.2) / 0.16) * (g % 3 === 2 ? 1 : 0);
  p.face.lookX += r(1) * 0.8 * on; p.face.lookY += r(2) * 0.4 * on;
  // every other glance is a sly one: lids half down, brows level
  if (g % 6 === 5) { p.face.lid += 0.4 * on; p.face.browTilt += 0.35 * on; }
  const blink = (at) => { const d = Math.abs((t % 3.7) - at); return d < 0.09 ? 1 - d / 0.09 : 0; };
  p.face.lid += Math.max(blink(1.4), g % 4 === 1 ? blink(1.68) : 0);
}

/** seconds into "touch" at which the hand arrives */
export const TOUCH_AT = 0.45;
export const TOUCH_END = 1.8;
/** how far the reach is out at t seconds */
export const touchWeight = (t) => ease(t / TOUCH_AT) * ease((TOUCH_END - t) / 0.35);

// Each action: { dur (seconds; 0 = runs until told to stop), fn(pose, t, k, opts) }
export const ACTS = {
  idle: { dur: 0, fn: () => {} },
  fly: { dur: 0, fn(p, t, k, o) {
    const flap = sin(t * 16);
    arm(p, "L", k, { up: 1.25 + flap * 0.55, bend: 0.2 + flap * 0.25 }); arm(p, "R", k, { up: 1.25 + flap * 0.55, bend: 0.2 + flap * 0.25 });
    for (const S of ["L", "R"]) { rot(p, "leg_" + S, (0.75 + sin(t * 9 + side(S)) * 0.12) * k, 0, 0); rot(p, "foot_" + S, 0.35 * k, 0, 0); }
    squash(p, -0.07 * k);
    face(p, { grin: 1, brow: 0.8 }, k);
    p.face.lookX += clamp(o.dirX || 0, -1, 1) * k;
  } },
  skid: { dur: 0.7, fn(p, t, k) {
    const u = t / 0.7, slide = 1 - ease((u - 0.45) / 0.55);
    rot(p, "root", -0.32 * slide * k, 0, 0); squash(p, (pulse(u, 0, 0.3) * 0.16 - pulse(u, 0.45, 0.75) * 0.07) * k);
    for (const S of ["L", "R"]) { rot(p, "leg_" + S, -0.8 * slide * k, 0, side(S) * 0.12 * k); arm(p, S, slide * k, { up: 0.55, fwd: 0.9 }); }
    face(p, { open: 0.5, happy: 0.8 * slide, brow: 0.5 }, k);
  } },
  wave: { dur: 1.7, fn(p, t, k) {
    const up = ease(t / 0.22) * ease((1.7 - t) / 0.3) * k;
    arm(p, "R", up, { up: 1.55, bend: 0.95 + sin(t * 13) * 0.42, hand: sin(t * 13 - 0.7) * 0.35 });
    rot(p, "body", 0, 0, -0.085 * up); rot(p, "top", 0, 0, -0.06 * up);
    face(p, { grin: 0.85, happy: 0.55, brow: 0.6 }, up);
  } },
  talk: { dur: 0, fn(p, t, k) {
    const syl = Math.abs(sin(t * 9.3)) * (0.55 + 0.45 * sin(t * 3.1)), round = Math.max(0, sin(t * 4.7));
    face(p, { open: syl * (1 - round * 0.6), oh: syl * round * 0.6, brow: Math.max(0, sin(t * 1.9)) * 0.45 }, k);
    rot(p, "body", sin(t * 4.6) * 0.022 * k, 0, 0);
    arm(p, "L", k * Math.max(0, sin(t * 1.3)), { up: 0.35, fwd: 0.5, bend: 0.5 });
  } },
  think: { dur: 0, fn(p, t, k) {
    arm(p, "R", k, { up: -0.05, fwd: 0.85, bend: 0.5, inw: 1.9 });
    rot(p, "body", 0, 0, 0.07 * k);
    face(p, { flat: 1, lookX: 0.75, lookY: 0.9, browTilt: -0.4, brow: 0.5 }, k);
    move(p, "brow_R", 0, 0.035 * k, 0);
  } },
  point: { dur: 0, fn(p, t, k, o) {
    const x = o.x ?? -1, y = o.y ?? -0.3, S = x < 0 ? "L" : "R";       // direction of the thing, from the guide
    const a = Math.atan2(y, Math.abs(x)) + 0.55;
    arm(p, S, k, { up: a + sin(t * 6) * 0.05, fwd: 0.35 });
    p.face.lookX += clamp(x) * k + (x < 0 ? clamp(x, -1, 0) : 0) * 0; p.face.lookY += clamp(y, -1, 1) * k;
    rot(p, "body", 0, 0, -side(S) * 0.06 * k);
    face(p, { open: 0.35, brow: 0.5 }, k);
  } },
  // a hand laid on the words, below its own feet: it crouches, bows over to that side and reaches down (stage.js aims
  // and stretches the arm to the exact spot), taps, stays while the light spreads, and comes up. o.x points to the spot
  touch: { dur: TOUCH_END, fn(p, t, k, o) {
    const x = o.x ?? -1, S = x < 0 ? "L" : "R", s = side(S), other = S === "L" ? "R" : "L", lean = o.lean ?? 1;
    const out = touchWeight(t) * k, tap = pulse(t, TOUCH_AT - 0.02, TOUCH_AT + 0.22, 0.09) * k;
    const wind = pulse(t, 0, 0.24, 0.1) * k;                                                          // a little lift before the dive
    arm(p, S, out, { up: -0.2, fwd: 0.55 });
    arm(p, other, out, { up: 1.35, bend: 0.35 });                                                     // the other one up for balance
    move(p, "root", s * 0.07 * out * lean, 0.07 * wind, 0);
    move(p, "hips", s * 0.05 * out * lean, -(0.16 * out + 0.05 * tap), 0.04 * out);
    rot(p, "body", 0.34 * out, s * 0.12 * out, -s * (0.5 * out * lean + 0.05 * tap));
    rot(p, "leg_" + other, 0, 0, -s * 0.28 * out);
    squash(p, tap * 0.11 + 0.05 * out - 0.06 * wind);
    p.face.lookX += s * 0.6 * out; p.face.lookY -= out;
    face(p, { oh: 0.5 * (1 - ease((t - TOUCH_AT) / 0.15)), grin: 0.9 * ease((t - TOUCH_AT) / 0.15), brow: 0.7 }, out);
  } },
  cheer: { dur: 1.6, fn(p, t, k) {
    const up = ease(t / 0.18) * ease((1.6 - t) / 0.28) * k;
    arm(p, "L", up, { up: 2.0 + sin(t * 14) * 0.18 }); arm(p, "R", up, { up: 2.0 - sin(t * 14) * 0.18 });
    hop(p, (t - 0.05) / 0.68, 0.42, k); hop(p, (t - 0.74) / 0.62, 0.24, k);
    face(p, { grin: 1, happy: 0.85, brow: 0.8 }, up);
  } },
  clap: { dur: 1.5, fn(p, t, k) {
    const up = ease(t / 0.2) * ease((1.5 - t) / 0.25) * k, c = Math.abs(sin(t * 11));
    for (const S of ["L", "R"]) arm(p, S, up, { up: 0.1, fwd: 1.15, inw: 0.95 + c * 0.55, bend: 0.25 });
    squash(p, c * 0.02 * up);
    face(p, { grin: 0.8, happy: 0.7 }, up);
  } },
  giggle: { dur: 1.1, fn(p, t, k) {
    const up = ease(t / 0.1) * ease((1.1 - t) / 0.3) * k;
    rot(p, "body", 0, 0, sin(t * 26) * 0.06 * up); squash(p, Math.abs(sin(t * 13)) * 0.05 * up);
    for (const S of ["L", "R"]) arm(p, S, up, { up: -0.15, fwd: 0.85, inw: 1.2, bend: 0.5 });
    face(p, { grin: 1, happy: 1, lid: 0.55, brow: 0.7 }, up);
  } },
  doze: { dur: 0, fn(p, t, k) {
    const b = sin(t * 1.15);
    rot(p, "body", (0.13 + b * 0.025) * k, 0, 0.09 * k); rot(p, "top", 0.08 * k, 0, 0.05 * k);
    size(p, "body", 1 - b * 0.012 * k, 1 + b * 0.022 * k);
    for (const S of ["L", "R"]) arm(p, S, k, { up: -0.35 });
    p.face.lid += k; p.face.happy *= 1 - k; face(p, { oh: 0.18 + Math.max(0, b) * 0.2, brow: -0.3 }, k);
  } },
  hop: { dur: 0.62, fn(p, t, k) {
    hop(p, t / 0.62, 0.3, k);
    for (const S of ["L", "R"]) arm(p, S, sin(clamp(t / 0.62) * PI) * k, { up: 0.8 });
    face(p, { open: 0.5 }, sin(clamp(t / 0.62) * PI) * k);
  } },
  // ---- travelling (moves.js moves the guide; these are what its body does on the way; lengths match the moves)
  peek: { dur: 2.1, fn(p, t, k) {
    // moves.js shows only what is above the picture's edge, down to just under the eyes: the body only bobs up a little
    // (times follow moves.js's 2200 ms: up by 0.8 s, looking until 1.2 s, over the edge by 1.5 s)
    const hide = k * ease((1.4 - t) / 0.2), lift = k * ease((t - 0.6) / 0.3) * ease((1.45 - t) / 0.3);
    const look = sin(clamp((t - 0.75) / 0.55) * PI * 2), lean = ease((t - 0.6) / 0.3) * hide;
    move(p, "root", 0, 0.06 * lift, 0);
    for (const S of ["L", "R"]) { arm(p, S, hide, { up: 1.5, bend: 0.85, fwd: 0.45, hand: -0.5 }); }   // two paws up on the edge
    rot(p, "body", 0.06 * hide, look * 0.2 * hide, (0.13 - 0.1 * ease((t - 1.0) / 0.3)) * lean);        // one eye first
    face(p, { oh: 0.3, brow: 0.9, lookX: look }, hide);
    const over = pulse(t, 1.3, 2.1, 0.16) * k;                                                        // and over it
    for (const S of ["L", "R"]) { arm(p, S, over, { up: 1.5 }); rot(p, "leg_" + S, -0.7 * over, 0, side(S) * 0.3 * over); }
    face(p, { grin: 1, happy: 0.7 }, over);
  } },
  crawl: { dur: 1.5, fn(p, t, k) {
    // hand over hand down a vine (travel.js draws it)
    const a = sin(t * 12), up = k * ease(t / 0.15);
    for (const S of ["L", "R"]) {
      const g = a * side(S);
      arm(p, S, up, { up: 1.15 + g * 0.65, fwd: 0.35, bend: 0.75 + g * 0.4 });
      rot(p, "leg_" + S, -(0.4 - g * 0.45) * up, 0, side(S) * 0.12 * up);
    }
    rot(p, "body", 0, a * 0.16 * up, a * 0.1 * up);
    face(p, { grin: 0.5, lookY: -0.8, brow: 0.4 }, up);
  } },
  swim: { dur: 1.6, fn(p, t, k) {
    const up = k * ease(t / 0.18) * ease((1.6 - t) / 0.22), lie = 0.95 * up;
    // lying along the water, head first: tipped over about its own middle so it stays in its square
    rot(p, "root", 0, 0.25 * up, -lie); move(p, "root", -Math.sin(lie) * 0.95, (1 - Math.cos(lie)) * 0.95 + sin(t * 9) * 0.05 * up, 0);
    rot(p, "body", 0, sin(t * 11) * 0.2 * up, 0);
    for (const S of ["L", "R"]) {
      const a = t * 11 + (S === "L" ? 0 : PI);                                                       // front crawl: one arm after the other
      arm(p, S, up, { up: 0.95 + sin(a) * 0.85, fwd: 0.6 + Math.cos(a) * 0.7, bend: 0.15 });
      rot(p, "leg_" + S, (0.2 + sin(t * 19 + side(S) * 1.6) * 0.45) * up, 0, side(S) * 0.1 * up);
    }
    face(p, { oh: 0.25 + 0.3 * Math.max(0, sin(t * 11)), happy: 0.55, brow: 0.5 }, up);
  } },
  float: { dur: 1.4, fn(p, t, k) {
    const up = k * ease(t / 0.25) * ease((1.4 - t) / 0.3), w = sin(t * 4.2);
    for (const S of ["L", "R"]) { arm(p, S, up, { up: 0.95 + w * 0.12, bend: 0.25 }); rot(p, "leg_" + S, 0.2 * up, 0, side(S) * (0.12 + w * 0.06) * up); }
    squash(p, -0.04 * up);
    face(p, { happy: 0.9, lid: 0.35, grin: 0.4 }, up);
  } },
  // ---- with letters (play.js drives these; o.x/o.y point from the guide to the letter)
  reach: { dur: 0, fn(p, t, k, o) {
    const x = o.x ?? 0.6, y = o.y ?? -0.6, S = x < 0 ? "L" : "R", s = side(S);
    arm(p, S, k, { up: Math.atan2(y, Math.abs(x) + 0.15) + 0.55, fwd: 0.55 });
    rot(p, "body", 0.12 * k, s * 0.18 * k, -s * 0.14 * k);
    face(p, { oh: 0.55, lookX: clamp(x), lookY: clamp(y, -1, 1), brow: 0.4 }, k);
  } },
  tug: { dur: 0, fn(p, t, k, o) {
    const x = o.x ?? 0.6, y = o.y ?? -0.6, S = x < 0 ? "L" : "R", s = side(S), j = sin(t * 34) * 0.035;
    for (const A of ["L", "R"]) arm(p, A, k, { up: Math.atan2(y, 0.8) + 0.35 + j, fwd: 1.0, inw: A === S ? 0.15 : 0.85 });
    rot(p, "root", 0, 0, (s * 0.17 + j * 0.5) * k); squash(p, (0.07 + j) * k);
    face(p, { flat: 1, lid: 0.45, happy: 0.35, browTilt: 0.9, brow: -0.2, lookX: clamp(x), lookY: clamp(y, -1, 1) }, k);
  } },
  hold: { dur: 0, fn(p, t, k) {
    arm(p, "R", k, { up: 0.95, fwd: 0.7, bend: 0.55 });
    face(p, { grin: 0.7, lookX: 0.85, lookY: 0.35, brow: 0.6 }, k);
    rot(p, "body", 0, 0.12 * k, -0.05 * k);
  } },
  toss: { dur: 0.75, fn(p, t, k) {
    const u = t / 0.75, flick = pulse(u, 0, 0.22, 0.1);
    arm(p, "R", k * ease((1 - u) / 0.2), { up: 0.95 + flick * 0.8 - pulse(u, 0.2, 0.5) * 0.3, fwd: 0.7, bend: 0.55 });
    squash(p, pulse(u, 0, 0.2, 0.1) * 0.07 * k - pulse(u, 0.2, 0.45) * 0.05 * k);
    face(p, { open: 0.7, brow: 0.9, lookX: 0.4, lookY: 1.0 }, k * ease((1 - u) / 0.2));
  } },
  proud: { dur: 0.9, fn(p, t, k) {
    const up = ease(t / 0.15) * ease((0.9 - t) / 0.3) * k;
    for (const S of ["L", "R"]) arm(p, S, up, { up: 0.25, bend: -0.5 });
    rot(p, "body", -0.07 * up, 0, 0.05 * up);
    face(p, { grin: 0.7, wink: 1, brow: 0.5 }, up);
  } },
  dust: { dur: 1.1, fn(p, t, k, o) {
    const x = o.x ?? 0.6, S = x < 0 ? "L" : "R", up = ease(t / 0.2) * ease((1.1 - t) / 0.2) * k;
    arm(p, S, up, { up: -0.2 + sin(t * 22) * 0.25, fwd: 0.8 });
    rot(p, "body", 0.2 * up, side(S) * 0.2 * up, 0);
    face(p, { oh: 0.7, lookX: clamp(x), lookY: -0.8 }, up);
  } },
  // ---- arriving (Live3D.jsx plays these against the move's own clock: in the air, then the moment the feet touch)
  leap: { dur: 0, fn(p, t, k) {
    squash(p, -0.1 * k);
    for (const S of ["L", "R"]) { arm(p, S, k, { up: 1.35, bend: 0.3 }); rot(p, "leg_" + S, -0.55 * k, 0, side(S) * 0.28 * k); }
    face(p, { grin: 0.8, open: 0.3, brow: 0.8, lookY: -0.7 }, k);
  } },
  land: { dur: 0.85, fn(p, t, k) {
    const u = t / 0.85;
    const hit = pulse(u, -0.08, 0.26, 0.11), again = pulse(u, 0.56, 0.8, 0.1);                         // the weight, then the smaller one
    const air = u > 0.24 && u < 0.6 ? sin(((u - 0.24) / 0.36) * PI) : 0;                              // the bounce between
    move(p, "root", 0, air * 0.17 * k, 0);
    squash(p, (hit * 0.21 + again * 0.1 - air * 0.07) * k);
    for (const S of ["L", "R"]) { arm(p, S, k * ease((0.85 - t) / 0.25), { up: 0.85 * hit + 0.45 * air + 0.2 * again }); rot(p, "leg_" + S, 0, 0, side(S) * (hit * 0.22) * k); }
    move(p, "top", 0, -hit * 0.05 * k, 0);
    face(p, { happy: 0.9 * ease((u - 0.3) / 0.2), grin: 0.7, lid: hit * 0.7, brow: air * 0.6, lookY: -0.3 }, k * ease((0.85 - t) / 0.2));
  } },
};

/** Runs actions over the breathing base, crossfading so nothing snaps. */
export function animator() {
  const live = [];   // { name, t, k, want, opts, done }
  let clock = Math.random() * 7;
  return {
    /** start an action; timed ones end by themselves. Looping ones replace other looping ones. */
    play(name, opts = {}) {
      const def = ACTS[name];
      if (!def) return Promise.resolve();
      if (!def.dur) live.forEach((a) => { if (!ACTS[a.name].dur) a.want = 0; });
      return new Promise((done) => live.push({ name, t: 0, k: opts.cut ? 1 : 0, want: 1, opts, done }));
    },
    stop(name) { live.forEach((a) => { if (!name || a.name === name) a.want = 0; }); },
    clear() { live.forEach((a) => a.done()); live.length = 0; },
    step(dt) {
      clock += dt;
      const p = blank();
      breathe(p, clock);
      for (let i = live.length - 1; i >= 0; i--) {
        const a = live[i], def = ACTS[a.name];
        a.t += dt;
        a.k = clamp(a.k + (a.want ? dt : -dt) / (a.opts.fade || 0.16));
        if ((def.dur && a.t >= def.dur) || (!a.want && a.k <= 0)) { live.splice(i, 1); a.done(); }
      }
      for (const a of live) ACTS[a.name].fn(p, a.t, ease(a.k), a.opts);
      const f = p.face;
      for (const n in f) f[n] = clamp(f[n], n === "brow" || n === "browTilt" || n.startsWith("look") ? -1 : 0, 1);
      return p;
    },
    /** a still picture of one action at time t (sheets and the turnaround) */
    still(name, t, opts = {}) { const p = blank(); ACTS[name]?.fn(p, t, 1, opts); return p; },
    get busy() { return live.map((a) => a.name); },
  };
}
