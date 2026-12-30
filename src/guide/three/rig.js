// The guide as a real 3D model: loads a body built by scripts/guide/three/build.mjs, gives it its look and lights, and
// turns a "pose" (see acts.js) into bone turns, morph weights and lids. Nothing here touches the page.
import { CanvasTexture, DirectionalLight, Group, HemisphereLight, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Skeleton, Vector3, Vector4 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { toon, inkOf, addOutline } from "./toon.js";
import { addLids, addEyeLids, LID } from "./lids.js";

const cache = new Map();
/** <body>.glb, or <body>-<costume>.glb (scripts/guide/three/split.mjs). A failed download is asked for again next time. */
export function loadGltf(name, base = "/guide/three/") {
  if (!cache.has(name)) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    cache.set(name, loader.loadAsync(`${base}${name}.glb`).catch((e) => { cache.delete(name); throw e; }));
  }
  return cache.get(name);
}

/** The costume's file, fetched only when it is worn. null for no costume, or if it did not arrive. */
export function loadWear(body, costume) {
  if (!costume || costume === "none") return Promise.resolve(null);
  return loadGltf(`${body}-${costume}`).catch((e) => { console.warn("guide costume:", e.message); return null; });
}

/** Put a loaded costume on a character: its mesh, bound to the character's own bones. */
export function dress(ch, costume, gltf) {
  const name = `c_${costume}`;
  if (!gltf || ch.extras[name]) return;
  const from = gltf.scene.getObjectByName(name), skin = ch.model.getObjectByName("skin");
  const mesh = from.clone(false);                  // shares the geometry with every other wearer
  mesh.name = name;
  mesh.bind(new Skeleton(from.skeleton.bones.map((b) => ch.bones[b.name]), from.skeleton.boneInverses), from.bindMatrix);
  mesh.material = toon("cloth");
  mesh.frustumCulled = false;
  skin.parent.add(mesh);
  addOutline(mesh, ch.ink);
  ch.extras[name] = mesh;
  setCostume(ch, ch.costume);
}

export function addLights(scene) {
  // the toon materials (toon.js) carry their own light; these are for the letters of the letter tricks (letter3d.js)
  scene.add(new HemisphereLight(0xfffdf6, 0xc3b083, 2.0));
  const key = new DirectionalLight(0xfff2da, 1.75); key.position.set(-2.4, 3.2, 3.4); scene.add(key);
  const back = new DirectionalLight(0xdfeaff, 0.9); back.position.set(3, 2, -2.5); scene.add(back);
}

