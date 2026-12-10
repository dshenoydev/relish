// One shared WebGL renderer for every From Scratch station on the page (6-12 at once, hundreds in the gallery).
// Each station owns a plain 2D <canvas>; the renderer draws the station's scene into the bottom-left corner of its
// own offscreen canvas (viewport + scissor) and the result is copied over with drawImage. So there is exactly one
// WebGL context however many stations are mounted.
//
// Rendering is on demand: a station draws when its props change, and keeps drawing (~30 fps) only while its builder
// says something is moving. Nothing draws while the tab is hidden or the station is off screen
// (IntersectionObserver). Under prefers-reduced-motion every station draws one static pose and particles are off.
// Each frame has a time budget; stations past it wait for the next frame (round robin), so a long gallery degrades
// to a lower frame rate instead of jank.
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, SRGBColorSpace } from "three";
import { makeKit, readTokens, setTextureListener } from "./parts.js";
import { KITCHEN_BUILDERS, generic } from "./kitchen.js";
import { FARM_BUILDERS } from "./farm.js";
import { resolveTool } from "./tools.js";

const BUILDERS = { ...KITCHEN_BUILDERS, ...FARM_BUILDERS };
const FRAME_MS = 33;      // ~30 fps
const BUDGET_MS = 12;     // per frame, across all stations
const STATIC_T = 0.35;    // the pose used under reduced motion

let renderer = null, supported = null, lost = false;
let bufW = 0, bufH = 0;
const stations = [];
let raf = 0, lastFrame = 0, rr = 0;

const reducedMQ = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
const reduced = () => !!reducedMQ.matches;
try { reducedMQ.addEventListener?.("change", () => { stations.forEach((s) => { s.dirty = true; }); kick(); }); } catch {}

function getRenderer() {
  if (renderer || supported === false) return renderer;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    if (!gl) throw new Error("no webgl2");
    renderer = new WebGLRenderer({ canvas: c, context: gl, alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
    c.addEventListener("webglcontextrestored", () => {
      lost = false;
      stations.forEach((s) => { s.needsBuild = true; s.dirty = true; });
      kick();
    });
    supported = true;
  } catch {
    supported = false;
    renderer = null;
  }
  return renderer;
}
export const isSupported = () => !!getRenderer();

setTextureListener(() => { stations.forEach((s) => { s.dirty = true; }); kick(); });
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!document.hidden) { stations.forEach((s) => { s.last = 0; }); kick(); } });

let io = null;
function observer() {
  if (io || typeof IntersectionObserver !== "function") return io;
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = stations.find((x) => x.canvas === e.target);
      if (!s) continue;
      s.visible = e.isIntersecting;
      if (s.visible) { s.last = 0; kick(); }
    }
  }, { rootMargin: "120px" });
  return io;
}

// what forces a rebuild (everything else is handled by update())
const buildKey = (p) => [resolveTool(p.tool), p.world, p.crop, (p.contents || []).join(""), p.tokensKey || ""].join("|");

const kits = new Map();
function kitFor(world, tok) {
  const key = world + JSON.stringify(tok);
  let k = kits.get(key);
  if (!k) { k = makeKit(world, tok); kits.set(key, k); }
  return k;
}

function lights(scene, cozy) {
  if (cozy) {
    scene.add(new HemisphereLight(0xffffff, 0xffd9b8, 1.5));
    const key = new DirectionalLight(0xffffff, 2.1); key.position.set(2.5, 4, 3); scene.add(key);
    const rim = new DirectionalLight(0xfff1dc, 1.8); rim.position.set(-2, 2.5, -4); scene.add(rim);
  } else {
    scene.add(new HemisphereLight(0xf4f1ea, 0x6f675c, 1.35));
    const key = new DirectionalLight(0xfff3e4, 1.9); key.position.set(3, 4.5, 2.6); scene.add(key);
    const fill = new DirectionalLight(0xdfe8f2, 0.45); fill.position.set(-3, 1.5, 2); scene.add(fill);
  }
}

function build(s) {
  const p = s.props;
  const world = p.world === "cozy" ? "cozy" : "real";
  const tok = readTokens(s.canvas, world);
  const k = kitFor(world, tok);
  disposeOwn(s);
  k.own = [];
  const make = BUILDERS[resolveTool(p.tool)] || generic;
  let b;
  try { b = make(k, p); } catch (err) { console.warn("[scratch3d] build failed for", p.tool, err); b = generic(k, p); }
  s.own = k.own;
  k.own = [];
  const scene = new Scene();
  lights(scene, k.cozy);
  scene.add(k.blob(1.05), b.root);
  const cam = { d: 5.1, ty: 0.7, el: 0.6, az: 0.5, fov: 28, ...(b.cam || {}) };
  const camera = new PerspectiveCamera(cam.fov, 1, 0.1, 40);
  camera.position.set(Math.sin(cam.az) * Math.cos(cam.el) * cam.d, cam.ty + Math.sin(cam.el) * cam.d, Math.cos(cam.az) * Math.cos(cam.el) * cam.d);
  camera.lookAt(0, cam.ty, 0);
  Object.assign(s, { scene, camera, built: b, needsBuild: false, key: buildKey(p), t: s.t || 0 });
}
function disposeOwn(s) {
  (s.own || []).forEach((m) => m.dispose?.());
  s.own = [];
}

