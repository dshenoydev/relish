// The 3D BODY for the sprite: a relish-sprite-3d model (16 bodies, 9 clips) drawn on its own stage (stage.js,
// getSoloStage), with the same calls as the 2D adapter (tricks/body2d.js), so every letter trick and the swim run on it
// unchanged. Everything in and out is document px. The canvas sits in the document (not fixed), so it scrolls with the
// page; an idle body draws at about 11 fps. Not a behaviour: sprite3d.js decides when it is on.
// Known limits (v1): one 3D body at a time on the solo stage (the floor shadow sees the whole scene), and the ink
// outline width is shared with the guide's shared stage.
import { AnimationMixer, Group, LoopOnce, LoopRepeat, Mesh, MeshBasicMaterial, MeshDepthMaterial, OrthographicCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, WebGLRenderTarget } from "three";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";
import { loadGltf, makeCharacter } from "./rig.js";
import { outlineFor } from "./toon.js";
import { LID } from "./lids.js";
import { getSoloStage } from "./stage.js";

export const MODEL_BASE = "/guide/sprite3d/";
export const CLIP_NAMES = ["idle", "flyin", "land", "hop", "slide", "kick", "jump", "turn", "poof"];
const HEIGHT = 1.95;                 // the model's standing height in its own units, soles to the top of the body
const TILT = 0.13;                   // radians the body is tipped toward the reader, so the ground shows as a thin floor
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const LOOPS = new Set(["idle", "slide"]);
// mouth (morph weights) and lids for the 2D face names a trick may set
const FACES = { idle: {}, blink: { lid: 1 }, speak: { open: 0.8 }, hop: { grin: 1 }, cheer: { grin: 1, happy: 1 } };

// ---- the contact shadow: the body's silhouette seen from below, fading with height, blurred twice (as the test page)
function contactShadow() {
  const N = 128, SPAN = 3.4, DEEP = 1.7;
  const a = new WebGLRenderTarget(N, N), b = new WebGLRenderTarget(N, N);
  const cam = new OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, 0, DEEP);
  cam.rotation.x = Math.PI / 2;
  const depth = new MeshDepthMaterial();
  depth.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
      "float k = 1.0 - fragCoordZ; gl_FragColor = vec4( vec3( 0.22, 0.14, 0.03 ), k * k );");
  };
  const geo = new PlaneGeometry(SPAN, SPAN).rotateX(-Math.PI / 2);
  geo.attributes.uv.array.forEach((v, i, u) => { if (i % 2) u[i] = 1 - v; });   // the floor is seen mirrored front to back
  const plane = new Mesh(geo, new MeshBasicMaterial({ map: a.texture, transparent: true, depthWrite: false, opacity: 0.55 }));
  plane.renderOrder = -1;
  const quad = new Mesh(new PlaneGeometry(2, 2)), quadScene = new Scene(), quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(quad);
  const hb = new ShaderMaterial(HorizontalBlurShader), vb = new ShaderMaterial(VerticalBlurShader);
  hb.depthTest = vb.depthTest = false;
  const blur = (r, amount) => {
    hb.uniforms.tDiffuse.value = a.texture; hb.uniforms.h.value = amount / N; quad.material = hb;
    r.setRenderTarget(b); r.clear(); r.render(quadScene, quadCam);
    vb.uniforms.tDiffuse.value = b.texture; vb.uniforms.v.value = amount / N; quad.material = vb;
    r.setRenderTarget(a); r.clear(); r.render(quadScene, quadCam);
  };
  return {
    plane, cam,
    render(r, scene) {
      plane.visible = false; scene.overrideMaterial = depth;
      r.setRenderTarget(a); r.clear(); r.render(scene, cam);
      scene.overrideMaterial = null;
      blur(r, 2.2); blur(r, 1.1);
      r.setRenderTarget(null); plane.visible = true;
    },
  };
}

