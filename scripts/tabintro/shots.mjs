// Frames of the tab intros, held with ?at=ms, at phone and desktop width.
//   node scripts/tabintro/shots.mjs BASE OUTDIR [path,path…] [at,at…] [world]
// e.g. node scripts/tabintro/shots.mjs http://localhost:4179 C:/Temp/relish-intros/shots /nutrients,/plate 1200,2600,4300
import fs from "node:fs";
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , base, out, paths = "/nutrients", ats = "1200,2600,4300", world = "real"] = process.argv;
fs.mkdirSync(out, { recursive: true });
let bad = 0;
for (const w of [390, 1280]) {
  const c = await open({ w, h: w < 700 ? 844 : 800 });
  await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  await c.go(`${base}/privacy?tabintro=0&versions=0`, 1500);
  await c.ev(`localStorage.setItem("relish.world", ${JSON.stringify(world)}); localStorage.setItem("relish.tour.v1", '{"off":true}'); localStorage.setItem("rl-intro-v1", "1")`);
  for (const p of paths.split(",")) for (const at of ats.split(",")) {
    await c.go(`${base}${p}?tabintro=1&at=${at}&versions=0`, 2600);
    const there = await c.ev(`!!document.querySelector(".ti canvas")`);
    const name = `${out}/${p.replace(/\W+/g, "_").replace(/^_/, "")}-${w}-${world}-${at}.png`;
    await c.shot(name);
    if (!there) { bad++; console.log("NO INTRO", p, w, at); }
  }
  if (c.errs.length) console.log(w, "errors:", [...new Set(c.errs)].slice(0, 5));
  await c.close();
}
console.log(bad ? `${bad} frame(s) had no intro` : "all frames drawn");