/** one soft ground shadow */
function shadowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, "rgba(70,45,10,.36)"); r.addColorStop(0.55, "rgba(70,45,10,.22)"); r.addColorStop(1, "rgba(70,45,10,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

// A squash or stretch of the body must not pull its arms long or flat: each shoulder still rides on the body, but what
// hangs from it undoes the body's scale.
const unscale = new Matrix4(), nowhere = new Vector3();
function rigidUnderScale(bone) {
  bone.updateMatrix = function () {
    const s = this.parent.scale;
    this.matrix.compose(nowhere, this.quaternion, this.scale).premultiply(unscale.makeScale(1 / s.x, 1 / s.y, 1 / s.z)).setPosition(this.position);
    this.matrixWorldNeedsUpdate = true;
  };
}

/** Build one character from a loaded file. Several can share a file (the geometry is shared, the bones are not). */
export function makeCharacter(gltf) {
  const model = gltf.scene;
  const bones = {}, rest = {};
  let mouth = null;
  const outlined = [];
  const extras = {};                        // the stalk or curls a hat hides (topbit), and costumes (c_<name>) once worn
  model.traverse((o) => {
    if (o.name === "topbit" || o.name.startsWith("c_")) { extras[o.name] = o; o.visible = !o.name.startsWith("c_"); }
    if (o.isBone) { bones[o.name] = o; rest[o.name] = { p: o.position.clone(), s: o.scale.clone() }; }
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const name = o.material?.name;
    if (name === "mouth") mouth = o;
    if (name === "skin") outlined.push(o);
    if (name === "eye" || name === "mouth" || name === "skin") o.material = toon(name);
  });
  // the blink squashes the eyes (lids.js); the skin's lid shell is no longer drawn, so only the happy squint uses it
  const lids = bones.lidT_L ? addLids(model.getObjectByName("skin"), bones) : null;
  const eyeShut = { value: new Vector4() };
  if (lids) model.traverse((o) => { if (o.isMesh && o.material.name === "eye") addEyeLids(o, bones, eyeShut); });
  const ink = inkOf(model.getObjectByName("skin"));
  for (const o of outlined) addOutline(o, ink);
  for (const n of ["arm_L", "arm_R"]) if (bones[n]) rigidUnderScale(bones[n]);
  const group = new Group(); group.add(model);
  const shadow = new Mesh(new PlaneGeometry(1.7, 0.42), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.position.set(0, 0.015, 0.05); group.add(shadow);
  const meet = bones.hand_L && bones.fore_L ? meetingPoint(model, bones) : null;
  return { group, model, bones, rest, mouth, shadow, extras, ink, lids, eyeShut, meet };
}

// Where two hands can clap: these arms are far too short to meet by turning (the hands stay 0.3 to 1.6 units apart,
// body by body), so the hands are carried to a point just in front of the belly and the arms stretch after them.
const CLAP_Y = 0.66;       // under the mouth
function meetingPoint(model, bones) {
  model.updateMatrixWorld(true);
  const skin = model.getObjectByName("skin"), body = bones.body.getWorldPosition(new Vector3()), v = new Vector3();
  const names = skin.skeleton.bones.map((b) => b.name), { position, skinIndex, skinWeight } = skin.geometry.attributes;
  let front = 0, x0 = 9, x1 = -9;
  for (let i = 0; i < position.count; i++) {
    let on = "";
    for (let k = 0; k < 4; k++) if (skinWeight.getComponent(i, k) > 0.5) on = names[skinIndex.getComponent(i, k)];
    if (on !== "body" && on !== "hand_R" && on !== "hips") continue;
    v.fromBufferAttribute(position, i); skin.applyBoneTransform(i, v); v.applyMatrix4(skin.matrixWorld);
    if (on === "hand_R") { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); }
    else if (Math.abs(v.x) < 0.25 && Math.abs(v.y - CLAP_Y) < 0.15) front = Math.max(front, v.z);
  }
  const half = x1 > x0 ? (x1 - x0) / 2 : 0.14;
  return { half, y: CLAP_Y - body.y, z: front + half * 0.8 - body.z };
}
const along = new Vector3(), to = new Vector3(), q = new Quaternion(), straight = new Quaternion();
/** pose.meet = { k: how much (0..1), open: how far apart (0 = touching) }. Each arm is aimed at its point and stretched
 *  along its own length (turning it first keeps the tube round: pulled sideways it flattened into a ribbon). */
function joinHands(ch, { k, open }) {
  if (!ch.meet || k <= 0) return;
  const { bones, rest } = ch, m = ch.meet;
  for (const [S, s] of [["L", -1], ["R", 1]]) {
    const arm = bones["arm_" + S], fore = bones["fore_" + S], hand = bones["hand_" + S];
    arm.position.z += m.z * 0.7 * k;                             // the shoulders come round to the front
    along.copy(rest["fore_" + S].p).add(rest["hand_" + S].p);
    const reach = along.length();
    to.set(s * (m.half * 0.9 + open * 0.3), m.y, m.z).sub(arm.position);
    const stretch = 1 + (clamp((to.length() - m.half * 0.6) / reach, 0.7, 2.4) - 1) * k;
    arm.quaternion.slerp(q.setFromUnitVectors(along.normalize(), to.normalize()), k);
    fore.quaternion.slerp(straight, k);
    fore.position.lerp(rest["fore_" + S].p, k).multiplyScalar(stretch);
    hand.position.lerp(rest["hand_" + S].p, k).multiplyScalar(stretch);
  }
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HATS = ["climbing", "cricket", "swimming", "music", "gardening"];
/** Show the costume if it has arrived; until then (or if it never does) the plain body, stalk and all. */
export function setCostume(ch, costume = "none") {
  ch.costume = costume;
  const hat = HATS.includes(costume) && !!ch.extras[`c_${costume}`];
  for (const name in ch.extras) ch.extras[name].visible = name === "topbit" ? !hat : name === `c_${costume}`;
}

// Costumes with something in the reader's-right hand (scripts/guide/three/costumes*.py, palm_R). Turned with the arm, a
// raised book, ball or bat swings in over the face and hides an eye on the narrower bodies. So that hand stays level
// however the arm goes, as a waiter's does, and keeps only a little of its own flick (eyes.mjs checks every act).
const HOLDS = ["cricket", "dancing", "gardening", "reading", "gaming", "football"];
const FLICK = 0.3;
// the book and the controller are wide: their arm also curls, and reaches in and forward, less, and they lean away from the face
const WIDE = { reading: { lean: 0.65, bend: 0.2, inw: 0.3, fwd: 0.35 }, gaming: { lean: 0.45, bend: 0.3, inw: 0.5, fwd: 0.5 } };
function keepLevel(ch) {
  const { arm_R: a, fore_R: f, hand_R: h } = ch.bones;
  if (!a || !f || !h || !HOLDS.includes(ch.costume) || !ch.extras[`c_${ch.costume}`]) return;
  const flick = h.rotation.z * FLICK, wide = WIDE[ch.costume];
  if (wide) { a.rotation.x = Math.max(a.rotation.x, -wide.fwd); f.rotation.y = Math.max(f.rotation.y, -wide.inw); f.rotation.z = Math.min(f.rotation.z, wide.bend); }
  h.quaternion.copy(a.quaternion).multiply(f.quaternion).invert();
  h.rotateZ(flick - (wide?.lean || 0));
}

// The iris all but fills the white (0.142 across the middle, in a white of 0.19 by 0.2, sitting 0.02 towards the nose:
// build_body.py), so it can only travel if it draws in a little as it goes. Whatever was added to the gaze (an act and
// the reader's pointer together), it is a point in a unit circle here, so the iris stays inside its white. As the lid
// comes down the eye goes back to the middle and sits back, so it cannot show through a shut lid.
const TRAVEL = 0.036, DRAW_IN = 0.15, LIFT = 0.048;
function gazeAt(bone, rest, x, y, shut) {
  const far = Math.hypot(x, y), k = (far > 1 ? 1 / far : 1) * clamp((1 - shut) * 2, 0, 1);
  const gx = x * k, gy = y * k, out = Math.min(1, far) * clamp((1 - shut) * 2, 0, 1);
  bone.position.set(rest.x + gx * TRAVEL, rest.y + gy * TRAVEL, rest.z + out * LIFT - clamp((shut - 0.85) / 0.15, 0, 1) * 0.02);
  bone.scale.set(1 - DRAW_IN * out, 1 - DRAW_IN * out, 1);
}

const HAPPY_OPEN = 0.4;

/** Put a pose (acts.js) on the bones. */
export function applyPose(ch, pose) {
  const { bones, rest, mouth } = ch;
  for (const name in bones) {
    const b = bones[name], r = rest[name], v = pose.bones[name];
    if (!v) { b.rotation.set(0, 0, 0); b.position.copy(r.p); b.scale.copy(r.s); continue; }
    b.rotation.set(v[0], v[1], v[2]);
    b.position.set(r.p.x + v[3], r.p.y + v[4], r.p.z + v[5]);
    b.scale.set(r.s.x * v[6], r.s.y * v[7], r.s.z * v[8]);
  }
  // however hard the landing, the body stays inside its picture
  const body = bones.body;
  if (body) body.scale.set(clamp(body.scale.x, 0.87, 1.15), clamp(body.scale.y, 0.82, 1.18), clamp(body.scale.z, 0.87, 1.15));
  // the shadow stays on the ground under it, smaller and fainter the higher it goes
  const root = pose.bones.root, high = clamp(root ? root[4] : 0, 0, 0.8);
  ch.shadow.position.x = root ? root[3] : 0;
  ch.shadow.scale.setScalar(1 - high * 0.55);
  ch.shadow.material.opacity = 1 - high * 0.9;
  keepLevel(ch);
  if (pose.meet) joinHands(ch, pose.meet);
  const f = pose.face;
  const lid = clamp(f.lid, 0, 1), wink = clamp(f.wink, 0, 1);
  // the lower (happy) lid stops short of the pupils while the eyes are open; only closing eyes let it come further
  const happy = Math.min(clamp(f.happy, 0, 1), HAPPY_OPEN + (1 - HAPPY_OPEN) * clamp((lid - 0.15) / 0.3, 0, 1));
  for (const [S, s] of [["L", -1], ["R", 1]]) {
    // pupils slide over the white; upper lid turns down, lower lid turns up, both about the eye's centre
    const pu = bones["pupil_" + S];
    const shut = Math.max(lid, S === "R" ? wink : 0);
    if (pu) gazeAt(pu, rest["pupil_" + S].p, f.lookX, f.lookY, shut);
    const top = bones["lidT_" + S], low = bones["lidB_" + S];
    // (a lid is out of sight or at its shut shape, never part way: lids.js draws how far it has come)
    if (top) top.rotation.x = LID.openT;                                   // the upper lid stays out of sight: the eye squashes instead
    if (low) low.rotation.x = happy > 0.02 ? LID.shutB : LID.openB;
    const br = bones["brow_" + S];
    if (br) { br.position.set(rest["brow_" + S].p.x, rest["brow_" + S].p.y + f.brow * 0.055, rest["brow_" + S].p.z); br.rotation.set(0, 0, s * -f.browTilt * 0.32); }
  }
  ch.lids?.value.set(0, 0, happy, 0);
  ch.eyeShut?.value.set(lid, Math.max(lid, wink), 0, 0);
  if (mouth?.morphTargetDictionary) for (const k of ["open", "grin", "oh", "flat"]) mouth.morphTargetInfluences[mouth.morphTargetDictionary[k]] = f[k];
}
