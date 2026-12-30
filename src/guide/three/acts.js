// Every move the guide can make, as small functions over one skeleton (scripts/guide/three/build_body.py), so a new body
// gets all of them for free. An action adds to a pose at time t with weight k (0..1, for fading in and out).
// Bone values are [rx, ry, rz, px, py, pz, sx, sy, sz]; every bone's axes are the world's (Y up, +Z to the reader).
// L is the reader's left.

import { landing } from "../landing.js";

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
// A hop, in fractions of its length u (0..1). The knees bend until take-off (TAKE_OFF), the body flies a parabola until
// the feet touch (HOP_CONTACT), and the touchdown is the shared spring from ../landing.js, started on the contact frame.
const TAKE_OFF = 0.18, HOP_CONTACT = 0.82;
// seconds of crouch before a move's lift-off (moves.js hop: 0.22 of its 680 ms); the leap pose waits this long to stretch
const CROUCH_S = 0.15;
const airAt = (u) => { const a = (u - TAKE_OFF) / (HOP_CONTACT - TAKE_OFF); return a > 0 && a < 1 ? 4 * a * (1 - a) : 0; };
// the spring runs at twice its speed, so the squash has settled inside about 150 ms (the shared curve is 0.6 s)
const IMPACT_SPEED = 2;
// exaggeration on impact: the shared curve (landing.js) is kept for the drawn art, so the 3D body is flattened by this
// multiple of it (about 1.5x: the body drops to about 0.8 of its height on a hop, where it read as 0.86 and invisible)
const IMPACT_GAIN = 1.5;
/** a whole-body hop: height h over 0..1; dur: its length in seconds (converts the spring to real time) */
function hop(p, u, h, k, dur = 0.62) {
  if (u < 0 || u > 1) return;
  const air = airAt(u);                                                        // a thrown body: a parabola, not a sine
  const tau = (u - HOP_CONTACT) * dur;                                         // seconds since the feet touched (< 0 in the air)
  // anticipation: a crouch of about 0.11 s before take-off, the same gravity after it
  const crouch = pulse(u, 0, TAKE_OFF, 0.08);
  // a fall's speed is sqrt(2 g h), so the squash it leaves is sized by the square root of the height
  const s = 0.6 * Math.sqrt(h / 0.42);
  const imp = landing(tau * IMPACT_SPEED, s).q;
  move(p, "root", 0, h * air * k, 0);
  const b = (u - TAKE_OFF) / (HOP_CONTACT - TAKE_OFF) - 0.1, was = b > 0 && b < 1 ? 4 * b * (1 - b) : 0;
  move(p, "top", 0, -(air - was) * 0.1 * k, 0);                               // what sticks up trails behind
  squash(p, (crouch * 0.2 + imp * IMPACT_GAIN - air * 0.07) * k);
  // follow-through: the hair and bandana (the top bone) get the same spring, a few frames late, and settle
  rot(p, "top", 0.6 * landing((tau - 0.08) * IMPACT_SPEED, s).q * k, 0, 0);     // 0.08 s (about 2-3 frames at 30 fps) behind the body
  // overlap: the legs lag the body by about 0.05 s
  const legAir = airAt(u - 0.08);
  for (const S of ["L", "R"]) rot(p, "leg_" + S, -legAir * 0.5 * k, 0, side(S) * legAir * 0.25 * k);
}

// ---- blinking
// Both eyes at once, shut fast and opened more slowly, at uneven intervals. Read for the timing: spontaneous blinks close
// 40-47% faster than they open (Sforza et al. 2008, abstract), and in alert people last about 200 ms, 63 ms closing and
// 138 ms opening (Caffier et al. 2003, as quoted by Nyström et al. 2024). The short hold keeps a shut frame on 30 fps.
// The cartoon timing of a flat face (master ruling, 30 Dec): a fast close of about 70 ms, a hold of about 40 ms, and a
// slower open of about 120 ms. The eyes squash flat for it (lids.js). Blink intervals at rest run about 2-8 s, irregular, and roughly
// one blink in eight is followed by a quick second one (a double blink, 0.3-0.45 s later).
export const BLINK = { close: 0.07, shut: 0.04, open: 0.12 };
export const BLINK_LEN = BLINK.close + BLINK.shut + BLINK.open;
/** how far the lids are down u seconds into a blink: a half cosine each way, so the lid moves fastest mid-way and
 *  eases into shut and into open (a real lid does not stop dead at either end) */
