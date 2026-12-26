// The guide as a real 3D model: loads a body built by scripts/guide/three/build.mjs, gives it its look and lights, and
// turns a "pose" (see acts.js) into bone turns, morph weights and lids. Nothing here touches the page.
import { BackSide, BufferAttribute, CanvasTexture, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

/** Three looks. "clay" is the default; "voxel" is the old sprite's cousin (see voxel.js). */
export const STYLES = {
  clay: { rough: 0.78, rim: 0.55, sheen: 0.22 },
  gloss: { rough: 0.3, rim: 0.3, sheen: 0 },
};

const cache = new Map();
export function loadGltf(body, base = "/guide/three/") {
  if (!cache.has(body)) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    cache.set(body, loader.loadAsync(`${base}${body}.glb`).catch((e) => { cache.delete(body); throw e; }));
  }
  return cache.get(body);
}

/** A soft light round the edge: what makes a small figure read against cream paper. */
function softEdge(material, rim, sheen) {
  material.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `
      float gdEdge = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
      outgoingLight += diffuseColor.rgb * pow(gdEdge, 2.2) * ${rim.toFixed(2)};
      outgoingLight += vec3(1.0, 0.93, 0.78) * pow(gdEdge, 4.0) * ${sheen.toFixed(2)};
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `gd-edge-${rim}-${sheen}`;
  return material;
}

export function addLights(scene) {
  scene.add(new HemisphereLight(0xfffdf6, 0xc3b083, 2.0));
  const key = new DirectionalLight(0xfff2da, 1.75); key.position.set(-2.4, 3.2, 3.4); scene.add(key);
  const back = new DirectionalLight(0xdfeaff, 0.9); back.position.set(3, 2, -2.5); scene.add(back);
}

function shadowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, "rgba(40,30,10,.34)"); r.addColorStop(1, "rgba(40,30,10,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

/** Build one character from a loaded file. Several can share a file (the geometry is shared, the bones are not). */
export function makeCharacter(gltf, style = "clay") {
  const st = STYLES[style] || STYLES.clay;
  const model = gltf.scene;
  const bones = {}, rest = {};
  let mouth = null;
  const extras = {};                        // costumes (c_<name>) and the stalk or curls a hat hides (topbit)
  model.traverse((o) => {
    if (o.name === "topbit" || o.name.startsWith("c_")) { extras[o.name] = o; o.visible = !o.name.startsWith("c_"); }
    if (o.isBone) { bones[o.name] = o; rest[o.name] = { p: o.position.clone(), s: o.scale.clone() }; }
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const name = o.material?.name;
    if (name === "eye") o.material = new MeshStandardMaterial({ name, vertexColors: true, roughness: 0.16, metalness: 0 });
    else if (name === "mouth") { o.material = new MeshStandardMaterial({ name, vertexColors: true, roughness: 0.6, side: DoubleSide }); mouth = o; }
    else if (name === "skin") o.material = softEdge(new MeshStandardMaterial({ name, vertexColors: true, roughness: st.rough, metalness: 0 }), st.rim, st.sheen);
  });
  const group = new Group(); group.add(model);
  const shadow = new Mesh(new PlaneGeometry(1.7, 0.42), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.position.set(0, 0.015, 0.05); group.add(shadow);
  return { group, model, bones, rest, mouth, shadow, extras };
}

const HATS = ["climbing", "cricket", "swimming"];
export function setCostume(ch, costume = "none") {
  for (const name in ch.extras) ch.extras[name].visible = name === "topbit" ? !HATS.includes(costume) : name === `c_${costume}`;
}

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
  const f = pose.face;
  for (const [S, s] of [["L", -1], ["R", 1]]) {
    // pupils slide over the white; upper lid turns down, lower lid turns up, both about the eye's centre
    const pu = bones["pupil_" + S];
    if (pu) pu.position.set(rest["pupil_" + S].p.x + f.lookX * 0.032, rest["pupil_" + S].p.y + f.lookY * 0.032, rest["pupil_" + S].p.z - (Math.abs(f.lookX) + Math.abs(f.lookY)) * 0.004);
    const wink = S === "R" ? f.wink : 0;
    const top = bones["lidT_" + S], low = bones["lidB_" + S];
    if (top) top.rotation.x = -0.66 + Math.max(f.lid, wink) * 1.3;
    if (low) low.rotation.x = 0.98 - f.happy * 0.92 - Math.max(f.lid, wink) * 0.3;
    const br = bones["brow_" + S];
    if (br) { br.position.set(rest["brow_" + S].p.x, rest["brow_" + S].p.y + f.brow * 0.055, rest["brow_" + S].p.z); br.rotation.set(0, 0, s * -f.browTilt * 0.32); }
  }
  if (mouth?.morphTargetDictionary) for (const k of ["open", "grin", "oh", "flat"]) mouth.morphTargetInfluences[mouth.morphTargetDictionary[k]] = f[k];
}
