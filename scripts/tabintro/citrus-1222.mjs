// Checks for the citrus-slice transition to Home (2026-12-22, src/ui/CitrusHome.jsx), with frames saved for a look.
//   node scripts/tabintro/citrus-1222.mjs BASE [width]     frames go to C:/Temp/relish-intros/shots/citrus-<width>-*.png
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , base, width = "390"] = process.argv;
const c = await open({ w: +width, h: +width < 700 ? 844 : 800 });
let fails = 0;
const ok = (name, pass, note = "") => { if (!pass) fails++; console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  (" + note + ")" : ""}`); };
const has = (sel) => c.ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const path = () => c.ev(`location.pathname`);
const clickLogo = () => c.ev(`(() => { const a = document.querySelector(".rl-top-home"); if (!a) return false; a.click(); return true; })()`);
const OUT = "C:/Temp/relish-intros/shots";

await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await c.go(`${base}/privacy?versions=0&motion=1`, 1500);
await c.ev(`localStorage.clear(); localStorage.setItem("rl-intro-v1", "1"); localStorage.setItem("relish.world", "real"); localStorage.setItem("relish.tabintro.v1", JSON.stringify(["/nutrients","/privacy"])); localStorage.setItem("relish.tour.v1", JSON.stringify({off:true}))`);

// 1. logo from /nutrients: the slice plays, the page changes to Home, and the slice goes
await c.go(`${base}/nutrients?versions=0&motion=1`, 1600);
ok("on /nutrients before the click", (await path()) === "/nutrients");
await clickLogo();
await sleep(260);
ok("the slice is flying in", await has("svg.rl-cit"), await c.ev(`document.querySelector("svg.rl-cit")?.getAttribute("class") || "none"`));
await c.shot(`${OUT}/citrus-${width}-1-in.png`);
// sample the stages as they pass: the slice must go in, then out, in that order (it holds closed only as long as the page needs)
const seen = [];
for (let i = 0; i < 40; i++) { const k = await c.ev(`document.querySelector("svg.rl-cit")?.getAttribute("class") || ""`); const m = k.match(/is-(\w+)/); if (m && seen[seen.length - 1] !== m[1]) { seen.push(m[1]); if (m[1] === "out" || m[1] === "wait") await c.shot(`${OUT}/citrus-${width}-stage-${m[1]}.png`); } if (k === "" && seen.length) break; await sleep(40); }
ok("the stages run in order: in, then out", seen.indexOf("in") >= 0 && seen.indexOf("out") > seen.indexOf("in"), seen.join(" > "));
const gone = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 4000) { if (!(await has("svg.rl-cit"))) return Date.now() - t0; await sleep(60); } return -1; })();
ok("the slice goes and the transition ends", gone >= 0, `${gone} ms after the closed frame`);
ok("the page is now Home", (await path()) === "/", await path());


// 2. clicking Home again on Home: no slice, just to the top
await c.ev(`window.scrollTo(0, 400)`);
await clickLogo();
await sleep(200);
ok("on Home the logo does not play the slice", !(await has("svg.rl-cit")));

// 3. a click during the slice is not lost: go to /plate meanwhile and it is taken after
await c.go(`${base}/nutrients?versions=0&motion=1`, 1600);
await clickLogo();
await sleep(200);
await c.ev(`(() => { const a = [...document.querySelectorAll('a[href="/plate"]')][0]; if (a) a.click(); })()`);
const landed = await (async () => { const t0 = Date.now(); while (Date.now() - t0 < 5000) { if ((await path()) === "/plate") return Date.now() - t0; await sleep(80); } return -1; })();
ok("a link clicked during the slice is taken afterwards", landed >= 0, landed >= 0 ? `${landed} ms` : `on ${await path()}`);

// 4. reduced motion: a plain fade, no slice
await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await c.ev(`sessionStorage.removeItem("relish-story-motion")`);
await c.go(`${base}/nutrients?versions=0`, 1600);
await clickLogo();
await sleep(120);
ok("reduced motion: a fade, not the slice", (await has(".rl-cit-fade")) && !(await has("svg.rl-cit")));
await sleep(1500);
ok("reduced motion: it lands on Home", (await path()) === "/", await path());

console.log(fails ? `${fails} FAILED` : "all passed");
await c.close?.();
process.exit(fails ? 1 : 0);
