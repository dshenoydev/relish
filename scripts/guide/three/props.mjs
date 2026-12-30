// The hand props as their own small pictures, and every body's palm places, for the acts that pose the arms:
//   node scripts/guide/three/props.mjs [base=http://localhost:4731]   (vite dev server running)
// Writes public/guide/three/props.webp and src/guide/world/props.json. Run it again after a model or a sheet changes.
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";
import { MODELS } from "../../../src/guide/three/support.js";

const [, , base = "http://localhost:4731"] = process.argv;
const HANDS = { boxing: "LR", cricket: "R", dancing: "R", gardening: "R", reading: "R", gaming: "R", football: "R" };
// costumes whose arms move alike share one set of palm places (rig.js keepLevel)
const LIKE = { boxing: "boxing", cricket: "level", dancing: "level", gardening: "level", football: "level", reading: "reading", gaming: "gaming" };
const c = await open({ w: 800, h: 800 });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 60 && !(await c.ev("window.ready === true")); i++) await sleep(500);
const ask = async (x) => { const r = await c.ev(x); if (typeof r === "string" && r.startsWith("EVALERR")) throw new Error(r.slice(0, 500)); return r; };

const items = {}, urls = [], cuts = [];
for (const [costume, hands] of Object.entries(HANDS)) {
  items[costume] = { like: LIKE[costume], hands: [] };
  for (const S of hands) {
    const p = await ask(`prop("cardamom", "${costume}", "${S}")`);
    if (!p) throw new Error(`nothing in hand_${S} of ${costume}`);
    const { url, ...cut } = p;
    urls.push(url); cuts.push(cut);
    items[costume].hands.push({ side: S === "L" ? 0 : 1, x: cuts.slice(0, -1).reduce((n, q) => n + q.w + 2, 0), ...cut });
  }
}
const palms = {};
for (const body of MODELS) {
  palms[body] = {};
  for (const [costume, like] of Object.entries(LIKE)) palms[body][like] ||= await ask(`palms("${body}", "${costume}")`);
  console.log("palms", body);
}
const webp = await ask(`atlas(${JSON.stringify(urls)})`);
fs.writeFileSync("public/guide/three/props.webp", Buffer.from(webp.split(",")[1], "base64"));
fs.writeFileSync("src/guide/world/props.json", JSON.stringify({ cell: 192, items, palms }) + "\n");
for (const f of ["public/guide/three/props.webp", "src/guide/world/props.json"]) console.log(f, fs.statSync(f).size, "bytes");
await c.close();
