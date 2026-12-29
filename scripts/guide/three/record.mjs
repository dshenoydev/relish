// Records the 3D guide in headless Chrome as an mp4 (screencast frames -> ffmpeg).
//   node scripts/guide/three/record.mjs <scenario> <width> <out.mp4> [base]
// FLAT=1 records the path a device takes when it will not run the live model.
// scenarios: first (first-ever visit), tug | peek | balance | give | juggle | lean | dust, reduced, quiet
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { open, sleep } from "./chrome.mjs";

const [, , scenario = "first", width = "390", out = "rec.mp4", base = "http://localhost:4731", page = "/articles/first-time-cook?guide=cardamom"] = process.argv;
const w = +width, h = w < 700 ? 780 : 800;
const FFMPEG = process.env.FFMPEG || execFileSync("python", ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"], { encoding: "utf8" }).trim();
const c = await open({ w, h, gl: process.env.GL || "swiftshader-webgl", mobile: w < 700 });
const frames = fs.mkdtempSync("D:/scratch/relish-sprite/tmp/frames-");
const list = [];
c.on.set("Page.screencastFrame", (p) => {
  const file = `${frames}/${String(list.length).padStart(5, "0")}.jpg`;
  fs.writeFileSync(file, Buffer.from(p.data, "base64"));
  list.push({ file, t: p.metadata.timestamp });
  c.send("Page.screencastFrameAck", { sessionId: p.sessionId });
});
await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__gdAnyGL = ${!process.env.FLAT}; if (!sessionStorage.gdRec) { localStorage.clear(); localStorage.setItem("relish.first", "done"); sessionStorage.gdRec = 1; }` });
if (scenario === "reduced") await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
// FLAT: a device with no usable 3D at all
if (process.env.FLAT) await c.send("Page.addScriptToEvaluateOnNewDocument", { source: "const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); };" });
await c.send("Page.startScreencast", { format: "jpeg", quality: 82, everyNthFrame: 1 });
await c.send("Page.navigate", { url: base + page });
const waitFor = async (expr, ms = 30000) => { for (let i = 0; i < ms / 100; i++) { if (await c.ev(expr)) return true; await sleep(100); } return false; };
if (scenario === "first") {
  console.log("greeter", await waitFor("!!document.querySelector('.gd-hello')"));
  await sleep(13500);                       // the wave, then the guide's own first letter
} else if (scenario === "reduced" || scenario === "quiet") {
  await sleep(7000);
} else {
  await waitFor("!!document.querySelector('.gd-hello')"); await sleep(1800);
  console.log(await c.ev(`window.__gdPlay ? window.__gdPlay(${JSON.stringify(scenario)}) : "no hook"`));
  await sleep(600);
  await waitFor("!document.querySelector('.gd-stage')", 20000);
  await sleep(800);
}
await c.send("Page.stopScreencast");
const lines = list.map((f, i) => `file '${path.resolve(f.file).replace(/\\/g, "/")}'\nduration ${Math.max(0.01, (list[i + 1]?.t ?? f.t + 0.3) - f.t).toFixed(3)}`);
fs.writeFileSync(`${frames}/list.txt`, lines.join("\n") + "\n");
execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${frames}/list.txt`, "-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-pix_fmt", "yuv420p", out]);
console.log(out, list.length, "frames");
if (c.errs.length) console.log("errors:", c.errs.filter((e) => !/same key|favicon/.test(e)).slice(0, 6));
await c.close();
fs.rmSync(frames, { recursive: true, force: true });
