// Drop physics for the 3D plate (cannon-es, MIT). When new foods arrive on the plate they fall from just above it,
// bounce, and roll against the foods that are already settled, so an apple that lands on a banana rolls off it.
// Works in plate units (the plate's radius is 1; coordinates X,Z = (x-.5)*2, (y-.5)*2, before the turntable turns).
// Runs once per batch of new foods (a few ms), not every frame; the result is the resting spot each food eases to.
import { World, Body, Sphere, Plane, Vec3 } from "cannon-es";
import { groundY } from "./look.js";

const TOP = 0.035;          // height of the plate's well (PROFILE[0])
const RIM = 0.985;          // plate radius
const STEP = 1 / 60, MAX_T = 4, SETTLE_V = 0.06;

/**
 * @param incoming [{ id, x, y, r }]  plate coords (0..1) where each food is dropped, r = its radius in plate units
 * @param settled  [{ x, y, r }]      foods already resting on the plate; they act as fixed colliders
 * @returns Map id -> { x, y } resting plate coords
 */
export function settleDrops(incoming, settled) {
  const out = new Map();
  if (!incoming.length) return out;
  const world = new World({ gravity: new Vec3(0, -9.82, 0) });
  world.allowSleep = true;

  const floor = new Body({ mass: 0, shape: new Plane() });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);     // normal to +Y
  floor.position.set(0, TOP, 0);
  world.addBody(floor);

  // a low rim of fixed spheres so foods stop at the plate's edge
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, b = new Body({ mass: 0, shape: new Sphere(0.05) });
    b.position.set(Math.cos(a) * (RIM + 0.02), TOP + 0.09, Math.sin(a) * (RIM + 0.02));
    world.addBody(b);
  }

  for (const s of settled) {
    const X = (s.x - 0.5) * 2, Z = (s.y - 0.5) * 2, y = groundY(Math.hypot(X, Z)) + s.r * 0.9;
    const b = new Body({ mass: 0, shape: new Sphere(s.r * 0.9) });
    b.position.set(X, y, Z);
    world.addBody(b);
  }

  const dyn = incoming.map((f, i) => {
    const R = Math.max(0.02, f.r * 0.9);
    // a food never lands dead centre on another (that balances, which real foods do not): nudge it by a fixed amount per id
    const h = [...String(f.id)].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const X = (f.x - 0.5) * 2 + (((h % 97) / 97) - 0.5) * 0.12, Z = (f.y - 0.5) * 2 + ((((h >> 7) % 89) / 89) - 0.5) * 0.12;
    const b = new Body({ mass: 1, shape: new Sphere(R), linearDamping: 0.35, angularDamping: 0.35 });
    b.allowSleep = true; b.sleepSpeedLimit = SETTLE_V; b.sleepTimeLimit = 0.35;
    b.position.set(X, TOP + R + 0.5 + i * 0.12, Z);   // stagger the drop height a little
    world.addBody(b);
    return { id: f.id, b, R };
  });

  for (let t = 0; t < MAX_T; t += STEP) {
    world.step(STEP);
    if (dyn.every(({ b }) => b.sleepState === Body.SLEEPING || b.velocity.length() < SETTLE_V)) break;
  }

  for (const { id, b, R } of dyn) {
    // keep each food on the plate and inside the rim, whatever the sim did
    const rr = Math.hypot(b.position.x, b.position.z), lim = RIM - R * 0.5;
    let X = b.position.x, Z = b.position.z;
    if (rr > lim) { X *= lim / rr; Z *= lim / rr; }
    out.set(id, { x: X / 2 + 0.5, y: Z / 2 + 0.5 });
  }
  return out;
}
