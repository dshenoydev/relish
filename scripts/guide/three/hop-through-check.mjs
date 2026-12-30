// Hop-through check: during the full-stop hop, does the sprite's body box ever overlap glyph ink while it is in the air?
//   node scripts/guide/three/hop-through-check.mjs [base] [shotsDir] [--pages=0,1] [--w=390,1280]
// Frames counted: every frame of the hop that is NOT seated on the full stop. "Seated" starts at the landing contact
// ("land") and ends at the take-off contact ("pop"). So the frames counted are the flight in and the flight out.
// Truth = a screenshot of the page without the sprite. Glyph ink = pixels of each character's box that differ from
// that box's background colour (its most common colour) by more than 60. The body box = the sprite's drawn pixels
// (alpha > 128) in viewport px. A frame is a HIT when any ink pixel lies inside its body box.
// Output: one line per page and width, then a JSON file with every hit (frame, phase, box, ink pixel count).
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const pos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flag = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [base = "http://localhost:4766", shots = "D:/scratch/relish-sprite-world/shots/hop-through"] = pos;
fs.mkdirSync(shots, { recursive: true });

// the same seven pages as touch-check (0-6)
const PAGES = [
  { path: "/articles/first-time-cook" },
  { path: "/articles/dal-bhat-new-home" },
  { path: "/articles/one-slip-not-the-day" },
  { path: "/nutrients/protein" },
  { path: "/digestion" },
  { path: "/articles/first-time-cook", mode: "steps", dir: "side", tag: "pages" },
  { path: "/articles/first-time-cook", mode: "steps", dir: "down", tag: "scroll" },
];
const pick = (list, f) => (f ? list.filter((_, i) => f.split(",").includes(String(i))) : list);

// ---- in the page -------------------------------------------------------------------------------------------------
const HARNESS = `(() => {
  const real = window.requestAnimationFrame.bind(window), realCancel = window.cancelAnimationFrame.bind(window);
  let virt = false, q = new Map(), id = 0, vt = 1000, events = [];
  window.requestAnimationFrame = (cb) => (virt ? (q.set(--id, cb), id) : real(cb));
  window.cancelAnimationFrame = (n) => (n < 0 ? q.delete(n) : realCancel(n));
  addEventListener("relish-contact", (e) => { if (virt && e.detail.source === "world") events.push(e.detail.kind); });
  let ink = null;
  // every non-blank character box on screen, viewport px
  function glyphs() {
    const out = [], r = document.createRange(), walk = document.createTreeWalker(document.querySelector("main") || document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      for (let i = 0; i < n.nodeValue.length; i++) {
        if (!/\\S/.test(n.nodeValue[i])) continue;
        r.setStart(n, i); r.setEnd(n, i + 1);
        const q = r.getBoundingClientRect();
        if (q.width > 1 && q.bottom > 0 && q.top < innerHeight) out.push(q);
      }
    }
    return out;
  }
  async function truth(url) {
    const img = new Image(); img.src = url; await img.decode();
    const W = img.width, H = img.height, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H);
    for (const q of glyphs()) {
      const x0 = Math.max(0, Math.floor(q.left)), x1 = Math.min(W, Math.ceil(q.right)), y0 = Math.max(0, Math.floor(q.top)), y1 = Math.min(H, Math.ceil(q.bottom));
      if (x1 <= x0 || y1 <= y0) continue;
      const hist = new Map();
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4, k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3); hist.set(k, (hist.get(k) || 0) + 1); }
      let bk = 0, bn = -1;
      for (const [k, n] of hist) if (n > bn) { bn = n; bk = k; }
      const br = ((bk >> 10) & 31) * 8 + 4, bg = ((bk >> 5) & 31) * 8 + 4, bb = (bk & 31) * 8 + 4;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * W + x) * 4;
        if (Math.abs(d[i] - br) + Math.abs(d[i + 1] - bg) + Math.abs(d[i + 2] - bb) > 60) m[y * W + x] = 1;
      }
    }
    ink = { W, H, m };
  }
  // the sprite's drawn pixels, viewport px, and their bounding box
  function sprite() {
    const c = document.querySelector("canvas.gd-world");
    if (!c) return null;
    const left = parseFloat(c.style.left) - (c.style.position === "fixed" ? 0 : scrollX), top = parseFloat(c.style.top) - (c.style.position === "fixed" ? 0 : scrollY);
    const w = c.width, h = c.height, a = c.getContext("2d").getImageData(0, 0, w, h).data;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0;
    const ox = Math.round(left), oy = Math.round(top);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 128) {
      const vx = x + ox, vy = y + oy; n++;
      if (vx < x0) x0 = vx; if (vx > x1) x1 = vx; if (vy < y0) y0 = vy; if (vy > y1) y1 = vy;
    }
    return n ? { x0, x1, y0, y1 } : null;
  }
  window.__hop = {
    truth,
    async run(name, opts) {
      virt = true; q = new Map(); events = [];
      let done = null;
      window.__gdWorld.play(name, opts).then((r) => (done = r));
      const out = { frames: 0, inFlight: 0, hits: [], phases: {}, result: "" };
      let phase = "pre", idle = 0;
      for (let f = 0; f < 700 && !done; f++) {
        await new Promise((r) => setTimeout(r, q.size ? 0 : 20));
        if (!q.size) { if (++idle > 250) break; continue; }
        idle = 0; vt += 33.4;
        const run = [...q.values()]; q.clear();
        for (const cb of run) cb(vt);
        await new Promise((r) => setTimeout(r, 0));
        const ev = events; events = [];
        for (const k of ev) { if (k === "land" && phase === "pre") phase = "seated"; else if (k === "pop" && phase === "seated") phase = "out"; }
        const s = sprite();
        if (!s) continue;
        out.frames++;
        if (phase === "seated") continue;
        out.inFlight++;
        out.phases[phase] = (out.phases[phase] || 0) + 1;
        let hit = 0;
        if (ink) {
          const x0 = Math.max(0, s.x0), x1 = Math.min(ink.W - 1, s.x1), y0 = Math.max(0, s.y0), y1 = Math.min(ink.H - 1, s.y1);
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) hit += ink.m[y * ink.W + x];
        }
        if (hit) out.hits.push({ frame: f, phase, box: [s.x0, s.y0, s.x1, s.y1], inkPx: hit });
      }
      virt = false;
      for (const cb of q.values()) real(cb);
      q.clear();
      if (!done) window.__gdWorld.cancel("check");
      out.result = done ? (done.state === "cut" ? "cut:" + done.reason : done.state || done.reason) : "stuck";
      return out;
    },
  };
})();`;

