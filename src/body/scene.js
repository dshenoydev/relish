// The 3D body for the digestion simulator (/body). Imported only by BodyPage through a dynamic import(), so three.js
// lands in its own chunk and never in another page's bundle.
//
// Everything is procedural and low-poly: tubes swept along curves for the tract and the vessels, displaced spheres for
// solid organs, capsules for the limbs. Geometry here is ILLUSTRATIVE, not anatomical measurement: shapes keep the
// right order and rough placement (stomach on the body's left, liver on its right, caecum low right...) but no size or
// distance is to scale. No physiological number lives in this file; rates come from rates.json through sim.js and
// arrive here as a `view` object (what is where, right now).
//
// Two worlds: colours are read from CSS custom properties on the container (--bd-* tokens in body.css, one block per
// world), so CSS stays the single source of truth. Grounded = soft "subsurface-ish" physical shading (sheen + clearcoat),
// muted clinical palette. Approachable = toon shading, outlines and little faces on a few organs.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, CatmullRomCurve3, BufferGeometry, Float32BufferAttribute,
  IcosahedronGeometry, SphereGeometry, CapsuleGeometry, CylinderGeometry, TorusGeometry, Mesh, Group, InstancedMesh, Object3D,
  MeshPhysicalMaterial, MeshToonMaterial, MeshBasicMaterial, DataTexture, RedFormat, NearestFilter, HemisphereLight,
  DirectionalLight, AmbientLight, BackSide, DoubleSide, LatheGeometry, Vector2, MathUtils, DynamicDrawUsage,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const V = (x, y, z) => new Vector3(x, y, z);
const curve = (pts, closed = false) => new CatmullRomCurve3(pts.map((p) => V(...p)), closed, "centripetal");

// ---------- the map of the body (scene units; person faces +z, their left is +x) ----------
const TRACT = {
  oesophagus: curve([[0, 1.43, 0.06], [0, 1.36, 0.0], [0.005, 1.2, -0.03], [0.012, 1.0, -0.035], [0.035, 0.85, -0.01], [0.06, 0.785, 0.01]]),
  stomach: curve([[0.06, 0.785, 0.01], [0.12, 0.79, 0.02], [0.165, 0.73, 0.03], [0.16, 0.63, 0.045], [0.1, 0.565, 0.055], [0.03, 0.565, 0.055], [-0.015, 0.585, 0.05]]),
  duodenum: curve([[-0.015, 0.585, 0.05], [-0.06, 0.575, 0.035], [-0.08, 0.53, 0.03], [-0.06, 0.48, 0.03], [-0.01, 0.47, 0.03], [0.04, 0.475, 0.035]]),
  colon: curve([[-0.125, 0.205, 0.045], [-0.14, 0.3, 0.035], [-0.145, 0.42, 0.03], [-0.125, 0.5, 0.055], [-0.05, 0.47, 0.105], [0.04, 0.47, 0.105],
    [0.125, 0.51, 0.06], [0.155, 0.47, 0.025], [0.16, 0.33, 0.02], [0.145, 0.22, 0.03], [0.08, 0.16, 0.06], [0.02, 0.14, 0.02], [0.0, 0.09, -0.02], [0.0, 0.03, -0.03]]),
};
// the small intestine: six looping passes across the lower belly, from the duodenum's end to the caecum
{
  const pts = [[0.04, 0.475, 0.035]];
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const y = 0.43 - i * 0.04, dir = i % 2 ? 1 : -1, n = 7;
    for (let k = 0; k <= n; k++) {
      const s = k / n, x = dir * (0.1 - 0.2 * s);
      pts.push([x, y + 0.012 * Math.sin(s * Math.PI * 3 + i), 0.07 + 0.022 * Math.sin(s * Math.PI * 2 + i * 1.3)]);
    }
  }
  pts.push([-0.11, 0.2, 0.05], [-0.125, 0.205, 0.045]);
  TRACT.small = curve(pts);
}
// the order the food travels (sim.js uses the same ids)
export const SEGMENTS = ["oesophagus", "stomach", "duodenum", "small", "colon"];