function ensureBuffer(w, h) {
  if (w <= bufW && h <= bufH) return;
  bufW = Math.max(bufW, w);
  bufH = Math.max(bufH, h);
  renderer.setSize(bufW, bufH, false);
}

function draw(s, now) {
  if (s.needsBuild || !s.built) build(s);
  const red = reduced();
  const dt = red || !s.last ? 0 : Math.min(0.05, (now - s.last) / 1000);
  s.last = now;
  s.t = red ? STATIC_T : s.t + dt;
  const p = s.props;
  const S = {
    phase: p.phase || "idle", heat: p.heat || null, progress: p.progress ?? 0, stage: p.stage ?? 0, watered: !!p.watered,
    compost: !!p.compost, contents: p.contents || [], t: s.t, dt, reduced: red, anim: s.animating, moving: false,
  };
  // ease toward a goal; reports that something is still settling so the loop keeps drawing
  S.ap = (cur, goal, rate = 6) => {
    if (red || !dt) { if (!dt && !red && Math.abs(goal - cur) > 0.002) S.moving = true; return red ? goal : cur; }
    const v = cur + (goal - cur) * (1 - Math.exp(-rate * dt));
    if (Math.abs(goal - v) > 0.002) S.moving = true;
    return Math.abs(goal - v) > 0.002 ? v : goal;
  };
  try { s.built.update(S); } catch (err) { console.warn("[scratch3d] update failed for", p.tool, err); }
  const want = p.animate === false ? false : p.animate === true ? !red : !red && !!s.built.anim(S);
  s.animating = want || (S.moving && !red);
  if (!s.animating) s.last = 0;

  const w = s.canvas.width, h = s.canvas.height;
  if (!w || !h) return;
  ensureBuffer(w, h);
  s.camera.aspect = w / h;
  s.camera.updateProjectionMatrix();
  renderer.setViewport(0, 0, w, h);
  renderer.setScissor(0, 0, w, h);
  renderer.setScissorTest(true);
  renderer.render(s.scene, s.camera);
  s.ctx.clearRect(0, 0, w, h);
  s.ctx.drawImage(renderer.domElement, 0, bufH - h, w, h, 0, 0, w, h);
  s.dirty = false;
}

function kick() {
  if (raf || typeof requestAnimationFrame !== "function") return;
  if (typeof document !== "undefined" && document.hidden) return;
  raf = requestAnimationFrame(frame);
}
function frame(now) {
  raf = 0;
  if (lost || !renderer || document.hidden) return;
  let again = false;
  const n = stations.length;
  if (now - lastFrame >= FRAME_MS - 2) {
    lastFrame = now;
    const t0 = performance.now();
    const start = rr % Math.max(1, n);
    let done = 0;
    for (let i = 0; i < n; i++) {
      const s = stations[(start + i) % n];
      if (!s.visible || !(s.dirty || s.animating)) continue;
      if (done > 0 && performance.now() - t0 > BUDGET_MS) { again = true; rr = (start + i) % n; break; }
      draw(s, now);
      done++;
      if (s.animating) again = true;
    }
    if (!again) rr = 0;
  } else {
    again = stations.some((s) => s.visible && (s.dirty || s.animating));
  }
  if (again) kick();
}

// ---------- public API (used by Station3D.jsx) ----------
export function mount(canvas, props) {
  if (!getRenderer()) return null;
  const s = {
    canvas, ctx: canvas.getContext("2d"), props: { ...props }, visible: typeof IntersectionObserver !== "function", dirty: true,
    needsBuild: true, built: null, t: Math.random() * 3, last: 0, animating: false, own: [],
  };
  stations.push(s);
  observer()?.observe(canvas);
  kick();
  return {
    set(next) {
      s.props = { ...s.props, ...next };
      if (buildKey(s.props) !== s.key) s.needsBuild = true;
      s.dirty = true;
      kick();
    },
    redraw() { s.needsBuild = true; s.dirty = true; kick(); },
    dispose() {
      io?.unobserve(canvas);
      const i = stations.indexOf(s);
      if (i >= 0) stations.splice(i, 1);
      disposeOwn(s);
      s.scene = s.built = null;
    },
  };
}
// for the gallery / debugging
export const stats = () => ({ stations: stations.length, visible: stations.filter((s) => s.visible).length, animating: stations.filter((s) => s.animating && s.visible).length, buffer: [bufW, bufH] });
