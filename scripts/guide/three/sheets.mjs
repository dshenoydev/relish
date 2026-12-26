// The pre-drawn poses of each model (the fallback, and every small picture of the guide):
//   node scripts/guide/three/sheets.mjs [bodies=cardamom] [base=http://localhost:4731]   (vite dev server running)
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const [, , bodies = "cardamom", base = "http://localhost:4731"] = process.argv;
const c = await open({ w: 800, h: 800 });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 60 && !(await c.ev("window.ready === true")); i++) await sleep(500);
for (const body of bodies.split(",")) {
  const url = await c.ev(`sheet(${JSON.stringify(body)})`);
  if (typeof url !== "string" || !url.startsWith("data:image/webp")) throw new Error(String(url).slice(0, 500));
  const file = `public/guide/three/${body}-poses.webp`;
  fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
  console.log(file, fs.statSync(file).size, "bytes");
}
await c.close();
