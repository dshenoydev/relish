// One renderer, one canvas, one character, moved to whoever is showing the guide. Positions are in CSS pixels inside
// the canvas: the guide's "cell" (the square Guide.jsx places it by) can sit anywhere in it, because the camera's view
// offset moves the picture without changing its perspective. Draws fast while something happens, slowly while the guide
// only breathes, and not at all when it is off screen or the tab is hidden.
import { Quaternion, Raycaster, Plane, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { loadGltf, loadWear, dress, makeCharacter, applyPose, addLights, setCostume } from "./rig.js";
import { animator } from "./acts.js";
import { cellCamera, VIEW } from "./frame.js";
import { tooSlow } from "./support.js";
import { span } from "./inside.js";
import { outlineFor } from "./toon.js";

let shared = null;
const EDGE = 2;             // css px the body keeps from either side of the screen
const WEAR_WAIT = 2500;     // ms the guide waits to arrive dressed; a slower costume goes on when it lands

export async function getStage(body, costume = "none") {
  if (!shared) shared = create();
  await shared.use(body, costume);
  return shared;
}

let alone = null;
/** A stage of its own for bodies placed anywhere on the page (sprite3d's body3d). The guide's shared stage is untouched. */
export function getSoloStage() {
  if (!alone) alone = create(true);
  return alone;
}

function create(solo = false) {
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
  let gaze = 0;                             // 0..1: how much of the pointer's look is on; eased both ways, never cut
  let lift = 0;                             // px the cell is off its ground (the letter tricks' hops)
  let shift = 0;                            // px the body is slid sideways to keep it on screen
  let slid = 0, clipped = false;            // how much of that is the canvas itself moved; canvas cut at the page's edge
  let drawnAt = 0;                          // where the canvas was (unslid) when last drawn
  let free = false;                         // true while it is meant to be off screen (flying in)
  // (the margin: the notice arrives a frame late, so drawing starts again while the guide is still just off screen)
  const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) kick(); }, { rootMargin: "240px" });
  io?.observe(canvas);

  const view = () => {
    if (solo) { camera.aspect = rect.w / rect.h; camera.clearViewOffset(); camera.updateProjectionMatrix(); return; }
    camera.setViewOffset(cell.size, cell.size, -cell.x - (shift - slid), -cell.y, rect.w, rect.h);
  };
  const bodies = new Set();                 // solo stage only: the 3D bodies drawn here (each has tick(dt) and busy())

  function draw(now) {
    raf = 0;
    if (solo) return drawSolo(now);
    if (!owner || !ch || !visible || document.hidden || !canvas.isConnected) return;
    const busy = anim.busy.length || onFrame || now < look.until || gaze > 0 || anim.blinking;    // a blink is drawn at full rate
    const dozing = anim.busy.includes("doze");
    const gap = busy && !dozing ? 0 : dozing ? 90 : 33;
    raf = requestAnimationFrame(draw);
    // (but at once if it is being carried sideways: how far to slide in from the edge depends on where it is)
    if (now - last < gap && Math.abs(canvas.getBoundingClientRect().left - slid - drawnAt) < 0.5) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    // a phone that cannot keep up while busy gets the pre-drawn poses from then on
    if (!gap && last && frames < 90) { frames++; if (now - last > 55) slow++; if (frames === 90 && slow > 60) tooSlow(); }
    last = now;
    onFrame?.(dt, now);
    const pose = anim.step(dt);
    look.x += (look.tx - look.x) * Math.min(1, dt * 9); look.y += (look.ty - look.y) * Math.min(1, dt * 9);
    gaze = now < look.until ? Math.min(1, gaze + dt / 0.2) : Math.max(0, gaze - dt / 0.3);
    const w = gaze * gaze * (3 - 2 * gaze);
    pose.face.lookX += look.x * w; pose.face.lookY += look.y * w;
    applyPose(ch, pose);
    ch.group.rotation.set(turn.x, turn.y + look.x * 0.28 * w, turn.z);
    ground();
    view();
    keepIn(dt);
    drawnAt = canvas.getBoundingClientRect().left - slid;
    renderer.render(scene, camera);
  }
  // The shadow lies on the ground, not under the feet: while moves.js carries the guide (it draws the ground's shadow on
  // the page itself) or it flies in, this one is off; while a letter trick hops the cell, it stays down where it was.
  function ground() {
    const sprite = canvas.closest(".gd-sprite");
    // (also a move the model arrived in the middle of: it has no page shadow, and this one must not ride along)
    const carried = sprite && (sprite.dataset.air !== undefined || sprite.getAnimations().some((a) => !a.animationName && !a.transitionProperty && a.playState === "running"));
    ch.shadow.visible = !carried && !anim.busy.includes("fly");
    const high = Math.min(1, lift / (cell.size * 0.5));
    ch.shadow.position.y = 0.015 - (lift > 0 ? lift * api.unit(0.05) : 0);
    if (high > 0) { ch.shadow.scale.multiplyScalar(1 - high * 0.55); ch.shadow.material.opacity *= 1 - high * 0.85; }
  }
  // These wide bodies' arms are wider than the cell they are placed by, so near a side of the screen the body slides
  // inward by as much as the pose needs: at once when it grows, gently back when it shrinks. The canvas itself moves
  // when that cannot widen the page (nothing gets cut off by the canvas's own sides). Where it was trimmed to the page's
  // width, or a letter game is placing things on the page through this canvas, only the picture inside it slides.
  function keepIn(dt) {
    let need = 0;
    const s = !free && span(ch, camera);
    if (s) {
      const c = canvas.getBoundingClientRect(), k = c.width / rect.w || 1, vw = document.documentElement.clientWidth;
      const at = (x) => c.left + (((x + 1) / 2) * rect.w - shift) * k;      // where it would be, not slid at all
      const a = at(s[0]), b = at(s[1]);
      if (a < EDGE) need = (EDGE - a) / k;
      else if (b > vw - EDGE) need = (vw - EDGE - b) / k;
      // further out than this is a body that is leaving on purpose
      if (Math.abs(need) > cell.size * 0.45) need = 0;
    }
    // Standing still (no act, not carried by a move): the edge's need moves with the arm sway every frame, so easing
    // toward it made the whole body, feet included, creep by a pixel or two. While standing the shift may only grow
    // (an arm reaching past the edge) and is never eased back; easing back happens when it moves again.
    const standing = !free && !onFrame && anim.busy.length === 0;
    const ease = shift + (need - shift) * Math.min(1, dt * 1.5);
    const grows = need * shift >= 0 && Math.abs(need) >= Math.abs(shift);
    let next;
    if (free || need * shift < 0) next = need;                    // leaving on purpose, or crossing the middle: at once
    else if (grows) next = standing ? ease : need;                // an arm reaching out: at once when moving, eased when standing
    else next = standing ? shift : ease;                          // room again: held while standing, eased back otherwise
    if (Math.abs(next) < 0.05) next = 0;
    const move = !onFrame && (next > 0 || !clipped) ? next : 0;
    if (next === shift && move === slid) return;
    shift = next; slid = move;
    canvas.style.translate = slid ? `${slid}px 0` : "";
    view();
  }
  // solo: each body moves itself (tick), the canvas is sized and placed by the body, and idle bodies draw at ~11 fps
  function drawSolo(now) {
    if (!visible || document.hidden || !canvas.isConnected || !bodies.size) return;
    let busy = false;
    for (const b of bodies) busy = busy || b.busy();
    raf = requestAnimationFrame(draw);
    if (!busy && now - last < 90) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    for (const b of bodies) b.tick(dt);
    view();
    renderer.render(scene, camera);
  }
  function kick() { if (!raf && (owner || solo)) raf = requestAnimationFrame((t) => { last = t - 16; draw(t); }); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  const ray = new Raycaster(), ndc = new Vector2(), plane = new Plane(), at = new Vector3(), tmp = new Vector3();

  const api = {
    canvas, scene, camera, anim, turn, renderer,
    get character() { return ch; },
    get cell() { return cell; },
    get rect() { return rect; },
    async use(name, costume = "none") {
      wanted = { name, costume };
      if (name === body) { setCostume(ch, costume); kick(); }
      const coming = loadWear(name, costume);        // asked for alongside the body, not after it
      const gltf = await loadGltf(name);
      if (wanted.name !== name) return;   // another body was picked while this one was on its way
      const next = chars[name] || (chars[name] = makeCharacter(gltf));
      const on = coming.then((wear) => { dress(next, costume, wear); kick(); });
      await Promise.race([on, new Promise((r) => setTimeout(r, WEAR_WAIT))]);
      if (wanted.name !== name) return;
      if (ch !== next) { if (ch) scene.remove(ch.group); ch = next; body = name; scene.add(ch.group); }
      setCostume(ch, wanted.costume); kick();
    },
    /** Move the canvas into `host` and take it over. Returns release(). */
    attach(host, who) {
      owner = who; onFrame = null; shift = slid = 0; free = false; canvas.style.translate = ""; anim.clear(); turn.x = turn.y = turn.z = 0; look.until = 0; gaze = lift = 0;
      if (ch) ch.group.visible = true;
      host.appendChild(canvas); visible = true; kick();
      return () => { if (owner !== who) return; owner = null; onFrame = null; anim.clear(); cancelAnimationFrame(raf); raf = 0; canvas.remove(); };
    },
    owns: (who) => owner === who,
    /** true: let the body be off the sides of the screen (the entrance) */
    free(on) { free = on; },
    /** canvas box (CSS px, relative to its host) and where the cell sits inside it */
    layout(box, c) {
      // never past the right edge of the page: a canvas must not make the page scroll sideways
      const left = (canvas.parentElement?.getBoundingClientRect().left ?? 0) + box.x;
      const wide = Math.min(box.w, Math.floor(document.documentElement.clientWidth - left));
      const changed = Math.round(wide) !== rect.w || Math.round(box.h) !== rect.h;
      rect = { w: Math.max(1, Math.round(wide)), h: Math.max(1, Math.round(box.h)) };
      clipped = wide < box.w;
      cell = { ...cell, ...c };
      outlineFor(cell.size);
      if (changed) {
        const big = rect.w * rect.h > 180000;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, big ? 1.5 : 2));
        renderer.setSize(rect.w, rect.h, false);
      }
      Object.assign(canvas.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
      view(); kick();
    },
    moveCell(x, y) { cell.x = x; cell.y = y; },
    /** how far above its ground the cell is, px */
    hover(px) { lift = Math.max(0, px); },
    frame(fn) { onFrame = fn; kick(); },
    /** look towards a direction (each -1..1), for a while */
    lookAt(x, y, ms = 1800) { if (Math.hypot(Math.max(-1, Math.min(1, x)) - look.x, Math.max(-1, Math.min(1, y)) - look.y) > 0.9) anim.blink(); look.tx = Math.max(-1, Math.min(1, x)); look.ty = Math.max(-1, Math.min(1, y)); look.until = performance.now() + ms; idleSince = performance.now(); kick(); },
    play(name, opts) { idleSince = performance.now(); kick(); return anim.play(name, opts); },
    stop(name, now) { anim.stop(name, now); kick(); },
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
    // ---- solo stage only (see getSoloStage)
    /** put the canvas at (x, y) in document px, w x h css px; the renderer follows its size */
    place(x, y, w, h) {
      const nw = Math.max(1, Math.round(w)), nh = Math.max(1, Math.round(h));
      if (nw !== rect.w || nh !== rect.h) {
        rect = { w: nw, h: nh };
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nw * nh > 180000 ? 1.5 : 2));
        renderer.setSize(nw, nh, false);
      }
      if (!canvas.isConnected) document.body.appendChild(canvas);
      Object.assign(canvas.style, { position: "absolute", left: `${Math.round(x)}px`, top: `${Math.round(y)}px`, width: `${nw}px`, height: `${nh}px`, pointerEvents: "none", zIndex: 1390 });
      view();
    },
    /** world point -> canvas px (after the solo view is set) */
    project(p) { view(); camera.updateMatrixWorld(); const q = p.clone().project(camera); return { x: ((q.x + 1) / 2) * rect.w, y: ((1 - q.y) / 2) * rect.h }; },
    addBody(b) { bodies.add(b); kick(); },
    removeBody(b) { bodies.delete(b); if (!bodies.size) canvas.remove(); },
    get alone() { return solo; },
  };
  void VIEW;
  // test hook for scripts/guide/three/drift-check.mjs only: visible when the page is opened with ?drift=1
  if (typeof location !== "undefined" && /[?&]drift=1\b/.test(location.search)) window.__gdStage = api;
  return api;
}
