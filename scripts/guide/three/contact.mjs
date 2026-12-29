// Contact sheet per body: every costume against the arm-raising acts, at the same head turn the pointer can give it.
// Also checks that eyes.mjs's measure can see a covered eye at all (made-up hand positions across the face).
//   node scripts/guide/three/contact.mjs cardamom,mochi,jalebi [base]  -> D:/scratch/relish-sprite/tmp/props/contact-<body>.png
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const only = process.argv.includes("--control");
const [, , bodies = "cardamom,mochi,jalebi", base = "http://localhost:4731"] = process.argv;
const OUT = "D:/scratch/relish-sprite/tmp/props";
const wears = ["none", "boxing", "climbing", "cricket", "running", "swimming", "dancing", "music", "gardening", "reading", "gaming", "football"];
const moments = [["wave", 0.36], ["wave", 0.62], ["wave", 1.1], ["cheer", 0.3], ["cheer", 1.0], ["clap", 0.5], ["fly", 0.1], ["fly", 0.3], ["think", 1], ["peek", 0.9], ["crawl", 0.4], ["swim", 0.7]];
fs.mkdirSync(OUT, { recursive: true });
const c = await open({ w: 900, h: 900 });
await c.go(`${base}/scripts/guide/three/harness.html`, 1500);
for (let i = 0; i < 240 && !(await c.ev("window.ready === true")); i++) await sleep(500);
if (!(await c.ev("window.ready === true"))) { console.log("harness did not load", c.errs.slice(0, 5)); await c.close(); process.exit(1); }
const held = [];
for (const dx of [-0.7, -0.55, -0.4, -0.25]) for (const dy of [0.35, 0.55, 0.75]) for (const dz of [0.6, 0.95]) held.push({ act: "idle", t: 0, held: [dx, dy, dz] });
for (const body of bodies.split(",")) {
  const ctl = await c.ev(`eyes(${JSON.stringify(body)}, "reading", ${JSON.stringify(held)})`);
  console.log(body, "control (the most a made-up hand position hides of an eye):", Array.isArray(ctl) ? Math.round(Math.max(...ctl) * 100) + "%" : String(ctl).slice(0, 400));
  if (only) continue;
  const url = await c.ev(`(async () => {
    const body = ${JSON.stringify(body)}, wears = ${JSON.stringify(wears)}, moments = ${JSON.stringify(moments)};
    const S = 200, cv = document.createElement("canvas"); cv.width = S * moments.length; cv.height = S * wears.length;
    const g = cv.getContext("2d"); g.fillStyle = "#fbfaf7"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "#333"; g.font = "13px sans-serif";
    for (let r = 0; r < wears.length; r++) for (let i = 0; i < moments.length; i++) {
      const [act, t] = moments[i], im = new Image();
      im.src = await window.render({ body, costume: wears[r], act, t, size: S, yaw: act === "wave" ? 0.2 : 0 }); await im.decode();
      g.drawImage(im, i * S, r * S); g.fillText(wears[r] + " " + act + " " + t, i * S + 4, r * S + 13);
    }
    return cv.toDataURL("image/png");
  })()`);
  if (typeof url !== "string" || !url.startsWith("data:image/png")) { console.log("failed", body, String(url).slice(0, 500)); continue; }
  fs.writeFileSync(`${OUT}/contact-${body}.png`, Buffer.from(url.split(",")[1], "base64"));
}
if (c.errs.length) console.log("browser errors:", c.errs.slice(0, 5));
await c.close();
