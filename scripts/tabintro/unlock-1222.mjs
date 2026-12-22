// The insight-unlock sprite and the flip card, on the dev server's /unlock-demo page (dev only).
//   node scripts/tabintro/unlock-1222.mjs BASE [width]     frames: C:/Temp/relish-intros/shots/unlock-<width>-*.png
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , base, width = "390"] = process.argv;
const c = await open({ w: +width, h: +width < 700 ? 844 : 800 });
let fails = 0;
const ok = (name, pass, note = "") => { if (!pass) fails++; console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  (" + note + ")" : ""}`); };
await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await c.go(`${base}/unlock-demo`, 1500);
const OUT = "C:/Temp/relish-intros/shots";
ok("the demo page loads", (await c.ev(`!!document.querySelector("h1")`)) === true);
await c.ev(`[...document.querySelectorAll("button")].find((b) => b.textContent.includes("Earn"))?.click()`);
await sleep(180); await c.shot(`${OUT}/unlock-${width}-a.png`);
await sleep(400); await c.shot(`${OUT}/unlock-${width}-b.png`);
ok("the sprite plays", (await c.ev(`!!document.querySelector(".unlock-sprite")`)) === true);
await sleep(1200);
ok("it goes when finished", (await c.ev(`!document.querySelector(".unlock-sprite")`)) === true);
await c.ev(`document.querySelector(".uc-tap")?.click()`);
await sleep(700); await c.shot(`${OUT}/unlock-${width}-card-back.png`);
ok("the card turns to its back (source side)", (await c.ev(`!!document.querySelector(".uc.is-flipped")`)) === true);
console.log(fails ? `${fails} FAILED` : "all passed");
await c.close?.();
process.exit(fails ? 1 : 0);
