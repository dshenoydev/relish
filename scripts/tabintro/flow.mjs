// The tab intro and tour, driven as a reader would, in a real (headless) browser. Prints PASS/FAIL per rule.
//   node scripts/tabintro/flow.mjs BASE [width]      e.g. node scripts/tabintro/flow.mjs http://localhost:4179 390
import { open, sleep } from "../ui/regress/cdp.mjs";
const [, , base, width = "390"] = process.argv;
const c = await open({ w: +width, h: +width < 700 ? 844 : 800 });
const motion = (v) => c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: v }] });
let fails = 0;
const ok = (name, pass, note = "") => { if (!pass) fails++; console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  (" + note + ")" : ""}`); };
const has = (sel) => c.ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const until = async (sel, want, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await has(sel)) === want) return Date.now() - t0; await sleep(60); } return -1; };
const click = (sel) => c.ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);
const nav = (href) => c.ev(`(() => { const a = [...document.querySelectorAll('a[href="${href}"]')][0]; if (!a) return false; a.click(); return true; })()`);

await motion("no-preference");
await c.go(`${base}/privacy?versions=0`, 1500);
await c.ev(`localStorage.clear(); localStorage.setItem("rl-intro-v1", "1"); localStorage.setItem("relish.world", "real"); localStorage.setItem("relish.start", JSON.stringify({seen:"read",v:1}))`);   // first-open sequence, the first-visit path and the "which look?" card already answered

// 1. first visit: full intro, page renders underneath, ends by itself in 3-5.5 s
await c.go(`${base}/nutrients?versions=0`, 0);
const t0 = Date.now(); const appeared = await until(".ti.ti-full", true, 6000);
ok("first visit plays the full intro", appeared >= 0);
const under = await until(".np-card", true, 3000);
ok("the page renders underneath while the intro plays", under >= 0 && (await has(".ti")), `cards after ${under} ms`);
await sleep(650);                          // the panel slides in for about 0.42 s; measure once it has settled
const calmOnTop = await c.ev(`(() => { const b = document.querySelector(".calm-btn"); if (!b) return "no button"; const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === b || b.contains(e); })()`);
ok("the overstimulated button stays reachable during the intro", calmOnTop === true, String(calmOnTop));
const overlap = await c.ev(`(() => { const a = document.querySelector(".ti-skip")?.getBoundingClientRect(), b = document.querySelector(".calm-btn")?.getBoundingClientRect(); if (!a || !b) return "missing"; return !(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top); })()`);
ok("Skip does not sit under the overstimulated button", overlap === false, String(overlap));
// since 2026-12-20 the full intro plays itself for about 1.6 s, then waits: "Scroll to keep going". Scrolling to the end ends it.
const waits = await until(".ti-hint", true, 4000);
ok("it plays itself, then waits for the reader to scroll", waits >= 0);
await c.ev(`(() => { const t = document.querySelector(".ti-track"); if (t) t.scrollTop = t.scrollHeight; })()`);
const gone = await until(".ti", false, 5000); const total = Date.now() - t0;
ok("scrolling to the end ends it", gone >= 0 && total < 9000, `${total} ms from navigation`);

// 2. the tour follows, once
const tour = await until(".tt", true, 3500);
ok("the first-visit tour follows the intro", tour >= 0, await c.ev(`document.querySelector(".tt b")?.textContent || ""`));
const focusStolen = await c.ev(`!!document.activeElement?.closest?.(".tt")`);
ok("the tour does not take keyboard focus", focusStolen === false);
let steps = 0; while ((await has(".tt")) && steps < 8) { await click(".tt .tt-next"); steps++; await sleep(350); }
ok("Next / Got it walks through and closes it", !(await has(".tt")) && steps >= 2, `${steps} stops`);

// 3. a new tab: full again; Esc ends it at once
await nav("/articles"); const a2 = await until(".ti.ti-full", true, 4000);
ok("another tab plays its own full intro", a2 >= 0, await c.ev(`document.querySelector(".ti-title")?.textContent || ""`));
await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
ok("Esc ends it", (await until(".ti", false, 900)) >= 0);
await sleep(600); await click(".tt .tt-never"); await sleep(200);

// 4. back to a tab already seen: the short version, under a second
await nav("/nutrients"); const s0 = Date.now(); const sh = await until(".ti.ti-short", true, 3000);
const shGone = await until(".ti", false, 3000);
ok("a tab seen before plays the short version", sh >= 0);
ok("the short version is over within about a second", shGone >= 0 && Date.now() - s0 < 1500, `${Date.now() - s0} ms`);
ok("no tour the second time", (await until(".tt", true, 1500)) < 0);

// 5. tap to skip
await c.go(`${base}/foods?versions=0&tabintro=1`, 0); await until(".ti", true, 5000); await sleep(500); await click(".ti-skip");
ok("Skip ends it", (await until(".ti", false, 900)) >= 0);

// 6. reduced motion: nothing plays; replay shows a still picture
await motion("reduce");
await c.go(`${base}/plate?versions=0`, 2500);
ok("reduced motion: no intro", !(await has(".ti")));
await c.ev(`window.dispatchEvent(new Event("relish:tabintro-replay"))`); await sleep(500);
ok("reduced motion: Replay shows a still picture with the facts", await has(".ti.ti-still .ti-facts li"));
await click(".ti-skip"); await sleep(500);

// 7. "Keep things still" / overstimulated levels on a full-motion machine: nothing plays
await motion("no-preference");
await c.ev(`localStorage.setItem("relish.still", "1"); localStorage.setItem("relish.calm", "1")`);
await c.go(`${base}/certified?versions=0`, 2500);
ok("Calmer (overstimulated level 1): no intro", !(await has(".ti")));
await c.ev(`localStorage.setItem("relish.calm", "3")`);
await c.go(`${base}/glossary?versions=0`, 3000);
ok("One thing at a time: no intro and no tour", !(await has(".ti")) && !(await has(".tt")));
await c.ev(`localStorage.removeItem("relish.still"); localStorage.removeItem("relish.calm")`);

// 8. home has no tab intro; the menu buttons are hidden there and shown on a tab
await c.go(`${base}/?versions=0`, 2500);
ok("home: no tab intro", !(await has(".ti")));
const errs = [...new Set(c.errs)].filter((e) => !/favicon/.test(e));
ok("no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
await c.close();
console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);
