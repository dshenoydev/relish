// Splits a packed body file so a costume is fetched only when worn:
//   <body>.glb            the body, face, mouth, the stalk or curls, the skeleton
//   <body>-<costume>.glb  one costume with its own copy of the skeleton (rig.js binds it to the body's bones)
// Nothing is re-quantised: a compressed block used whole is copied byte for byte; a shared one (triangle lists, bind
// matrices) is decoded, cut, and packed again with the same lossless codec.
//   node scripts/guide/three/split.mjs [bodies=all]        (build.mjs runs it after Blender; safe to run twice)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";

const EXT = "EXT_meshopt_compression";
const SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const PARTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const pad4 = (n) => (n + 3) & ~3;

export function readGlb(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(12), json = JSON.parse(b.subarray(20, 20 + n).toString("utf8"));
  return { json, bin: b.subarray(28 + n, 28 + n + b.readUInt32LE(20 + n)) };
}

function writeGlb(file, json, bin) {
  let text = Buffer.from(JSON.stringify(json), "utf8");
  text = Buffer.concat([text, Buffer.alloc(pad4(text.length) - text.length, 0x20)]);
  const head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.write("glTF", 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + text.length + bin.length, 8);
  head.writeUInt32LE(text.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  mid.writeUInt32LE(bin.length, 0); mid.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(file + ".tmp", Buffer.concat([head, text, mid, bin]));
  // Swapped in whole, so a dev server never sees half a file. Windows refuses the swap while something holds the old one
  // open: wait a little, then write over it instead.
  for (let i = 0; ; i++) {
    try { fs.renameSync(file + ".tmp", file); return; }
    catch (e) {
      if (!/EPERM|EBUSY|EACCES/.test(e.code)) throw e;
      if (i >= 8) { fs.copyFileSync(file + ".tmp", file); fs.rmSync(file + ".tmp"); return; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
    }
  }
}

/** The raw (still filtered or quantised) bytes of a whole buffer view. */
export function decode(src, view) {
  const e = view.extensions[EXT], out = new Uint8Array(e.count * e.byteStride);
  const data = src.bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength);
  MeshoptDecoder.decodeGltfBuffer(out, e.count, e.byteStride, data, e.mode);   // no filter: keep the stored numbers
  return out;
}

/** A new file holding only the mesh nodes `keep` accepts (every bone stays). */
function extract(src, keep) {
  const j = structuredClone(src.json);
  // nodes
  const nodeMap = new Map(), nodes = [];
  j.nodes.forEach((n, i) => { if (n.mesh === undefined || keep(n.name)) { nodeMap.set(i, nodes.length); nodes.push(n); } });
  for (const n of nodes) if (n.children) n.children = n.children.filter((c) => nodeMap.has(c)).map((c) => nodeMap.get(c));
  for (const s of j.scenes) s.nodes = s.nodes.filter((c) => nodeMap.has(c)).map((c) => nodeMap.get(c));
  j.nodes = nodes;
  // meshes, skins, materials
  const pick = (list, key) => {
    const map = new Map(), out = [];
    for (const n of nodes) if (n[key] !== undefined) { if (!map.has(n[key])) { map.set(n[key], out.length); out.push(list[n[key]]); } n[key] = map.get(n[key]); }
    return out;
  };
  j.meshes = pick(j.meshes, "mesh");
  j.skins = pick(j.skins, "skin");
  for (const s of j.skins) { s.joints = s.joints.map((c) => nodeMap.get(c)); if (s.skeleton !== undefined) s.skeleton = nodeMap.get(s.skeleton); }
  const mats = new Map(), materials = [];
  for (const m of j.meshes) for (const p of m.primitives) if (p.material !== undefined) {
    if (!mats.has(p.material)) { mats.set(p.material, materials.length); materials.push(j.materials[p.material]); }
    p.material = mats.get(p.material);
  }
  j.materials = materials;
  // accessors
  const accMap = new Map(), accessors = [];
  const acc = (i) => { if (!accMap.has(i)) { accMap.set(i, accessors.length); accessors.push(structuredClone(src.json.accessors[i])); } return accMap.get(i); };
  for (const m of j.meshes) for (const p of m.primitives) {
    for (const k in p.attributes) p.attributes[k] = acc(p.attributes[k]);
    if (p.indices !== undefined) p.indices = acc(p.indices);
    for (const t of p.targets || []) for (const k in t) t[k] = acc(t[k]);
  }
  for (const s of j.skins) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = acc(s.inverseBindMatrices);
  j.accessors = accessors;
  // buffer views
  const views = [], chunks = [];
  let at = 0, raw = 0;
  const byView = new Map();
  for (const a of accessors) { if (!byView.has(a.bufferView)) byView.set(a.bufferView, []); byView.get(a.bufferView).push(a); }
  for (const [old, users] of [...byView].sort((x, y) => x[0] - y[0])) {
    const view = structuredClone(src.json.bufferViews[old]), e = view.extensions[EXT];
    const all = src.json.accessors.filter((a) => a.bufferView === old);
    let data;
    if (users.length === all.length) data = src.bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength);
    else {
      const whole = decode(src, src.json.bufferViews[old]), slices = [];
      let off = 0;
      for (const a of users) {
        const bytes = a.count * (view.byteStride || SIZE[a.componentType] * PARTS[a.type]);
        slices.push(whole.subarray(a.byteOffset || 0, (a.byteOffset || 0) + bytes));
        a.byteOffset = off; off += bytes;
      }
      const cut = Buffer.concat(slices);
      e.count = cut.length / e.byteStride;
      data = Buffer.from(MeshoptEncoder.encodeGltfBuffer(cut, e.count, e.byteStride, e.mode));
      view.byteLength = cut.length;
    }
    e.byteOffset = at; e.byteLength = data.length; e.buffer = 0;
    view.buffer = 1; view.byteOffset = raw; raw += pad4(view.byteLength);
    chunks.push(data, Buffer.alloc(pad4(data.length) - data.length)); at += pad4(data.length);
    for (const a of users) a.bufferView = views.length;
    views.push(view);
  }
  j.bufferViews = views;
  j.buffers = [{ byteLength: at }, { byteLength: raw, extensions: { [EXT]: { fallback: true } } }];
  return { json: j, bin: Buffer.concat(chunks) };
}

/** Split <dir>/<body>.glb in place. Returns { body: bytes, <costume>: bytes }, or null if it was already split. */
export async function split(file) {
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const src = readGlb(file);
  const costumes = src.json.nodes.filter((n) => n.mesh !== undefined && n.name.startsWith("c_")).map((n) => n.name);
  if (!costumes.length) return null;
  const sizes = {};
  const out = (to, keep, name) => { const g = extract(src, keep); writeGlb(to, g.json, g.bin); sizes[name] = fs.statSync(to).size; };
  for (const c of costumes) out(file.replace(/\.glb$/, `-${c.slice(2)}.glb`), (n) => n === c, c.slice(2));
  out(file, (n) => !n.startsWith("c_"), "body");       // last: the whole file stays until every costume is written
  return sizes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/guide/three");
  const bodies = process.argv[2] ? process.argv[2].split(",") : fs.readdirSync(dir).filter((f) => /^[a-z]+\.glb$/.test(f)).map((f) => f.slice(0, -4));
  for (const body of bodies) console.log(body, JSON.stringify(await split(path.join(dir, `${body}.glb`))));
}
