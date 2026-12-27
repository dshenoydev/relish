// One renderer, one canvas, one character, moved to whoever is showing the guide. Positions are in CSS pixels inside
// the canvas: the guide's "cell" (the square Guide.jsx places it by) can sit anywhere in it, because the camera's view
// offset moves the picture without changing its perspective. Draws fast while something happens, slowly while the guide
// only breathes, and not at all when it is off screen or the tab is hidden.
import { Raycaster, Plane, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { loadGltf, makeCharacter, applyPose, addLights, setCostume } from "./rig.js";
import { animator } from "./acts.js";
import { cellCamera, VIEW } from "./frame.js";
import { tooSlow } from "./support.js";

let shared = null;

export async function getStage(body, costume = "none") {
  if (!shared) shared = create();
  await shared.use(body, costume);
  return shared;
}

function create() {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  const canvas = renderer.domElement;
  canvas.className = "gd-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const scene = new Scene(); addLights(scene);
  const camera = cellCamera();
  const anim = animator();
  const chars = {};
  let wanted = null;                        // the last body and costume asked for: a slow load must not overtake it
  let ch = null, body = null, raf = 0, last = 0, owner = null, visible = true, onFrame = null, idleSince = performance.now();
  let rect = { w: 1, h: 1 }, cell = { x: 0, y: 0, size: 1 }, slow = 0, frames = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0, until: 0 };
  const turn = { y: 0, x: 0, z: 0 };
  const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) kick(); });
  io?.observe(canvas);

  const view = () => camera.setViewOffset(cell.size, cell.size, -cell.x, -cell.y, rect.w, rect.h);

  function draw(now) {
    raf = 0;
    if (!owner || !ch || !visible || document.hidden || !canvas.isConnected) return;
    const busy = anim.busy.length || onFrame || now < look.until;
    const dozing = anim.busy.includes("doze");
    const gap = busy && !dozing ? 0 : dozing ? 90 : 33;
    raf = requestAnimationFrame(draw);
    if (now - last < gap) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    // a phone that cannot keep up while busy gets the pre-drawn poses from then on
    if (!gap && last && frames < 90) { frames++; if (now - last > 55) slow++; if (frames === 90 && slow > 60) tooSlow(); }
    last = now;
    onFrame?.(dt, now);
    const pose = anim.step(dt);
    look.x += (look.tx - look.x) * Math.min(1, dt * 9); look.y += (look.ty - look.y) * Math.min(1, dt * 9);
    if (now < look.until) { pose.face.lookX += look.x; pose.face.lookY += look.y; }
    applyPose(ch, pose);
    ch.group.rotation.set(turn.x, turn.y + (now < look.until ? look.x * 0.28 : 0), turn.z);
    view();
    renderer.render(scene, camera);
  }
  function kick() { if (!raf && owner) raf = requestAnimationFrame((t) => { last = t - 16; draw(t); }); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  const ray = new Raycaster(), ndc = new Vector2(), plane = new Plane(), at = new Vector3(), tmp = new Vector3();

  const api = {
    canvas, scene, camera, anim, turn,
    get character() { return ch; },
    get cell() { return cell; },
    get rect() { return rect; },
    async use(name, costume = "none") {
      wanted = { name, costume };
      if (name === body) { setCostume(ch, costume); kick(); return; }
      const gltf = await loadGltf(name);
      if (wanted.name !== name) return;   // another body was picked while this one was on its way
      if (!chars[name]) chars[name] = makeCharacter(gltf);
      if (ch) scene.remove(ch.group);
      ch = chars[name]; body = name; scene.add(ch.group); setCostume(ch, wanted.costume); kick();
    },
    /** Move the canvas into `host` and take it over. Returns release(). */
    attach(host, who) {
      owner = who; onFrame = null; anim.clear(); turn.x = turn.y = turn.z = 0; look.until = 0;
      if (ch) ch.group.visible = true;
      host.appendChild(canvas); visible = true; kick();
      return () => { if (owner !== who) return; owner = null; onFrame = null; anim.clear(); cancelAnimationFrame(raf); raf = 0; canvas.remove(); };
    },
    owns: (who) => owner === who,
    /** canvas box (CSS px, relative to its host) and where the cell sits inside it */
    layout(box, c) {
      // never past the right edge of the page: a canvas must not make the page scroll sideways
      const left = (canvas.parentElement?.getBoundingClientRect().left ?? 0) + box.x;
      const wide = Math.min(box.w, Math.floor(document.documentElement.clientWidth - left));
      const changed = Math.round(wide) !== rect.w || Math.round(box.h) !== rect.h;
      rect = { w: Math.max(1, Math.round(wide)), h: Math.max(1, Math.round(box.h)) };
      cell = { ...cell, ...c };
      if (changed) {
        const big = rect.w * rect.h > 180000;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, big ? 1.5 : 2));
        renderer.setSize(rect.w, rect.h, false);
      }
      Object.assign(canvas.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
      view(); kick();
    },
    moveCell(x, y) { cell.x = x; cell.y = y; },
    frame(fn) { onFrame = fn; kick(); },
    /** look towards a direction (each -1..1), for a while */
    lookAt(x, y, ms = 1800) { look.tx = Math.max(-1, Math.min(1, x)); look.ty = Math.max(-1, Math.min(1, y)); look.until = performance.now() + ms; idleSince = performance.now(); kick(); },
    play(name, opts) { idleSince = performance.now(); kick(); return anim.play(name, opts); },
    stop(name) { anim.stop(name); kick(); },
    idleFor: () => performance.now() - idleSince,
    wake() { idleSince = performance.now(); anim.stop("doze"); kick(); },
    /** canvas pixel -> world point on the plane z = depth */
    toWorld(px, py, depth, out = new Vector3()) {
      view(); camera.updateMatrixWorld();
      ray.setFromCamera(ndc.set((px / rect.w) * 2 - 1, -(py / rect.h) * 2 + 1), camera);
      plane.set(at.set(0, 0, 1), -depth);
      ray.ray.intersectPlane(plane, out);
      return out;
    },
    /** world units per CSS pixel at depth z */
    unit(depth) { return api.toWorld(rect.w / 2 + 100, rect.h / 2, depth, new Vector3()).distanceTo(api.toWorld(rect.w / 2, rect.h / 2, depth, tmp)) / 100; },
    /** where a bone is on the canvas, in pixels */
    boneAt(name) {
      view(); camera.updateMatrixWorld(); ch.group.updateMatrixWorld(true);
      const w = ch.bones[name].getWorldPosition(new Vector3());
      const p = w.clone().project(camera);
      return { x: ((p.x + 1) / 2) * rect.w, y: ((1 - p.y) / 2) * rect.h, world: w };
    },
    render: kick,
  };
  void VIEW;
  return api;
}
