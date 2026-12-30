// The eyelids. Each is modelled so that it sits right only when fully shut (build_body.py): turned part of the way it
// floats above the eye, or sinks into it and lets the iris through. So a lid is never posed part way. It is either out
// of sight inside the head, or at its shut shape with the shader drawing just the part its edge has passed: the upper
// lid comes down from the top, the lower one (the happy squint) comes up from the bottom. rig.js turns the bones.
import { Float32BufferAttribute, Vector3, Vector4 } from "three";
import { toon } from "./toon.js";

export const LID = { openT: -0.66, shutT: 0.64, openB: 0.98, shutB: 0.06 };
const HALF_W = 0.19, HALF_H = 0.236;      // the eye's white, world units (build_body.py, EYE_W and EYE_H)

// per vertex: which lid (1, 2 upper L, R; 3, 4 lower; 0 none) and where on the eye it lies when shut (-1..1 each way)
function mark(skin, bones) {
  const g = skin.geometry;
  if (g.attributes.gdLid) return;
  const { position, skinIndex, skinWeight } = g.attributes, names = skin.skeleton.bones.map((b) => b.name);
  const out = new Float32Array(position.count * 3), v = new Vector3(), eye = {};
  for (const S of ["L", "R"]) { bones["lidT_" + S].rotation.x = LID.shutT; bones["lidB_" + S].rotation.x = LID.shutB; }
  let root = skin; while (root.parent) root = root.parent;
  root.updateMatrixWorld(true);
  for (const S of ["L", "R"]) eye[S] = bones["pupil_" + S].getWorldPosition(new Vector3());
  for (let i = 0; i < position.count; i++) for (let k = 0; k < 4; k++) {
    const m = skinWeight.getComponent(i, k) > 0.15 && /^lid([TB])_([LR])/.exec(names[skinIndex.getComponent(i, k)]);
    if (!m) continue;
    v.fromBufferAttribute(position, i); skin.applyBoneTransform(i, v); v.applyMatrix4(skin.matrixWorld);
    out.set([(m[1] === "T" ? 1 : 3) + (m[2] === "R" ? 1 : 0), (v.x - eye[m[2]].x) / HALF_W, (v.y - eye[m[2]].y) / HALF_H], i * 3);
  }
  for (const S of ["L", "R"]) { bones["lidT_" + S].rotation.x = 0; bones["lidB_" + S].rotation.x = 0; }
  root.updateMatrixWorld(true);
  g.setAttribute("gdLid", new Float32BufferAttribute(out, 3));
}

/** Nothing of an eye is drawn under a fully shut lid (on a bumpy face the rim peeped past it). `shut`: from addLids. */
export function hideShutEyes(material, shut) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (sh, renderer) => {
    before.call(material, sh, renderer);
    sh.uniforms.gdShut = shut;
    sh.vertexShader = "attribute float gdEye;\nvarying float vEye;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vEye = gdEye;");
    sh.fragmentShader = "uniform vec4 gdShut;\nvarying float vEye;\n" + sh.fragmentShader.replace("#include <clipping_planes_fragment>",
      "#include <clipping_planes_fragment>\n if (vEye > 0.5 && (vEye < 1.5 ? gdShut.x : gdShut.y) >= 0.999) discard;");
  };
  material.customProgramCacheKey = () => `${key}-shut`;
  return material;
}

/** The eyes' side of it: mark which eye each vertex belongs to (1 left, 2 right; the mesh may carry other glossy things). */
export function addEyeLids(eyes, bones, shut) {
  const g = eyes.geometry;
  if (!g.attributes.gdEye) {
    let root = eyes; while (root.parent) root = root.parent;
    root.updateMatrixWorld(true);
    const at = ["L", "R"].map((S) => bones["pupil_" + S].getWorldPosition(new Vector3())), v = new Vector3();
    const out = new Float32Array(g.attributes.position.count);
    for (let i = 0; i < out.length; i++) {
      v.fromBufferAttribute(g.attributes.position, i); eyes.applyBoneTransform(i, v); v.applyMatrix4(eyes.matrixWorld);
      const S = v.x < 0 ? 0 : 1;
      if (Math.hypot(v.x - at[S].x, v.y - at[S].y) < 0.3) out[i] = S + 1;
    }
    g.setAttribute("gdEye", new Float32BufferAttribute(out, 1));
  }
  const base = toon("eye"), m = base.clone();
  m.onBeforeCompile = base.onBeforeCompile;             // (clone() does not carry the toon shading over)
  m.customProgramCacheKey = base.customProgramCacheKey;
  eyes.material = hideShutEyes(m, shut);
}

/** Give a character's skin its own lids. Returns the uniform: (left shut, right shut, happy), each 0..1. */
export function addLids(skin, bones) {
  mark(skin, bones);
  const shut = { value: new Vector4() }, base = toon("skin"), m = base.clone();
  m.onBeforeCompile = (sh, renderer) => {
    base.onBeforeCompile(sh, renderer);
    sh.uniforms.gdShut = shut;
    sh.vertexShader = "attribute vec3 gdLid;\nvarying vec3 vLid;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLid = gdLid;");
    sh.fragmentShader = "uniform vec4 gdShut;\nvarying vec3 vLid;\n" + sh.fragmentShader
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
      float gdPast = 1.0;      // how far inside the lid's moving edge this is
      if (vLid.x > 0.5) {
        bool upper = vLid.x < 2.5;
        float a = upper ? (vLid.x < 1.5 ? gdShut.x : gdShut.y) : gdShut.z;
        // both edges are arched; fully shut, the upper one is past the bottom of the eye everywhere
        float bow = 0.22 * vLid.y * vLid.y;
        gdPast = upper ? vLid.z + bow - (1.25 - 2.85 * a) : (-1.25 + 1.15 * a) - (vLid.z - bow);
        if (a < 0.999 && gdPast < 0.0) discard;
        if (a >= 0.999) gdPast = 1.0;
      }`)
      .replace("#include <opaque_fragment>", "if (vLid.x > 0.5 && vLid.x < 2.5) outgoingLight *= mix(0.42, 1.0, smoothstep(0.07, 0.14, gdPast));\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "gd-toon-skin-lids";
  skin.material = m;
  return shut;
}