const VESSELS = {
  portal: curve([[0.0, 0.33, 0.04], [-0.02, 0.42, 0.0], [-0.04, 0.52, -0.01], [-0.07, 0.6, 0.0], [-0.09, 0.645, 0.01]]),
  colonPortal: curve([[0.15, 0.36, 0.0], [0.08, 0.42, -0.02], [-0.02, 0.44, -0.005], [-0.04, 0.52, -0.01]]),
  hepatic: curve([[-0.07, 0.69, -0.03], [-0.03, 0.78, -0.05], [-0.01, 0.88, -0.03], [0.02, 0.96, 0.02]]),
  aorta: curve([[0.04, 1.0, 0.02], [0.05, 1.08, -0.01], [0.02, 1.07, -0.06], [0.015, 0.9, -0.075], [0.01, 0.6, -0.08], [0.0, 0.32, -0.07], [0.0, 0.2, -0.05]]),
  legL: curve([[0.0, 0.2, -0.05], [0.06, 0.1, -0.02], [0.09, -0.02, 0.0], [0.09, -0.16, 0.02]]),
  legR: curve([[0.0, 0.2, -0.05], [-0.06, 0.1, -0.02], [-0.09, -0.02, 0.0], [-0.09, -0.16, 0.02]]),
  carotid: curve([[0.04, 1.0, 0.02], [0.03, 1.15, 0.0], [0.02, 1.32, 0.0], [0.0, 1.52, 0.0]]),
  armL: curve([[0.05, 1.08, -0.01], [0.13, 1.16, -0.02], [0.2, 1.17, -0.01], [0.235, 1.05, 0.0]]),
  armR: curve([[0.05, 1.08, -0.01], [-0.06, 1.15, -0.02], [-0.2, 1.17, -0.01], [-0.235, 1.05, 0.0]]),
  fatL: curve([[0.01, 0.38, -0.075], [0.1, 0.34, -0.03], [0.175, 0.31, 0.02]]),
  fatR: curve([[0.01, 0.38, -0.075], [-0.1, 0.34, -0.03], [-0.175, 0.31, 0.02]]),
  renalL: curve([[0.012, 0.5, -0.08], [0.06, 0.49, -0.08], [0.085, 0.48, -0.07]]),
  renalR: curve([[0.012, 0.5, -0.08], [-0.06, 0.49, -0.08], [-0.085, 0.48, -0.07]]),
  ureterL: curve([[0.085, 0.44, -0.065], [0.07, 0.3, -0.04], [0.04, 0.16, 0.03], [0.015, 0.13, 0.055]]),
  ureterR: curve([[-0.085, 0.44, -0.065], [-0.07, 0.3, -0.04], [-0.04, 0.16, 0.03], [-0.015, 0.13, 0.055]]),
  lymph: curve([[0.0, 0.33, 0.04], [0.0, 0.42, -0.06], [0.005, 0.7, -0.07], [0.02, 0.98, -0.06], [0.06, 1.11, -0.02], [0.04, 1.0, 0.02]]),
};

// where each organ sits (centre), for labels and camera focus
const ORGANS = {
  brain: [0, 1.6, 0], mouth: [0, 1.45, 0.075], oesophagus: [0.005, 1.15, -0.03], heart: [0.03, 0.97, 0.04],
  liver: [-0.09, 0.67, 0.025], stomach: [0.13, 0.67, 0.04], pancreas: [0.05, 0.55, -0.025], small: [0, 0.33, 0.08],
  colon: [0.155, 0.36, 0.02], kidneys: [-0.09, 0.47, -0.07], bladder: [0, 0.125, 0.06], muscle: [-0.09, -0.12, 0.01],
  adipose: [0.18, 0.31, 0.03],
};
export const ORGAN_IDS = Object.keys(ORGANS);

// particle routes: a chain of [curve, from u, to u]; the last step ends where the particle is used or stored
const R = (...steps) => steps;
const ROUTES = {
  toLiver: R(["portal", 0, 1]),
  toLiverFromColon: R(["colonPortal", 0, 1], ["portal", 0.62, 1]),
  liverToHeart: R(["hepatic", 0, 1]),
  toMuscleL: R(["aorta", 0, 1], ["legL", 0, 1]), toMuscleR: R(["aorta", 0, 1], ["legR", 0, 1]),
  toArmL: R(["aorta", 0, 0.22], ["armL", 0, 1]), toArmR: R(["aorta", 0, 0.22], ["armR", 0, 1]),
  toBrain: R(["carotid", 0, 1]),
  toFatL: R(["aorta", 0, 0.82], ["fatL", 0, 1]), toFatR: R(["aorta", 0, 0.82], ["fatR", 0, 1]),
  toKidneyL: R(["aorta", 0, 0.6], ["renalL", 0, 1]), toKidneyR: R(["aorta", 0, 0.6], ["renalR", 0, 1]),
  toBladderL: R(["ureterL", 0, 1]), toBladderR: R(["ureterR", 0, 1]),
  lymph: R(["lymph", 0, 1]),
};
// a particle's whole trip by kind and destination (destinations chosen by sim.js weights)
const TRIPS = {
  liver: ["toLiver"],
  muscle: ["toLiver", "liverToHeart", "@muscle"],
  brain: ["toLiver", "liverToHeart", "toBrain"],
  adipose: ["toLiver", "liverToHeart", "@fat"],
  kidney: ["toLiver", "liverToHeart", "@kidney", "@bladder"],
  lymphFat: ["lymph", "@fat"],
  lymphMuscle: ["lymph", "@muscle"],
  scfa: ["toLiverFromColon"],
};

