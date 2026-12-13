// Builds the installable-app (PWA) icons and the daily-mark sheet.
// - public/icons/relish-{192,512}.png, relish-maskable-512.png, apple-touch-icon.png (180), favicon.svg: the BRAND
//   mark, because an installed icon is taken once at install (see devdash/curated/pwa.md for what each platform does).
// - public/icons/daily/<001..365>.svg: the day's mark as a tile, for the /icons catalogue, shares and a later
//   native app. Inside the site the daily mark is drawn live (src/icons/daily.js), so these are not needed at runtime.
// PNGs are rendered by headless Chrome (no image libraries are installed on this box).
// Usage: node scripts/icons/build-icons.mjs [--daily]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { markSvg } from "../../src/icons/daily.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = path.join(root, "public", "icons");
fs.mkdirSync(out, { recursive: true });
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "relish-icons-"));

function png(svg, size, file) {
  const html = path.join(tmp, "i.html");
  fs.writeFileSync(html, `<!doctype html><html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</div></body></html>`);
  const dest = path.join(out, file);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
    `--window-size=${size},${size}`, `--screenshot=${dest}`, "file:///" + html.replace(/\\/g, "/")], { stdio: "ignore" });
  if (!fs.existsSync(dest)) throw new Error("render failed: " + file);
  console.log("wrote", path.relative(root, dest), fs.statSync(dest).size, "bytes");
}

fs.writeFileSync(path.join(out, "favicon.svg"), markSvg("brand", { tile: true, label: false }));
png(markSvg("brand", { tile: true, label: false }), 192, "relish-192.png");
png(markSvg("brand", { tile: true, label: false }), 512, "relish-512.png");
png(markSvg("brand", { tile: true, maskable: true, label: false }), 512, "relish-maskable-512.png");
png(markSvg("brand", { tile: true, maskable: true, label: false }), 180, "apple-touch-icon.png");

if (process.argv.includes("--daily")) {
  const dir = path.join(out, "daily");
  fs.mkdirSync(dir, { recursive: true });
  for (let d = 0; d < 365; d++) fs.writeFileSync(path.join(dir, String(d + 1).padStart(3, "0") + ".svg"), markSvg(d, { tile: true }));
  console.log("wrote 365 daily SVGs");
}
fs.rmSync(tmp, { recursive: true, force: true });
