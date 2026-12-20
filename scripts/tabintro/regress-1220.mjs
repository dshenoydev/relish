// Regression checks for the 2026-12-20 items: (1) a glossary card's picture opens enlarged and closes on Esc or a tap,
// (2) the tour pauses while a menu is open and resumes when it closes, (3) the full intro plays by itself, holds at
// "Scroll to keep going", and the scroll position drives the rest.
//   node scripts/tabintro/regress-1220.mjs BASE [width]
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , base, width = "390"] = process.argv;
const c = await open({ w: +width, h: +width < 700 ? 844 : 800 });
let fails = 0;
const ok = (name, pass, note = "") => { if (!pass) fails++; console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  (" + note + ")" : ""}`); };
const has = (sel) => c.ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const until = async (sel, want, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await has(sel)) === want) return Date.now() - t0; await sleep(80); } return -1; };

await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await c.go(`${base}/privacy?versions=0`, 1500);
await c.ev(`localStorage.clear(); localStorage.setItem("rl-intro-v1", "1"); localStorage.setItem("relish.world", "real")`);

// 3. the intro: auto, then waits, then scroll drives it
await c.go(`${base}/nutrients?versions=0&motion=1`, 0);
const shown = await until(".ti.ti-full", true, 6000);
ok("the full intro starts by itself", shown >= 0);
const hint = await until(".ti-hint", true, 3500);
ok("after about 1.6 s it waits and says Scroll to keep going", hint >= 0);
const trackScroll = await c.ev(`(() => { const t = document.querySelector(".ti-track"); return t ? t.scrollHeight - t.clientHeight : -1; })()`);
ok("the intro track can be scrolled", trackScroll > 0, `${trackScroll} px of scroll`);
await c.ev(`(() => { const t = document.querySelector(".ti-track"); t.scrollTop = t.scrollHeight; })()`);
const ended = await until(".ti", false, 4000);
ok("scrolling to the end finishes the intro", ended >= 0);
await c.go(`${base}/nutrients?versions=0&motion=1`, 0);
await until(".ti-hint", true, 4000);
await c.ev(`document.querySelector(".ti-skip")?.click()`);
ok("Skip still ends the intro at once", (await until(".ti", false, 2000)) >= 0);

// 2. the tour pauses while a menu is open
await c.ev(`localStorage.setItem("relish.tour.v1", JSON.stringify({}))`);
await c.go(`${base}/nutrients?versions=0&motion=1&tabintro=0`, 0);
const tipUp = await until(".tt", true, 4000);
ok("the tour is showing", tipUp >= 0);
await c.ev(`document.querySelector(".rl-menu > summary")?.click()`);
await sleep(200);
const paused = await c.ev(`!document.querySelector(".tt") && !document.querySelector(".tt-ring")`);
ok("opening the menu pauses the tour (no ring or tip under the menu)", paused === true);
await c.ev(`document.querySelector(".rl-menu[open] > summary")?.click()`);
await sleep(250);
ok("closing the menu brings the tour back", (await has(".tt")) === true);

// 1. a glossary card's picture opens enlarged
// calcium has a picture (src/content/glossary.json, 46 terms do); the bones article uses the word
await c.go(`${base}/articles/bones-drug-or-dairy?versions=0`, 1800);
const termBtn = await c.ev(`(() => { const b = [...document.querySelectorAll(".gl-term")].find((x) => /calcium/i.test(x.textContent)); if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true; })()`);
await sleep(300);
const zoomBtn = await c.ev(`(() => { const z = document.querySelector(".gl-pop .gl-pop-zoom"); if (!z) return false; z.click(); return true; })()`);
if (zoomBtn) {
  await sleep(200);
  ok("clicking a card's picture enlarges it", await has(".gl-zoom img"));
  ok("the card stays open behind the enlarged picture", await has(".gl-pop"));
  await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await sleep(200);
  ok("Esc closes the picture first, not the card", !(await has(".gl-zoom")) && (await has(".gl-pop")));
  await c.ev(`document.querySelector(".gl-pop .gl-pop-zoom")?.click()`);
  await sleep(200);
  await c.ev(`document.querySelector(".gl-zoom")?.click()`);
  await sleep(200);
  ok("a tap on the picture closes it", !(await has(".gl-zoom")));
} else {
  ok("a glossary card with a picture exists to test", false, `term opened: ${termBtn}`);
}

console.log(fails ? `${fails} FAILED` : "all passed");
await c.close?.();
process.exit(fails ? 1 : 0);
