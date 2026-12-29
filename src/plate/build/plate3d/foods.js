// Builds one food as a three.js group from its look (look.js). Geometry and materials are shared through `kit` and
// freed together when the plate closes. Every group stands on y = 0, centred on x = z = 0.
import {
  Box3, BufferAttribute, CapsuleGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry,
  Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3, Euler, BoxGeometry,
} from "three";
import { sizeOf } from "./look.js";

// the same food always gets the same heap: numbers come from its id, not Math.random
const rng = (s) => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export function makeKit() {
  const geo = new Map(), mat = new Map();
  const G = (k, f) => { if (!geo.has(k)) geo.set(k, f()); return geo.get(k); };
  const M = (color, o = {}) => {
    const k = color + JSON.stringify(o);
    if (!mat.has(k)) mat.set(k, new MeshStandardMaterial({ color, roughness: o.gloss ? .28 : .72, metalness: 0, ...(o.two ? { side: DoubleSide } : {}), transparent: !!o.alpha, opacity: o.alpha || 1, depthWrite: !o.alpha }));
    return mat.get(k);
  };
  const bend = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) + k * (x * x * 1.6 + y * y * .7) + .07 * Math.sin(y * 9)); } g.computeVertexNormals(); return g; };
  const lump = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + k * Math.sin(x * 7 + y * 3) * Math.cos(z * 6 - y * 5); p.setXYZ(i, x * s, y * s, z * s); } g.computeVertexNormals(); return g; };
  const PIECE = {
    ball: () => new SphereGeometry(1, 10, 8), grain: () => new SphereGeometry(1, 8, 6).scale(.42, .42, 1.35), bean: () => new SphereGeometry(1, 10, 8).scale(.62, .55, 1),
    nut: () => new SphereGeometry(1, 8, 6).scale(.6, .36, 1), cube: () => new BoxGeometry(1.5, 1.3, 1.5), stick: () => new CapsuleGeometry(.24, 2.6, 3, 7).rotateX(Math.PI / 2), strip: () => bend(new BoxGeometry(.55, 2.6, .12, 2, 8, 1), .12).rotateX(-Math.PI / 2),
    coin: () => new CylinderGeometry(1, 1, .32, 16), ring: () => new TorusGeometry(.85, .16, 6, 18).rotateX(Math.PI / 2), curl: () => new TorusGeometry(.7, .32, 7, 12, 4).rotateX(Math.PI / 2), strand: () => new TorusGeometry(1.5, .2, 5, 16, 4.4).rotateX(Math.PI / 2),
    leaf: () => bend(new CircleGeometry(1, 12).scale(.62, 1, 1), .35).rotateX(-Math.PI / 2), puff: () => lump(new IcosahedronGeometry(1, 2), .16), cap: () => new SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 1.9).scale(1, .75, 1),
    floret: () => lump(new IcosahedronGeometry(.8, 3), .22), berry: () => new ConeGeometry(.75, 1.5, 10, 3).rotateX(Math.PI),
  };
  return { G, M, piece: (n) => G("p:" + n, PIECE[n]), dispose() { geo.forEach((g) => g.dispose()); mat.forEach((m) => m.dispose()); } };
}

const mesh = (g, m, x = 0, y = 0, z = 0, s = 1) => { const o = new Mesh(g, m); o.position.set(x, y, z); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; return o; };

