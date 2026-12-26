// Renders every guide character in every pose to PNG with three.js in headless Chrome, then (sheet.py) packs sheets.
//   node scripts/guide/sprite/render.mjs <outDir> [size=480] [bodies=a,b] [costumes=none,boxing,...]
// One browser, one page, a few seconds. Serves this folder plus three.module.js from node_modules on a local port.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { open } from "../../ui/regress/cdp.mjs";
import { BODY_NAMES, COSTUME_NAMES, POSES } from "./voxels.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const [, , outDir = "guide-sprites", size = "480", bodies = BODY_NAMES.join(","), costumes = COSTUME_NAMES.join(",")] = process.argv;
fs.mkdirSync(outDir, { recursive: true });

const files = {
  "/render.html": path.join(here, "render.html"),
  "/voxels.js": path.join(here, "voxels.js"),
  "/three.module.js": path.join(root, "node_modules/three/build/three.module.js"),
  "/three.core.js": path.join(root, "node_modules/three/build/three.core.js"),
};
const server = http.createServer((req, res) => {
  const f = files[req.url.split("?")[0]];
  if (!f) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html" : "text/javascript" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const c = await open({ w: 600, h: 600 });
await c.go(`http://127.0.0.1:${port}/render.html`, 2500);
for (let i = 0; i < 20 && !(await c.ev("window.ready === true")); i++) await new Promise((r) => setTimeout(r, 300));
let n = 0;
for (const body of bodies.split(",")) for (const costume of costumes.split(",")) for (const pose of POSES) {
  const url = await c.ev(`render(${JSON.stringify(body)}, ${JSON.stringify(costume)}, ${JSON.stringify(pose)}, ${+size})`);
  if (typeof url !== "string" || !url.startsWith("data:image/png")) { console.error("render failed", body, costume, pose, url); continue; }
  fs.writeFileSync(path.join(outDir, `${body}-${costume}-${pose}.png`), Buffer.from(url.split(",")[1], "base64"));
  n++;
}
console.log("wrote", n, "frames");
if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5));
await c.close();
server.close();