/**
 * A 3D body at { x, feet } (document px; x is the centre line, feet the sole line), `tall` px high.
 * Resolves to the adapter, with the same shape as body2d(): tall, small, st, set, box, hand, shoulder, eye, head,
 * reach, legs, over, hop, play, poof, unpoof, render, nudge, busy, tick, dispose.
 */
export async function body3d({ name = "cardamom", tall = 96, x = 0, feet = 0 } = {}) {
  const stage = getSoloStage();
  const gltf = await loadGltf(name, MODEL_BASE);
  const ch = makeCharacter(gltf);
  ch.shadow.visible = false;                            // rig.js's painted blob: replaced by the contact shadow
  const scene = stage.scene;
  const place = new Group(), tilt = new Group(), shadow = contactShadow();
  tilt.rotation.x = TILT;
  tilt.add(ch.group, shadow.plane, shadow.cam); place.add(tilt); scene.add(place);
  const mixer = new AnimationMixer(ch.model);
  const actions = {};
  for (const clip of gltf.animations) {
    const a = mixer.clipAction(clip);
    a.setLoop(LOOPS.has(clip.name) ? LoopRepeat : LoopOnce, Infinity); a.clampWhenFinished = true;
    actions[clip.name] = a;
  }
  const st = { x, feet, rot: 0, sx: 1, sy: 1, face: "idle", flip: false, alpha: 1, c: null };
  const small = { w: tall * 0.72, h: tall };
  const k = tall / HEIGHT;                               // canvas px per model unit
  const over = document.createElement("canvas");         // the 2D layer for over(fn) and poof puffs, same box
  over.setAttribute("aria-hidden", "true");
  Object.assign(over.style, { position: "absolute", pointerEvents: "none", zIndex: 1391 });
  document.body.appendChild(over);
  let overDrawn = false;
  let arms = null, legs, extra = null, current = null, name_ = "", done = null, frozen = false, gone = false;
  let blinkIn = 2.5, blinkAt = -1, pinRoot = false, nud = null, box = null, s = 1, wpp = 1;
  const v = new Vector3(), from = new Vector3(), to = new Vector3(), pq = new Quaternion(), rest = new Vector3(), P0 = new Vector3();

  function start(clip, { fade = 0.12, reverse = false } = {}) {
    const next = actions[clip];
    if (!next) throw new Error("no clip " + clip);
    const prev = current;
    next.reset(); next.timeScale = reverse ? -1 : 1; if (reverse) next.time = next.getClip().duration; next.play();
    if (prev && prev !== next) { if (fade) next.crossFadeFrom(prev, fade, false); else prev.stop(); }
    current = next; name_ = clip; frozen = false;
  }

  // The box this body is drawn in: a generous margin round the body (arms and hops), in document px. Moves with it.
  function fit() {
    const cx = st.c ? st.c.x : st.x, ground = st.c ? st.c.y + small.h * st.sy / 2 : st.feet;
    // wide enough for the flyin's entrance and raised arms, but never wider than the page: a canvas past the right edge
    // would make the page scroll sideways (then the arms at the very edge are cut, as the 2D sprite's are)
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const w = Math.min(Math.round(tall * 5.2), vw);
    const nb = { x: Math.max(0, Math.min(Math.round(cx - tall * 2.6), vw - w)), y: Math.round(ground - tall * 2.6), w, h: Math.round(tall * 3.2) };
    if (box && nb.x === box.x && nb.y === box.y && nb.w === box.w && nb.h === box.h) return;
    box = nb;
    stage.place(nb.x, nb.y, nb.w, nb.h);
    Object.assign(over.style, { left: `${nb.x}px`, top: `${nb.y}px`, width: `${nb.w}px`, height: `${nb.h}px` });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (over.width !== nb.w * dpr || over.height !== nb.h * dpr) { over.width = nb.w * dpr; over.height = nb.h * dpr; }
  }
  // document px -> a point on the ground plane z = 0 of the solo stage
  const docWorld = (dx, dy, out = new Vector3()) => stage.toWorld(dx - box.x, dy - box.y, 0, out);
  // a bone (plus dy model units) -> document px
  function px(object, dy = 0) {
    scene.updateMatrixWorld(true);
    object.getWorldPosition(v); v.y += dy * s;
    const c = stage.project(v);
    return { x: c.x + box.x, y: c.y + box.y };
  }
  // reach: point a limb at a world point and stretch it (in model units) to get there
  function aim(root, mids, target, max = 3.5) {
    scene.updateMatrixWorld(true);
    root.getWorldPosition(from);
    to.copy(target).sub(from);
    root.parent.getWorldQuaternion(pq).invert();
    const length = to.length() / s;
    to.applyQuaternion(pq).normalize();
    rest.set(0, 0, 0); for (const m of mids) rest.add(ch.rest[m.name].p);
    const reach = rest.length();
    root.quaternion.setFromUnitVectors(rest.normalize(), to);
    const sc = clamp(length / reach, 0.7, max);
    for (const m of mids) { m.quaternion.identity(); m.position.copy(ch.rest[m.name].p).multiplyScalar(sc); }
  }
  const pt = (p) => (typeof p === "function" ? p() : p);

  function face() {
    const f = FACES[st.face] || {};
    const b = ch.bones;
    for (const S of ["L", "R"]) { b["lidT_" + S].rotation.x = LID.openT; b["lidB_" + S].rotation.x = f.happy ? LID.shutB : LID.openB; }
    const u = blinkAt;
    const lid = Math.max(f.lid || 0, u < 0 ? 0 : u < 0.07 ? u / 0.07 : u < 0.11 ? 1 : clamp(1 - (u - 0.11) / 0.12));
    ch.lids?.value.set(0, 0, f.happy ? 0.4 : 0, 0);
    ch.eyeShut?.value.set(lid, lid, 0, 0);
    if (st.face !== "idle" && ch.mouth?.morphTargetDictionary) for (const key of ["open", "grin", "oh", "flat"]) ch.mouth.morphTargetInfluences[ch.mouth.morphTargetDictionary[key]] = f[key] || 0;
  }

  // the nudge's extra motion this frame (decays to nothing); all in px or radians
  function nudgeNow(now) {
    if (!nud) return null;
    const u = (now - nud.t0) / nud.dur;
    if (u >= 1) { nud = null; return null; }
    const e = (1 - u) * (1 - u), m = nud.strength, d = nud.dir;
    switch (nud.kind) {
      case "squash": return { sy: 1 - 0.14 * e * m * (u < 0.3 ? 1 : 0.5), sx: 1 + 0.08 * e * m, rot: 0, dx: 0, lift: 0 };
      case "hop": return { sy: 1, sx: 1, rot: 0, dx: 0, lift: 0.3 * tall * m * Math.sin(Math.PI * u) };
      case "push": return { sy: 1, sx: 1, rot: -d * 0.12 * e * Math.sin(Math.PI * 3 * u), dx: d * 0.07 * tall * Math.sin(Math.PI * u) * m, lift: 0 };
      case "giggle": return { sy: 1, sx: 1, rot: 0.08 * e * m * Math.sin(Math.PI * 8 * u), dx: 0, lift: 0 };
      case "spin": { const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; return { sy: 1, sx: 1, rot: ease * Math.PI * 2, dx: 0, lift: 0 }; }
    }
    return null;
  }

  function layout(now = performance.now()) {
    fit();
    s = k * stage.unit(0);                             // world units per model unit at this box
    wpp = stage.unit(0);                               // world units per canvas px (for nudge offsets)
    const n = nudgeNow(now) || { sy: 1, sx: 1, rot: 0, dx: 0, lift: 0 };
    const flip = st.flip ? -1 : 1;
    const c = st.c ? st.c : { x: st.x, y: st.feet };
    // the body's centre (free) or soles (standing) sit on the world point under that document px
    if (st.c) docWorld(c.x, c.y, P0); else docWorld(st.x, st.feet, P0);
    place.position.set(P0.x + n.dx * wpp, P0.y + n.lift * wpp, 0);
    place.scale.setScalar(s);
    place.rotation.z = -(st.rot + n.rot);
    tilt.position.y = st.c ? -HEIGHT / 2 : 0;          // model units (the place group is scaled)
    ch.group.scale.set(st.sx * n.sx * flip, st.sy * n.sy, st.sx * n.sx);
  }

  function puff() {
    const at = { x: st.x, y: st.feet - small.h * 0.55 }, t0 = performance.now(), before = extra;
    extra = (g) => {
      before?.(g);
      const u = (performance.now() - t0) / 380;
      if (u >= 1) { extra = before; return; }
      g.fillStyle = `rgba(150,170,90,${0.55 * (1 - u)})`;
      for (let i = 0; i < 6; i++) { const an = (i / 6) * Math.PI * 2; g.beginPath(); g.arc(at.x + Math.cos(an) * tall * 0.55 * u, at.y + Math.sin(an) * tall * 0.4 * u, tall * 0.11 * (1 - u * 0.6), 0, 7); g.fill(); }
    };
  }

  const wake = () => stage.render();

  const B = {
    kind: "3d", tall, small, st, mixer, scene, character: ch, stage,
    get clip() { return name_; },
    set(o) { Object.assign(st, o); wake(); return B; },
    box() { const c = st.c || { x: st.x, y: st.feet - small.h * st.sy / 2 }; return { x: c.x - small.w * st.sx / 2, y: c.y - small.h * st.sy / 2, w: small.w * st.sx, h: small.h * st.sy }; },
    hand(sd = "R") { layout(); return px(ch.bones["hand_" + sd]); },
    shoulder(sd = "R") { layout(); return px(ch.bones["arm_" + sd]); },
    eye(sd = "R") { layout(); return px(ch.bones["pupil_" + sd]); },
    head() { layout(); return px(ch.bones.top, 0.5); },
    reach(L, R) { arms = L || R ? [L || null, R || null] : null; wake(); return B; },
    legs(L, R) { legs = L === undefined ? undefined : [L, R]; wake(); return B; },
    over(fn) { extra = fn; wake(); return B; },
    /** play a clip once (idle and slide loop); resolves true when a one-shot ends, false if another play cut it off */
    play(clip, opts) {
      done?.(false); done = null; gone = false; over.style.visibility = "";
      B._path = null; pinRoot = false;
      start(clip, opts); wake();
      return LOOPS.has(clip) ? Promise.resolve(true) : new Promise((r) => { done = r; });
    },
    async poof() { if (!(await B.play("poof", { fade: 0.06 }))) return false; gone = true; puff(); wake(); return true; },
    async unpoof() { puff(); if (await B.play("poof", { fade: 0, reverse: true })) B.play("idle"); },
    /** a jump to { x, feet } over the page: the hop clip for the body, the path from here (lift in px) */
    async hop(to, lift = 30, { fromFull = null, toFull = null, settle = false } = {}) {
      const a = fromFull ? { x: fromFull.x, feet: fromFull.y + fromFull.h / 2 } : { x: st.x, feet: st.feet };
      const b = toFull ? { x: toFull.x, feet: toFull.y + toFull.h / 2 } : { x: to.x, feet: to.feet };
      pinRoot = true;
      const played = B.play("hop", { fade: 0.08 });
      const dur = actions.hop.getClip().duration, off = 0.18, touch = 0.8;
      B._path = (t) => {
        const u = clamp((t / dur - off) / (touch - off));
        st.x = a.x + (b.x - a.x) * u; st.feet = a.feet + (b.feet - a.feet) * u - lift * 4 * u * (1 - u);
      };
      if (!(await played)) return false;
      B._path = null; pinRoot = false;
      Object.assign(st, { x: b.x, feet: b.feet, rot: 0, sx: 1, sy: 1, c: null });
      if (!settle) B.play("idle");
      return true;
    },
    /** a tap on the body: where it was tapped decides the reaction (head squashes, feet hop, sides push, middle giggles) */
    nudge({ fx = 0.5, fy = 0.5, strength = 1, spin = false } = {}) {
      const kind = spin ? "spin" : fy < 0.33 ? "squash" : fy > 0.75 ? "hop" : (fx < 0.3 || fx > 0.7) ? "push" : "giggle";
      nud = { t0: performance.now(), dur: spin ? 900 : 650, kind, dir: fx < 0.5 ? -1 : 1, strength: clamp(strength, 0.5, 1.5) };
      wake();
      return true;
    },
    /** true while something is moving (the stage then draws at full rate) */
    busy() { return !!(done || B._path || nud || extra || arms || legs || !LOOPS.has(name_) || pinRoot); },
    /** advance by dt seconds and draw the body's own layer (called by the solo stage each frame) */
    tick(dt) {
      if (!frozen) mixer.update(dt);
      if (current && B._path) B._path(current.time);
      blinkIn -= dt;
      if (blinkAt >= 0) { blinkAt += dt; if (blinkAt > 0.23) blinkAt = -1; } else if (blinkIn <= 0) { blinkAt = 0; blinkIn = 2 + Math.random() * 5; }
      if (current && done) {
        const end = current.timeScale < 0 ? current.time <= 0 : current.time >= current.getClip().duration - 1e-3;
        if (end || !current.isRunning()) { const r = done; done = null; r(true); }
      }
      layout();
      face();
      if (pinRoot) ch.bones.root.position.y = ch.rest.root.p.y;          // the page path supplies the height
      const a = arms && arms.map((p) => (p ? pt(p) : null));
      if (a) ["L", "R"].forEach((S, i) => a[i] && aim(ch.bones["arm_" + S], [ch.bones["fore_" + S], ch.bones["hand_" + S]], docWorld(a[i].x, a[i].y)));
      const lg = legs && legs.map((p) => (p ? pt(p) : null));
      if (lg) ["L", "R"].forEach((S, i) => lg[i] && aim(ch.bones["leg_" + S], [ch.bones["foot_" + S]], docWorld(lg[i].x, lg[i].y)));
      outlineFor(3 * k);
      const hidden = gone || st.alpha <= 0;
      stage.canvas.style.visibility = hidden ? "hidden" : "";
      stage.canvas.style.opacity = st.alpha;
      // no floor under a body that is floating free (the shadow is drawn by the stage's render, just after this)
      const floor = !st.c && st.alpha >= 1 && !hidden;
      if (floor) shadow.render(stage.renderer, scene);
      shadow.plane.visible = floor;
      // the 2D layer
      const g = over.getContext("2d");
      if (extra || overDrawn) {
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, over.width, over.height);
        if (extra && !hidden) { const dpr = Math.min(window.devicePixelRatio || 1, 2); g.setTransform(dpr, 0, 0, dpr, -box.x * dpr, -box.y * dpr); extra(g, {}); }
        overDrawn = !!extra;
      }
    },
    /** hold one moment of a clip (for frame strips) */
    seek(clip, t) {
      mixer.stopAllAction(); current = null; start(clip, { fade: 0 });
      mixer.update(0); actions[clip].time = t; mixer.update(0); frozen = true; blinkAt = -1;
      wake();
    },
    render: wake,
    dispose() {
      scene.remove(place);
      shadow.plane.geometry.dispose(); over.remove(); stage.removeBody(B);
      done?.(false); done = null; nud = null; extra = null;
    },
  };

  start("idle", { fade: 0 });
  layout();                    // places the canvas in the document before the stage first draws it
  stage.addBody(B);
  return B;
}