function heap(kit, look, r, h, rand) {
  const out = new Group(), s = look.size, flatPiece = look.piece === "leaf" || look.piece === "coin" || look.piece === "ring" || look.piece === "strand";
  const dark = new Color(look.color).multiplyScalar(.8).getStyle();
  const dome = kit.G("dome", () => new SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2));
  if (look.piece !== "leaf" && look.piece !== "floret") out.add(mesh(dome, kit.M(dark), 0, 0, 0, [r * .88, h * .84, r * .88]));
  const cover = { grain: 2.6, strand: 3.2, leaf: 2.3, stick: 2.2, strip: 2.4, ball: 1.5 }[look.piece] || 1.55;
  const n = Math.round(Math.min(260, Math.max(3, (cover * r * r) / (s * s))));
  const im = new InstancedMesh(kit.piece(look.piece), kit.M("#ffffff", { gloss: look.gloss, two: look.piece === "leaf" }), n);
  const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), up = new Vector3(0, 1, 0), nrm = new Vector3(), sc = new Vector3(), q2 = new Quaternion(), c = new Color(), base = new Color(look.color);
  const stems = [], edge = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1), phi = Math.acos(1 - t * .97), th = i * 2.39996 + rand() * .5, sr = Math.sin(phi) * (.94 + rand() * .08);
    p.set(r * .92 * sr * Math.cos(th), Math.max(s * .4, h * .9 * Math.cos(phi)), r * .92 * sr * Math.sin(th));
    nrm.set(p.x / r, (p.y / h) * 1.3 + .25, p.z / r).normalize();
    q.setFromUnitVectors(up, nrm);
    q2.setFromEuler(new Euler(flatPiece ? (rand() - .5) * .7 : rand() * .8 - .4, rand() * 6.28, flatPiece ? (rand() - .5) * .7 : rand() * .8 - .4));
    q.multiply(q2);
    const k = s * (.86 + rand() * .3); sc.setScalar(k);
    im.setMatrixAt(i, m.compose(p, q, sc));
    im.setColorAt(i, c.copy(base).multiplyScalar(.88 + rand() * .2));
    if (look.stem) stems.push([p.clone().addScaledVector(nrm, look.piece === "floret" ? -k * .8 : k * .75), q.clone(), k]);
    if (look.edge) edge.push(m.clone());
  }
  im.castShadow = im.receiveShadow = true; out.add(im);
  if (edge.length) { const e = new InstancedMesh(kit.G("edge", () => new CylinderGeometry(1.05, 1.05, .28, 16, 1, true)), kit.M(look.edge, { two: 1 }), edge.length); edge.forEach((x, i) => e.setMatrixAt(i, x)); e.castShadow = true; out.add(e); }
  if (stems.length) {
    const g = look.piece === "floret" ? kit.G("stem", () => new CylinderGeometry(.22, .34, 1, 7)) : kit.G("calyx", () => new ConeGeometry(.6, .3, 6));
    const e = new InstancedMesh(g, kit.M(look.stem), stems.length); stems.forEach(([a, b, k], i) => e.setMatrixAt(i, m.compose(a, b, sc.setScalar(k)))); e.castShadow = true; out.add(e);
  }
  return out;
}

const lathe = (kit, key, pts) => kit.G(key, () => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 40));
function vessel(kit, look, r, h, china, rand) {
  const out = new Group(), k = look.kind;
  if (k === "bowl" || k === "dish") {
    out.add(mesh(lathe(kit, "bowl", [[.02, .02], [.42, .02], [.46, .0], [.5, .05], [.78, .36], [.94, .72], [1, 1], [.95, 1.02], [.88, .74], [.7, .42], [.4, .16], [.0, .12]]), kit.M(china, { gloss: 1, two: 1 }), 0, 0, 0, [r, h, r]));
    out.add(mesh(kit.G("fill", () => new SphereGeometry(1, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2)), kit.M(look.color, { gloss: 1 }), 0, h * .78, 0, [r * .9, h * (look.clear ? .03 : .12), r * .9]));
    if (look.swirl) for (const a of [.5, .26]) out.add(mesh(kit.G("swirl" + a, () => new TorusGeometry(a, .035, 6, 30, 5).rotateX(Math.PI / 2)), kit.M(look.swirl), 0, h * .89, 0, r));
    if (look.lumps) for (let i = 0; i < 16; i++) { const a = i * 2.4, d = r * .78 * Math.sqrt((i + .5) / 16); out.add(mesh(kit.piece("puff"), kit.M(look.lumps), d * Math.cos(a), h * .87, d * Math.sin(a), r * (.08 + rand() * .06))); }
  } else if (k === "glass") {
    out.add(mesh(kit.G("liquid", () => new CylinderGeometry(.9, .76, 1, 28)), kit.M(look.color, look.clear ? { gloss: 1, alpha: .6 } : { gloss: 1 }), 0, h * .44, 0, [r, h * .78, r]));
    const g = mesh(lathe(kit, "glass", [[0, 0], [.8, 0], [.84, .04], [1, 1], [.95, 1], [.8, .07], [0, .06]]), kit.M("#e9f4f6", { gloss: 1, two: 1, alpha: .32 }), 0, 0, 0, [r, h, r]); g.castShadow = false; g.renderOrder = 2; out.add(g);
  } else {
    out.add(mesh(lathe(kit, "mug", [[0, 0], [.8, 0], [.94, .06], [1, .3], [1, 1], [.9, 1], [.88, .3], [.0, .1]]), kit.M(china, { gloss: 1, two: 1 }), 0, 0, 0, [r, h, r]));
    out.add(mesh(kit.G("top", () => new CylinderGeometry(.89, .89, .04, 28)), kit.M(look.color, { gloss: 1 }), 0, h * .86, 0, [r, r, r]));
    out.add(mesh(kit.G("handle", () => new TorusGeometry(.34, .09, 8, 18, Math.PI).rotateZ(-Math.PI / 2)), kit.M(china, { gloss: 1 }), r * .96, h * .52, 0, [r, h * .9, r]));
  }
  return out;
}

