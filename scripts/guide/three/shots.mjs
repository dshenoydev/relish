// Stills of the 3D guide from the real renderer (vite dev server + headless Chrome).
//   node scripts/guide/three/shots.mjs <jobs.json> <outDir> [base=http://localhost:4731]
// jobs.json: [{ "name": "x", ...render() options in harness.html }]
import fs from "node:fs";
import path from "node:path";
import { open } from "./chrome.mjs";

const [, , jobsFile, outDir, base = "http://localhost:4731"] = process.argv;
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const c = await open({ w: 800, h: 800 });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 60 && !(await c.ev("window.ready === true")); i++) await new Promise((r) => setTimeout(r, 500));
for (const j of jobs) {
  const url = await c.ev(`render(${JSON.stringify(j)})`);
  if (typeof url !== "string" || !url.startsWith("data:")) { console.error("failed", j.name, String(url).slice(0, 600)); break; }
  fs.writeFileSync(path.join(outDir, `${j.name}.png`), Buffer.from(url.split(",")[1], "base64"));
}
if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5));
console.log("done", jobs.length);
await c.close();