export function blinkLid(u) {
  if (u <= 0 || u >= BLINK_LEN) return 0;
  if (u < BLINK.close) return 0.5 - 0.5 * Math.cos(Math.PI * (u / BLINK.close));
  if (u < BLINK.close + BLINK.shut) return 1;
  return 0.5 + 0.5 * Math.cos(Math.PI * ((u - BLINK.close - BLINK.shut) / BLINK.open));
}
/** seconds at rest until the next blink: triangular between 2 and 8 s (the mean of two uniform draws, so most gaps sit
 *  mid-range and the extremes are rare); about 1 in 8 is instead a double blink, a short 0.3-0.45 s wait */
const restGap = (rand) => 2 + 6 * (rand() + rand()) / 2;
const doubleGap = (rand) => 0.3 + 0.15 * rand();
/** seconds from one blink's end to the next blink's start: the one rule for the 3D guide and the flat one alike */
export const blinkWait = (rand) => (rand() < 0.125 ? doubleGap(rand) : restGap(rand));
/** the flat guide has one shut picture (sheet pose 1): it shows for the close and the hold, about 130 ms */
export const FLAT_SHUT_MS = 130;
// acts that squash the head: no blink starts while one runs
const SQUASHY = new Set(["hop", "cheer", "clap", "land", "leap", "skid", "toss", "tug", "touch", "giggle"]);
export const squashed = (p) => Math.abs((p.bones.body?.[7] ?? 1) - 1) > 0.035;

function blinker(rand) {
  let u = -1, wait = restGap(rand), since = 9, asked = -1, seen = null;
  return {
    /** a blink in `after` seconds (a jump of the eyes, a landing), unless one has only just been */
    ask(after = 0) { asked = asked < 0 ? after : Math.min(asked, after); },
    get on() { return u >= 0; },
    step(dt, p, hold) {
      const f = p.face;
      // a big shift of the gaze takes a blink with it (`seen` trails where the eyes were)
      if (!seen) seen = [f.lookX, f.lookY];
      if (Math.hypot(f.lookX - seen[0], f.lookY - seen[1]) > 0.5) { seen = [f.lookX, f.lookY]; this.ask(); }
      else { const k = Math.min(1, dt * 4); seen[0] += (f.lookX - seen[0]) * k; seen[1] += (f.lookY - seen[1]) * k; }
      since += dt; wait -= dt;
      if (asked > 0) asked = Math.max(0, asked - dt);
      if (u >= 0) {
        // squashed in the middle of one: straight back open from where the lids are, at double speed
        if (squashed(p)) {
          if (u < BLINK.close) u = BLINK.close + BLINK.shut + (1 - u / BLINK.close) * BLINK.open;
          else u = Math.max(u, BLINK.close + BLINK.shut) + dt;
        }
        u += dt;
        if (u >= BLINK_LEN) {
          u = -1; since = 0;
          // what comes next: about 1 blink in 8 is a double (a quick second one), otherwise an irregular rest gap
          wait = blinkWait(rand);
        }
      } else if ((asked === 0 || wait <= 0) && since > 0.2) {
        if (!hold && !squashed(p) && f.lid < 0.5) { u = 0; asked = -1; }
      } else if (asked === 0) asked = -1;
      if (u >= 0) f.lid = Math.max(f.lid, blinkLid(u));
    },
  };
}

/** The base: breathing, weight shifting from foot to foot, looking round. Only at rest: `rest` (0..1) falls while the
 *  guide is doing something, so no idle sway or sly glance is laid over an act. (Blinks: the animator.) */
