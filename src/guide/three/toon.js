// How the guide is painted: two flat tones with a warm shade, one small highlight, a soft rim, and an ink line round
// every shape. The line is the same mesh drawn again, back faces only, pushed out by a width that follows the size the
// guide is shown at. No textures, no extra files: the colours are the model's vertex colours.
import { BackSide, BufferAttribute, Color, DoubleSide, FrontSide, MeshBasicMaterial } from "three";

const materials = {};
/** name: "skin" (body and limbs) | "cloth" (costumes) | "eye" | "mouth" */
export function toon(name) {
  if (materials[name]) return materials[name];
  // The body is closed, so its insides are never drawn. A costume's thin parts (book pages) are flat sheets, some built
  // facing away (costumes_b.py _slab), and the face's patches are open: those are drawn from both sides.
  const solid = name === "skin" || name === "cloth";
  const m = new MeshBasicMaterial({ name, vertexColors: true, side: name === "skin" ? FrontSide : DoubleSide });
  const shade = solid ? "vec3(0.66, 0.52, 0.50)" : "vec3(0.74, 0.76, 0.88)";
  if (name !== "mouth") m.onBeforeCompile = (sh) => {
    sh.vertexShader = "varying vec3 gdN;\n" + sh.vertexShader.replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\n gdN = transformedNormal;");
    sh.fragmentShader = "varying vec3 gdN;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 gdn = normalize(gdN) * (gl_FrontFacing ? 1.0 : -1.0);
      vec3 base = max(mix(vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), diffuseColor.rgb, 1.12), 0.0);
      float d = dot(gdn, vec3(-0.447, 0.636, 0.629));
      outgoingLight = mix(base * ${shade}, base, smoothstep(-0.08, 0.28, d));
      ${solid ? `outgoingLight = mix(outgoingLight, vec3(1.0, 0.96, 0.82), smoothstep(0.955, 0.992, d) * 0.34);
      float rim = smoothstep(0.55, 0.85, 1.0 - gdn.z) * smoothstep(-0.2, 0.5, dot(gdn, vec3(0.751, 0.661, 0.0)));
      outgoingLight = mix(outgoingLight, mix(base, vec3(1.0, 0.9, 0.62), 0.7), rim * 0.6);` : ""}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `gd-toon-${name}`;
  return (materials[name] = m);
}

const width = { value: 0.03 };      // world units; the guide's square is 3 across
/** Keep the line about 1.2 CSS px thick when the guide's square is `size` px. */
export function outlineFor(size) { width.value = Math.max(0.018, Math.min(0.048, (1.2 * 3) / size)); }

const lines = new Map();
function lineMaterial(ink) {
  const key = ink.getHexString();
  if (lines.has(key)) return lines.get(key);
  const m = new MeshBasicMaterial({ name: "line", color: ink, side: BackSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.gdWidth = width;
    // pushed out after skinning, in the camera's space, so the width is in world units whatever the file's quantisation
    sh.vertexShader = "attribute float gdOut;\nuniform float gdWidth;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      mvPosition.xyz -= normalize(transformedNormal) * gdWidth * gdOut;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  m.customProgramCacheKey = () => "gd-line";
  lines.set(key, m);
  return m;
}

/** The ink for a body: its own average colour, much darker. */
export function inkOf(mesh) {
  const c = mesh.geometry.attributes.color, sum = [0, 0, 0];
  for (let i = 0; i < c.count; i += 7) for (let k = 0; k < 3; k++) sum[k] += c.getComponent(i, k);
  const n = Math.ceil(c.count / 7), ink = new Color(sum[0] / n, sum[1] / n, sum[2] / n), hsl = {};
  ink.getHSL(hsl);
  return ink.setHSL(hsl.h, Math.min(1, hsl.s * 1.05), Math.min(0.055, hsl.l * 0.18));
}

// Eyelids lie just under the face until they shut, and brows are lines already: a line round them would smudge the face.
function weights(mesh) {
  const g = mesh.geometry;
  if (g.attributes.gdOut) return;
  const { skinIndex, skinWeight, position } = g.attributes, bones = mesh.skeleton.bones;
  const flat = bones.map((b) => /^(lid|brow|pupil)/.test(b.name)), out = new Float32Array(position.count).fill(1);
  for (let i = 0; i < position.count; i++) for (let j = 0; j < 4; j++) if (skinWeight.getComponent(i, j) > 0.02 && flat[skinIndex.getComponent(i, j)]) out[i] = 0;
  g.setAttribute("gdOut", new BufferAttribute(out, 1));
}

/** Draw `mesh`'s ink line. The line is a child of the mesh, so it shows and hides with it. */
export function addOutline(mesh, ink) {
  weights(mesh);
  const line = mesh.clone(false);
  line.name = "gd-line"; line.userData = { outline: true };
  line.position.set(0, 0, 0); line.quaternion.identity(); line.scale.set(1, 1, 1);
  line.material = lineMaterial(ink);
  line.frustumCulled = false; line.visible = true;
  line.bind(mesh.skeleton, mesh.bindMatrix);
  mesh.add(line);
}
