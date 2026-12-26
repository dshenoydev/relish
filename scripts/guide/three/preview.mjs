// One contact sheet of a body's model: turnaround, moves, every costume, and two small sizes.
//   node scripts/guide/three/preview.mjs <body> [base]     (vite dev server running) -> D:/scratch/relish-sprite/shots/bodies/<body>.png
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const [, , body, base = "http://localhost:4731"] = process.argv;
const c = await open({ w: 1200, h: 1000 });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 60 && !(await c.ev("window.ready === true")); i++) await sleep(500);
const url = await c.ev(`(async () => {
  const body = ${JSON.stringify(body)};
  const rows = [
    [{ yaw: 0 }, { yaw: 0.6 }, { yaw: 1.57 }, { yaw: 3.14 }, { yaw: -0.6 }],
    [{ face: { lid: 1 } }, { act: "talk", t: 0.17 }, { act: "hop", t: 0.3 }, { act: "cheer", t: 1.36 }, { act: "wave", t: 0.6 }],
    [{ costume: "boxing" }, { costume: "climbing" }, { costume: "cricket" }, { costume: "running" }, { costume: "swimming" }],
  ];
  const S = 240, cv = document.createElement("canvas"); cv.width = S * 5; cv.height = S * 3 + 140;
  const g = cv.getContext("2d"); g.fillStyle = "#fbfaf7"; g.fillRect(0, 0, cv.width, cv.height);
  const draw = async (o, x, y, s) => { const im = new Image(); im.src = await window.render({ body, size: s, ...o }); await im.decode(); g.drawImage(im, x, y); };
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) await draw(rows[r][i], i * S, r * S, S);
  await draw({}, 40, S * 3 + 6, 128); await draw({}, 240, S * 3 + 38, 64);
  return cv.toDataURL("image/png");
})()`);
if (typeof url !== "string" || !url.startsWith("data:image/png")) throw new Error(String(url).slice(0, 800));
fs.mkdirSync("D:/scratch/relish-sprite/shots/bodies", { recursive: true });
fs.writeFileSync(`D:/scratch/relish-sprite/shots/bodies/${body}.png`, Buffer.from(url.split(",")[1], "base64"));
if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5));
console.log(`D:/scratch/relish-sprite/shots/bodies/${body}.png`);
await c.close();
