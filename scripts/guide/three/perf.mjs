// Numbers for the 3D guide at a 4x slower processor: bytes fetched, frame rate while it flies, plays and idles, memory.
//   node scripts/guide/three/perf.mjs <base> [width=390] [body=cardamom] [wear=none] [modes=live,poses] [rounds=1]
// "live" is the model; "poses" is the same page with the model switched off (a phone that does not cope).
// <wear> may be a list (none,football,music): one browser then runs them in turn, forwards then backwards, <rounds>
// times over, so a busy spell on the machine falls on every costume alike. One line of JSON per run.
import { open, sleep } from "./chrome.mjs";

const [, , base = "http://localhost:4731", width = "390", body = "cardamom", wears = "none", modes = "live,poses", rounds = "1"] = process.argv;
const list = wears.split(",");
for (const mode of modes.split(",")) {
  const c = await open({ w: +width, h: 780, dpr: 2 });
  const urls = new Map(); let bytes = {};
  await c.send("Performance.enable");
  c.on.set("Network.responseReceived", (p) => urls.set(p.requestId, p.response.url));
  c.on.set("Network.loadingFinished", (p) => { const u = urls.get(p.requestId) || ""; const m = u.match(/\/guide\/three\/([^/?]+\.(?:glb|webp))/) || u.match(/(three\.module|stage|Greeting|Live3D)/); if (m) bytes[m[1]] = p.encodedDataLength; });
  await c.send("Network.setCacheDisabled", { cacheDisabled: true });
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__gdAnyGL = true; ${mode === "poses" ? "Object.defineProperty(navigator,'deviceMemory',{get:()=>1});" : ""}
    window.__f = []; (function tick(t){ window.__f.push(t); requestAnimationFrame(tick); })(0);` });
  // (by the clock: on a loaded machine one question to the page can take far longer than the wait between them)
  const until = async (e, ms = 40000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await c.ev(e)) return true; await sleep(50); } return false; };
  const fps = (from, to) => c.ev(`(()=>{const f=window.__f.filter(t=>t>=${from}&&t<=${to});const d=f.slice(1).map((t,i)=>t-f[i]).sort((a,b)=>a-b);return d.length?{fps:+(1000*d.length/(f[f.length-1]-f[0])).toFixed(1),p95ms:Math.round(d[Math.floor(d.length*.95)])}:null})()`);
  const now = () => c.ev("performance.now()");
  const run = async (wear) => {
    // each run is a first visit: a blank page, then nothing kept from the run before
    await c.send("Page.navigate", { url: "about:blank" });
    await c.send("Storage.clearDataForOrigin", { origin: new URL(base).origin, storageTypes: "all" });
    await sleep(500); bytes = {}; urls.clear(); c.errs.length = 0;
    await c.send("Page.navigate", { url: `${base}/articles/first-time-cook?guide=${body}&wear=${wear}&ask=0` });   // ask=0: the "which look?" card would take the guide's turn on a slow load
    await until(`location.href.includes('wear=${wear}')`);
    const out = { mode, body, wear };
    if (mode === "live") {
      // no live greeting (another card took the first turn on a slow load): say so, and do not time an empty page
      out.live = await until("!!document.querySelector('.gd-greeter .gd-canvas')", 40000);
    }
    if (mode === "live" && out.live) {
      const t0 = await now(); await until("!!document.querySelector('.gd-hello')"); out.textToGreetingMs = Math.round(await now()); out.flight = await fps(t0, await now());
      await sleep(2500); const t1 = await now(); await sleep(2500); out.idle = await fps(t1, await now());
      await until("!!document.querySelector('.gd-stage')", 15000); const t2 = await now(); await sleep(3500); out.letterPlay = await fps(t2, await now());
    } else if (mode !== "live") await sleep(9000);
    out.debug = await c.ev("JSON.stringify({b:[...document.body.children].map(e=>e.className),t:document.documentElement.dataset.turn,still:matchMedia('(prefers-reduced-motion: reduce)').matches})"); out.errs = c.errs.slice(0, 3);
    out.firstPaintMs = await c.ev("Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)");
    const m = (await c.send("Performance.getMetrics")).metrics;
    out.jsHeapMB = +(m.find((x) => x.name === "JSHeapUsedSize").value / 1048576).toFixed(1);
    out.kB = Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, Math.round(v / 1024)]));
    return out;
  };
  if (list.length > 1 || +rounds > 1) await run(list[0]);          // warm-up, not reported: the dev server and browser are cold
  for (let r = 0; r < +rounds; r++) for (const wear of r % 2 ? [...list].reverse() : list) console.log(JSON.stringify(await run(wear)));
  await c.close();
}
