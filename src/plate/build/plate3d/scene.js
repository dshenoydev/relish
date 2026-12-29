// The 3D plate: one WebGL canvas under the real buttons (Workbench.jsx keeps every food a <button>, so touch, keyboard
// and screen readers work exactly as on the flat plate). It draws only while something moves. `place` is called after
// each frame so the buttons and labels sit on the foods they belong to.
import {
  ACESFilmicToneMapping, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFSoftShadowMap,
  PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Raycaster, RingGeometry, Scene, ShadowMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { makeKit, buildFood, freeFood } from "./foods.js";
import { lookOf, sizeOf, crowd, groundY, PROFILE } from "./look.js";
import { settleDrops } from "./physics.js";

const TILT = 50, MAX_TURN = 60;
const SKIN = {
  real: { rim: "#fdfcf8", line: "#c9c4b6", well: "#ffffff", china: "#fbfaf5", zone: .3, under: "#efece3" },
  cozy: { rim: "#d2553a", line: "#ffffff", well: "#fffaf2", china: "#fff3e2", zone: .34, under: "#b23f26" },
};
const ZONE = { real: { grains: "#9a6a3f", protein: "#d9822b", fruit: "#b03a48", veg: "#6b9a3f" }, cozy: { grains: "#c9915a", protein: "#ffa040", fruit: "#e8546a", veg: "#8cc85c" } };
const outCubic = (t) => 1 - Math.pow(1 - t, 3);
const bounce = (t) => { if (t < .62) return (t / .62) ** 2; const u = (t - .62) / .38; return 1 - .09 * Math.sin(Math.PI * Math.min(1, u * 1.35)) * (1 - u); };

export function createPlate(canvas, { zones, world, still, place, onLost, force }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: !force });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.setClearColor(0, 0);
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .5, 30);
  const pm = new PMREMGenerator(renderer), room = new RoomEnvironment(); const env = pm.fromScene(room, .04); scene.environment = env.texture; scene.environmentIntensity = .55; room.dispose?.(); pm.dispose();
  scene.add(new HemisphereLight("#ffffff", "#e9d9c2", .7));
  const sun = new DirectionalLight("#fff4e2", 2.3); sun.position.set(-1.6, 3.4, 1.1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012;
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

  // one floating slab per section. They hover above the plate all the time and bob a little (an invitation to tap), glow
  // when hovered, sink and glow steadily once that part of the plate has enough, and the whole plate unlocks and flashes
  // when every part has enough. A part the reader sets aside drops flat and dims, so the rest can still unlock.
  // Text is engraved into each slab's top (painted into its own canvas, same disc layout the cylinder cap uses).
  const FLOAT = .1, SINK = .06, SLAB_R = .82;
  const wedges = new Map();
  for (const [k, z] of Object.entries(zones)) {
    const len = MathUtils.degToRad(z.a1 - z.a0);
    const cv = document.createElement("canvas"); cv.width = cv.height = 512; const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
    const top = new MeshStandardMaterial({ roughness: .3, map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0 }), side = new MeshStandardMaterial({ roughness: .4, emissive: "#ffffff", emissiveIntensity: 0 });
    const m = new Mesh(new CylinderGeometry(SLAB_R, SLAB_R - .02, .1, 48, 1, false, Math.PI - MathUtils.degToRad(z.a1), len), [side, top, side]);
    m.castShadow = true; m.receiveShadow = true; turntable.add(m);
    wedges.set(k, { m, cv, map, top, side, label: z.label, mid: MathUtils.degToRad((z.a0 + z.a1) / 2), a0: z.a0, a1: z.a1, amt: 0, vel: 0, wait: 0, sink: 0, glow: 0, away: 0, lift: FLOAT, enough: false, aside: false, hop: 0, phase: Math.random() * 6.28 });
  }
  let unlocked = false, flashAt = 0, onUnlock = null, idleT = 0;
  let opened = null, hovered = null, introduced = false;

  let kit = makeKit(), skin = SKIN.real, name = "real", turn = 0, turnTo = 0, lean = [0, 0], leanTo = [0, 0], raf = 0, until = 0, last = 0, dead = false, W = 1, H = 1, quiet = still, selected = null, held = null, seen = true;
  const foods = new Map();   // id -> { group, body, r, h, scale, x, y, tx, ty, key, born, gone, grow }
  const ray = new Raycaster(), v = new Vector3(), v2 = new Vector3(), ndc = new Vector2(), plane = new Plane(new Vector3(0, 1, 0), 0);

  function paint() {
    const c = tcv.getContext("2d"), S = 1024, R = S / 2; c.clearRect(0, 0, S, S); c.fillStyle = skin.rim; c.fillRect(0, 0, S, S);
    c.beginPath(); c.arc(R, R, R * .84, 0, 7); c.fillStyle = skin.well; c.fill();
    for (const [k, z] of Object.entries(zones)) {
      const a0 = MathUtils.degToRad(z.a0 - 90), a1 = MathUtils.degToRad(z.a1 - 90), mid = (z.a0 + z.a1) / 2;
      c.beginPath(); c.moveTo(R, R); c.arc(R, R, R * .82, a0, a1); c.closePath(); c.globalAlpha = skin.zone; c.fillStyle = ZONE[name][k]; c.fill(); c.globalAlpha = 1; c.lineWidth = 8; c.strokeStyle = skin.well; c.stroke();
      c.save(); c.translate(R, R); c.rotate(MathUtils.degToRad(mid > 90 && mid < 270 ? mid - 180 : mid)); c.fillStyle = ZONE[name][k]; c.filter = "brightness(.72)"; c.font = `800 38px ${getComputedStyle(canvas).fontFamily || "sans-serif"}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(z.label, 0, (mid > 90 && mid < 270 ? 1 : -1) * R * .745); c.restore();
    }
    c.lineWidth = name === "cozy" ? 5 : 3; c.strokeStyle = skin.line; c.beginPath(); c.arc(R, R, R * .945, 0, 7); if (name === "cozy") c.setLineDash([16, 14]); c.stroke(); c.setLineDash([]); tex.needsUpdate = true;
  }
  // a slab's top: its colour, then the label engraved (a dark cut with a pale lip on the lower edge)
  function paintSlab(k) {
    const wd = wedges.get(k), c = wd.cv.getContext("2d"), S = 512, col = ZONE[name][k];
    c.clearRect(0, 0, S, S); c.fillStyle = name === "cozy" ? "#fff6e8" : "#fbfaf5"; c.fillRect(0, 0, S, S);
    c.fillStyle = col; c.globalAlpha = name === "cozy" ? .8 : .72; c.fillRect(0, 0, S, S); c.globalAlpha = 1;
    // the text lies along the slab's middle line and reads left to right on screen (canvas x is world z, canvas y is minus world x)
    const sx = Math.sin(wd.mid), cz = -Math.cos(wd.mid), flip = sx < -1e-6 || (Math.abs(sx) < 1e-6 && cz > 0), q = flip ? -1 : 1;
    const r = .56 * SLAB_R, cx = S * (.5 + .5 * (cz * r) / SLAB_R), cy = S * (.5 - .5 * (sx * r) / SLAB_R);
    const dir = Math.atan2(-sx * q, cz * q);
    const words = wd.label.split(" "), font = getComputedStyle(canvas).fontFamily || "sans-serif";
    c.save(); c.translate(cx, cy); c.rotate(dir); c.textAlign = "center"; c.textBaseline = "middle";
    const room = 188;
    let size = 40; c.font = `800 ${size}px ${font}`;
    const lines = words.length > 1 && c.measureText(wd.label).width > room ? words : [wd.label];
    while (size > 20 && Math.max(...lines.map((w) => c.measureText(w).width)) > room) { size -= 2; c.font = `800 ${size}px ${font}`; }
    lines.forEach((ln, i) => { const y = (i - (lines.length - 1) / 2) * size * 1.08;
      c.fillStyle = "rgba(255,255,255,.85)"; c.fillText(ln, 1.6, y + 2.2);
      c.fillStyle = "rgba(0,0,0,.34)"; c.fillText(ln, -.8, y - .9);
      c.fillStyle = name === "cozy" ? "#6a2412" : "#1d2a22"; c.globalAlpha = .82; c.fillText(ln, 0, y); c.globalAlpha = 1; });
    c.restore(); wd.map.needsUpdate = true;
    wd.side.color.set(col).multiplyScalar(.78); wd.side.emissive.set(col); wd.top.emissive.set(col);
  }
  function aim() {   // the closest camera that keeps the whole table square in view
    const el = MathUtils.degToRad(TILT + lean[1]), az = MathUtils.degToRad(lean[0]), dir = v2.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).clone();
    cam.aspect = W / H; cam.updateProjectionMatrix();
    if (!aim.d || aim.k !== cam.aspect) {
      aim.k = cam.aspect; let lo = 2, hi = 14;
      const pts = [[-1.04, 0, .95], [1.04, 0, .95], [0, 0, 1.03], [-1, .42, -.95], [1, .42, -.95], [-1.04, .13, 0], [1.04, .13, 0]], el0 = MathUtils.degToRad(TILT);
      for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2; cam.position.set(0, Math.sin(el0) * d, Math.cos(el0) * d + .02); cam.lookAt(0, .06, .02); cam.updateMatrixWorld(); const ok = pts.every((p) => { v.set(...p).project(cam); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1; }); if (ok) hi = d; else lo = d; }
      aim.d = hi;
    }
    cam.position.copy(dir).multiplyScalar(aim.d); cam.position.z += .02; cam.lookAt(0, .06, .02); cam.updateMatrixWorld();
  }
  const toWorld = (x, y, out) => { const X = (x - .5) * 2, Z = (y - .5) * 2, r = Math.hypot(X, Z); if (r >= 1) return out.set(X, 0, Z); const a = -MathUtils.degToRad(turn), c = Math.cos(a), s = Math.sin(a); return out.set(X * c - Z * s, groundY(r), X * s + Z * c); };
  const px = (p) => { p.project(cam); return [(p.x + 1) * W / 2, (1 - p.y) * H / 2]; };

  function frame(t) {
    raf = 0; if (dead) return;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = t < until;
    const ease = quiet ? 1 : 1 - Math.exp(-dt * 9);
    turn += (turnTo - turn) * ease; lean = lean.map((x, i) => x + (leanTo[i] - x) * ease); if (Math.abs(turnTo - turn) > .05 || lean.some((x, i) => Math.abs(x - leanTo[i]) > .03)) busy = true; else turn = turnTo;
    turntable.rotation.y = MathUtils.degToRad(turn); aim();
    const flash = flashAt && t - flashAt < 1400 ? 1 - (t - flashAt) / 1400 : 0; if (flash) busy = true;
    let wi = 0, idle = false;
    for (const [k, wd] of wedges) {
      wi++;
      const to = opened === k ? 1 : hovered === k ? .22 : 0;
      if (quiet) { wd.amt = to; wd.vel = 0; wd.wait = 0; }
      else if (wd.wait > t) busy = true;
      else { wd.vel += ((to - wd.amt) * 170 - wd.vel * 17) * dt; wd.amt += wd.vel * dt; if (Math.abs(to - wd.amt) > .004 || Math.abs(wd.vel) > .02) busy = true; else { wd.amt = to; wd.vel = 0; } }
      // a slab settles part of the way down as its food adds up (level 0 to 1), and all the way once it has enough
      const sinkTo = wd.aside ? 0 : wd.enough ? 1 : .5 * (wd.level || 0), awayTo = wd.aside ? 1 : 0;
      wd.sink += (sinkTo - wd.sink) * (quiet ? 1 : 1 - Math.exp(-dt * 5)); wd.away += (awayTo - wd.away) * (quiet ? 1 : 1 - Math.exp(-dt * 6));
      if (Math.abs(sinkTo - wd.sink) > .004 || Math.abs(awayTo - wd.away) > .004) busy = true; else { wd.sink = sinkTo; wd.away = awayTo; }
      const hopP = flashAt && !quiet ? (t - flashAt - wi * 110) / 520 : 2; wd.hop = hopP > 0 && hopP < 1 ? Math.sin(hopP * Math.PI) * .09 : 0;
      const bob = quiet ? 0 : Math.sin(t / 700 + wd.phase) * .009 * (1 - wd.sink) * (1 - wd.away);
      const invite = quiet || wd.enough || wd.aside ? 0 : (hovered === k ? .5 : .12 + .1 * (.5 + .5 * Math.sin(t / 650 + wd.phase)));
      const target = wd.aside ? 0 : wd.enough ? .5 : invite;
      wd.glow += (target - wd.glow) * (quiet ? 1 : 1 - Math.exp(-dt * 8));
      const lvl = Math.min(1.1, wd.glow + flash * .9 + (unlocked ? .22 : 0));
      wd.top.emissiveIntensity = wd.side.emissiveIntensity = lvl * .85;
      const op = 1 - .5 * wd.away; wd.top.opacity = wd.side.opacity = op; wd.top.transparent = wd.side.transparent = op < .999;
      wd.lift = FLOAT * (1 - wd.away * .85) - SINK * wd.sink + bob + wd.hop;
      wd.m.visible = true;
      wd.m.position.set(Math.sin(wd.mid) * .15 * wd.amt, -.005 + wd.lift + .15 * wd.amt, -Math.cos(wd.mid) * .15 * wd.amt);
      if (!quiet && !wd.aside) idle = true;
    }
    const spots = new Map(); mark.visible = false;
    for (const [id, f] of foods) {
      f.x += (f.tx - f.x) * ease; f.y += (f.ty - f.y) * ease; if (Math.abs(f.tx - f.x) + Math.abs(f.ty - f.y) > .001) busy = true;
      f.scale += (f.to - f.scale) * (quiet ? 1 : 1 - Math.exp(-dt * 12)); if (Math.abs(f.to - f.scale) > .002) busy = true; else f.scale = f.to;
      let lift = 0, k = 1;
      if (!quiet && f.born) { const p = (t - f.born) / 620; if (p < 0) { f.group.visible = false; busy = true; continue; } if (p < 1) { lift = (1 - bounce(p)) * 1.5; k = p > .62 ? 1 - .07 * Math.sin((p - .62) / .38 * Math.PI) : 1; busy = true; } else f.born = 0; }
      if (f.gone) { const p = quiet ? 1 : (t - f.gone) / 240; if (p >= 1) { f.group.removeFromParent(); freeFood(f.body); foods.delete(id); continue; } k = 1 - outCubic(p); lift = p * .25; busy = true; }
      if (held === id) lift = Math.max(lift, .16);
      f.group.visible = true; toWorld(f.x, f.y, f.group.position); const ground = f.group.position.y; f.group.position.y += lift;
      const wd = wedges.get(f.zone), side = !wd && opened === f.zone;
      if (wd) {
        const deg = (MathUtils.radToDeg(Math.atan2(f.x - .5, .5 - f.y)) + 360) % 360, inside = Math.hypot(f.x - .5, f.y - .5) < .5 && deg >= wd.a0 && deg < wd.a1;
        if (inside) { const dx = Math.sin(wd.mid) * .15 * wd.amt, dz = -Math.cos(wd.mid) * .15 * wd.amt, a = -MathUtils.degToRad(turn), c = Math.cos(a), s = Math.sin(a); f.group.position.x += dx * c - dz * s; f.group.position.z += dx * s + dz * c; f.group.position.y += .17 * wd.amt + (wd.lift || 0) + .01; }
      } else if (side) f.group.position.y += .14; f.group.rotation.y = Math.hypot(f.x - .5, f.y - .5) < .5 ? MathUtils.degToRad(turn) : 0;
      f.group.scale.set(f.scale, f.scale * k, f.scale); if (f.gone) f.group.scale.setScalar(Math.max(.001, f.scale * k));
      const R = f.r * f.scale, hgt = f.h * f.scale, g = f.group.position;
      if (selected === id && !f.gone) { mark.visible = true; mark.position.set(g.x, ground + .006, g.z); mark.scale.setScalar(Math.max(.12, R * 1.12)); }
      if (!f.gone) { const [cx, cy] = px(v.set(g.x, g.y + hgt * .4, g.z)), [ex] = px(v.set(g.x + R, g.y + hgt * .4, g.z)), [, ty] = px(v.set(g.x, g.y + hgt, g.z - R * .4)), [, by] = px(v.set(g.x, g.y, g.z + R)); spots.set(id, { x: cx, y: (ty + by) / 2, w: Math.abs(ex - cx) * 2, h: by - ty, z: Math.round(cy) }); }
    }
    renderer.render(scene, cam); place(spots, (x, y) => px(toWorld(x, y, v)));
    if (busy && seen && !document.hidden) kick();
    else if (idle && seen && !document.hidden && !idleT) idleT = setTimeout(() => { idleT = 0; kick(); }, 40);   // the slow bob: about 25 frames a second
  }
  const kick = (ms = 0) => { if (ms) until = Math.max(until, performance.now() + ms); if (!raf && !dead) { raf = requestAnimationFrame(frame); } };
  function fit() { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, false); kick(); }
  const ro = new ResizeObserver(fit); ro.observe(canvas.parentElement);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) kick(); }, { rootMargin: "80px" }); io.observe(canvas);
  const vis = () => { if (!document.hidden) kick(); }; document.addEventListener("visibilitychange", vis);
  const lost = (e) => { e.preventDefault(); onLost?.(); }; canvas.addEventListener("webglcontextlost", lost);

  const api = {
    skin(w) { name = w === "cozy" ? "cozy" : "real"; skin = SKIN[name]; underM.color.set(skin.under); mark.material.color.set(name === "cozy" ? "#b23f26" : "#1f3d2e"); paint(); for (const k of wedges.keys()) paintSlab(k);
      if (!introduced && !quiet) { introduced = true; let i = 0; const t0 = performance.now(); for (const wd of wedges.values()) { wd.amt = .9; wd.wait = t0 + 250 + 130 * i++; } } for (const f of foods.values()) f.key = ""; kick(); },
    /** items: [{ id, food, grams, x, y, delay }] */
    sync(items, opt = {}) {
      const t = performance.now(), live = new Set(items.map((i) => i.id)), k = crowd(items.map((i) => sizeOf(lookOf(i.food), i.grams).r)), firstFill = !api.filled; api.filled = true; selected = opt.selected ?? null;
      for (const [id, f] of foods) if (!live.has(id) && !f.gone) f.gone = t;
      // new foods on the plate fall and roll against what is already settled (skipped when the page asks for still)
      const fresh = items.filter((it) => !foods.has(it.id) && zones[it.zone]);
      const rest = (!quiet && fresh.length) ? settleDrops(fresh.map((it) => ({ id: it.id, x: it.x, y: it.y, r: sizeOf(lookOf(it.food), it.grams).r * k })),
        [...foods.values()].filter((f) => !f.gone && f.zone && zones[f.zone]).map((f) => ({ x: f.tx, y: f.ty, r: f.r * (f.to || 1) }))) : new Map();
      for (const it of items) {
        let f = foods.get(it.id); const key = `${it.food.k}|${Math.round(it.grams * 10)}|${name}`;
        if (f?.gone) { f.group.removeFromParent(); freeFood(f.body); foods.delete(it.id); f = null; }
        if (!f || f.key !== key) {
          const b = buildFood(kit, lookOf(it.food), it.grams, it.id, skin.china), was = f ? f.r * f.scale : 0;
          if (!f) { f = { group: new Group(), x: it.x, y: it.y, born: t + (it.delay || 0) + (firstFill ? 120 * foods.size : 0), scale: k }; foods.set(it.id, f); table.add(f.group); } else { f.group.remove(f.body); freeFood(f.body); f.scale = was ? Math.min(1.5, Math.max(.4, was / b.r)) : k; }
          Object.assign(f, { key, body: b.group, r: b.r, h: b.h }); f.group.add(b.group);
        }
        f.zone = it.zone;
        f.to = k * (opt.merging?.includes(it.id) ? .25 : opt.target === it.id ? 1.12 : 1);
        const p = rest.get(it.id);
        if (p) { f.phys = true; f.tx = p.x; f.ty = p.y; }       // dropped: eases from the drop spot to where it came to rest
        else if (!f.phys) { f.tx = it.x; f.ty = it.y; }         // laid out (side items, still mode, older foods keep rest spots)
      }
      kick(60);
    },
    /** Screen point to plate coordinates; null above the horizon. */
    toPlate(cx, cy) {
      const b = canvas.getBoundingClientRect(); ndc.set(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2); ray.setFromCamera(ndc, cam); plane.constant = -.035; if (!ray.ray.intersectPlane(plane, v)) return null;
      const r = Math.hypot(v.x, v.z), a = r < 1 ? MathUtils.degToRad(turn) : 0, X = v.x * Math.cos(a) - v.z * Math.sin(a), Z = v.x * Math.sin(a) + v.z * Math.cos(a); return { x: X / 2 + .5, y: Z / 2 + .5 };
    },
    hold(id, pos) { held = id; const f = foods.get(id); if (f && pos) { f.tx = pos.x; f.ty = pos.y; } kick(80); },
    /** enough: { veg: true, ... } for the parts that have enough; aside: Set of parts set aside. Flashes once when every part not set aside has enough. */
    fill(enough, aside = new Set(), minTotal = true, levels = {}) {
      for (const [k, wd] of wedges) { wd.enough = !!enough[k]; wd.aside = aside.has(k); wd.level = Math.min(1, Math.max(0, +levels[k] || 0)); }
      const live = [...wedges.values()].filter((w) => !w.aside), all = minTotal && live.length > 0 && live.every((w) => w.enough);
      if (all && !unlocked) { flashAt = performance.now(); onUnlock?.(true); } else if (!all && unlocked) onUnlock?.(false);
      unlocked = all; kick(60);
    },
    onUnlock(fn) { onUnlock = fn; },
    open(k) { opened = k; for (const wd of wedges.values()) wd.wait = 0; kick(80); },
    hover(k) { if (quiet || k === hovered) return; hovered = k; kick(); },
    turnBy(d) { turnTo = MathUtils.clamp(turnTo + d, -MAX_TURN, MAX_TURN); kick(); return turnTo; },
    lean(x, y) { if (quiet) return; leanTo = [x * 5, y * 4]; kick(); },
    still(s) { quiet = s; kick(); },
    stats: () => ({ foods: foods.size, turn: Math.round(turn), tris: renderer.info.render.triangles, calls: renderer.info.render.calls }),
    dispose() { dead = true; clearTimeout(idleT); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); canvas.removeEventListener("webglcontextlost", lost); for (const f of foods.values()) freeFood(f.body); kit.dispose(); [floor, top, under, mark, ...[...wedges.values()].map((w) => w.m)].forEach((m) => { m.geometry.dispose(); [m.material].flat().forEach((x) => x.dispose()); }); for (const w of wedges.values()) w.map.dispose(); tex.dispose(); env.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
  fit(); api.skin(world); return api;
}