const TOKENS = ["shell", "tract", "colon", "liver", "pancreas", "kidney", "bladder", "heart", "brain", "muscle", "adipose", "artery", "vein",
  "portal", "lymph", "outline", "glucose", "fructose", "amino", "fat", "water", "fibre", "scfa", "heat", "food", "dumbbell"];

// ---------- geometry helpers ----------
function varTube(c, radius, segs = 72, rad = 10) {
  const fr = c.computeFrenetFrames(segs, false);
  const pos = [], nor = [], idx = [];
  const p = new Vector3(), n = new Vector3();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs; c.getPointAt(u, p); const r = radius(u);
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2;
      n.copy(fr.normals[i]).multiplyScalar(-Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)).normalize();
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); nor.push(n.x, n.y, n.z);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
// a lumpy organ: icosphere, scaled, pushed by a few smooth waves (`shape` may move vertices further)
function blob(scale, seed = 1, detail = 3, shape) {
  const g = new IcosahedronGeometry(1, detail), a = g.attributes.position, v = new Vector3();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i);
    const k = 1 + 0.06 * Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 2) + 0.04 * Math.sin(v.z * 4.3 + seed * 3);
    v.multiplyScalar(k);
    if (shape) shape(v);
    v.multiply(scale);
    a.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function toonRamp() {
  const t = new DataTexture(new Uint8Array([90, 170, 255]), 3, 1, RedFormat);
  t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true;
  return t;
}