function things(kit, look, sz, rand) {
  const out = new Group(), { one: r, n } = sz, k = look.kind;
  const ball = kit.G("round", () => new SphereGeometry(1, 28, 20));
  const at = (i) => { if (n === 1) return [0, 0]; const a = (i / n) * Math.PI * 2 + .4, d = r * (n === 2 ? .95 : n < 5 ? 1.15 : 1.5); return [d * Math.cos(a), d * Math.sin(a)]; };
  for (let i = 0; i < n; i++) {
    const g = new Group(), [x, z] = at(i);
    if (k === "flat") {
      const th = r * .045 * (look.thick || 1), c = mesh(kit.G("flat", () => { const q = new CylinderGeometry(1, 1, 1, 40, 1), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), s = 1 + .025 * Math.sin(a * 5) + .02 * Math.cos(a * 3); p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); } q.computeVertexNormals(); return q; }), kit.M(look.color), 0, th * .5, 0, [r * (look.long || 1), th, r]);
      g.add(c);
      for (let j = 0; j < 12; j++) { const a = rand() * 6.28, d = r * .86 * Math.sqrt(rand()); const s = mesh(kit.G("spot", () => new CylinderGeometry(1, 1, 1, 10)), kit.M(look.spots), d * Math.cos(a) * (look.long || 1), th * 1.02, d * Math.sin(a), [r * (.03 + rand() * (look.thick ? .09 : .06)), th * .12, r * (.03 + rand() * (look.thick ? .09 : .05))]); s.castShadow = false; g.add(s); }
      g.position.set((rand() - .5) * r * .12, i * th * 1.15, (rand() - .5) * r * .12); g.rotation.y = rand() * 6.28;
    } else if (k === "slice") {
      const th = r * .22; g.add(mesh(kit.G("loaf", () => new BoxGeometry(1.8, 1, 1.7)), kit.M(look.crust), 0, th / 2, 0, [r, th, r])); g.add(mesh(kit.G("crumb", () => new BoxGeometry(1.62, 1.04, 1.52)), kit.M(look.color), 0, th / 2, 0, [r, th, r]));
      g.position.set(i * r * .1, i * th * 1.04, (rand() - .5) * r * .12); g.rotation.y = .35 + (rand() - .5) * .3;
    } else if (k === "fillet") {
      const w = look.slim || .62, f = mesh(kit.G("fillet", () => { const q = new SphereGeometry(1, 28, 16), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const X = p.getX(j); p.setZ(j, p.getZ(j) * (1 - .28 * X)); p.setY(j, Math.max(-.35, p.getY(j))); } q.computeVertexNormals(); return q; }), kit.M(look.color, { gloss: look.lines ? 1 : 0 }), 0, r * .13, 0, [r, r * .36, r * w]);
      g.add(f);
      if (look.lines) for (let j = -2; j <= 2; j++) g.add(mesh(kit.G("line", () => new TorusGeometry(1, .03, 5, 20, Math.PI * .5).rotateZ(Math.PI * .25).rotateY(Math.PI / 2)), kit.M(look.lines), j * r * .3, r * .13, 0, [r, r * .355, r * w * Math.sqrt(1 - (j * .3) ** 2) * (1 - .084 * j)]));
      else for (let j = -1; j <= 1; j++) { const s = mesh(kit.piece("stick"), kit.M(new Color(look.color).multiplyScalar(.55).getStyle()), j * r * .34, r * .46, 0, [r * .07, r * .03, r * .2]); s.castShadow = false; s.rotation.y = .5; g.add(s); }
      g.position.set((rand() - .5) * r * .2, i * r * .16, (i - (n - 1) / 2) * r * .5); g.rotation.y = -.35 + rand() * .2;
    } else if (k === "banana") {
      g.add(mesh(kit.G("banana", () => new TorusGeometry(1, .24, 10, 24, 2).rotateZ(Math.PI / 2 - 1).rotateX(-Math.PI / 2).translate(0, .24, .75)), kit.M(look.color), 0, 0, 0, r * 1.25));
      for (const a of [-1, 1]) g.add(mesh(ball, kit.M("#5a4020"), Math.sin(a) * r * 1.25, r * .3, (.75 - Math.cos(a)) * r * 1.25, r * .2)); g.position.set(0, 0, (i - (n - 1) / 2) * r * .75);
    } else if (k === "egg" || k === "avocado") {
      const av = k === "avocado", half = kit.G("half", () => new SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2));
      for (const j of [0, 1]) { const hh = new Group(), sx = av ? 1.35 : 1.25;
        hh.add(mesh(half, kit.M(av ? "#3f5a2a" : look.color, { gloss: 1 }), 0, 0, 0, [r * sx, r * .8, r])); hh.add(mesh(kit.G("face", () => new CylinderGeometry(.97, .97, .02, 32)), kit.M(look.color, { gloss: 1 }), 0, 0, 0, [r * sx, r, r]));
        if (!av || j) hh.add(mesh(ball, kit.M(av ? "#7a4a26" : "#f7b52c"), r * .1, 0, 0, av ? r * .42 : [r * .55, r * .12, r * .55])); hh.position.set(0, r * .8, (j - .5) * r * 2.1); g.add(hh); }
      g.position.set(x * 1.7, 0, z * 1.7); g.rotation.y = rand() * 1.2;
    } else if (k === "scoop") { g.add(mesh(kit.piece("puff"), kit.M(look.color), 0, r * .85, 0, r * 1.1)); g.position.set(x, 0, z); }
    else {
      const sy = look.sy || 1, sx = look.sx || 1;
      const b = look.taper ? kit.G("pear", () => { const q = new SphereGeometry(1, 28, 20), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j), s = y > 0 ? 1 - .5 * y : 1; p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); } q.computeVertexNormals(); return q; }) : ball;
      g.add(mesh(b, kit.M(look.color, { gloss: look.gloss }), 0, r * sy, 0, [r * sx, r * sy, r]));
      if (look.stalk) { const s = mesh(kit.G("stalk", () => new CylinderGeometry(.05, .08, .4, 6)), kit.M(look.stalk), 0, r * sy * 2.06, 0, r); s.rotation.z = .25; g.add(s); const l = mesh(kit.piece("leaf"), kit.M("#5b9c44", { two: 1 }), r * .22, r * sy * 2.08, 0, r * .26); l.rotation.y = 1.4; g.add(l); }
      g.position.set(x, 0, z); g.rotation.y = rand() * 6.28;
    }
    out.add(g);
  }
  return out;
}

