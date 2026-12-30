// The 3D plate: one WebGL canvas under the real buttons (Workbench.jsx keeps every food a <button>, so touch, keyboard
// and screen readers work exactly as on the flat plate). Each section of the plate is a stone slab on a spring. Food
// falls onto its own section as real pieces (physics.js), the slab sinks as the amount adds up, and with enough on it
// it bottoms out with a soft thud, glows its own colour and sends a beam of light up. It draws only while something
// moves and stops when off screen. Dairy, oil and drink each have a small round stone beside the plate that behaves
// the same way (sideFill in lib.js says when). `place` is called after each frame so the buttons sit on the foods they belong to.
import {
  ACESFilmicToneMapping, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Raycaster, RingGeometry, Scene, ShadowMaterial, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeKit, buildFood, buildBits, freeFood } from "./foods.js";
import { lookOf, sizeOf, crowd, PROFILE } from "./look.js";
import { createSim, MAX_BODIES } from "./physics.js";
import { fitRadius } from "../section.js";
import { sfx } from "../../../play/kit/sfx.js";

const TILT = 50, MAX_TURN = 60;
const SKIN = {
  real: { rim: "#fdfcf8", line: "#c9c4b6", well: "#ffffff", china: "#fbfaf5", zone: .3, under: "#efece3" },
  cozy: { rim: "#d2553a", line: "#ffffff", well: "#fffaf2", china: "#fff3e2", zone: .34, under: "#b23f26" },
};
const ZONE = {
  real: { grains: "#9a6a3f", protein: "#d9822b", fruit: "#b03a48", veg: "#4f9a3a", dairy: "#7d6bb0", oil: "#a08f1c", drink: "#2f86b0" },
  cozy: { grains: "#c9915a", protein: "#ffa040", fruit: "#e8546a", veg: "#62bd4a", dairy: "#9d86e0", oil: "#c9b32a", drink: "#41a9dc" },
};
const outCubic = (t) => 1 - Math.pow(1 - t, 3);
// a slab floats at FLOAT and is stopped by the plate at BOTTOM; its top face is THICK above its middle
const FLOAT = .125, BOTTOM = .012, THICK = .045, SLAB_R = .82, BEAM_H = .75, STONE_R = .17;

