// A short screen recording of the guide walking a page (for reviewers who did not build it).
//   node scripts/guide/record.mjs <base> <path> <width> <out.mp4> [taps=6] [world=real]
// Uses Chrome's own screencast (CDP Page.startScreencast), then ffmpeg (from imageio-ffmpeg) to make an mp4.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { open, sleep } from "../ui/regress/cdp.mjs";

const [, , B, route, W = "390", out = "guide.mp4", taps = "6", world = "real"] = process.argv;
const w = +W, h = w < 600 ? 800 : 860;
const dir = fs.mkdtempSync(path.join(path.dirname(path.resolve(out)), "frames-"));
const c = await open({ w, h });
await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
const q = "?tour=0&intros=0&boot=0&tabintro=0";
await c.go(B + "/glossary" + q, 1500);
await c.ev(`localStorage.clear(); localStorage.setItem('relish.world','${world}'); localStorage.setItem('relish.tour.v1', JSON.stringify({off:1}));`);
// frames arrive as events; cdp.mjs exposes only send, so listen on its socket through Runtime: poll screenshots instead
let n = 0, rec = true;
const grab = (async () => { while (rec) { const t0 = Date.now(); const r = await c.send("Page.captureScreenshot", { format: "jpeg", quality: 80 }); if (r.data) fs.writeFileSync(path.join(dir, `f${String(n++).padStart(5, "0")}.jpg`), Buffer.from(r.data, "base64")); await sleep(Math.max(0, 66 - (Date.now() - t0))); } })();
await c.go(B + route + q, 4500);                  // first visit: the offer card
await sleep(1200);
await c.ev(`document.querySelector('.gd-offer .gd-next')?.click()`);
await sleep(3200);
for (let i = 0; i < +taps; i++) { await c.ev(`document.querySelector('.gd-next')?.click()`); await sleep(2600); }
await c.ev(`document.querySelector('.gd-poke')?.click()`); await sleep(1600);          // the look editor
await c.ev(`[...document.querySelectorAll('.gd-look-row button')].find(b => b.innerText.includes('Boxing'))?.click()`); await sleep(1400);
await c.ev(`[...document.querySelectorAll('.gd-look-actions button')].find(b => b.innerText.includes('Done'))?.click()`); await sleep(600);
await c.ev(`document.querySelector('.gd-next')?.click()`); await sleep(2800);
rec = false; await grab;
await c.close();
const fps = Math.max(5, Math.round(n / ((+taps) * 2.6 + 15)));
const ff = execFileSync("python", ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"]).toString().trim();
execFileSync(ff, ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(dir, "f%05d.jpg"), "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-crf", "26", out]);
fs.rmSync(dir, { recursive: true, force: true });
console.log(`${n} frames at ~${fps} fps -> ${out}`);
