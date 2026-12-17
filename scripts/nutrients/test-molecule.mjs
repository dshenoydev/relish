// Every structure file on every imported deep card parses to at least one atom; site files that name a nutrient hold it.
//   node scripts/nutrients/test-molecule.mjs
import fs from "node:fs";
import zlib from "node:zlib";
import { parseSdf, parsePdb, parseMmcif } from "../../src/nutrients/deep/molecule.js";
let n = 0, bad = 0;
for (const id of JSON.parse(fs.readFileSync("src/nutrients/deep/index.json", "utf8"))) {
  for (const v of JSON.parse(fs.readFileSync(`src/nutrients/deep/${id}.json`, "utf8")).structure.views) {
    let b = fs.readFileSync("public" + v.file); if (b[0] === 0x1f && b[1] === 0x8b) b = zlib.gunzipSync(b);
    const t = b.toString("utf8"), m = v.format === "sdf" ? parseSdf(t) : v.format === "pdb" ? parsePdb(t, v.ligandCode) : parseMmcif(t, v.ligandCode);
    const lig = m.atoms.filter((a) => a.ligand).length; n++;
    const fail = !m.atoms.length || m.atoms.some((a) => !Number.isFinite(a.x + a.y + a.z)) || (v.format !== "sdf" && v.ligandCode && !lig);
    if (fail) { bad++; console.log("FAIL", id, v.id, v.format, m.atoms.length, lig); }
  }
}
console.log(`molecule: ${n} views, ${bad} failed`); process.exit(bad ? 1 : 0);