export function createPlate(canvas, { zones, stones: sideSpots = {}, world, still, place, onLost, force }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: !force });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.setClearColor(0, 0);
  const small = Math.min(window.innerWidth, window.innerHeight) < 600, maxBodies = small ? 48 : MAX_BODIES;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .5, 30);
  const pm = new PMREMGenerator(renderer), room = new RoomEnvironment(); const env = pm.fromScene(room, .04); scene.environment = env.texture; scene.environmentIntensity = .55; room.dispose?.(); pm.dispose();
  scene.add(new HemisphereLight("#ffffff", "#e9d9c2", .7));
  const sun = new DirectionalLight("#fff4e2", 2.3); sun.position.set(-1.6, 3.4, 1.1); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 512 : 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012;
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: .5, far: 7 }); scene.add(sun);
  const floor = new Mesh(new PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: .2 })); floor.receiveShadow = true; scene.add(floor);

  // the plate turns; foods standing beside it on the table do not
  const turntable = new Group(), table = new Group(); scene.add(turntable, table);
  const tcv = document.createElement("canvas"); tcv.width = tcv.height = 1024; const tex = new CanvasTexture(tcv); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const topG = new LatheGeometry(PROFILE.map(([r, y]) => new Vector2(Math.max(r, .0001), y)), 96);
  { const p = topG.attributes.position, uv = topG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / 2, .5 - p.getZ(i) / 2); }
  const topM = new MeshStandardMaterial({ map: tex, roughness: .24, side: DoubleSide }), underM = new MeshStandardMaterial({ roughness: .35, side: DoubleSide });
  const top = new Mesh(topG, topM), under = new Mesh(new LatheGeometry([[.985, .135], [1, .13], [1, .118], [.9, .09], [.74, .02], [.6, .0], [.0001, .0]].map(([r, y]) => new Vector2(r, y)), 96), underM);
  top.receiveShadow = true; under.castShadow = true; turntable.add(top, under);
  const mark = new Mesh(new RingGeometry(.94, 1.06, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, opacity: .9, depthWrite: false })); mark.visible = false; scene.add(mark);

  // the beam's fade: solid at the slab, gone at the top
  const fade = document.createElement("canvas"); fade.width = 4; fade.height = 128;
  { const c = fade.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#000"); g.addColorStop(.55, "#555"); g.addColorStop(1, "#fff"); c.fillStyle = g; c.fillRect(0, 0, 4, 128); }
  const fadeTex = new CanvasTexture(fade);

  // one slab per section, its top painted on its own canvas; its name floats above it as raised lettering.
  // A part the reader sets aside drops flat and dims, so the rest can still unlock the whole plate.
  const wedges = new Map();
  for (const [k, z] of Object.entries(zones)) {
    const len = MathUtils.degToRad(z.a1 - z.a0), start = Math.PI - MathUtils.degToRad(z.a1);
    const cv = document.createElement("canvas"); cv.width = cv.height = 512; const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
    const top = new MeshStandardMaterial({ roughness: .3, map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0 }), side = new MeshStandardMaterial({ roughness: .4, emissive: "#ffffff", emissiveIntensity: 0 });
    const m = new Mesh(new CylinderGeometry(SLAB_R - .006, SLAB_R - .026, .09, 48, 1, false, start + .008, len - .016), [side, top, side]);
    m.castShadow = true; m.receiveShadow = true; turntable.add(m);
    const beamM = new MeshBasicMaterial({ transparent: true, opacity: 0, alphaMap: fadeTex, side: DoubleSide, depthWrite: false, toneMapped: false });
    const beam = new Mesh(new CylinderGeometry(SLAB_R * .9, SLAB_R * .98, BEAM_H, 48, 1, true, start + .02, len - .04).translate(0, BEAM_H / 2, 0), beamM);
    beam.visible = false; beam.renderOrder = 3; turntable.add(beam);
    // the rim wall alone is lost on the front sections (it rises across their own slab), so each also sends up a
    // shaft from its middle, in a fuller colour so it shows against the pale plate
    const shaftM = beamM.clone();
    const shaft = new Mesh(new CylinderGeometry(.07, .12, BEAM_H * 1.7, 24, 1, true).translate(0, BEAM_H * .85, 0), shaftM);
    shaft.visible = false; shaft.renderOrder = 4; turntable.add(shaft);
    // the name: a little sign that always faces the reader and is drawn over the food, so it is never buried
    const tag = document.createElement("canvas"); tag.width = 512; tag.height = 256; const tagMap = new CanvasTexture(tag); tagMap.colorSpace = SRGBColorSpace; tagMap.anisotropy = 4;
    const sign = new Sprite(new SpriteMaterial({ map: tagMap, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    sign.scale.set(.64, .32, 1); sign.renderOrder = 6; turntable.add(sign);
    wedges.set(k, { tag, tagMap, sign, shaft, shaftM, m, beam, beamM,cv, map, top, side, label: z.label, mid: MathUtils.degToRad((z.a0 + z.a1) / 2), amt: 0, vel: 0, wait: 0, sink: 0, sv: 0, glow: 0, light: 0, away: 0, lift: FLOAT, level: 0, enough: false, aside: false, hit: false, hop: 0, phase: Math.random() * 6.28 });
  }
  // the stones beside the plate stand on the table (they do not turn), each at its side's first spot, the front ones
  // drawn in a little so perspective does not cut them off
  const stones = new Map();
  for (const [k, spots] of Object.entries(sideSpots)) {
    const [x, y] = spots[0];
    const top = new MeshStandardMaterial({ roughness: .3, emissiveIntensity: 0 }), side = new MeshStandardMaterial({ roughness: .4, emissiveIntensity: 0 });
    const m = new Mesh(new CylinderGeometry(STONE_R, STONE_R - .016, .09, 40), [side, top, side]);
    m.castShadow = true; m.receiveShadow = true; const front = y > .5, wx = MathUtils.clamp((x - .5) * 2, front ? -.81 : -.84, front ? .81 : .84), wz = Math.min((y - .5) * 2, .77);
    m.castShadow = true; m.position.set(wx, FLOAT, wz); table.add(m);
    const beamM = new MeshBasicMaterial({ transparent: true, opacity: 0, alphaMap: fadeTex, side: DoubleSide, depthWrite: false, toneMapped: false });
    const beam = new Mesh(new CylinderGeometry(STONE_R * .86, STONE_R * .96, BEAM_H * .5, 32, 1, true).translate(0, BEAM_H * .25, 0), beamM);
    beam.visible = false; beam.renderOrder = 3; table.add(beam);
    stones.set(k, { m, beam, beamM, top, side, x, y, wx, wz, sink: 0, sv: 0, glow: 0, light: 0, lift: FLOAT, level: 0, enough: false, aside: false, hit: false, bump: 0, rider: null, n: 0, phase: Math.random() * 6.28 });
  }
  let unlocked = false, flashAt = 0, onUnlock = null, idleT = 0, filled = false;
  let opened = null, hovered = null, introduced = false;

  const sim = createSim();
  let kit = makeKit(), skin = SKIN.real, name = "real", turn = 0, turnTo = 0, lean = [0, 0], leanTo = [0, 0], raf = 0, until = 0, last = 0, dead = false, W = 1, H = 1, quiet = still, selected = null, held = null, seen = true;
  const foods = new Map();   // id -> { phys, objs, group, body, r, h, k, scale, x, y, zone, key, born, gone }
  const physMs = { n: 0, sum: 0 };
  let frames = 0;
  const white = new Color("#ffffff");
  const ray = new Raycaster(), v = new Vector3(), ndc = new Vector2(), plane = new Plane(new Vector3(0, 1, 0), 0), dirV = new Vector3();

  function paint() {
    const c = tcv.getContext("2d"), S = 1024, R = S / 2; c.clearRect(0, 0, S, S); c.fillStyle = skin.rim; c.fillRect(0, 0, S, S);
    c.beginPath(); c.arc(R, R, R * .84, 0, 7); c.fillStyle = skin.well; c.fill();
    for (const [k, z] of Object.entries(zones)) {   // the colour under each slab, seen when it rides high
      const a0 = MathUtils.degToRad(z.a0 - 90), a1 = MathUtils.degToRad(z.a1 - 90);
      c.beginPath(); c.moveTo(R, R); c.arc(R, R, R * .82, a0, a1); c.closePath(); c.globalAlpha = skin.zone; c.fillStyle = ZONE[name][k]; c.fill(); c.globalAlpha = 1; c.lineWidth = 8; c.strokeStyle = skin.well; c.stroke();
    }
    c.lineWidth = name === "cozy" ? 5 : 3; c.strokeStyle = skin.line; c.beginPath(); c.arc(R, R, R * .945, 0, 7); if (name === "cozy") c.setLineDash([16, 14]); c.stroke(); c.setLineDash([]); tex.needsUpdate = true;
  }
  // a slab's top is its colour; its name is raised lettering on the sign above it (stacked copies give the depth)
  function paintSlab(k) {
    const wd = wedges.get(k), c = wd.cv.getContext("2d"), S = 512, col = ZONE[name][k];
    c.clearRect(0, 0, S, S); c.fillStyle = name === "cozy" ? "#fff6e8" : "#fbfaf5"; c.fillRect(0, 0, S, S);
    c.fillStyle = col; c.globalAlpha = name === "cozy" ? .8 : .72; c.fillRect(0, 0, S, S); c.globalAlpha = 1; wd.map.needsUpdate = true;
    const t = wd.tag.getContext("2d"), W2 = wd.tag.width, H2 = wd.tag.height, font = getComputedStyle(canvas).fontFamily || "sans-serif";
    t.clearRect(0, 0, W2, H2); t.textAlign = "center"; t.textBaseline = "middle"; t.lineJoin = "round";
    const words = wd.label.split(" "), room = W2 - 60;
    let size = 92; t.font = `800 ${size}px ${font}`;
    const lines = words.length > 1 && t.measureText(wd.label).width > room * .7 ? words : [wd.label];
    while (size > 40 && Math.max(...lines.map((w) => t.measureText(w).width)) > room) { size -= 4; t.font = `800 ${size}px ${font}`; }
    const ink = name === "cozy" ? "#6a2412" : "#1d2a22";
    lines.forEach((ln, i) => {
      const y = H2 / 2 + (i - (lines.length - 1) / 2) * size * 1.02 - 5;
      t.shadowColor = "rgba(0,0,0,.3)"; t.shadowBlur = 14; t.shadowOffsetY = 10;
      t.fillStyle = ink; t.fillText(ln, W2 / 2, y + 10);
      t.shadowColor = "transparent"; t.shadowBlur = 0; t.shadowOffsetY = 0;
      for (let d = 9; d > 0; d--) t.fillText(ln, W2 / 2, y + d);   // the letters' sides
      t.lineWidth = 9; t.strokeStyle = ink; t.strokeText(ln, W2 / 2, y);
      t.fillStyle = "#fffdf6"; t.fillText(ln, W2 / 2, y);
    });
    wd.tagMap.needsUpdate = true;
    wd.side.color.set(col).multiplyScalar(.78); wd.side.emissive.set(col); wd.top.emissive.set(col); wd.beamM.color.set(col).offsetHSL(0, .1, .12); wd.shaftM.color.set(col).offsetHSL(0, .3, .03);
  }
  function aim() {   // the closest camera that keeps the whole table square in view
    const el = MathUtils.degToRad(TILT + lean[1]), az = MathUtils.degToRad(lean[0]), dir = dirV.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    cam.aspect = W / H; cam.updateProjectionMatrix();
    if (!aim.d || aim.k !== cam.aspect) {
      aim.k = cam.aspect; let lo = 2, hi = 14;
      const pts = [[-1.04, 0, .95], [1.04, 0, .95], [0, 0, 1.03], [-1, .42, -.95], [1, .42, -.95], [-1.04, .13, 0], [1.04, .13, 0]], el0 = MathUtils.degToRad(TILT);
      for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2; cam.position.set(0, Math.sin(el0) * d, Math.cos(el0) * d + .02); cam.lookAt(0, .06, .02); cam.updateMatrixWorld(); const ok = pts.every((p) => { v.set(...p).project(cam); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1; }); if (ok) hi = d; else lo = d; }
      aim.d = hi;
    }
    cam.position.copy(dir).multiplyScalar(aim.d); cam.position.z += .02; cam.lookAt(0, .06, .02); cam.updateMatrixWorld();
  }
  const turned = (X, Z, out, y = 0) => { const a = -MathUtils.degToRad(turn), c = Math.cos(a), s = Math.sin(a); return out.set(X * c - Z * s, y, X * s + Z * c); };
  const toWorld = (x, y, out) => { const X = (x - .5) * 2, Z = (y - .5) * 2; return Math.hypot(X, Z) >= 1 ? out.set(X, 0, Z) : turned(X, Z, out, .045); };
  const px = (p) => { p.project(cam); return [(p.x + 1) * W / 2, (1 - p.y) * H / 2]; };
  const openShift = (wd) => (wd ? [Math.sin(wd.mid) * .15 * wd.amt, wd.lift + THICK + .15 * wd.amt, -Math.cos(wd.mid) * .15 * wd.amt] : [0, FLOAT + THICK, 0]);

  // a slab or a stone: the spring sinks it part of the way in proportion to the amount, all the way once there is
  // enough, when it bottoms out (onHit) and lights. True while it is still moving.
  function press(s, t, dt, onHit) {
    let busy = false;
    const sinkTo = s.aside ? 0 : s.enough ? 1.12 : .72 * s.level, stop = s.enough && !s.aside;
    if (quiet) { s.sink = Math.min(1, sinkTo); s.sv = 0; }
    else {
      s.sv += ((sinkTo - s.sink) * 90 - s.sv * 8) * dt; s.sink += s.sv * dt;
      if (stop && s.sink >= 1) {   // bottomed out on the stone
        s.sink = 1;
        if (!s.hit) { s.hit = true; if (filled) { onHit(t); sfx.thud(); } }
        s.sv = s.sv > .5 ? -s.sv * .28 : 0;
      }
      if (Math.abs((stop ? 1 : sinkTo) - s.sink) > .004 || Math.abs(s.sv) > .02) busy = true; else { s.sink = stop ? 1 : sinkTo; s.sv = 0; }
    }
    if (!stop) s.hit = false;
    return busy;
  }
  const isLit = (s) => s.enough && !s.aside && (s.hit || quiet) && s.sink > .96;
  function shine(s, lit, target, dt) {
    s.glow += (target - s.glow) * (quiet ? 1 : 1 - Math.exp(-dt * 8));
    s.light += ((lit ? 1 : 0) - s.light) * (quiet ? 1 : 1 - Math.exp(-dt * 4));
    return Math.abs(target - s.glow) > .01 || Math.abs((lit ? 1 : 0) - s.light) > .01;
  }
  function beamAt(s, t, x, y, z) {
    s.beam.visible = s.light > .02;
    if (s.shaft) s.shaft.visible = s.beam.visible;
    if (!s.beam.visible) return false;
    const pulse = quiet ? 1 : .88 + .12 * Math.sin(t / 420 + s.phase);
    s.beam.position.set(x, y, z); s.beam.scale.y = .25 + .75 * s.light; s.beamM.opacity = .72 * s.light * pulse;
    return !quiet;
  }

  function drop(f, id) {
    const p = f.group.parent ? f.group : null; if (p) p.removeFromParent();
    for (const o of f.objs) o.removeFromParent();
    if (f.body) freeFood(f.body); for (const o of f.objs) freeFood(o);
    if (f.phys) sim.remove(id);
  }

  function frame(t) {
    raf = 0; if (dead) return;
    frames++;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = t < until;
    const ease = quiet ? 1 : 1 - Math.exp(-dt * 9);
    turn += (turnTo - turn) * ease; lean = lean.map((x, i) => x + (leanTo[i] - x) * ease); if (Math.abs(turnTo - turn) > .05 || lean.some((x, i) => Math.abs(x - leanTo[i]) > .03)) busy = true; else turn = turnTo;
    turntable.rotation.y = MathUtils.degToRad(turn); aim();
    const flash = !quiet && flashAt && t - flashAt < 1400 ? 1 - (t - flashAt) / 1400 : 0; if (flash) busy = true;
    let wi = 0, idle = false;
    for (const [k, wd] of wedges) {
      wi++;
      const to = opened === k ? 1 : hovered === k ? .22 : 0;
      if (quiet) { wd.amt = to; wd.vel = 0; wd.wait = 0; }
      else if (wd.wait > t) busy = true;
      else { wd.vel += ((to - wd.amt) * 170 - wd.vel * 17) * dt; wd.amt += wd.vel * dt; if (Math.abs(to - wd.amt) > .004 || Math.abs(wd.vel) > .02) busy = true; else { wd.amt = to; wd.vel = 0; } }
      if (press(wd, t, dt, () => sim.thud(k))) busy = true;
      const awayTo = wd.aside ? 1 : 0;
      wd.away += (awayTo - wd.away) * (quiet ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(awayTo - wd.away) > .004) busy = true; else wd.away = awayTo;
      const hopP = flashAt && !quiet ? (t - flashAt - wi * 110) / 520 : 2; wd.hop = hopP > 0 && hopP < 1 ? Math.sin(hopP * Math.PI) * .09 : 0;
      const lit = isLit(wd);
      if (shine(wd, lit, lit ? .5 : hovered === k ? .3 : 0, dt)) busy = true;
      const lvl = Math.min(1.1, wd.glow + flash * .9 + (unlocked ? .12 : 0));
      wd.top.emissiveIntensity = wd.side.emissiveIntensity = lvl * .85;
      const op = 1 - .5 * wd.away; wd.top.opacity = wd.side.opacity = op; wd.top.transparent = wd.side.transparent = op < .999;
      wd.lift = (FLOAT - (FLOAT - BOTTOM) * wd.sink) * (1 - wd.away * .9) + wd.hop;
      wd.m.position.set(Math.sin(wd.mid) * .15 * wd.amt, wd.lift + .15 * wd.amt, -Math.cos(wd.mid) * .15 * wd.amt);
      if (beamAt(wd, t, wd.m.position.x, wd.m.position.y + THICK, wd.m.position.z)) idle = true;
      { const r = .66 * SLAB_R; wd.sign.position.set(wd.m.position.x + Math.sin(wd.mid) * r, wd.m.position.y + THICK + .2, wd.m.position.z - Math.cos(wd.mid) * r); wd.sign.material.opacity = 1 - .5 * wd.away; }
      if (wd.shaft.visible) { const r = .56 * SLAB_R; wd.shaft.position.set(wd.m.position.x + Math.sin(wd.mid) * r, wd.m.position.y + THICK, wd.m.position.z - Math.cos(wd.mid) * r); wd.shaft.scale.y = wd.beam.scale.y; wd.shaftM.opacity = .55 * wd.beamM.opacity; }
    }
    for (const s of stones.values()) { s.rider = null; s.n = 0; }
    for (const [id, f] of foods) {   // the food nearest a stone's middle rides it
      const s = stones.get(f.zone); if (!s || f.gone) continue;
      const d = Math.hypot(f.x - s.x, f.y - s.y); if (!s.rider || d < s.near) { s.rider = id; s.near = d; }
    }
    for (const [k, s] of stones) {
      if (press(s, t, dt, (now) => { s.bump = now; })) busy = true;
      const lit = isLit(s);
      if (shine(s, lit, lit ? .5 : hovered === k ? .3 : 0, dt)) busy = true;
      s.top.emissiveIntensity = s.side.emissiveIntensity = s.glow * .85;
      const hop = s.bump && !quiet ? (t - s.bump) / 260 : 2; if (hop < 1) busy = true; else s.bump = 0;
      s.lift = FLOAT - (FLOAT - BOTTOM) * s.sink; s.hop = hop < 1 ? Math.sin(hop * Math.PI) * .05 : 0;
      s.m.position.y = s.lift;
      if (beamAt(s, t, s.m.position.x, s.lift + THICK, s.m.position.z)) idle = true;
    }

    const t0 = performance.now(); if (sim.step(dt)) { busy = true; physMs.n++; physMs.sum += performance.now() - t0; }
    const spots = new Map(); mark.visible = false;
    for (const [id, f] of foods) {
      const wd = wedges.get(f.zone);
      let shrink = 1;
      if (f.gone) { const p = quiet ? 1 : (t - f.gone) / 240; if (p >= 1) { drop(f, id); foods.delete(id); continue; } shrink = 1 - outCubic(p); busy = true; }
      let cx = 0, cy = 0, cz = 0, R = 0, hgt = f.h * f.k, ground = 0;
      if (f.phys) {
        const it = sim.items.get(id); if (!it) continue;
        const [dx, dy, dz] = openShift(wd), pts = [];
        it.bits.forEach((bit, i) => {
          const o = f.objs[i]; o.visible = bit.in; if (!bit.in) return;
          const b = bit.body;
          o.position.set(b.position.x + dx, b.position.y + dy, b.position.z + dz); o.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
          o.scale.setScalar(Math.max(.001, f.k * shrink * (held === id ? 1.12 : 1)));
          pts.push(b.position); cx += b.position.x; cz += b.position.z; cy = Math.max(cy, b.position.y);
        });
        if (!pts.length || f.gone) continue;
        cx /= pts.length; cz /= pts.length;
        for (let i = 0; i < pts.length; i++) R = Math.max(R, Math.hypot(pts[i].x - cx, pts[i].z - cz) + it.bits[i].r * .7);
        turned(cx + dx, cz + dz, v, dy); cx = v.x; cz = v.z; ground = dy; cy += dy;
        hgt = cy - ground + .04;
      } else {
        f.scale += (f.k - f.scale) * (quiet ? 1 : 1 - Math.exp(-dt * 12)); if (Math.abs(f.k - f.scale) > .002) busy = true; else f.scale = f.k;
        let lift = held === id ? .16 : 0;
        if (!quiet && f.born) { const p = (t - f.born) / 520; if (p < 0) { f.group.visible = false; busy = true; continue; } if (p < 1) { lift = (1 - p * p) * 1.2; busy = true; } else f.born = 0; }
        const st = stones.get(f.zone), rides = st?.rider === id;
        f.group.visible = true; if (rides) f.group.position.set(st.wx, 0, st.wz); else toWorld(f.x, f.y, f.group.position);
        ground = f.group.position.y; if (f.zone === "center") ground += FLOAT; if (rides) { ground = st.lift + THICK; lift += st.hop; } f.group.position.y = ground + lift;
        const fit = rides ? Math.min(1, (STONE_R * .95) / Math.max(.01, f.r * f.scale)) : 1;   // never wider than its stone
        f.group.scale.setScalar(Math.max(.001, f.scale * fit * shrink));
        if (f.gone) continue;
        cx = f.group.position.x; cz = f.group.position.z; R = f.r * f.scale * fit; hgt = f.h * f.scale * fit;
      }
      if (selected === id) { mark.visible = true; mark.position.set(cx, ground + .008, cz); mark.scale.setScalar(Math.max(.12, R * 1.08)); }
      const [sx, sy] = px(v.set(cx, ground + hgt * .4, cz)), [ex] = px(v.set(cx + R, ground + hgt * .4, cz)), [, ty] = px(v.set(cx, ground + hgt, cz - R * .4)), [, by] = px(v.set(cx, ground, cz + R));
      spots.set(id, { x: sx, y: (ty + by) / 2, w: Math.abs(ex - sx) * 2, h: by - ty, z: Math.round(sy) });
    }
    filled = true;
    renderer.render(scene, cam);
    place(spots, (x, y) => { toWorld(x, y, v); for (const s of stones.values()) if (s.x === x && s.y === y) v.set(s.wx, s.lift + THICK, s.wz); return px(v); });
    if (busy && seen && !document.hidden) kick();
    else if (idle && seen && !document.hidden && !idleT) idleT = setTimeout(() => { idleT = 0; kick(); }, 90);   // the beams shimmer: about 11 frames a second
  }
  const kick = (ms = 0) => { if (ms) until = Math.max(until, performance.now() + ms); if (!raf && !dead) { raf = requestAnimationFrame(frame); } };
  function fit() { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, false); kick(); }
  const ro = new ResizeObserver(fit); ro.observe(canvas.parentElement);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }, { rootMargin: "80px" }); io.observe(canvas);
  const vis = () => { if (!document.hidden) kick(); }; document.addEventListener("visibilitychange", vis);
  const lost = (e) => { e.preventDefault(); onLost?.(); }; canvas.addEventListener("webglcontextlost", lost);

  const api = {
    skin(w) { name = w === "cozy" ? "cozy" : "real"; skin = SKIN[name]; underM.color.set(skin.under); mark.material.color.set(name === "cozy" ? "#b23f26" : "#1f3d2e"); paint(); for (const k of wedges.keys()) paintSlab(k);
      for (const [k, s] of stones) { const col = ZONE[name][k]; s.top.color.set(col).lerp(white, .42); s.side.color.set(col).multiplyScalar(.82); s.top.emissive.set(col); s.side.emissive.set(col); s.beamM.color.set(col).offsetHSL(0, .1, .12); }
      if (!introduced && !quiet) { introduced = true; let i = 0; const t0 = performance.now(); for (const wd of wedges.values()) { wd.amt = .9; wd.wait = t0 + 250 + 130 * i++; } } kick(); },
    /** items: [{ id, zone, food, grams, x, y, delay }] */
    sync(items, opt = {}) {
      const t = performance.now(), live = new Set(items.map((i) => i.id)), k = crowd(items.map((i) => sizeOf(lookOf(i.food), i.grams).r)); selected = opt.selected ?? null;
      for (const [id, f] of foods) if (!live.has(id) && !f.gone) f.gone = t;
      const onSlabs = Math.max(1, items.filter((i) => zones[i.zone]).length), share = Math.max(2, Math.floor(maxBodies / onSlabs));
      let added = 0;
      // a section with more food than it has floor draws that food smaller, so it does not pile into a tower
      const area = {}; for (const i of items) if (zones[i.zone]) { const s = sizeOf(lookOf(i.food), i.grams); area[i.zone] = (area[i.zone] || 0) + Math.PI * k * k * (s.n > 1 && s.one ? Math.max(s.r * s.r, s.n * s.one * s.one) : s.r * s.r); }
      const tight = (z) => { const room = (SLAB_R ** 2 * MathUtils.degToRad(zones[z].a1 - zones[z].a0)) / 2; return Math.min(1, Math.sqrt(room / (area[z] || room))); };
      for (const it of items) {
        const look = lookOf(it.food), phys = !!zones[it.zone];
        const squeeze = phys ? tight(it.zone) : 1;
        const key = `${it.food.k}|${Math.round(it.grams * 10)}|${phys ? Math.round(squeeze * 8) : name}`;
        let f = foods.get(it.id);
        const moved = f && Math.abs(f.x - it.x) + Math.abs(f.y - it.y) > .01;
        if (f && (f.gone || f.key !== key || f.phys !== phys || (phys && moved))) { drop(f, it.id); foods.delete(it.id); f = null; }
        if (!f) {
          const delay = (it.delay || 0) / 1000 + (filled ? 0 : .16 * added++);
          if (phys) {
            const room = Math.max(1, Math.min(14, share, maxBodies - sim.count()));
            const b = buildBits(kit, look, it.grams, it.id, skin.china, room), widest = fitRadius(it.zone) * (b.bits.length > 1 ? .55 : 1);   // several pieces need room to lie side by side, or they stack into a tower
            const scale = Math.min(k * squeeze, widest / Math.max(.01, ...b.bits.map((bit) => bit.ext)));
            const objs = b.bits.map((bit) => bit.obj); for (const o of objs) { o.visible = false; o.scale.setScalar(scale); turntable.add(o); }
            sim.add(it.id, b.bits, { x: it.x, y: it.y, zone: it.zone, k: scale, delay: quiet ? 0 : delay, gap: quiet ? 0 : .08 });
            f = { phys, objs, group: new Group(), body: null, r: b.r, h: b.h, k: scale, x: it.x, y: it.y, key };
          } else {
            const b = buildFood(kit, look, it.grams, it.id, skin.china), group = new Group(); group.add(b.group); table.add(group);
            f = { phys, objs: [], group, body: b.group, r: b.r, h: b.h, k, scale: k, x: it.x, y: it.y, born: t + delay * 1000, key };
          }
          foods.set(it.id, f);
        }
        f.zone = it.zone;
        if (!f.phys) { f.x = it.x; f.y = it.y; f.k = k * (opt.merging?.includes(it.id) ? .25 : opt.target === it.id ? 1.12 : 1); }
      }
      if (quiet) sim.settle();
      kick(60);
    },
    /** Screen point to plate coordinates; null above the horizon. */
    toPlate(cx, cy) {
      const b = canvas.getBoundingClientRect(); ndc.set(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2); ray.setFromCamera(ndc, cam); plane.constant = -.1; if (!ray.ray.intersectPlane(plane, v)) return null;
      const r = Math.hypot(v.x, v.z), a = r < 1 ? MathUtils.degToRad(turn) : 0, X = v.x * Math.cos(a) - v.z * Math.sin(a), Z = v.x * Math.sin(a) + v.z * Math.cos(a); return { x: X / 2 + .5, y: Z / 2 + .5 };
    },
    hold(id) { held = id; kick(80); },
    /** enough: { veg: true, ... }; aside: Set of parts set aside; levels: how far each slab is weighed down, 0 to 1;
        sides: { enough, levels } for the stones beside the plate (they are no part of the unlock).
        Flashes once when every part not set aside has enough. */
    fill(enough, aside = new Set(), minTotal = true, levels = {}, sides = {}) {
      for (const [k, s] of stones) { s.enough = !!sides.enough?.[k]; s.level = Math.min(1, Math.max(0, +sides.levels?.[k] || 0)); }
      for (const [k, wd] of wedges) { wd.enough = !!enough[k]; wd.aside = aside.has(k); wd.level = Math.min(1, Math.max(0, +levels[k] || 0)); }
      const lv = [...wedges.values()].filter((w) => !w.aside), all = minTotal && lv.length > 0 && lv.every((w) => w.enough);
      if (all && !unlocked) { flashAt = performance.now(); onUnlock?.(true); } else if (!all && unlocked) onUnlock?.(false);
      unlocked = all; kick(60);
    },
    onUnlock(fn) { onUnlock = fn; },
    open(k) { opened = k; for (const wd of wedges.values()) wd.wait = 0; kick(80); },
    hover(k) { if (quiet || k === hovered) return; hovered = k; kick(); },
    turnBy(d) { turnTo = MathUtils.clamp(turnTo + d, -MAX_TURN, MAX_TURN); kick(); return turnTo; },
    lean(x, y) { if (quiet) return; leanTo = [x * 5, y * 4]; kick(); },
    still(s) { quiet = s; if (s) sim.settle(); kick(); },
    stats: () => ({ frames: frames, simFrames: physMs.n, awake: [...sim.items.values()].reduce((a, i) => a + i.bits.filter((b) => b.body.sleepState !== 2).length, 0), foods: foods.size, bodies: sim.count(), physicsMs: physMs.n ? +(physMs.sum / physMs.n).toFixed(2) : 0, turn: Math.round(turn), tris: renderer.info.render.triangles, calls: renderer.info.render.calls, slabs: Object.fromEntries([...wedges].map(([k, w]) => [k, +w.sink.toFixed(2)])), stones: Object.fromEntries([...stones].map(([k, s]) => [k, { sink: +s.sink.toFixed(2), light: +s.light.toFixed(2) }])) }),
    dispose() { dead = true; clearTimeout(idleT); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); canvas.removeEventListener("webglcontextlost", lost); for (const [id, f] of foods) drop(f, id); foods.clear(); kit.dispose(); [floor, top, under, mark, ...[...wedges.values(), ...stones.values()].flatMap((w) => [w.m, w.beam])].forEach((m) => { m.geometry.dispose(); [m.material].flat().forEach((x) => x.dispose()); }); for (const w of wedges.values()) { w.map.dispose(); w.tagMap.dispose(); w.sign.material.dispose(); } tex.dispose(); fadeTex.dispose(); env.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
  canvas.plateApi = api;            // browser tests read api.stats()
  fit(); api.skin(world); return api;
}