const HIDE = ".gd-hello,.rl-ask,.gd-layer,.gd-greeter,.rm-float,.rm-panel{display:none!important} html{scroll-behavior:auto!important}";
const c = await open({ w: 390, h: 844 });
const rows = [];
let inject = null;
if (flag.orig) {   // --orig=1: serve src/guide/world_before_hop/ (the committed full-stop.js) in place of world/, for the before count
  c.on.set("Fetch.requestPaused", (p) => c.send("Fetch.continueRequest", { requestId: p.requestId, url: p.request.url.replace("/guide/world/index.js", "/guide/world_before_hop/index.js") }));
  await c.send("Fetch.enable", { patterns: [{ urlPattern: "*/guide/world/index.js*" }] });
}
for (const w of (flag.w || "390,1280").split(",").map(Number)) {
  const h = w < 700 ? 844 : 800;
  await c.size(w, h);
  for (const page of pick(PAGES, flag.pages)) {
    const label = `${page.path.split("/").pop()}${page.tag ? "-" + page.tag : ""}`;
    if (inject) await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: inject });
    inject = (await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__gdAnyGL=true; try{localStorage.setItem("relish.guide","off"); localStorage.setItem("relish.read.mode",${JSON.stringify(page.mode || "page")}); localStorage.setItem("relish.read.dir",${JSON.stringify(page.dir || "down")}); sessionStorage.clear()}catch{};\n` + HARNESS })).identifier;
    await c.go(base + page.path, 3000);
    await c.ev(`(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(HIDE)};document.head.appendChild(s)})()`);
    for (let i = 0; i < 100 && !(await c.ev("!!window.__gdWorld")); i++) await sleep(200);
    let row = null;
    for (const k of [0, 0.6, 1.3, 2.1, 3.2, 4.6]) {
      if (page.dir === "side") { if (k) await c.ev(`document.querySelector(".rm-next")?.click()`); }
      else await c.ev(`window.scrollTo(0, ${Math.round(k * h)})`);
      await sleep(page.mode ? 900 : 350);
      const o = JSON.stringify({ allowKey: true, stuck: false });
      const p = await c.ev(`window.__gdWorld ? window.__gdWorld.probe("full-stop", ${o}) : "noworld"`);
      if (!p || typeof p === "string") continue;
      const png = (await c.send("Page.captureScreenshot", { format: "png" })).data;
      await c.ev(`window.__hop.truth("data:image/png;base64,${png}")`);
      const r = await c.ev(`window.__hop.run("full-stop", ${o})`);
      if (typeof r !== "object") { row = { result: String(r).slice(0, 200) }; break; }
      if (!r.frames) continue;
      row = r;
      break;
    }
    if (page.dir === "side") await c.ev(`for(let i=0;i<12;i++)document.querySelector(".rm-back")?.click()`);
    if (!row) row = { result: "no place", frames: 0, inFlight: 0, hits: [] };
    rows.push({ w, label, ...row });
    console.log(`${w} ${label}: ${row.result} | in-flight frames ${row.inFlight ?? 0} | hit frames ${(row.hits || []).length}` +
      (row.hits || []).slice(0, 3).map((x) => ` [f${x.frame} ${x.phase} ink${x.inkPx}]`).join(""));
  }
}
if (c.errs.length) console.log("errors:", [...new Set(c.errs.filter((e) => !/same key|favicon/.test(e)))].slice(0, 5));
await c.close();
const sum = {
  pagesRun: rows.filter((r) => r.frames).length, noPlace: rows.filter((r) => r.result === "no place").length,
  inFlightFrames: rows.reduce((n, r) => n + (r.inFlight || 0), 0), hitFrames: rows.reduce((n, r) => n + (r.hits || []).length, 0),
};
console.log(JSON.stringify(sum));
fs.writeFileSync(`${shots}/hop-through-${flag.w || "all"}-${flag.pages || "all"}.json`, JSON.stringify({ sum, rows }, null, 1));