// ---- the same food as separate pieces, each with a shape the physics can tumble (physics.js)
const ROUND = new Set(["ball", "floret", "puff", "berry", "cap", "curl"]);
const SOFT = new Set(["leaf", "strand", "strip"]);
function heapBits(kit, look, sz, rand, max) {
  // grains pour: small mounds that fall one after another. Everything bigger falls piece by piece.
  if (look.size < .03 || look.piece === "strand") {
    const n = Math.round(Math.min(max, Math.max(3, sz.r * 22))), r = sz.r * Math.min(.62, 1.5 / Math.sqrt(n)), h = r * .8;
    return Array.from({ length: n }, () => {
      const g = new Group(), m = heap(kit, look, r, h, rand); m.position.y = -h * .45; g.add(m);
      return { obj: g, shape: ["cyl", r * .8, h * .9], mass: 1, mat: "soft", upright: true };
    });
  }
  const s = Math.max(.052, look.size * 1.25), n = Math.round(Math.min(max, Math.max(3, (1.7 * sz.r * sz.r) / (s * s))));
  const geo = kit.piece(look.piece); geo.computeBoundingBox();
  const size = geo.boundingBox.getSize(new Vector3()), mid = geo.boundingBox.getCenter(new Vector3()), base = new Color(look.color);
  return Array.from({ length: n }, () => {
    const g = new Group(), k = s * (.86 + rand() * .28);
    const tone = "#" + base.clone().multiplyScalar(.9 + Math.round(rand() * 3) * .06).getHexString();
    const m = mesh(geo, kit.M(tone, { gloss: look.gloss, two: look.piece === "leaf" }), -mid.x * k, -mid.y * k, -mid.z * k, k); g.add(m);
    if (look.edge) g.add(mesh(kit.G("edge", () => new CylinderGeometry(1.05, 1.05, .28, 16, 1, true)), kit.M(look.edge, { two: 1 }), 0, 0, 0, k));
    if (look.stem && look.piece === "floret") g.add(mesh(kit.G("stem", () => new CylinderGeometry(.22, .34, 1, 7)), kit.M(look.stem), 0, -k * .8, 0, k));
    const hx = size.x * k / 2, hy = Math.max(.008, size.y * k / 2), hz = size.z * k / 2;
    const shape = ROUND.has(look.piece) ? ["sphere", (hx + hy + hz) / 3] : look.piece === "coin" || look.piece === "ring" ? ["cyl", hx, hy * 2] : ["box", hx, hy, hz];
    return { obj: g, shape, mass: 1, mat: SOFT.has(look.piece) ? "soft" : ROUND.has(look.piece) ? "roll" : "hard" };
  });
}

