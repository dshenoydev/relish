// Checks for the rendered "Build your plate" opening (2026-12-22): it plays by itself, waits for a scroll, the scroll
// scrubs the clip, a repeat visit shows none, and reduced motion shows the poster only.
//   node scripts/tabintro/clip-1222.mjs BASE [width]     screenshots go to C:/Temp/relish-intros/shots/clip-<width>-*.png
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , base, width = "390"] = process.argv;
const c = await open({ w: +width, h: +width < 700 ? 844 : 800 });
let fails = 0;
const ok = (name, pass, note = "") => { if (!pass) fails++; console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  (" + note + ")" : ""}`); };
const has = (sel) => c.ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const until = async (sel, want, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await has(sel)) === want) return Date.now() - t0; await sleep(80); } return -1; };
const vt = () => c.ev(`document.querySelector(".ti-clip")?.currentTime ?? -1`);
const OUT = "C:/Temp/relish-intros/shots";

await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await c.go(`${base}/privacy?versions=0`, 1200);
await c.ev(`localStorage.clear(); localStorage.setItem("rl-intro-v1", "1"); localStorage.setItem("relish.world", "real"); localStorage.setItem("relish.tour.v1", JSON.stringify({off:true}))`);

// first visit: the clip plays by itself and then waits
await c.go(`${base}/plate/build?versions=0&motion=1`, 0);
ok("first visit shows the clip", (await until("video.ti-clip", true, 5000)) >= 0);
await sleep(400);
const playing = await c.ev(`(() => { const v = document.querySelector("video.ti-clip"); return v ? !v.paused && v.currentTime > 0 : false; })()`);
ok("it plays by itself", playing === true);
ok("the text layers stay off the clip", await c.ev(`[".ti-say",".ti-head",".ti-dots"].every((q) => { const e = document.querySelector(q); return !e || getComputedStyle(e).display === "none"; })`));
ok("the page title is still available to a screen reader", await c.ev(`document.querySelector(".ti-sr")?.textContent === "Build your plate"`));
await c.shot(`${OUT}/clip-${width}-1-playing.png`);
await until(".ti-hint", true, 4000);
ok("after about 1.6 s it waits and invites a scroll", (await has(".ti-hint")) === true);
const paused = await vt(); await sleep(500);
ok("it holds until the reader scrolls", (await vt()) === paused, `at ${paused}s`);

// the scroll scrubs the clip
await c.ev(`(() => { const t = document.querySelector(".ti-track"); t.scrollTop = t.scrollHeight * 0.5; })()`);
await sleep(300);
const mid = await vt();
ok("scrolling halfway moves the clip to about its middle", mid > 1.6 && mid < 3.0, `${mid}s`);
await c.shot(`${OUT}/clip-${width}-2-scrubbed.png`);
await c.ev(`(() => { const t = document.querySelector(".ti-track"); t.scrollTop = t.scrollHeight; })()`);
ok("scrolling to the end finishes it", (await until(".ti", false, 3000)) >= 0);

// a repeat visit: no clip
await c.go(`${base}/plate/build?versions=0&motion=1`, 0);
await sleep(1500);
ok("a repeat visit shows no clip", !(await has(".ti-clip")));

// reduced motion: the poster only, briefly
await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await c.ev(`localStorage.removeItem("relish.tabintro.v1"); sessionStorage.removeItem("relish-story-motion")`);
await c.go(`${base}/plate/build?versions=0`, 0);
const still = await until("img.ti-clip", true, 4000);
ok("reduced motion shows the still poster", still >= 0);
ok("reduced motion has no video", !(await has("video.ti-clip")));

console.log(fails ? `${fails} FAILED` : "all passed");
await c.close?.();
process.exit(fails ? 1 : 0);
