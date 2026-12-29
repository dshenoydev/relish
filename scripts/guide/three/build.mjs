// Blender -> GLB -> packed GLB for the page. One Blender at a time.
//   node scripts/guide/three/build.mjs [bodies=cardamom]
// Needs Blender 4.2 (BLENDER env var overrides the path). Output: public/guide/three/<body>.glb and, per costume,
// <body>-<costume>.glb (split.mjs).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, weld, prune, dedup, simplifyPrimitive } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import { split } from "./split.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const BLENDER = process.env.BLENDER || "C:/Temp/tools/blender/blender-4.2.23-windows-x64/blender.exe";
const bodies = (process.argv[2] || "cardamom").split(",");

await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
fs.mkdirSync(path.join(root, "public/guide/three"), { recursive: true });
for (const body of bodies) {
  const raw = path.join(os.tmpdir(), `guide-${body}-raw.glb`);
  const out = path.join(root, "public/guide/three", `${body}.glb`);
  const log = execFileSync(BLENDER, ["-b", "--factory-startup", "-P", path.join(here, "build_body.py"), "--", body, raw], { encoding: "utf8" });
  if (!log.includes("BUILT")) throw new Error(log);
  const doc = await io.read(raw);
  await doc.transform(weld(), dedup(), prune());
  // The page draws the body and the costumes twice (once more for the ink line), so they carry fewer triangles. The
  // face (eyes, lids, mouth) is left as modelled. `error` is a share of the mesh's size.
  for (const mesh of doc.getRoot().listMeshes()) for (const node of mesh.listParents().filter((p) => p.propertyType === "Node")) {
    if (node.getName() === "eyes" || node.getName() === "mouth") continue;
    for (const prim of mesh.listPrimitives()) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: 0.4, error: 0.004 });
  }
  await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: "high" }));
  await io.write(out, doc);
  console.log(body, fs.statSync(raw).size, "->", JSON.stringify(await split(out)), "bytes");
  fs.rmSync(raw);
}