// the points that stick out furthest, in 48 directions: enough to know how far a piece reaches however it is turned
const DIRS = Array.from({ length: 48 }, (_, i) => { const y = 1 - (2 * i + 1) / 48, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });
function furthest(xyz) {
  const best = DIRS.map(() => -Infinity), at = DIRS.map(() => 0);
  for (let i = 0; i < xyz.length; i += 3) for (let d = 0; d < DIRS.length; d++) { const s = xyz[i] * DIRS[d][0] + xyz[i + 1] * DIRS[d][1] + xyz[i + 2] * DIRS[d][2]; if (s > best[d]) { best[d] = s; at[d] = i; } }
  return [...new Set(at)].flatMap((i) => [xyz[i], xyz[i + 1], xyz[i + 2]]);
}
const tips = new WeakMap();   // per geometry, shared by every piece drawn with it
function hullOf(obj) {
  const all = [], v = new Vector3(), m = new Matrix4(), one = new Matrix4();
  obj.traverse((o) => {
    if (!o.isMesh) return;
    let t = tips.get(o.geometry);
    if (!t) tips.set(o.geometry, t = furthest(o.geometry.attributes.position.array));
    for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
      m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(j, one); m.multiply(one); }
      for (let i = 0; i < t.length; i += 3) { v.set(t[i], t[i + 1], t[i + 2]).applyMatrix4(m); all.push(v.x, v.y, v.z); }
    }
  });
  return Float32Array.from(furthest(all));
}

/** { bits, r, h }: the pieces of one food, at most `max` of them. Each piece is centred on its own middle. */
export function buildBits(kit, look, grams, seed, china, max = 14) {
  const out = rawBits(kit, look, grams, seed, china, max), box = new Box3(), size = new Vector3();
  // ext: how far the drawn piece reaches sideways from its middle (what has to stay inside its section)
  out.bits = out.bits.slice(0, max);
  // (a piece that can tumble may come to rest on any side, so its longest side counts)
  for (const b of out.bits) { b.obj.updateMatrixWorld(true); box.setFromObject(b.obj); box.getSize(size); b.ext = b.upright ? Math.hypot(size.x, size.z) / 2 * .96 : Math.max(size.x, size.y, size.z) / 2 * 1.08; b.hull = hullOf(b.obj); }
  return out;
}
function rawBits(kit, look, grams, seed, china, max) {
  const sz = sizeOf(look, grams), rand = rng(seed);
  if (look.kind === "heap") return { bits: heapBits(kit, look, sz, rand, max), r: sz.r, h: sz.h };
  if (["bowl", "dish", "glass", "mug"].includes(look.kind)) {
    const g = new Group(), v = vessel(kit, look, sz.r, sz.h, china, rand); v.position.y = -sz.h / 2; g.add(v);
    return { bits: [{ obj: g, shape: ["cyl", sz.r * .95, sz.h], mass: 3, mat: "soft", upright: true }], r: sz.r, h: sz.h };
  }
  const box = new Box3(), size = new Vector3(), mid = new Vector3();
  const bits = things(kit, look, sz, rand).children.slice(0, max).map((g) => {
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); box.setFromObject(g); box.getSize(size); box.getCenter(mid);
    for (const c of g.children) c.position.sub(mid);
    const round = look.kind === "whole" || look.kind === "scoop";
    const shape = round ? ["sphere", (size.x + size.y + size.z) / 6] : ["box", size.x / 2 * .9, Math.max(.01, size.y / 2), size.z / 2 * .9];
    return { obj: g, shape, mass: round ? 2 : 1.5, mat: round ? "roll" : "hard", upright: look.kind === "flat" || look.kind === "slice" };
  });
  return { bits, r: sz.r, h: sz.h };
}

/** { group, r, h } for a look at a weight. `china` is the colour of bowls and mugs in this world. */
export function buildFood(kit, look, grams, seed, china) {
  const sz = sizeOf(look, grams), rand = rng(seed);
  const g = look.kind === "heap" ? heap(kit, look, sz.r, sz.h, rand) : ["bowl", "dish", "glass", "mug"].includes(look.kind) ? vessel(kit, look, sz.r, sz.h, china, rand) : things(kit, look, sz, rand);
  return { group: g, r: sz.r, h: sz.h };
}
// instanced meshes hold their own buffers; shared geometry and materials are freed by the kit
export const freeFood = (g) => g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
export { BufferAttribute };