export function createBodyScene(host, { onFrame, onPick, reduced = false } = {}) {
  const canvas = document.createElement("canvas");
  canvas.className = "bd-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  // preserveDrawingBuffer: the UV lens copies a still of this canvas
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.02, 20);
  camera.position.set(0.9, 0.95, 2.3);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.72, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 0.35; controls.maxDistance = 4.5;
  controls.screenSpacePanning = true;
  controls.update();

  const hemi = new HemisphereLight(0xffffff, 0x8a7f78, 1.1); scene.add(hemi);
  const key = new DirectionalLight(0xffffff, 1.5); key.position.set(1.2, 2.2, 2); scene.add(key);
  const rim = new DirectionalLight(0xffffff, 0.6); rim.position.set(-1.5, 1, -1.5); scene.add(rim);
  const amb = new AmbientLight(0xffffff, 0.15); scene.add(amb);

  const ramp = toonRamp();
  const body = new Group(); scene.add(body);
  const parts = [];   // { mesh, token, kind: 'organ'|'tract'|'vessel'|'shell'|'face', glow?: organ id }
  const add = (geo, token, kind, glow, parent = body) => {
    const m = new Mesh(geo); m.userData = { token, kind, glow }; parent.add(m); parts.push(m); return m;
  };

  // --- the person (translucent shell) with limbs that move ---
  const shellProfile = [[0.0, 0.0], [0.15, 0.02], [0.185, 0.12], [0.19, 0.3], [0.17, 0.46], [0.175, 0.62], [0.2, 0.82], [0.215, 1.02], [0.2, 1.12], [0.12, 1.2], [0.055, 1.24], [0.0, 1.25]]
    .map(([r, y]) => new Vector2(r, y));
  const torso = add(new LatheGeometry(shellProfile, 28), "shell", "shell");
  torso.scale.set(1, 1, 0.62); torso.position.y = 0.02;
  const head = new Group(); head.position.set(0, 1.47, 0); body.add(head);
  add(new SphereGeometry(0.115, 24, 16), "shell", "shell", null, head).position.set(0, 0.11, 0);
  const jaw = new Group(); jaw.position.set(0, 0.02, 0.0); head.add(jaw);
  add(new SphereGeometry(0.075, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), "shell", "shell", null, jaw).position.set(0, 0.0, 0.03);
  add(new CylinderGeometry(0.05, 0.055, 0.12, 14), "shell", "shell").position.set(0, 1.33, -0.005);

  const limb = (x, y, len, r) => {
    const g = new Group(); g.position.set(x, y, 0); body.add(g);
    const upper = add(new CapsuleGeometry(r, len, 4, 10), "shell", "shell", null, g); upper.position.y = -len / 2 - r;
    const lower = new Group(); lower.position.y = -len - r * 2; g.add(lower);
    const fore = add(new CapsuleGeometry(r * 0.85, len * 0.95, 4, 10), "shell", "shell", null, lower); fore.position.y = -len / 2 - r;
    return { g, lower, len, r };
  };
  const armL = limb(0.235, 1.15, 0.24, 0.042), armR = limb(-0.235, 1.15, 0.24, 0.042);
  const legL = limb(0.09, 0.05, 0.36, 0.06), legR = limb(-0.09, 0.05, 0.36, 0.06);
  // muscles that light up: thigh fronts and upper arms (inside the limbs, so they move with them)
  const muscles = [];
  for (const L of [legL, legR]) { const m = add(new CapsuleGeometry(0.045, 0.24, 4, 10), "muscle", "organ", "muscle", L.g); m.position.set(0, -0.2, 0.012); muscles.push(m); }
  for (const A of [armL, armR]) { const m = add(new CapsuleGeometry(0.022, 0.13, 4, 10), "muscle", "organ", "muscle", A.g); m.position.set(0, -0.14, 0.012); muscles.push(m); }
  // dumbbells (shown only when lifting)
  const bells = [armL, armR].map((A) => {
    const g = new Group(); g.position.y = -A.len - A.r * 2.3; A.lower.add(g);
    add(new CylinderGeometry(0.012, 0.012, 0.13, 8), "dumbbell", "organ", null, g).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const p = add(new CylinderGeometry(0.035, 0.035, 0.03, 14), "dumbbell", "organ", null, g); p.position.set(s * 0.06, 0, 0); p.rotation.z = Math.PI / 2; }
    g.position.y = -A.len * 0.95 - A.r * 2.2;
    return g;
  });

  // --- organs ---
  add(blob(V(0.085, 0.068, 0.095), 2, 4), "brain", "organ", "brain").position.set(...ORGANS.brain);
  add(blob(V(0.058, 0.07, 0.055), 3, 3, (v) => { if (v.y < 0) { v.x *= 1 + v.y * 0.5; v.z *= 1 + v.y * 0.5; } }), "heart", "organ", "heart").position.set(...ORGANS.heart);
  const liver = add(blob(V(0.15, 0.075, 0.085), 4, 4, (v) => { v.y *= 1 - 0.45 * Math.max(0, v.x); if (v.y < -0.4) v.y = -0.4 + (v.y + 0.4) * 0.4; }), "liver", "organ", "liver");
  liver.position.set(...ORGANS.liver); liver.rotation.z = -0.18;
  const pan = add(varTube(curve([[-0.04, 0.53, -0.02], [0.03, 0.545, -0.03], [0.1, 0.565, -0.035], [0.15, 0.59, -0.03]]), (u) => 0.022 * (1 - 0.55 * u) + 0.004, 24, 8), "pancreas", "organ", "pancreas");
  for (const s of [-1, 1]) {
    const k = add(blob(V(0.032, 0.058, 0.028), 5 + s, 2, (v) => { if (v.x * s < 0) v.x *= 0.55; }), "kidney", "organ", "kidneys");
    k.position.set(s * 0.09, 0.47, -0.07); k.rotation.z = s * 0.2;
  }
  add(blob(V(0.034, 0.03, 0.032), 7, 2), "bladder", "organ", "bladder").position.set(...ORGANS.bladder);
  // adipose: soft lobules at the flanks and low belly (fat is stored in many places; these stand for all of them)
  const fatLobes = [];
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1, a = i * 1.7;
    const m = add(blob(V(0.028, 0.024, 0.024), i, 1), "adipose", "organ", "adipose");
    m.position.set(s * (0.165 + 0.012 * Math.sin(a)), 0.27 + 0.03 * Math.cos(a * 1.3) + (i % 3) * 0.018, 0.02 + 0.03 * Math.sin(a));
    fatLobes.push(m);
  }

  // --- the tract (translucent so you can see what is inside) ---
  const tractR = {
    oesophagus: () => 0.014,
    stomach: (u) => 0.022 + 0.058 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.8 * (1 - 0.25 * u),
    duodenum: () => 0.014,
    small: () => 0.0125,
    colon: (u) => (u < 0.08 ? 0.03 : u > 0.9 ? 0.016 : 0.024 - 0.004 * u),
  };
  const tractMesh = {};
  for (const s of SEGMENTS) tractMesh[s] = add(varTube(TRACT[s], tractR[s], s === "small" ? 420 : s === "colon" ? 160 : 60, 10), s === "colon" ? "colon" : "tract", "tract", s);
  const vesselTok = { portal: "portal", colonPortal: "portal", hepatic: "vein", lymph: "lymph", ureterL: "bladder", ureterR: "bladder" };
  for (const [k, c] of Object.entries(VESSELS)) add(varTube(c, () => (k === "aorta" ? 0.008 : 0.0045), 48, 6), vesselTok[k] || "artery", "vessel", k);

  // --- faces for the approachable world (eyes + smile on a few organs) ---
  const faces = new Group(); body.add(faces);
  const face = (at, s) => {
    const f = new Group(); f.position.set(...at); faces.add(f);
    for (const x of [-1, 1]) {
      add(new SphereGeometry(0.0085 * s, 10, 8), "outline", "face", null, f).position.set(x * 0.017 * s, 0.006 * s, 0);
      add(new SphereGeometry(0.0032 * s, 6, 6), "face-hi", "face", null, f).position.set(x * 0.017 * s + 0.003 * s, 0.009 * s, 0.006 * s);
    }
    const smile = add(new TorusGeometry(0.011 * s, 0.0022 * s, 6, 12, Math.PI), "outline", "face", null, f);
    smile.position.set(0, -0.007 * s, 0); smile.rotation.z = Math.PI;
    return f;
  };
  face([0.14, 0.69, 0.1], 1.4); face([-0.1, 0.665, 0.11], 1.5); face([0.03, 0.975, 0.095], 1.1); face([0, 1.61, 0.095], 1.2);

  // outlines (inverted hull) for the approachable world: one per organ/tract mesh
  const outlines = [];
  for (const m of parts.slice()) {
    if (m.userData.kind !== "organ") continue;
    const o = new Mesh(m.geometry); o.userData = { token: "outline", kind: "outline" };
    o.scale.setScalar(1); o.onBeforeRender = () => {};
    o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale).multiplyScalar(1.06);
    m.parent.add(o); outlines.push(o);
  }

  // --- food in the tract: chunks in the mouth, a bolus, stomach contents, beads of chyme and residue ---
  const unit = new IcosahedronGeometry(1, 1);
  const food = add(new IcosahedronGeometry(1, 1), "food", "content");
  food.visible = false;
  const chunks = new InstancedMesh(unit, null, 24); chunks.userData = { token: "food", kind: "content" }; chunks.count = 0; head.add(chunks); parts.push(chunks);
  const stomachFill = add(blob(V(0.05, 0.045, 0.04), 9, 2), "food", "content"); stomachFill.position.set(0.115, 0.655, 0.045); stomachFill.visible = false;
  const beads = new InstancedMesh(unit, null, 40); beads.userData = { token: "food", kind: "content" }; beads.count = 0; body.add(beads); parts.push(beads);
  const fibreBeads = new InstancedMesh(unit, null, 40); fibreBeads.userData = { token: "fibre", kind: "content" }; fibreBeads.count = 0; body.add(fibreBeads); parts.push(fibreBeads);

  // --- nutrient particles ---
  const MAXP = 700;
  const pGeo = new IcosahedronGeometry(0.0105, 1);
  const pMesh = new InstancedMesh(pGeo, new MeshBasicMaterial({ color: 0xffffff }), MAXP);
  pMesh.instanceMatrix.setUsage(DynamicDrawUsage); pMesh.count = 0; pMesh.renderOrder = 5; pMesh.frustumCulled = false; scene.add(pMesh);
  for (const m of [chunks, beads, fibreBeads]) m.frustumCulled = false;   // instance bounds are computed once, when empty
  const particles = [];   // { kind, trip:[routeIds], leg, step, u, speed, color }
  const dummy = new Object3D(), tmp = new Vector3(), col = new Color();

  // --- materials per world, from CSS tokens ---
  let world = "real", palette = {};
  const readTokens = () => {
    const cs = getComputedStyle(host);
    for (const t of TOKENS) palette[t] = new Color((cs.getPropertyValue("--bd-" + t) || "#888").trim() || "#888");
    palette["face-hi"] = new Color("#ffffff");
  };
  const matCache = new Map();
  const material = (token, kind) => {
    const k = world + token + kind;
    if (matCache.has(k)) return matCache.get(k);
    const c = palette[token] || new Color("#999");
    let m;
    if (kind === "outline") m = new MeshBasicMaterial({ color: palette.outline, side: BackSide });
    else if (kind === "face") m = new MeshBasicMaterial({ color: c });
    else if (kind === "shell") m = world === "real"
      ? new MeshPhysicalMaterial({ color: c, roughness: 0.35, metalness: 0, transparent: true, opacity: 0.15, depthWrite: false, side: DoubleSide, clearcoat: 0.6 })
      : new MeshToonMaterial({ color: c, gradientMap: ramp, transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide });
    else if (world === "real") {
      const tr = kind === "tract" || kind === "vessel";
      m = new MeshPhysicalMaterial({
        color: c, roughness: kind === "vessel" ? 0.4 : 0.55, metalness: 0, clearcoat: kind === "tract" ? 0.5 : 0.25, clearcoatRoughness: 0.4,
        sheen: 1, sheenRoughness: 0.5, sheenColor: c.clone().lerp(new Color("#ffffff"), 0.45),
        transparent: tr, opacity: kind === "tract" ? 0.5 : kind === "vessel" ? 0.75 : 1, depthWrite: !tr, emissive: c.clone().multiplyScalar(0.0),
      });
    } else {
      const tr = kind === "tract" || kind === "vessel";
      m = new MeshToonMaterial({ color: c, gradientMap: ramp, transparent: tr, opacity: kind === "tract" ? 0.62 : kind === "vessel" ? 0.85 : 1, depthWrite: !tr, emissive: new Color(0) });
    }
    if (kind === "content") m.emissive = c.clone().multiplyScalar(0.35);
    matCache.set(k, m);
    return m;
  };
  const applyWorld = (w) => {
    world = w; readTokens();
    for (const m of matCache.values()) m.dispose();
    matCache.clear();
    for (const m of parts) m.material = material(m.userData.token, m.userData.kind);
    for (const o of outlines) { o.material = material("outline", "outline"); o.visible = world === "cozy"; }
    faces.visible = world === "cozy";
    hemi.intensity = world === "real" ? 1.05 : 1.5; key.intensity = world === "real" ? 1.6 : 1.1;
    dirty = true;
  };

  // --- labels: DOM buttons positioned over the canvas (the page renders them; we only move them) ---
  const labelEls = () => host.querySelectorAll("[data-organ]");
  // labels that would collide with one placed earlier (in the page's priority order) are hidden; a pressed one always shows
  const placeLabels = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, boxes = [];
    const hud = host.querySelector(".bd-hud"); if (hud) { const r = hud.getBoundingClientRect(), c = canvas.getBoundingClientRect(); boxes.push([r.left - c.left, r.top - c.top, r.right - c.left, r.bottom - c.top]); }
    const els = [...labelEls()].sort((a, b) => (b.getAttribute("aria-pressed") === "true") - (a.getAttribute("aria-pressed") === "true"));
    for (const el of els) {
      const at = ORGANS[el.dataset.organ]; if (!at) continue;
      tmp.set(...at);
      if (el.dataset.organ === "muscle") legR.g.children[2]?.getWorldPosition(tmp);
      tmp.project(camera);
      const x = ((tmp.x + 1) / 2) * w, y = ((1 - tmp.y) / 2) * h, bw = el.offsetWidth + 4, bh = el.offsetHeight + 4;
      const box = [x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2];
      const out = tmp.z > 1 || box[0] < 2 || box[2] > w - 2 || box[1] < 2 || box[3] > h - 2;
      const hit = boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      const show = !out && !hit;
      el.style.visibility = show ? "" : "hidden";
      if (show) boxes.push(box);
    }
  };

  // camera focus: fly the orbit target and distance to an organ
  let fly = null;
  const focus = (id) => {
    const at = id && ORGANS[id] ? V(...ORGANS[id]) : V(0, 0.88, 0);
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const dist = id ? 0.8 : Math.max(0.86 / half, 0.42 / (half * camera.aspect)) * 1.04;
    const dir = camera.position.clone().sub(controls.target).normalize();
    fly = { t: 0, from: controls.target.clone(), to: at, pFrom: camera.position.clone(), pTo: at.clone().addScaledVector(dir, dist) };
    dirty = true;
  };

  // --- per-frame update from the simulator's view ---
  const pointOn = (seg, u, out) => TRACT[seg].getPointAt(MathUtils.clamp(u, 0, 1), out);
  let anim = 0, dirty = true, last = performance.now(), raf = 0, view = null, activity = "rest";
  const spawnAcc = {};

  const routeFor = (step) => {
    if (step === "@muscle") return ["toMuscleL", "toMuscleR", "toArmL", "toArmR"][(Math.random() * (activity === "lift" ? 4 : 2)) | 0];
    if (step === "@fat") return Math.random() < 0.5 ? "toFatL" : "toFatR";
    if (step === "@kidney") return Math.random() < 0.5 ? "toKidneyL" : "toKidneyR";
    if (step === "@bladder") return null;     // resolved from the kidney side below
    return step;
  };
  const spawn = (kind, dest) => {
    if (particles.length >= MAXP) return;
    const trip = TRIPS[dest]; if (!trip) return;
    const legs = [];
    for (const st of trip) {
      let r = routeFor(st);
      if (st === "@bladder") r = legs[legs.length - 1] === "toKidneyL" ? "toBladderL" : "toBladderR";
      legs.push(r);
    }
    particles.push({ kind, legs, leg: 0, u: 0, speed: 0.5 + Math.random() * 0.35, jit: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5] });
  };

  const update = (dt) => {
    const out = onFrame ? onFrame(dt) : null;
    if (out) { view = out.view; if (out.cleared) particles.length = 0; }
    if (!view) return;
    activity = view.activity;
    const playing = out?.playing;
    const simDt = out?.simDt || 0;
    const moving = !reduced || playing;
    if (moving) anim += dt;

    // limbs: walking swings legs and arms; lifting curls both forearms with dumbbells
    const walk = view.activity === "walk" && moving, lift = view.activity === "lift";
    const ph = anim * (walk ? 5.2 : 3.2);
    legL.g.rotation.x = walk ? Math.sin(ph) * 0.38 : 0; legR.g.rotation.x = walk ? -Math.sin(ph) * 0.38 : 0;
    legL.lower.rotation.x = walk ? Math.max(0, Math.sin(ph + 1.2)) * 0.5 : 0; legR.lower.rotation.x = walk ? Math.max(0, -Math.sin(ph + 1.2)) * 0.5 : 0;
    armL.g.rotation.x = walk ? -Math.sin(ph) * 0.3 : 0; armR.g.rotation.x = walk ? Math.sin(ph) * 0.3 : 0;
    const curl = lift ? (moving ? 0.9 + 0.75 * Math.sin(ph * 0.9) : 1.2) : walk ? 0.25 : 0.08;
    armL.lower.rotation.x = -curl; armR.lower.rotation.x = -(lift ? (moving ? 0.9 + 0.75 * Math.sin(ph * 0.9 + Math.PI) : 1.2) : curl);
    armL.g.rotation.z = 0.06; armR.g.rotation.z = -0.06;
    bells.forEach((b) => (b.visible = lift));
    body.position.y = walk ? Math.abs(Math.sin(ph)) * 0.012 : 0;

    // chewing: the jaw opens and closes while something is being chewed
    const chewing = view.mouth;
    jaw.rotation.x = chewing && moving ? Math.max(0, Math.sin(anim * Math.PI * 2 * view.mouth.hz)) * 0.32 : 0;
    if (chewing) {
      const n = Math.min(24, view.mouth.pieces), s = 0.03 / Math.cbrt(n);
      for (let i = 0; i < n; i++) {
        const a = i * 2.399, r = 0.012 * Math.sqrt(i / n) + 0.004;
        dummy.position.set(Math.cos(a) * r, 0.0 + Math.sin(i * 1.3) * 0.006, 0.05 + Math.sin(a) * r * 0.6);
        dummy.scale.setScalar(s * view.mouth.left); dummy.rotation.set(i, i * 2, 0); dummy.updateMatrix(); chunks.setMatrixAt(i, dummy.matrix);
      }
      chunks.count = n; chunks.instanceMatrix.needsUpdate = true;
    } else chunks.count = 0;
    // the swallowed bolus in the oesophagus
    food.visible = !!view.bolus;
    if (view.bolus) { pointOn("oesophagus", view.bolus.u, food.position); food.scale.setScalar(0.013); }
    // stomach contents
    stomachFill.visible = view.stomach > 0.002;
    stomachFill.scale.setScalar(Math.cbrt(Math.min(1, view.stomach)) * 1.0 + 0.0001);
    // chyme beads in the small intestine (food colour) and residue beads in the colon (fibre colour)
    const fill = (mesh, list, seg, size) => {
      const n = Math.min(40, list.length);
      for (let i = 0; i < n; i++) {
        const b = list[i]; pointOn(seg, b.u, dummy.position);
        dummy.scale.setScalar(size * (0.45 + 0.55 * Math.cbrt(Math.min(1, b.m)))); dummy.rotation.set(i, i, 0); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
    };
    fill(beads, view.small, "small", 0.011);
    fill(fibreBeads, view.colon, "colon", 0.016);

    // organ activity glow
    const glow = view.glow || {};
    for (const m of parts) {
      const g = m.userData.glow; if (!g || !m.material?.emissive || m.userData.kind === "vessel") continue;
      const v = Math.min(1, glow[g === "small" || g === "duodenum" ? "small" : g] || 0);
      m.material.emissive.copy(palette[m.userData.token] || col.set(0)).multiplyScalar(v * (world === "real" ? 0.55 : 0.4));
    }
    // heartbeat (faster when moving or lifting); kept still under reduced motion unless playing
    const beat = moving ? 1 + 0.05 * Math.max(0, Math.sin(anim * Math.PI * 2 * (view.activity === "rest" ? 1.1 : view.activity === "walk" ? 1.6 : 2.0))) ** 6 : 1;
    parts.forEach((m) => { if (m.userData.glow === "heart") m.scale.setScalar(beat); });

    // spawn particles from the simulator's flows (visual density only: particles are not to scale)
    if (playing && simDt > 0) {
      for (const f of view.flows) {
        const key = f.kind + f.dest;
        spawnAcc[key] = (spawnAcc[key] || 0) + f.rate * simDt;
        while (spawnAcc[key] >= 1) { spawnAcc[key] -= 1; spawn(f.kind, f.dest); }
      }
    }
    // move particles
    const step = playing ? dt * (reduced ? 0.6 : 1) : 0;
    let n = 0;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const r = ROUTES[p.legs[p.leg]];
      if (!r) { particles.splice(i, 1); continue; }
      p.u += step * p.speed;
      let total = 0; for (const [c, a, b] of r) total += VESSELS[c].getLength() * (b - a);
      let d = p.u * 0.35 / Math.max(0.05, total);   // fraction of this leg
      if (d >= 1) { p.leg++; p.u = 0; if (p.leg >= p.legs.length) { particles.splice(i, 1); continue; } continue; }
      // find the point along the chained curves
      let acc = 0;
      for (const [c, a, b] of r) {
        const len = VESSELS[c].getLength() * (b - a);
        if ((acc + len) / total >= d || c === r[r.length - 1][0]) { const local = a + (b - a) * MathUtils.clamp((d * total - acc) / len, 0, 1); VESSELS[c].getPointAt(local, tmp); break; }
        acc += len;
      }
      dummy.position.set(tmp.x + p.jit[0] * 0.004, tmp.y + p.jit[1] * 0.004, tmp.z + p.jit[2] * 0.004);
      dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      if (n < MAXP) { pMesh.setMatrixAt(n, dummy.matrix); pMesh.setColorAt(n, palette[p.kind] || col.set("#fff")); n++; }
    }
    pMesh.count = n; pMesh.instanceMatrix.needsUpdate = true; if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;

    dirty = true;
  };

  // frame the whole person until the reader moves the camera themselves
  let touched = false;
  controls.addEventListener("start", () => (touched = true));
  const frame = () => {
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(0.86 / half, 0.42 / (half * camera.aspect)) * 1.04;
    const dir = V(0.32, 0.08, 1).normalize();
    controls.target.set(0, 0.88, 0);
    camera.position.copy(controls.target).addScaledVector(dir, dist);
    controls.update();
  };
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!touched && !fly) frame();
    dirty = true;
  };
  const ro = new ResizeObserver(resize); ro.observe(host);
  controls.addEventListener("change", () => (dirty = true));

  const loop = () => {
    raf = requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (fly) {
      fly.t = Math.min(1, fly.t + dt * 1.6); const e = fly.t * fly.t * (3 - 2 * fly.t);
      controls.target.lerpVectors(fly.from, fly.to, e); camera.position.lerpVectors(fly.pFrom, fly.pTo, e);
      if (fly.t >= 1) fly = null; dirty = true;
    }
    update(dt);
    if (controls.update()) dirty = true;
    if (!dirty) return;
    placeLabels();
    renderer.render(scene, camera);
    dirty = false;
  };

  // tap an organ in 3D: nearest organ centre to the tap, within a small radius on screen
  const pick = (e) => {
    if (!onPick) return;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 28;
    for (const [id, at] of Object.entries(ORGANS)) {
      tmp.set(...at).project(camera);
      const d = Math.hypot(((tmp.x + 1) / 2) * r.width - x, ((1 - tmp.y) / 2) * r.height - y);
      if (d < bd) { bd = d; best = id; }
    }
    if (best) onPick(best);
  };
  let down = null;
  canvas.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) pick(e); down = null; });

  applyWorld(document.documentElement.dataset.world === "cozy" ? "cozy" : "real");
  resize();
  loop();

  return {
    setWorld: (w) => requestAnimationFrame(() => applyWorld(w)),   // after CSS tokens switched
    focus,
    redraw: () => (dirty = true),
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      scene.traverse((o) => { o.geometry?.dispose?.(); });
      for (const m of matCache.values()) m.dispose();
      renderer.dispose(); canvas.remove();
    },
  };
}
