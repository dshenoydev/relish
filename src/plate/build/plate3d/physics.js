// Live rigid-body physics for the 3D plate (cannon-es, MIT). Every piece of food is a body: a sprout rolls, a carrot
// coin lands flat or wobbles, rice pours down in little mounds, and they bump into each other and into the walls between
// them, each held within its own section. It works in plate units (the plate's radius is 1, coordinates turn with the turntable) on one flat floor:
// a section's slab sinking is only drawn (scene.js adds the slab's height), so the springs never shake the bodies.
import { World, Body, Sphere, Box, Cylinder, Plane, Vec3, Material, ContactMaterial, SAPBroadphase } from "cannon-es";
import { PLATE_ZONES } from "../lib.js";
import { inSection, SECTION_R } from "../section.js";

export const MAX_BODIES = 70;       // keeps a phone smooth; more food makes fewer pieces each (foods.js)
export const STEP = 1 / 60;
const RAD = Math.PI / 180;
const EDGE = 0.003, SINK = 0.008;   // gap left beside a section's side; how far a drawn point may dip into the plate
const GRAVITY = -6.5;
const KIND = {                      // friction and bounce against the plate; damping is how fast rolling dies away
  roll: { friction: 0.3, bounce: 0.38, ang: 0.2, lin: 0.1 },
  hard: { friction: 0.5, bounce: 0.22, ang: 0.3, lin: 0.12 },
  soft: { friction: 0.9, bounce: 0.02, ang: 0.9, lin: 0.45 },
};
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function createSim() {
  const world = new World({ gravity: new Vec3(0, GRAVITY, 0) });
  world.allowSleep = true;
  world.broadphase = new SAPBroadphase(world);
  world.solver.iterations = 8;
  const plate = new Material("plate"), mats = {};
  for (const [k, v] of Object.entries(KIND)) {
    mats[k] = new Material(k);
    world.addContactMaterial(new ContactMaterial(mats[k], plate, { friction: v.friction, restitution: v.bounce }));
  }
  world.defaultContactMaterial.friction = 0.4; world.defaultContactMaterial.restitution = 0.2;

  const floor = new Body({ mass: 0, shape: new Plane(), material: plate });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(floor);
  // no walls: a wall between two narrow sections jammed wide pieces in mid-air. keep() holds each piece's drawn
  // points inside its section instead, so nothing crosses and everything can fall to the plate.

  const items = new Map();   // id -> { zone, bits: [{ body, spec, r, at }] }
  let time = 0, queue = [];

  const shapeOf = (s, k) => (s[0] === "sphere" ? new Sphere(s[1] * k) : s[0] === "cyl" ? new Cylinder(s[1] * k, s[1] * k, s[2] * k, 9) : new Box(new Vec3(s[1] * k, s[2] * k, s[3] * k)));
  const radiusOf = (s, k) => (s[0] === "box" ? Math.hypot(s[1], s[3]) : s[1]) * k;

  function remove(id) {
    const it = items.get(id); if (!it) return;
    for (const b of it.bits) if (b.body.world) world.removeBody(b.body);
    items.delete(id); queue = queue.filter((q) => q.id !== id);
    wake();                                  // what was leaning on it settles again
  }
  const stir = (b) => { b.body.wakeUp(); b.since = time; };
  function wake() { for (const it of items.values()) for (const b of it.bits) if (b.in) stir(b); }
  /** Drop one food's pieces over (x, y) in plate coords (0..1), inside its section, one after another. */
  function add(id, specs, { x, y, zone, k = 1, delay = 0, gap = 0.07 }) {
    remove(id);
    let h = hash(id);
    const next = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
    const bits = specs.map((spec, i) => {
      const kind = KIND[spec.mat] || KIND.hard, r = radiusOf(spec.shape, k), ext = spec.ext ? spec.ext * k : r;
      const body = new Body({ mass: spec.mass || 1, material: mats[spec.mat] || mats.hard, linearDamping: kind.lin, angularDamping: kind.ang });
      body.addShape(shapeOf(spec.shape, k));
      body.allowSleep = true; body.sleepSpeedLimit = 0.13; body.sleepTimeLimit = 0.3;
      const spread = 0.05 + 0.1 * Math.min(1, specs.length / 8);
      const p = inSection(x + (next() - 0.5) * spread, y + (next() - 0.5) * spread, zone, ext);
      body.position.set((p.x - 0.5) * 2, 0.55 + next() * 0.15, (p.y - 0.5) * 2);
      body.quaternion.setFromEuler(spec.upright ? 0 : (next() - 0.5) * 1.6, next() * 6.28, spec.upright ? 0 : (next() - 0.5) * 1.6);
      if (spec.upright) body.angularFactor.set(0, 1, 0);
      else body.angularVelocity.set((next() - 0.5) * 7, (next() - 0.5) * 4, (next() - 0.5) * 7);
      body.velocity.set((next() - 0.5) * 0.5, -0.4, (next() - 0.5) * 0.5);
      return { body, spec, r, ext, k, hull: spec.hull, in: false, since: 0 };
    });
    items.set(id, { zone, bits });
    bits.forEach((bit, i) => queue.push({ id, bit, at: time + delay + i * gap }));
    return bits;
  }
  // nothing may end up outside its section or under the plate, however hard it was squeezed. What counts is what is
  // drawn (spec.hull, turned the way the piece lies now), not the simpler shape the physics collides.
  const turn = new Vec3(), at = new Vec3();
  function fence(bit, z) {
    const { body, hull, k } = bit, P = body.position, v = body.velocity;
    const a0 = z.a0 * RAD, a1 = z.a1 * RAD;
    const ax = Math.cos(a0), az = Math.sin(a0), bx = -Math.cos(a1), bz = -Math.sin(a1);   // inward normals of the two sides
    let da = -Infinity, db = -Infinity, low = Infinity;                                   // how far the worst point is past each
    for (let i = 0; i < hull.length; i += 3) {
      turn.set(hull[i] * k, hull[i + 1] * k, hull[i + 2] * k); body.quaternion.vmult(turn, at);
      const x = P.x + at.x, y = P.y + at.y, zz = P.z + at.z;
      da = Math.max(da, EDGE - (ax * x + az * zz)); db = Math.max(db, EDGE - (bx * x + bz * zz)); low = Math.min(low, y);
    }
    if (low < -SINK) { P.y += -SINK - low; if (v.y < 0) v.y = 0; }
    if (da > 0 || db > 0) {
      const dot = ax * bx + az * bz;
      let s = 0, t = 0;                                  // the shortest move that puts both sides right
      if (da > 0 && da * dot >= db) s = da;
      else if (db > 0 && db * dot >= da) t = db;
      else { const det = 1 - dot * dot; s = (da - dot * db) / det; t = (db - dot * da) / det; }
      P.x += s * ax + t * bx; P.z += s * az + t * bz;
      for (const [on, nx, nz] of [[s, ax, az], [t, bx, bz]]) { const into = v.x * nx + v.z * nz; if (on > 0.004 && into < 0) { v.x -= 1.3 * into * nx; v.z -= 1.3 * into * nz; } }
    }
    let past = 0, ox = 0, oz = 0;                        // and not out over the rim
    for (let i = 0; i < hull.length; i += 3) {
      turn.set(hull[i] * k, hull[i + 1] * k, hull[i + 2] * k); body.quaternion.vmult(turn, at);
      const x = P.x + at.x, zz = P.z + at.z, d = Math.hypot(x, zz);
      if (d - SECTION_R > past) { past = d - SECTION_R; ox = x / d; oz = zz / d; }
    }
    if (past > 0) { P.x -= past * ox; P.z -= past * oz; const out = v.x * ox + v.z * oz; if (out > 0) { v.x -= 1.3 * out * ox; v.z -= 1.3 * out * oz; } }
  }
  function keep() {
    for (const it of items.values()) {
      const z = PLATE_ZONES[it.zone]; if (!z) continue;
      for (const bit of it.bits) {
        const { body, ext } = bit;
        if (!bit.in || body.sleepState === Body.SLEEPING) continue;
        if (bit.hull) { fence(bit, z); continue; }
        const x = body.position.x / 2 + 0.5, y = body.position.z / 2 + 0.5, p = inSection(x, y, it.zone, ext);
        if (Math.abs(p.x - x) + Math.abs(p.y - y) > 0.004) { body.position.x = (p.x - 0.5) * 2; body.position.z = (p.y - 0.5) * 2; body.velocity.x *= -0.3; body.velocity.z *= -0.3; }
      }
    }
  }
  // a pile can tremble for ever: slow pieces are put to sleep after a while, and everything after a few seconds more
  function tire() {
    const held = new Set();        // ids of pieces resting on the plate or on a piece below them
    for (const { bi, bj } of world.contacts) { const [low, high] = bi.position.y <= bj.position.y || bi === floor ? [bi, bj] : [bj, bi]; if (low === floor || low.position.y < high.position.y - 0.005) held.add(high.id); }
    for (const it of items.values()) for (const b of it.bits) {
      if (!b.in || b.body.sleepState === Body.SLEEPING) continue;
      const age = time - b.since;
      if (age > 10 || (held.has(b.body.id) && (age > 6 || (age > 2.5 && b.body.velocity.lengthSquared() < 0.12)))) b.body.sleep();
    }
  }
  /** Advance by dt seconds in fixed steps. True while anything is still falling or rolling. */
  let spare = 0;
  function step(dt) {
    spare = Math.min(spare + dt, 4 * STEP);
    while (spare >= STEP) {
      spare -= STEP; time += STEP;
      if (queue.length) queue = queue.filter((q) => { if (q.at > time) return true; world.addBody(q.bit.body); q.bit.in = true; stir(q.bit); return false; });
      world.step(STEP); keep(); tire();
    }
    return queue.length > 0 || [...items.values()].some((it) => it.bits.some((b) => b.in && b.body.sleepState !== Body.SLEEPING));
  }
  /** Run to rest at once (reduced motion: the reader sees only the end). */
  function settle() { for (let i = 0; i < 420; i++) if (!step(STEP)) break; }
  /** A small hop when a slab hits the bottom. */
  function thud(zone) { for (const it of items.values()) if (it.zone === zone) for (const b of it.bits) if (b.in) { stir(b); b.body.velocity.y += 0.45 + Math.random() * 0.2; } }
  const count = () => [...items.values()].reduce((a, it) => a + it.bits.length, 0);
  return { add, remove, wake, step, settle, thud, count, items };
}
