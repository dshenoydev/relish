// Procedural parts kit for the From Scratch 3D stations: cached low-poly geometry, per-world materials, emoji
// billboards, a tiny instanced particle system and shared effects (smoke, stink, sparkle, steam).
//
// Two worlds (docs/v2-plan.md): Grounded (`real`) uses matte MeshStandardMaterial and a muted palette; Approachable
// (`cozy`) uses toon shading, a saturated palette and an ink outline (inverted hull) on the main bodies. Accent, ink,
// card and state colours come from the --rl-* tokens on the station's canvas (nearest data-world wins).
import {
  Group, Mesh, InstancedMesh, Object3D, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, Color, Vector2,
  BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, ConeGeometry, LatheGeometry, IcosahedronGeometry,
  OctahedronGeometry, PlaneGeometry, CapsuleGeometry, CircleGeometry, MeshStandardMaterial, MeshToonMaterial,
  MeshBasicMaterial, DataTexture, RedFormat, NearestFilter, BackSide, DoubleSide, LinearFilter,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// ---------- palettes (base colours per world; tokens override accent/ink/card/state) ----------
const BASE = {
  real: {
    steel: "#a7abae", steelDark: "#5f6467", iron: "#3a3c3f", wood: "#9a7452", woodDark: "#6b4c33", woodLight: "#c3a27c",
    stone: "#9d988f", stoneDark: "#77736c", soil: "#5d4636", soilWet: "#3d2d22", compost: "#3b2a1c", leaf: "#5e8a4e",
    leafDark: "#3d6236", stem: "#7c9a55", water: "#7aa3b5", sea: "#4f7f93", flame: "#e8873a", flameHot: "#f4c25a",
    flameLow: "#6c98d8", glass: "#d6e6ec", cream: "#ece5d8", counter: "#d6d0c5", counterSide: "#b9b1a4", straw: "#cdb27a",
    red: "#a9432c", honey: "#c58f2f", white: "#f1efea", milk: "#f3f0e8", dough: "#e4cd9e", crust: "#b07537",
    coal: "#2b2726", ember: "#e2552a", grass: "#7d9a5b", grassDark: "#5f7c44", sky: "#cfe0e6", yellow: "#d8b440",
    black: "#26282a", frost: "#e6f2f7", smoke: "#6a6662", smokeDark: "#3a3634", stink: "#94a85a", bamboo: "#c9ab6e",
    shell: "#efe6d6", hen: "#e9e1d3", comb: "#b4402e", fur: "#8a6a4a", cap: "#9b6a45", capRed: "#a8432f", sail: "#efe9dc",
  },
  cozy: {
    steel: "#bcd2e6", steelDark: "#7c95b3", iron: "#4b4f6c", wood: "#e2a160", woodDark: "#a9683c", woodLight: "#f4c88d",
    stone: "#c2b6aa", stoneDark: "#968a80", soil: "#8c5b3b", soilWet: "#5f3a25", compost: "#5a3720", leaf: "#6cc44a",
    leafDark: "#3c9c3a", stem: "#8fd35a", water: "#5cc8f2", sea: "#38a8e0", flame: "#ff8a2a", flameHot: "#ffd43f",
    flameLow: "#4fa6ff", glass: "#dff5ff", cream: "#fff3dc", counter: "#f9d6b3", counterSide: "#e6a978", straw: "#f5d26e",
    red: "#ef4b3c", honey: "#ffb627", white: "#ffffff", milk: "#ffffff", dough: "#ffe2a8", crust: "#e0913f",
    coal: "#3d3340", ember: "#ff5a2c", grass: "#8ed65a", grassDark: "#5fb444", sky: "#bdeaff", yellow: "#ffd23f",
    black: "#33303f", frost: "#eaf8ff", smoke: "#8a8490", smokeDark: "#4a4250", stink: "#a6d24a", bamboo: "#f0c977",
    shell: "#fff1dc", hen: "#ffffff", comb: "#ff4a3d", fur: "#b98552", cap: "#d98a4c", capRed: "#ff5a4a", sail: "#ffffff",
  },
};
const TOKEN_DEFAULT = {
  real: { accent: "#1f3d2e", ink: "#16211b", card: "#ffffff", warm: "#c25a38", good: "#2f7a4f", low: "#b5452b", near: "#b27d2b", line: "#e4e2db" },
  cozy: { accent: "#d2553a", ink: "#3b2a24", card: "#fffdf8", warm: "#f2a93b", good: "#5fae4a", low: "#e86a5a", near: "#f2a93b", line: "#f0dcc6" },
};

let normCtx = null;
function normColor(v) {
  if (!v) return null;
  v = v.trim();
  if (!v) return null;
  if (/^#[0-9a-f]{6}$/i.test(v)) return v;
  try {
    normCtx ||= document.createElement("canvas").getContext("2d");
    normCtx.fillStyle = "#010203";
    normCtx.fillStyle = v;
    const out = normCtx.fillStyle;
    if (out === "#010203") return null;
    if (out.startsWith("#")) return out;
    const m = out.match(/[\d.]+/g);
    if (!m) return null;
    return "#" + m.slice(0, 3).map((x) => Math.round(+x).toString(16).padStart(2, "0")).join("");
  } catch { return null; }
}
export function readTokens(el, world) {
  const out = { ...TOKEN_DEFAULT[world] };
  try {
    const cs = getComputedStyle(el);
    for (const k of Object.keys(out)) {
      const c = normColor(cs.getPropertyValue("--rl-" + k));
      if (c) out[k] = c;
    }
  } catch {}
  return out;
}

// ---------- geometry cache (shared by every station and world; never disposed) ----------
const GEO = new Map();
const geo = (key, make) => { let g = GEO.get(key); if (!g) { g = make(); GEO.set(key, g); } return g; };
const r3 = (n) => Math.round(n * 1000) / 1000;

// ---------- emoji textures (shared) ----------
const EMOJI_FONT = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol",sans-serif';
const TEX = new Map();
let onTexture = () => {};
export const setTextureListener = (f) => { onTexture = f; };
function drawEmoji(entry) {
  const { canvas, e } = entry;
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, 128, 128);
  c.font = `96px ${EMOJI_FONT}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(e, 64, 70);
  // average colour of the glyph (used to tint liquids: a strawberry smoothie goes pink)
  try {
    const d = c.getImageData(0, 0, 128, 128).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 160) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    entry.avg = n ? "#" + [r, g, b].map((x) => Math.round(x / n).toString(16).padStart(2, "0")).join("") : null;
  } catch { entry.avg = null; }
  entry.tex.needsUpdate = true;
}
export function emojiEntry(e) {
  let t = TEX.get(e);
  if (t) return t;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.generateMipmaps = false;
  t = { e, canvas, tex, avg: null };
  TEX.set(e, t);
  drawEmoji(t);
  // the colour-emoji web font may arrive later: redraw once it has loaded
  try {
    if (document.fonts?.load) document.fonts.load(`64px "Noto Color Emoji"`, e).then(() => { drawEmoji(t); onTexture(); }).catch(() => {});
  } catch {}
  return t;
}
let stripeTex = null;
function grillStripes() {
  if (stripeTex) return stripeTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  x.strokeStyle = "rgba(40,22,12,0.85)";
  x.lineWidth = 5;
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 40, 0); x.stroke(); }
  stripeTex = new CanvasTexture(c);
  stripeTex.colorSpace = SRGBColorSpace;
  return stripeTex;
}
let blobTex = null;
function blob() {
  if (blobTex) return blobTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
  g.addColorStop(0, "rgba(0,0,0,0.38)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  blobTex = new CanvasTexture(c);
  return blobTex;
}

// ---------- the kit (one per world + token set) ----------
export function makeKit(world, tok) {
  const cozy = world === "cozy";
  const C = { ...BASE[cozy ? "cozy" : "real"], ...tok };
  const col = (c) => (c in C ? C[c] : c);
  const gradient = new DataTexture(new Uint8Array([110, 185, 255]), 3, 1, RedFormat);
  gradient.minFilter = gradient.magFilter = NearestFilter;
  gradient.needsUpdate = true;

  const mats = new Map();
  // m("steel"), m("#hex", { rough, metal, emissive, ei, opacity, basic, side })
  function m(c, o = {}) {
    const key = c + "|" + JSON.stringify(o);
    let mt = mats.get(key);
    if (mt) return mt;
    mt = matNew(c, o);
    mats.set(key, mt);
    return mt;
  }
  function matNew(c, o = {}) {
    const color = new Color(col(c));
    const common = { color, transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? undefined };
    if (o.opacity != null && o.opacity < 1) common.depthWrite = false;
    if (common.side === undefined) delete common.side;
    let mt;
    if (o.basic) mt = new MeshBasicMaterial(common);
    else if (cozy) mt = new MeshToonMaterial({ ...common, gradientMap: gradient });
    else mt = new MeshStandardMaterial({ ...common, roughness: o.rough ?? 0.78, metalness: o.metal ?? 0 });
    if (o.emissive && !o.basic) { mt.emissive = new Color(col(o.emissive)); mt.emissiveIntensity = o.ei ?? 1; }
    return mt;
  }
  // a material owned by one station (tinted per phase); engine disposes these on rebuild
  const k = { cozy, world, C, col, own: [] };
  k.mOwn = (c, o) => { const mt = matNew(c, o); k.own.push(mt); return mt; };
  k.m = m;

  // outline shell (cozy only)
  const olMats = new Map();
  function olMat(th) {
    let mt = olMats.get(th);
    if (mt) return mt;
    mt = new MeshBasicMaterial({ color: new Color(C.ink), side: BackSide });
    mt.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n transformed += normal * ${th.toFixed(3)};`);
    };
    mt.customProgramCacheKey = () => "ol" + th;
    olMats.set(th, mt);
    return mt;
  }
  k.ol = (mesh, th = 0.022) => {
    if (!cozy || !mesh.geometry) return mesh;
    const o = new Mesh(mesh.geometry, olMat(th));
    o.raycast = () => {};
    mesh.add(o);
    return mesh;
  };

  // ---------- primitives: (dims..., material, [x,y,z], [rx,ry,rz]) ----------
  const place = (mesh, p, r) => {
    if (p) mesh.position.set(p[0] || 0, p[1] || 0, p[2] || 0);
    if (r) mesh.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0);
    return mesh;
  };
  const asMat = (mt) => (typeof mt === "string" ? m(mt) : mt);
  k.g = (...kids) => { const g = new Group(); kids.forEach((c) => c && g.add(c)); return g; };
  k.at = (obj, p, r, s) => { place(obj, p, r); if (s != null) (typeof s === "number" ? obj.scale.setScalar(s) : obj.scale.set(...s)); return obj; };
  k.box = (w, h, d, rad, mt, p, r) => {
    const rr = Math.min(rad, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    const g = rr > 0.004 ? geo(`rb${r3(w)},${r3(h)},${r3(d)},${r3(rr)}`, () => new RoundedBoxGeometry(w, h, d, 2, rr))
      : geo(`b${r3(w)},${r3(h)},${r3(d)}`, () => new BoxGeometry(w, h, d));
    return place(new Mesh(g, asMat(mt)), p, r);
  };
  k.cyl = (rt, rb, h, mt, p, r, seg = 16, open = false) =>
    place(new Mesh(geo(`c${r3(rt)},${r3(rb)},${r3(h)},${seg},${open}`, () => new CylinderGeometry(rt, rb, h, seg, 1, open)), asMat(mt)), p, r);
  k.sph = (rad, mt, p, s, seg = 12) => {
    const me = place(new Mesh(geo(`s${r3(rad)},${seg}`, () => new SphereGeometry(rad, seg, Math.max(6, seg * 0.66 | 0))), asMat(mt)), p);
    if (s) me.scale.set(...s);
    return me;
  };
  k.ico = (rad, mt, p, detail = 0) => place(new Mesh(geo(`i${r3(rad)},${detail}`, () => new IcosahedronGeometry(rad, detail)), asMat(mt)), p);
  k.oct = (rad, mt, p) => place(new Mesh(geo(`o${r3(rad)}`, () => new OctahedronGeometry(rad, 0)), asMat(mt)), p);
  k.tor = (R, rr, mt, p, r, arc = Math.PI * 2, seg = 20) =>
    place(new Mesh(geo(`t${r3(R)},${r3(rr)},${r3(arc)},${seg}`, () => new TorusGeometry(R, rr, 6, seg, arc)), asMat(mt)), p, r);
  k.cone = (rad, h, mt, p, r, seg = 10) => place(new Mesh(geo(`k${r3(rad)},${r3(h)},${seg}`, () => new ConeGeometry(rad, h, seg)), asMat(mt)), p, r);
  k.cap = (rad, len, mt, p, r) => place(new Mesh(geo(`p${r3(rad)},${r3(len)}`, () => new CapsuleGeometry(rad, len, 3, 10)), asMat(mt)), p, r);
  k.disc = (rad, mt, p, seg = 24) => place(new Mesh(geo(`d${r3(rad)},${seg}`, () => new CircleGeometry(rad, seg)), asMat(mt)), p, [-Math.PI / 2, 0, 0]);
  k.plane = (w, h, mt, p, r) => place(new Mesh(geo(`pl${r3(w)},${r3(h)}`, () => new PlaneGeometry(w, h)), asMat(mt)), p, r);
  // a vessel from a side profile [[radius, y], ...] (open top, both sides drawn)
  k.lathe = (key, prof, mt, p, seg = 22) => {
    const g = geo("l" + key + seg, () => new LatheGeometry(prof.map(([x, y]) => new Vector2(x, y)), seg));
    const me = new Mesh(g, asMat(mt));
    // lathe interiors need both faces; use a double-sided twin of the material
    if (k.own.includes(me.material)) me.material.side = DoubleSide;
    else if (me.material.side !== DoubleSide) me.material = dsMat(me.material);
    return place(me, p);
  };
  const dsCache = new Map();
  function dsMat(mt) {
    let d = dsCache.get(mt);
    if (!d) { d = mt.clone(); d.side = DoubleSide; d.userData.ds = true; dsCache.set(mt, d); }
    return d;
  }

  // ---------- emoji billboards ----------
  k.emoji = (e, scale = 0.5, p) => {
    const t = emojiEntry(e);
    const mt = new SpriteMaterial({ map: t.tex, transparent: true, depthWrite: false });
    k.own.push(mt);
    const s = new Sprite(mt);
    s.scale.set(scale, scale, 1);
    s.renderOrder = 5;
    return place(s, p);
  };
  k.emojiPlane = (e, scale, p, r) => {
    const t = emojiEntry(e);
    const mt = new MeshBasicMaterial({ map: t.tex, transparent: true, alphaTest: 0.15, side: DoubleSide });
    k.own.push(mt);
    const me = place(new Mesh(geo("pl1,1", () => new PlaneGeometry(1, 1)), mt), p, r ?? [-1.0, 0, 0]);
    me.scale.setScalar(scale);
    return me;
  };
  k.stripes = (scale, p, r) => {
    const mt = new MeshBasicMaterial({ map: grillStripes(), transparent: true, opacity: 0, depthWrite: false, side: DoubleSide });
    k.own.push(mt);
    const me = place(new Mesh(geo("pl1,1", () => new PlaneGeometry(1, 1)), mt), p, r ?? [-1.0, 0, 0]);
    me.scale.setScalar(scale);
    return me;
  };
  k.avg = (e) => emojiEntry(e).avg;
  // soft contact shadow (no shadow maps)
  k.blob = (rad = 1.1) => {
    const me = new Mesh(geo("pl1,1", () => new PlaneGeometry(1, 1)), blobMat);
    me.rotation.x = -Math.PI / 2;
    me.position.y = -0.27;
    me.scale.set(rad * 2.2, rad * 1.8, 1);
    me.renderOrder = -1;
    return me;
  };
  const blobMat = new MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false });

  // contents laid out in a ring at height y (radius r); returns { group, sprites, tint(hex) }
  k.contents = (list, { y = 0.5, r = 0.18, scale = 0.42, max = 4, flat = false, tilt } = {}) => {
    const group = new Group();
    const items = (list || []).slice(0, max);
    const sprites = items.map((e, i) => {
      const a = (i / Math.max(1, items.length)) * Math.PI * 2 + 0.6;
      const rr = items.length === 1 ? 0 : r;
      const pos = [Math.cos(a) * rr, y + (flat ? 0 : (i % 2) * 0.05), Math.sin(a) * rr * 0.7];
      const s = flat ? k.emojiPlane(e, scale, pos, tilt) : k.emoji(e, scale, pos);
      s.userData.base = pos.slice();
      group.add(s);
      return s;
    });
    const tmp = new Color();
    const tint = (hex) => sprites.forEach((s) => s.material.color.copy(tmp.set(hex)));
    return { group, sprites, tint };
  };

  // ---------- particles ----------
  const o3 = new Object3D();
  k.particles = (geom, mt, n = 16) => {
    const mesh = new InstancedMesh(geom, asMat(mt), n);
    mesh.frustumCulled = false;
    const P = Array.from({ length: n }, () => ({ alive: false, age: 0, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0.1, grow: 0, g: 0, spin: 0 }));
    let acc = 0;
    const write = () => {
      P.forEach((p, i) => {
        const q = p.alive ? p.age / p.life : 1;
        const sc = p.alive ? p.s * (1 + p.grow * q) * Math.min(1, q * 6) * (q > 0.75 ? (1 - q) / 0.25 : 1) : 0;
        o3.position.set(p.x, p.y, p.z);
        o3.rotation.set(0, p.spin * p.age, p.spin * p.age * 0.7);
        o3.scale.setScalar(Math.max(sc, 1e-5));
        o3.updateMatrix();
        mesh.setMatrixAt(i, o3.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    write();
    return {
      mesh,
      // rate = particles per second; spawn(p) sets x,y,z,vx,vy,vz,life,s,grow,g
      update(dt, rate, spawn) {
        if (!dt) return;
        acc = Math.min(acc + rate * dt, 2);
        for (const p of P) {
          if (p.alive) {
            p.age += dt;
            if (p.age >= p.life) { p.alive = false; continue; }
            p.vy += p.g * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          } else if (acc >= 1 && spawn) {
            acc -= 1;
            Object.assign(p, { alive: true, age: 0, life: 1, vx: 0, vy: 0, vz: 0, s: 0.1, grow: 0, g: 0, spin: 0 });
            spawn(p);
          }
        }
        write();
      },
      clear() { P.forEach((p) => { p.alive = false; }); write(); },
      busy: () => P.some((p) => p.alive),
    };
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  k.rnd = rnd;

  // steam/smoke puff emitter at a point; kind: steam | smoke | stink | mist
  k.puffs = (kind, n = 14) => {
    const colr = { steam: "white", smoke: "smoke", soot: "smokeDark", stink: "stink", mist: "frost" }[kind] || "white";
    const op = kind === "steam" || kind === "mist" ? 0.82 : 0.9;
    const pm = k.particles(geo("puff", () => new IcosahedronGeometry(1, 1)), m(colr, { opacity: op, rough: 1 }), n);
    return pm;
  };
  k.steamAt = (pm, dt, rate, [x, y, z], spread = 0.12, up = 0.6, size = 0.07) =>
    pm.update(dt, rate, (p) => {
      p.x = x + rnd(-spread, spread); p.y = y; p.z = z + rnd(-spread, spread);
      p.vx = rnd(-0.08, 0.08); p.vy = up * rnd(0.7, 1.2); p.vz = rnd(-0.08, 0.08);
      p.life = rnd(0.9, 1.5); p.s = size * rnd(0.8, 1.3); p.grow = 1.6;
    });

  // the shared state effects: burnt smoke, spoiled stink + flies, done sparkle
  k.fx = (anchor = [0, 1, 0]) => {
    const group = new Group();
    const smoke = k.puffs("soot", 16), stink = k.puffs("stink", 10);
    group.add(smoke.mesh, stink.mesh);
    const flies = [0, 1, 2].map(() => { const f = k.sph(0.035, "black", null, null, 6); group.add(f); return f; });
    const sparks = [0, 1, 2].map((i) => {
      const s = k.oct(0.07, m("yellow", { basic: true }), [anchor[0] + [-0.55, 0.6, 0.15][i], anchor[1] + [0.2, 0.05, 0.55][i], anchor[2] + 0.3]);
      s.scale.set(0.7, 1.4, 0.7);
      group.add(s);
      return s;
    });
    return {
      group,
      update(S) {
        const burnt = S.phase === "burnt", spoiled = S.phase === "spoiled", done = S.phase === "done";
        smoke.mesh.visible = burnt && !S.reduced;
        stink.mesh.visible = spoiled && !S.reduced;
        if (burnt) k.steamAt(smoke, S.dt, 8, [anchor[0], anchor[1] - 0.25, anchor[2]], 0.18, 0.36, 0.08); else smoke.clear();
        if (spoiled) {
          stink.update(S.dt, 3, (p) => {
            p.x = anchor[0] + rnd(-0.25, 0.25); p.y = anchor[1]; p.z = anchor[2] + rnd(-0.2, 0.2);
            p.vx = rnd(-0.1, 0.1); p.vy = rnd(0.25, 0.4); p.life = 1.6; p.s = 0.06; p.grow = 1.2;
          });
        } else stink.clear();
        flies.forEach((f, i) => {
          f.visible = spoiled;
          const a = S.t * (2.2 + i * 0.7) + i * 2.1;
          f.position.set(anchor[0] + Math.cos(a) * 0.42, anchor[1] + 0.25 + Math.sin(a * 2) * 0.12, anchor[2] + Math.sin(a) * 0.3);
        });
        sparks.forEach((s, i) => {
          s.visible = done;
          s.rotation.y = S.t * 2 + i;
          const sc = S.reduced ? 1 : 0.75 + 0.35 * Math.sin(S.t * 4 + i * 2);
          s.scale.set(0.7 * sc, 1.4 * sc, 0.7 * sc);
        });
      },
      busy: (S) => S.phase === "burnt" || S.phase === "spoiled" || smoke.busy() || stink.busy(),
    };
  };

  // ---------- small conveniences ----------
  k.tmpColor = new Color();
  k.lerpHex = (a, b, t) => "#" + new Color(col(a)).lerp(new Color(col(b)), Math.max(0, Math.min(1, t))).getHexString();
  return k;
}

export const PHASE_INLAY = { idle: "card", working: "warm", done: "good", burnt: "coal", spoiled: "stink" };
