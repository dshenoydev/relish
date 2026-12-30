// Contact check for the world acts: does the DRAWN sprite really touch the REAL ink?
//   node scripts/guide/three/touch-check.mjs [base] [shotsDir] [prefix] [--pages=0,1] [--w=390,1280] [--acts=climb,bonk] [--orig=1]
// --orig=1 serves src/guide/world_orig/ (a copy of the committed files) in place of world/, for before pictures.
// The planner's numbers are not used as truth. Truth = a screenshot of the page without the sprite (its edges: glyph
// outlines, rules, card and picture edges). The sprite = the alpha of the overlay canvas, frame by frame on a virtual
// clock. Per act:
//   gap    at each contact event, nearest distance from any drawn sprite pixel to an ink edge (px)
//   feet   at each landing, signed height of the lowest drawn pixels against the ink under them (+ sunk, - floating)
//   dust   distance of the effect's point from an ink edge
//   air    frames where the sprite holds still yet touches nothing (gap > 2)
//   cover  longest time any one word had 8% or more of its box under the sprite (s)
import fs from "node:fs";
import { open, sleep } from "./chrome.mjs";

const pos = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flag = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [base = "http://localhost:4741", shots = "D:/scratch/relish-sprite-world/shots/touch", prefix = "after"] = pos;
fs.mkdirSync(shots, { recursive: true });

const PAGES = [
  { path: "/articles/first-time-cook" },
  { path: "/articles/dal-bhat-new-home" },
  { path: "/articles/one-slip-not-the-day" },
  { path: "/nutrients/protein" },
  { path: "/digestion" },
  // the reading modes, on one article
  { path: "/articles/first-time-cook", mode: "steps", dir: "side", tag: "pages" },
  { path: "/articles/first-time-cook", mode: "steps", dir: "down", tag: "scroll" },
];
const ACTS = [
  ["through-o", {}], ["climb", { what: "letter" }], ["climb", { what: "card" }], ["full-stop", {}], ["bonk", {}],
  ["l-slide", {}], ["l-slide", { what: "card" }], ["dangle", { what: "letter" }], ["dangle", { what: "rule" }], ["tightrope", {}], ["peek", {}],
];
const pick = (list, f) => (f ? list.filter((_, i) => f.split(",").includes(String(i))) : list);