export function breathe(p, t, rest = 1) {
  const b = sin(t * 2.1) * rest;
  size(p, "body", 1 - b * 0.01, 1 + b * 0.02);
  const w = sin(t * 0.55) * rest;
  move(p, "hips", w * 0.022, -Math.abs(w) * 0.008, 0); rot(p, "body", 0, sin(t * 0.37) * 0.07 * rest, -w * 0.022);
  rot(p, "arm_L", 0, 0, -b * 0.045); rot(p, "arm_R", 0, 0, b * 0.045);
  // a glance now and then: quick to move, slow to leave
  const g = Math.floor(t / 2.9), r = (n) => (sin(g * 127.1 + n * 311.7) * 43758.5) % 1;
  const on = ease(((t % 2.9) - 0.2) / 0.16) * ease((2.9 - (t % 2.9)) / 0.16) * (g % 3 === 2 ? 1 : 0) * ease(rest * 2 - 1);
  p.face.lookX += r(1) * 0.8 * on; p.face.lookY += r(2) * 0.4 * on;
  // every other glance is a sly one: lids half down, brows level
  if (g % 6 === 5) { p.face.lid += 0.4 * on; p.face.browTilt += 0.35 * on; }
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
    face(p, { open: Math.min(1, syl * 1.3) * (1 - round * 0.6), oh: syl * round * 0.7, brow: Math.max(0, sin(t * 1.9)) * 0.45 }, k);
    rot(p, "body", sin(t * 4.6) * 0.022 * k, 0, 0);
    arm(p, "L", k * Math.max(0, sin(t * 1.3)), { up: 0.35, fwd: 0.5, bend: 0.5 });
  } },
  think: { dur: 0, fn(p, t, k) {
    const tap = Math.max(0, sin(t * 2.3)) * sin(t * 13);
    arm(p, "R", k, { up: -0.05, fwd: 0.85, bend: 0.5, inw: 1.9, hand: tap * 0.3 });
    rot(p, "body", sin(t * 1.3) * 0.025 * k, sin(t * 0.9) * 0.06 * k, (0.07 + sin(t * 1.7) * 0.025) * k);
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
  // the words light up: once it has landed it looks down at them, nods, and opens the near hand their way. No crouch and
  // no stretched arm (the old reach-down read as a second, strange landing). o.x points to the words
  touch: { dur: TOUCH_END, fn(p, t, k, o) {
    const x = o.x ?? -1, S = x < 0 ? "L" : "R", s = side(S), lean = o.lean ?? 1;
    const out = touchWeight(t) * k, nod = pulse(t, TOUCH_AT - 0.12, TOUCH_AT + 0.34, 0.2) * k;
    arm(p, S, out, { up: 0.2, fwd: 0.5, bend: 0.2 });
    rot(p, "body", 0.05 * out + 0.06 * nod, s * 0.1 * out, -s * 0.07 * out * lean);
    squash(p, 0.035 * nod);
    p.face.lookX += s * 0.6 * out; p.face.lookY -= out;
    face(p, { grin: 0.8 * ease((t - TOUCH_AT) / 0.3), brow: 0.5 }, out);
  } },
  cheer: { dur: 1.6, fn(p, t, k) {
    const up = ease(t / 0.18) * ease((1.6 - t) / 0.28) * k;
    // the arms reach the rig's limit (arm() caps "up" at 1.8 rad, so the old +/-0.18 wobble was clipped to nothing).
    // Now the arms lag the body by 0.05 s (overlap), hold at the top between the hops, and the wobble runs through the
    // elbows and wrists instead. The second touchdown sends a damped flick out through the hands (follow-through).
    // follow-through: the wobble stops on the last touchdown (1.248 s); from then the hands run one damped overshoot and rest
    const tu = ease((t - 0.08) / 0.18) * ease((1.6 - t) / 0.28) * k, wob = sin(t * 14) * (1 - ease((t - 1.2) / 0.06)), hang = pulse(t, 0.25, 1.3, 0.25) * k;
    const flick = landing(t - 1.248, 0.8).q;
    arm(p, "L", tu, { up: 2.0, bend: 0.25 + 0.2 * wob, hand: 0.35 * wob + 0.9 * flick });
    arm(p, "R", tu, { up: 2.0, bend: 0.25 - 0.2 * wob, hand: -0.35 * wob - 0.9 * flick });
    rot(p, "body", -0.09 * hang, 0, 0); squash(p, -0.05 * hang);                                   // a stretch at the top, leaning back into the reach
    rot(p, "top", -0.08 * hang, 0, 0);                                                              // the hair lifts last
    hop(p, (t - 0.05) / 0.68, 0.42, k, 0.68); hop(p, (t - 0.74) / 0.62, 0.24, k);
    face(p, { grin: 1, happy: 0.85, brow: 0.8 }, up);
  } },
  clap: { dur: 1.5, fn(p, t, k) {
    // about three and a half claps a second; |sin| turns sharply at zero, which is the smack
    const up = ease(t / 0.2) * ease((1.5 - t) / 0.25) * k, open = Math.abs(sin(t * 11)), hit = (1 - open) ** 5;
    for (const S of ["L", "R"]) arm(p, S, up, { up: 0.1, fwd: 1.15, inw: 1.2, bend: 0.25 });
    p.meet = { k: ease(up), open };
    squash(p, hit * 0.032 * up); move(p, "top", 0, -hit * 0.02 * up, 0);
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
    // anticipation: the arms swing a little down and back during the crouch, then up; overlap: they lag the body by 0.08 s
    // (2-3 frames at 30 fps)
    const dip = pulse(t / 0.62, 0, TAKE_OFF, 0.08) * k;
    // arcs: the forearms curl through the swing (bend), so each hand travels on a curve rather than a straight line
    for (const S of ["L", "R"]) {
      arm(p, S, dip, { up: -0.35 });
      const sw = sin(clamp((t - 0.08) / 0.62) * PI) * k;
      arm(p, S, sw, { up: 0.8, bend: 0.5 * sin(clamp((t - 0.08) / 0.62) * PI) * k });
    }
    face(p, { open: 0.5 }, sin(clamp(t / 0.62) * PI) * k);
  } },
  // ---- travelling (moves.js moves the guide; these are what its body does on the way; lengths match the moves)
  peek: { dur: 1.85, fn(p, t, k) {
    // moves.js shows only what is above the picture's edge, down to just under the eyes: the body only bobs up a little
    // (times follow moves.js's "peek": up by 0.66 s, looking until 0.96 s, over the edge by 1.36 s)
    const hide = k * ease((1.2 - t) / 0.2), lift = k * ease((t - 0.45) / 0.25) * ease((1.25 - t) / 0.3);
    const look = sin(clamp((t - 0.55) / 0.45) * PI * 2), lean = ease((t - 0.45) / 0.25) * hide;
    move(p, "root", 0, 0.06 * lift, 0);
    for (const S of ["L", "R"]) { arm(p, S, hide, { up: 1.5, bend: 0.85, fwd: 0.45, hand: -0.5 }); }   // two paws up on the edge
    rot(p, "body", 0.06 * hide, look * 0.2 * hide, (0.13 - 0.1 * ease((t - 0.8) / 0.25)) * lean);        // one eye first
    face(p, { oh: 0.3, brow: 0.9, lookX: look }, hide);
    const over = pulse(t, 1.1, 1.85, 0.16) * k;                                                        // and over it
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
    // the move's crouch (moves.js holds the whole sprite at about 0.86 height for 0.15 s) comes first: no stretch
    // during it, then the stretch of the air. Without this the body stretched while the sprite was crouching.
    squash(p, -0.1 * ease((t - CROUCH_S) / 0.14) * k);
    for (const S of ["L", "R"]) { arm(p, S, k, { up: 1.35, bend: 0.3 }); rot(p, "leg_" + S, -0.55 * k, 0, side(S) * 0.28 * k); }
    face(p, { grin: 0.8, open: 0.3, brow: 0.8, lookY: -0.7 }, k);
  } },
  // every touchdown, on the shared curve (../landing.js). o.s: how hard (0..1); o.air: it comes from the "leap" pose,
  // which this starts from (stretched, arms up, legs tucked) so nothing snaps. The feet never leave the floor again
  land: { dur: 0.75, fn(p, t, k, o) {
    const s = o.s ?? 0.5, air = o.air ? 1 : 0;
    const { q, give } = landing(t, s, -0.1 * air), head = landing(t - 0.045, s).q;                   // the head follows
    // the arms come down from the leap pose: on a hard landing they are pulled in fast and only 20% of the raised pose is kept
    const hard = clamp((s - 0.2) / 0.3), fall = air * (1 - ease(t / (0.28 - 0.14 * hard))) * k, tuck = air * (1 - ease(t / 0.09)) * k;
    const raise = 1 - 0.8 * hard;
    const w = k * ease((0.75 - t) / 0.2);
    // squash sized by the fall speed (s): about 12% flatter for a gentle touch, about 22% for a hard one. The shared
    // curve's peak is 0.05 + 0.17 s, so amp rescales it to that depth; the spring still settles on the same frames
    const amp = (0.12 + 0.2 * s) / (0.05 + 0.17 * s);
    squash(p, q * k * amp);
    move(p, "top", 0, -head * 0.25 * w, 0);
    rot(p, "top", 0.6 * landing(t - 0.09, s).q * w, 0, 0);                                            // follow-through: the hair settles last
    for (const S of ["L", "R"]) {
      // arms stay by the body: no sideways flare and no reach down on a hard landing (the judge's "reach down");
      // only the elbows tuck a little with the give of the knees
      arm(p, S, 1, { up: 1.35 * fall * raise, bend: 0.3 * fall + 0.25 * give * w });
      rot(p, "leg_" + S, -0.55 * tuck, 0, side(S) * (0.28 * tuck + give * (0.1 + 0.14 * s) * k));
    }
    face(p, { happy: 0.85 * ease((t - 0.22) / 0.18), grin: 0.7, lookY: -0.4 * (1 - ease(t / 0.3)) }, w);
  } },
};

/** Runs actions over the breathing base, crossfading so nothing snaps. */
export function animator(rand = Math.random) {
  const live = [];   // { name, t, k, want, opts, done }
  let clock = rand() * 7, rest = 1;
  const blinks = blinker(rand);
  return {
    blink: () => blinks.ask(),
    get blinking() { return blinks.on; },
    /** start an action; timed ones end by themselves. Looping ones replace other looping ones. */
    play(name, opts = {}) {
      const def = ACTS[name];
      if (!def) return Promise.resolve();
      if (!def.dur) live.forEach((a) => { if (!ACTS[a.name].dur) a.want = 0; });
      return new Promise((done) => live.push({ name, t: 0, k: opts.cut ? 1 : 0, want: 1, opts, done }));
    },
    stop(name, now) { live.forEach((a) => { if (!name || a.name === name) { a.want = 0; if (now) a.k = 0; } }); },
    clear() { live.forEach((a) => a.done()); live.length = 0; },
    step(dt) {
      clock += dt;
      const p = blank();
      // settling back to rest is slower than leaving it
      const calm = 1 - Math.max(0, ...live.map((a) => (a.name === "idle" ? 0 : ease(a.k))));
      rest += (calm - rest) * Math.min(1, dt * (calm < rest ? 10 : 2.5));
      breathe(p, clock, rest);
      for (let i = live.length - 1; i >= 0; i--) {
        const a = live[i], def = ACTS[a.name];
        a.t += dt;
        a.k = clamp(a.k + (a.want ? dt : -dt) / (a.opts.fade || 0.16));
        if ((def.dur && a.t >= def.dur) || (!a.want && a.k <= 0)) {
          if (a.name === "land" || a.name === "hop" || a.name === "cheer") blinks.ask(0.05);
          live.splice(i, 1); a.done();
        }
      }
      for (const a of live) ACTS[a.name].fn(p, a.t, ease(a.k), a.opts);
      const f = p.face;
      for (const n in f) f[n] = clamp(f[n], n === "brow" || n === "browTilt" || n.startsWith("look") ? -1 : 0, 1);
      blinks.step(dt, p, live.some((a) => SQUASHY.has(a.name)));
      return p;
    },
    /** a still picture of one action at time t (sheets and the turnaround) */
    still(name, t, opts = {}) { const p = blank(); ACTS[name]?.fn(p, t, 1, opts); return p; },
    get busy() { return live.map((a) => a.name); },
  };
}