// ---- in the page -------------------------------------------------------------------------------------------------
const HARNESS = `(() => {
  const real = window.requestAnimationFrame.bind(window), realCancel = window.cancelAnimationFrame.bind(window);
  let virt = false, q = new Map(), id = 0, vt = 1000;
  window.requestAnimationFrame = (cb) => (virt ? (q.set(--id, cb), id) : real(cb));
  window.cancelAnimationFrame = (n) => (n < 0 ? q.delete(n) : realCancel(n));
  let events = [];
  addEventListener("relish-contact", (e) => { if (virt && e.detail.source === "world") events.push({ kind: e.detail.kind, x: e.detail.x, y: e.detail.y }); });
  let T = null;
  async function truth(url) {
    const img = new Image(); img.src = url; await img.decode();
    const W = img.width, H = img.height, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, W, H).data, edge = new Uint8Array(W * H);
    const diff = (i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const p = y * W + x, i = p * 4;
      if (diff(i, i + 4) > 30) edge[p] = edge[p + 1] = 1;
      if (diff(i, i + W * 4) > 30) edge[p] = edge[p + W] = 1;
    }
    const dist = new Float32Array(W * H);
    for (let i = 0; i < dist.length; i++) dist[i] = edge[i] ? 0 : 1e4;
    const relax = (i, j, c) => { if (dist[j] + c < dist[i]) dist[i] = dist[j] + c; };
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; relax(i, i - 1, 1); relax(i, i - W, 1); relax(i, i - W - 1, 1.41); relax(i, i - W + 1, 1.41); }
    for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; relax(i, i + 1, 1); relax(i, i + W, 1); relax(i, i + W + 1, 1.41); relax(i, i + W - 1, 1.41); }
    T = { img, W, H, edge, dist };
  }
  // words on screen, as boxes in viewport px
  function words() {
    const out = [], r = document.createRange(), walk = document.createTreeWalker(document.querySelector("main") || document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      for (const m of n.nodeValue.matchAll(/[\\p{L}\\p{N}]+/gu)) {
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const q = r.getBoundingClientRect();
        if (q.width > 2 && q.bottom > 0 && q.top < innerHeight) out.push({ word: m[0], left: q.left, right: q.right, top: q.top, bottom: q.bottom, run: 0, worst: 0 });
      }
    }
    return out;
  }
  function sprite() {
    const c = document.querySelector("canvas.gd-world");
    if (!c) return null;
    const left = parseFloat(c.style.left) - (c.style.position === "fixed" ? 0 : scrollX), top = parseFloat(c.style.top) - (c.style.position === "fixed" ? 0 : scrollY);
    const w = c.width, h = c.height, a = c.getContext("2d").getImageData(0, 0, w, h).data;
    const px = [];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const ox = Math.round(left), oy = Math.round(top);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 128) {
      const vx = x + ox, vy = y + oy;
      px.push(vx, vy);
      if (vx < x0) x0 = vx; if (vx > x1) x1 = vx; if (vy < y0) y0 = vy; if (vy > y1) y1 = vy;
    }
    return px.length ? { c, ox, oy, px, x0, x1, y0, y1 } : null;
  }
  const at = (x, y) => (x >= 0 && y >= 0 && x < T.W && y < T.H ? T.dist[(y | 0) * T.W + (x | 0)] : 1e4);
  function gap(s) { let g = 1e4; for (let i = 0; i < s.px.length; i += 2) { const d = at(s.px[i], s.px[i + 1]); if (d < g) g = d; } return g; }
  // lowest drawn pixel of each column, the lowest few columns are the soles; signed against the first ink below sole-8
  // A seated landing (full-stop) has its legs dangling 10-15 px below the seat. The seat is the torso's own underside:
  // the highest-lying bottom of the columns just right of the dot, read against the glyph's top edge under the dot.
  function feet(s, name, e) {
    if (name === "full-stop") {
      const cx = Math.round(e.x - scrollX), seat = e.y - scrollY, col = new Map();
      for (let i = 0; i < s.px.length; i += 2) { const x = s.px[i], y = s.px[i + 1]; if (x >= cx - 4 && x <= cx + 16 && !(col.get(x) >= y)) col.set(x, y); }
      if (!col.size) return -99;
      const notch = Math.min(...col.values());
      for (let v = Math.max(0, Math.floor(notch) - 2); v < Math.min(T.H, Math.round(seat) + 24); v++) if (T.edge[v * T.W + Math.max(0, Math.min(T.W - 1, cx))]) return notch + 1 - v;   // first ink below the torso, not above it (an edge 8 px up lies inside the body)
      return -99;
    }
    const low = new Map();
    for (let i = 0; i < s.px.length; i += 2) { const x = s.px[i], y = s.px[i + 1]; if (!(low.get(x) >= y)) low.set(x, y); }
    let best = null;
    for (const [x, y] of low) {
      if (y < s.y1 - 3 || x < 0 || x >= T.W) continue;
      for (let v = Math.max(0, y - 8); v < Math.min(T.H, y + 24); v++) if (T.edge[v * T.W + x]) { const d = y + 1 - v; if (best === null || Math.abs(d) < Math.abs(best)) best = d; break; }
    }
    return best === null ? -99 : best;
  }
  function picture(s) {
    const W = 220, H = 180, c = document.createElement("canvas"); c.width = W * 2; c.height = H * 2;
    const g = c.getContext("2d"), x = Math.max(0, Math.min(T.W - W, (s.x0 + s.x1) / 2 - W / 2)) | 0, y = Math.max(0, Math.min(T.H - H, (s.y0 + s.y1) / 2 - H / 2)) | 0;
    g.imageSmoothingEnabled = false; g.scale(2, 2);
    g.drawImage(T.img, x, y, W, H, 0, 0, W, H);
    g.drawImage(s.c, s.ox - x, s.oy - y);
    return c.toDataURL("image/png");
  }
  window.__touch = {
    truth,
    async run(name, opts) {
      const w = words();
      virt = true; q = new Map(); events = [];
      let done = null;
      window.__gdWorld.play(name, opts).then((r) => (done = r));
      const out = { contacts: [], air: 0, rest: 0, worstAir: 0, frames: 0, cover: 0, word: "", shots: [] };
      let prev = null, still = 0, idle = 0;
      for (let f = 0; f < 700 && !done; f++) {
        await new Promise((r) => setTimeout(r, q.size ? 0 : 20));
        if (!q.size) { if (++idle > 250) break; continue; }
        idle = 0; vt += 33.4;
        const run = [...q.values()]; q.clear();
        for (const cb of run) cb(vt);
        await new Promise((r) => setTimeout(r, 0));
        const s = sprite();
        const ev = events; events = [];
        if (!s) continue;
        out.frames++;
        const g = gap(s);
        const moved = prev ? Math.max(Math.abs(s.x0 - prev.x0), Math.abs(s.x1 - prev.x1), Math.abs(s.y0 - prev.y0), Math.abs(s.y1 - prev.y1)) : 99;
        prev = s;
        still = moved <= 1 ? still + 1 : 0;
        const onScreen = s.x1 > 0 && s.x0 < T.W && s.y1 > 0 && s.y0 < T.H;
        if (still >= 4 && onScreen) { out.rest++; if (g > 2) { out.air++; out.worstAir = Math.max(out.worstAir, Math.min(99, g)); if (out.air === 3) out.shots.push(["air", picture(s)]); } else if (out.rest === 3) out.shots.push(["rest", picture(s)]); }
        for (const e of ev) {
          const dx = e.x - scrollX, dy = e.y - scrollY;
          out.contacts.push({ kind: e.kind, gap: Math.round(g * 10) / 10, feet: e.kind === "land" ? feet(s, name, e) : null, dust: Math.round(Math.min(99, at(dx, dy)) * 10) / 10 });
          if (out.shots.filter((p) => p[0] === e.kind).length < 1) out.shots.push([e.kind, picture(s)]);
        }
        // words under the sprite
        const near = w.filter((q) => q.right > s.x0 && q.left < s.x1 && q.bottom > s.y0 && q.top < s.y1);
        const set = new Map(near.map((q) => [q, 0]));
        if (near.length) for (let i = 0; i < s.px.length; i += 2) { const x = s.px[i], y = s.px[i + 1]; for (const q of near) if (x >= q.left && x < q.right && y >= q.top && y < q.bottom) set.set(q, set.get(q) + 1); }
        for (const q of w) {
          const n = set.get(q) || 0;
          if (n > (q.right - q.left) * (q.bottom - q.top) * 0.08) { q.run += 0.0334; if (q.run > q.worst) q.worst = q.run; if (q.worst > out.cover) { out.cover = q.worst; out.word = q.word; } } else q.run = 0;
        }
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
if (flag.orig) {
  c.on.set("Fetch.requestPaused", (p) => c.send("Fetch.continueRequest", { requestId: p.requestId, url: p.request.url.replace("/guide/world/index.js", "/guide/world_orig/index.js") }));
  await c.send("Fetch.enable", { patterns: [{ urlPattern: "*/guide/world/index.js*" }] });
}
let inject = null;
for (const w of (flag.w || "390,1280").split(",").map(Number)) {
  const h = w < 700 ? 844 : 800;
  await c.size(w, h);
  for (const page of pick(PAGES, flag.pages)) {
    const label = `${page.path.split("/").pop()}${page.tag ? "-" + page.tag : ""}`;
    if (inject) await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: inject });
    inject = (await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__gdAnyGL=true; try{localStorage.setItem("relish.guide","off"); localStorage.setItem("relish.read.mode",${JSON.stringify(page.mode || "page")}); localStorage.setItem("relish.read.dir",${JSON.stringify(page.dir || "down")}); sessionStorage.clear()}catch{};\n` + HARNESS })).identifier;
    await c.go(base + page.path, 3000);
    await c.ev(`(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(HIDE)};document.head.appendChild(s)})()`);
    // the guide mounts late on a busy machine: without this the first acts read as "no place"
    for (let i = 0; i < 100 && !(await c.ev("!!window.__gdWorld")); i++) await sleep(200);
    const acts = flag.acts ? ACTS.filter(([n]) => flag.acts.split(",").includes(n)) : ACTS;
    for (const [name, opts] of acts) {
      const act = name + (opts.what ? ":" + opts.what : "");
      let found = false;
      for (const k of [0, 0.6, 1.3, 2.1, 3.2, 4.6]) {
        if (page.dir === "side") { if (k) await c.ev(`document.querySelector(".rm-next")?.click()`); }
        else await c.ev(`window.scrollTo(0, ${Math.round(k * h)})`);
        await sleep(page.mode ? 900 : 350);
        const o = JSON.stringify({ ...opts, allowKey: true, stuck: false });
        const p = await c.ev(`window.__gdWorld ? window.__gdWorld.probe(${JSON.stringify(name)}, ${o}) : "noworld"`);
        if (!p || typeof p === "string") continue;
        const png = (await c.send("Page.captureScreenshot", { format: "png" })).data;
        await c.ev(`window.__touch.truth("data:image/png;base64,${png}")`);
        const r = await c.ev(`window.__touch.run(${JSON.stringify(name)}, ${o})`);
        if (typeof r !== "object") { rows.push({ w, label, act, result: String(r).slice(0, 200) }); found = true; break; }
        if (r.result === "no candidate" || !r.frames) continue;
        for (const [kind, url] of r.shots) fs.writeFileSync(`${shots}/${prefix}-${label}-${w}-${act.replace(":", "-")}-${kind}.png`, Buffer.from(url.split(",")[1], "base64"));
        delete r.shots;
        rows.push({ w, label, act, ...r });
        found = true;
        break;
      }
      if (!found) rows.push({ w, label, act, result: "no place" });
      if (page.dir === "side") await c.ev(`for(let i=0;i<12;i++)document.querySelector(".rm-back")?.click()`);
      const x = rows[rows.length - 1];
      console.log(`${w} ${label} ${act}: ${x.result}` + (x.contacts ? ` | ${x.contacts.map((e) => `${e.kind} g${e.gap}${e.feet === null ? "" : " f" + e.feet} d${e.dust}`).join(", ")} | air ${x.air}/${x.rest} (${x.worstAir.toFixed(0)}) | cover ${x.cover.toFixed(2)}s ${x.word}` : ""));
    }
  }
}
if (c.errs.length) console.log("errors:", [...new Set(c.errs.filter((e) => !/same key|favicon/.test(e)))].slice(0, 5));
await c.close();
const ev = rows.flatMap((r) => r.contacts || []).filter((e) => e.kind !== "pop");
const lands = ev.filter((e) => e.feet !== null);
const sum = {
  acts: rows.filter((r) => r.frames).length, noPlace: rows.filter((r) => r.result === "no place").length,
  contacts: ev.length, gapOk: ev.filter((e) => e.gap <= 2).length, lands: lands.length, feetOk: lands.filter((e) => Math.abs(e.feet) <= 2).length,
  dustOk: ev.filter((e) => e.dust <= 2).length, airFrames: rows.reduce((n, r) => n + (r.air || 0), 0), restFrames: rows.reduce((n, r) => n + (r.rest || 0), 0),
  worstCover: Math.max(0, ...rows.map((r) => r.cover || 0)),
};
console.log(JSON.stringify(sum));
fs.writeFileSync(`${shots}/${prefix}-${flag.w || "all"}-${flag.pages || "all"}.json`, JSON.stringify({ sum, rows }, null, 1));
