// Kitchen stations. Each builder: (kit, props) => { root, update(S), anim(S), cam? }.
// S = { phase, heat, progress, contents, t, dt, reduced, ap(cur, goal, k) } (see engine.js).
// Units: the counter top is y = 0; a station fits in about 2.1 x 2 x 1.7.
import { PHASE_INLAY } from "./parts.js";

const PI = Math.PI;
export const HL = { low: 0.6, med: 0.95, high: 1.3 };
const clamp01 = (x) => Math.max(0, Math.min(1, x || 0));
const working = (S) => S.phase === "working";
const BREAD = /🍞|🥖|🥐|🫓|🥯|🍕|🥧|🎂|🧁|🥨|dough/;
const WATERISH = /💧|🚰|🥛|🧊/;

// ---------- shared pieces ----------
export function counter(k, { w = 2.1, d = 1.7, top = "counter", side = "counterSide" } = {}) {
  const lip = k.mOwn(side);
  const group = k.g(
    k.ol(k.box(w, 0.26, d, 0.07, side, [0, -0.13, 0])),
    k.box(w - 0.08, 0.03, d - 0.08, 0.012, top, [0, 0, 0]),
    k.box(w * 0.86, 0.08, 0.04, 0.02, lip, [0, -0.14, d / 2 + 0.01]),
  );
  return { group, phase: (S) => lip.color.set(k.col(S.phase === "idle" ? side : PHASE_INLAY[S.phase] || side)) };
}

// a box open at the front (oven cavity, fridge): back, sides, top, bottom; y0 = bottom of the box
function shell(k, W, H, D, mt, y0 = 0, t = 0.12, inner) {
  const g = k.g(
    k.ol(k.box(W, H, t, 0.04, mt, [0, y0 + H / 2, -D / 2 + t / 2])),
    k.ol(k.box(t, H, D, 0.04, mt, [-W / 2 + t / 2, y0 + H / 2, 0])),
    k.ol(k.box(t, H, D, 0.04, mt, [W / 2 - t / 2, y0 + H / 2, 0])),
    k.ol(k.box(W, t, D, 0.04, mt, [0, y0 + H - t / 2, 0])),
    k.ol(k.box(W, t, D, 0.04, mt, [0, y0 + t / 2, 0])),
  );
  if (inner) g.add(k.plane(W - 2 * t, H - 2 * t, inner, [0, y0 + H / 2, -D / 2 + t + 0.005]));
  return g;
}

// what the food looks like as it cooks: plain → golden (by progress) → charred / mouldy
export function doneness(k, S, browns = true) {
  if (S.phase === "burnt") return "#3d2b22";
  if (S.phase === "spoiled") return "#a8bd70";
  if (!browns) return "#ffffff";
  return k.lerpHex("#ffffff", "#d39a5c", clamp01(S.progress) * 0.9);
}

function hob(k) {
  const group = k.g(
    k.ol(k.box(1.5, 0.14, 1.3, 0.05, "iron", [0, 0.07, 0])),
    k.tor(0.42, 0.035, "steelDark", [0, 0.145, 0], [PI / 2, 0, 0]),
    k.cyl(0.075, 0.075, 0.07, "steel", [-0.5, 0.07, 0.67], [PI / 2, 0, 0], 10),
    k.cyl(0.075, 0.075, 0.07, "steel", [0.5, 0.07, 0.67], [PI / 2, 0, 0], 10),
  );
  const fm = { low: k.m("flameLow", { basic: true }), med: k.m("flame", { basic: true }), high: k.m("flame", { basic: true }) };
  const core = k.m("flameHot", { basic: true });
  const flames = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    const c = k.cone(0.07, 0.26, fm.med, [0, 0.13, 0], null, 6);
    const c2 = k.cone(0.035, 0.15, core, [0, 0.075, 0.0], null, 5);
    const f = k.g(c, c2);
    f.position.set(Math.cos(a) * 0.42, 0.15, Math.sin(a) * 0.42);
    f.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    f.userData = { c, c2 };
    flames.push(f);
    group.add(f);
  }
  return {
    group,
    on: (S) => !!S.heat && S.phase !== "done" && S.phase !== "spoiled",
    update(S) {
      const on = this.on(S);
      const h = HL[S.heat] || 0.9;
      flames.forEach((f, i) => {
        f.visible = on;
        if (!on) return;
        f.userData.c.material = fm[S.heat] || fm.med;
        f.userData.c2.visible = S.heat !== "low";
        const fl = S.reduced ? 1 : 1 + 0.22 * Math.sin(S.t * 19 + i * 2.3) + 0.1 * Math.sin(S.t * 31 + i);
        f.scale.set(0.8 + h * 0.3, h * fl, 0.8 + h * 0.3);
      });
    },
  };
}

// contents bobbing on a liquid surface
function bob(cont, S, amp = 0.03, speed = 3) {
  cont.sprites.forEach((s, i) => {
    const b = s.userData.base;
    s.position.y = b[1] + (S.reduced ? 0 : Math.sin(S.t * speed + i * 1.7) * amp);
  });
}

function liquidColor(k, contents, S, water = "water") {
  const solid = (contents || []).filter((e) => !WATERISH.test(e));
  const avg = solid.length ? k.avg(solid[0]) : null;
  let c = avg ? k.lerpHex(water, avg, 0.25 + 0.5 * clamp01(S.progress)) : k.col(water);
  if (S.phase === "burnt") c = k.lerpHex(c, "#2a1d16", 0.75);
  if (S.phase === "spoiled") c = k.lerpHex(c, "#8ea24e", 0.6);
  return c;
}

// ---------- pot ----------
function pot(k, P) {
  const ct = counter(k), hb = hob(k), fx = k.fx([0, 1.0, 0]);
  const liquid = k.mOwn("water");
  const body = k.ol(k.lathe("pot", [[0, 0], [0.42, 0], [0.5, 0.06], [0.56, 0.5], [0.6, 0.55], [0.58, 0.57]], "accent"));
  const potG = k.g(body, k.disc(0.545, liquid, [0, 0.42, 0]),
    k.ol(k.box(0.24, 0.08, 0.18, 0.035, "iron", [0.68, 0.47, 0])), k.ol(k.box(0.24, 0.08, 0.18, 0.035, "iron", [-0.68, 0.47, 0])));
  potG.position.y = 0.2;
  const lid = k.g(k.ol(k.lathe("lid", [[0, 0.13], [0.25, 0.11], [0.52, 0.04], [0.62, 0]], "accent")), k.ol(k.sph(0.075, "iron", [0, 0.16, 0])));
  potG.add(lid);
  const cont = k.contents(P.contents, { y: 0.5, r: 0.24, scale: 0.42 });
  potG.add(cont.group);
  const bubbles = k.particles(k.sph(0.05, "white").geometry, k.m("white", { opacity: 0.9 }), 14);
  const steam = k.puffs("steam", 14);
  potG.add(bubbles.mesh);
  const root = k.g(ct.group, hb.group, potG, steam.mesh, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); hb.update(S); fx.update(S);
      liquid.color.set(liquidColor(k, P.contents, S));
      cont.tint(doneness(k, S, false));
      const boil = (working(S) || S.phase === "burnt") && hb.on(S);
      const h = HL[S.heat] || 0.9;
      bob(cont, S, boil ? 0.035 : 0.01, boil ? 5 : 2);
      // lid: ajar and rattling while boiling, set aside otherwise so the food shows
      lid.visible = boil;
      const r = S.reduced ? 0 : Math.sin(S.t * 28) * 0.05 * h;
      lid.position.set(0, 0.6 + (S.reduced ? 0 : Math.abs(Math.sin(S.t * 22)) * 0.03 * h), -0.22);
      lid.rotation.set(-0.55, 0, r);
      bubbles.mesh.visible = boil && !S.reduced;
      bubbles.update(boil ? S.dt : 0, 14 * h, (p) => {
        const a = Math.random() * PI * 2, rr = Math.random() * 0.45;
        p.x = Math.cos(a) * rr; p.y = 0.43; p.z = Math.sin(a) * rr;
        p.vy = 0.12; p.life = k.rnd(0.3, 0.6); p.s = k.rnd(0.5, 1.1);
      });
      steam.mesh.visible = !S.reduced && (boil || S.phase === "done");
      k.steamAt(steam, steam.mesh.visible ? S.dt : 0, boil ? 6 * h : 2, [0, 0.95, 0.12], 0.2, 0.55, 0.08);
    },
    anim: (S) => hb.on(S) || fx.busy(S) || S.phase === "done",
  };
}

// ---------- frying pan ----------
function pan(k, P) {
  const ct = counter(k), hb = hob(k), fx = k.fx([0, 0.7, 0]);
  const oil = k.mOwn("#e7c35a", { opacity: 0.85 });
  const panG = k.g(
    k.ol(k.lathe("pan", [[0, 0], [0.5, 0], [0.6, 0.1], [0.64, 0.15]], "iron")),
    k.disc(0.5, oil, [0, 0.025, 0]),
    k.ol(k.box(0.8, 0.07, 0.13, 0.035, "woodDark", [1.0, 0.13, 0], [0, 0, 0.18])),
  );
  panG.position.set(-0.1, 0.22, 0);
  panG.rotation.y = -0.45;
  const cont = k.contents(P.contents, { y: 0.17, r: 0.22, scale: 0.44 });
  panG.add(cont.group);
  const sizzle = k.particles(k.oct(0.03, "yellow").geometry, k.m("flameHot", { basic: true }), 18);
  panG.add(sizzle.mesh);
  const root = k.g(ct.group, hb.group, panG, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); hb.update(S); fx.update(S);
      cont.tint(doneness(k, S));
      const on = working(S) && hb.on(S);
      // a flip every 3 s: the pan kicks up, the food rises and turns over
      const cyc = (S.t % 3) / 3;
      const f = on && !S.reduced && cyc > 0.75 ? Math.sin(((cyc - 0.75) / 0.25) * PI) : 0;
      panG.rotation.z = -f * 0.18;
      panG.position.y = 0.22 + f * 0.06;
      cont.sprites.forEach((s, i) => {
        const b = s.userData.base;
        s.position.y = b[1] + f * (0.55 + i * 0.05);
        s.material.rotation = f * PI * (i % 2 ? -1 : 1);
      });
      sizzle.mesh.visible = on && !S.reduced;
      sizzle.update(on ? S.dt : 0, 26 * (HL[S.heat] || 1), (p) => {
        const a = Math.random() * PI * 2, rr = Math.random() * 0.48;
        p.x = Math.cos(a) * rr; p.y = 0.06; p.z = Math.sin(a) * rr;
        p.vx = k.rnd(-0.3, 0.3); p.vy = k.rnd(0.6, 1.1); p.vz = k.rnd(-0.3, 0.3); p.g = -4;
        p.life = k.rnd(0.25, 0.45); p.s = k.rnd(0.6, 1.2);
      });
    },
    anim: (S) => hb.on(S) || fx.busy(S),
  };
}

// ---------- oven ----------
function oven(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.75, 0.2]);
  const glow = k.mOwn("#2a1a14", { basic: true });
  const loafM = k.mOwn("dough");
  const W = 1.6, H = 1.5, D = 1.25;
  const body = k.g(shell(k, W, 1.1, D, "accent", 0, 0.14), k.ol(k.box(W, H - 1.08, D, 0.12, "accent", [0, 1.08 + (H - 1.08) / 2, 0])));
  const panel = k.box(W - 0.1, 0.28, 0.06, 0.03, "iron", [0, H - 0.2, D / 2 + 0.01]);
  const knobs = [-0.45, -0.15, 0.15, 0.45].map((x) => k.cyl(0.07, 0.07, 0.06, "steel", [x, H - 0.2, D / 2 + 0.06], [PI / 2, 0, 0], 10));
  const cavity = k.g(k.plane(W - 0.3, D - 0.3, "coal", [0, 0.15, 0], [-PI / 2, 0, 0]));
  const back = k.plane(W - 0.3, 0.8, glow, [0, 0.55, -D / 2 + 0.15]);
  const rack = k.box(W - 0.36, 0.03, D - 0.3, 0.01, "steelDark", [0, 0.3, 0.05]);
  const isBread = !P.contents?.length || P.contents.some((e) => BREAD.test(e));
  const loaf = k.g(k.sph(0.36, loafM, [0, 0, 0], [1, 0.62, 0.66], 14));
  loaf.position.set(0, 0.32, 0.1);
  loaf.visible = isBread;
  const cont = k.contents(isBread ? [] : P.contents, { y: 0.48, r: 0.24, scale: 0.4 });
  cont.group.position.z = 0.1;
  // door hinged along the bottom front edge
  const door = k.g(
    // a frame around a see-through window, so the glow and the loaf show while it bakes
    k.ol(k.box(W - 0.16, 0.24, 0.09, 0.04, "card", [0, 0.12, 0])), k.ol(k.box(W - 0.16, 0.22, 0.09, 0.04, "card", [0, 0.89, 0])),
    k.ol(k.box(0.24, 1.0, 0.09, 0.04, "card", [-(W - 0.16) / 2 + 0.12, 0.5, 0])), k.ol(k.box(0.24, 1.0, 0.09, 0.04, "card", [(W - 0.16) / 2 - 0.12, 0.5, 0])),
    k.box(W - 0.6, 0.56, 0.03, 0.01, k.m("#3a2a20", { opacity: 0.28, rough: 0.2 }), [0, 0.51, 0]),
    k.ol(k.box(W - 0.5, 0.07, 0.07, 0.03, "steel", [0, 0.9, 0.1])),
  );
  door.position.set(0, 0.1, D / 2 + 0.02);
  const root = k.g(ct.group, body, panel, ...knobs, cavity, back, rack, loaf, cont.group, door, fx.group);
  let open = P.phase === "done" ? 1.25 : 0;
  return {
    root,
    cam: { ty: 0.8, d: 5.7 },
    update(S) {
      ct.phase(S); fx.update(S);
      const hot = !!S.heat && (working(S) || S.phase === "burnt");
      const h = HL[S.heat] || 0.9;
      const fl = S.reduced ? 1 : 0.9 + 0.1 * Math.sin(S.t * 9);
      glow.color.set(hot ? k.lerpHex("#3a2016", "ember", Math.min(1, h * 0.75) * fl) : "#2a1a14");
      const p = clamp01(S.progress);
      loaf.scale.set(1, 0.55 + 0.75 * p, 1);
      loafM.color.set(S.phase === "burnt" ? "#2e2018" : S.phase === "spoiled" ? "#b9c27a" : k.lerpHex("dough", "crust", p));
      cont.tint(doneness(k, S));
      open = S.ap(open, S.phase === "done" || S.phase === "idle" ? 1.25 : 0, 4);
      door.rotation.x = open;
    },
    anim: (S) => (!!S.heat && working(S)) || fx.busy(S),
  };
}

// ---------- air fryer ----------
function airfryer(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.55, 0]);
  const body = k.ol(k.box(1.05, 1.3, 1.0, 0.3, "black", [0, 0.65, -0.05]));
  const top = k.box(0.6, 0.06, 0.5, 0.03, "iron", [0, 1.3, -0.05]);
  const screen = k.mOwn("good", { basic: true });
  const disp = k.box(0.32, 0.14, 0.04, 0.02, screen, [0, 1.08, 0.46]);
  const drawer = k.g(
    k.ol(k.box(0.92, 0.55, 0.32, 0.12, "iron", [0, 0, 0])),
    k.ol(k.box(0.3, 0.1, 0.22, 0.05, "steelDark", [0, 0.05, 0.25])),
    k.box(0.8, 0.06, 0.6, 0.02, "steelDark", [0, 0.24, -0.28]),
  );
  drawer.position.set(0, 0.36, 0.38);
  const cont = k.contents(P.contents, { y: 0.4, r: 0.18, scale: 0.36 });
  cont.group.position.z = -0.32;
  drawer.add(cont.group);
  const swirlM = k.m("warm", { basic: true, opacity: 0.85 });
  const swirl = k.g(...[0, 1, 2].map((i) => k.tor(0.3 + i * 0.07, 0.022, swirlM, [0, 1.42 + i * 0.1, -0.05], [PI / 2, 0, i * 2.1], 1.9, 16)));
  const root = k.g(ct.group, body, top, disp, drawer, swirl, fx.group);
  let out = P.phase === "working" ? 0 : 0.42;
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      out = S.ap(out, on || S.phase === "burnt" ? 0 : 0.42, 4);
      drawer.position.z = 0.38 + out;
      cont.group.visible = out > 0.15 || S.reduced;
      cont.tint(doneness(k, S));
      screen.color.set(k.col(on ? "warm" : S.phase === "done" ? "good" : S.phase === "burnt" ? "low" : "steelDark"));
      swirl.visible = on;
      swirl.children.forEach((c, i) => { c.rotation.z = (S.reduced ? 0 : S.t * (4 + i)) + i * 2.1; });
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- popcorn machine ----------
function popcorn(k, P) {
  const ct = counter(k), fx = k.fx([-0.25, 1.9, 0]);
  const red = "red";
  const cab = k.g(
    k.ol(k.box(1.3, 0.32, 0.95, 0.06, red, [0, 0.16, 0])),
    k.box(1.22, 0.85, 0.88, 0.02, k.m("glass", { opacity: 0.22, rough: 0.1 }), [0, 0.75, 0]),
    ...[[-0.6, -0.42], [0.6, -0.42], [-0.6, 0.42], [0.6, 0.42]].map(([x, z]) => k.box(0.07, 0.86, 0.07, 0.02, "yellow", [x, 0.75, z])),
    k.ol(k.box(1.36, 0.22, 1.0, 0.08, red, [0, 1.28, 0])),
    k.box(1.0, 0.14, 0.04, 0.02, "yellow", [0, 1.28, 0.5]),
    k.cyl(0.24, 0.17, 0.22, "steel", [0, 1.0, 0], null, 14),
    k.cyl(0.02, 0.02, 0.18, "steelDark", [0, 1.16, 0], null, 6),
  );
  cab.position.x = -0.25;
  const kernelM = k.m("cream");
  const kgeo = k.ico(0.07, "cream").geometry;
  // the heap inside the cabinet grows with progress
  const heap = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 0.1 + (i % 5) * 0.08;
    const m = k.ico(0.075, kernelM, [Math.cos(a) * r - 0.25, 0.37 + Math.floor(i / 5) * 0.06, Math.sin(a) * r * 0.8]);
    heap.push(m);
  }
  // a striped bowl in front
  const bowl = k.g(k.ol(k.lathe("pbowl", [[0, 0], [0.18, 0], [0.3, 0.2], [0.32, 0.26]], "white")),
    k.tor(0.31, 0.025, red, [0, 0.2, 0], [PI / 2, 0, 0]), k.tor(0.25, 0.02, red, [0, 0.08, 0], [PI / 2, 0, 0]));
  bowl.position.set(0.72, 0, 0.45);
  const bowlHeap = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.2, r = (i % 3) * 0.09;
    const m = k.ico(0.07, kernelM, [0.72 + Math.cos(a) * r, 0.2 + Math.floor(i / 3) * 0.06, 0.45 + Math.sin(a) * r]);
    bowlHeap.push(m);
  }
  const kern = k.particles(kgeo, kernelM, 16);
  kern.mesh.position.x = -0.25;
  const root = k.g(ct.group, cab, ...heap, bowl, ...bowlHeap, kern.mesh, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const p = S.phase === "idle" ? 0 : S.phase === "done" ? 1 : clamp01(S.progress);
      heap.forEach((m, i) => { m.visible = i < Math.round(p * heap.length); });
      bowlHeap.forEach((m, i) => { m.visible = i < Math.round(p * bowlHeap.length); });
      const tint = S.phase === "burnt" ? "#4a3a30" : S.phase === "spoiled" ? "#c7cf9a" : "cream";
      kernelM.color.set(k.col(tint));
      const on = working(S);
      kern.mesh.visible = on && !S.reduced;
      kern.update(on ? S.dt : 0, 12, (p2) => {
        p2.x = k.rnd(-0.1, 0.1); p2.y = 1.05; p2.z = k.rnd(-0.1, 0.1);
        p2.vx = k.rnd(-0.9, 0.9); p2.vy = k.rnd(0.4, 1.0); p2.vz = k.rnd(-0.5, 0.5); p2.g = -5;
        p2.life = 0.55; p2.s = 1; p2.spin = 8;
      });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- blender ----------
function blender(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.75, 0]);
  const base = k.g(k.ol(k.box(0.78, 0.42, 0.78, 0.14, "accent", [0, 0.21, 0])),
    k.cyl(0.06, 0.06, 0.05, "steel", [-0.16, 0.2, 0.4], [PI / 2, 0, 0], 10), k.cyl(0.06, 0.06, 0.05, "steel", [0.16, 0.2, 0.4], [PI / 2, 0, 0], 10));
  const liq = k.mOwn("water");
  const jug = k.g(
    k.lathe("jug", [[0, 0], [0.27, 0], [0.29, 0.04], [0.37, 0.92], [0.4, 0.96]], k.m("glass", { opacity: 0.3, rough: 0.1 })),
    k.ol(k.cyl(0.41, 0.41, 0.09, "black", [0, 1.0, 0], null, 18)),
    k.ol(k.box(0.09, 0.6, 0.12, 0.04, "black", [0.44, 0.55, 0])),
  );
  const fill = k.cyl(0.33, 0.27, 0.62, liq, [0, 0.33, 0], null, 18);
  const vortex = k.cone(0.3, 0.32, liq, [0, 0.52, 0], [PI, 0, 0], 18);
  jug.add(fill, vortex);
  jug.position.y = 0.42;
  const cont = k.contents(P.contents, { y: 0.45, r: 0.16, scale: 0.34 });
  jug.add(cont.group);
  const root = k.g(ct.group, base, jug, fx.group);
  return {
    root,
    cam: { ty: 0.8 },
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      const p = S.phase === "done" ? 1 : on ? clamp01(S.progress) : 0;
      // whole fruit at the start, a smooth drink at the end
      liq.color.set(liquidColor(k, P.contents, { ...S, progress: 0.5 + p * 0.5 }, "white"));
      fill.visible = p > 0.05;
      fill.scale.y = 0.3 + 0.7 * p;
      fill.position.y = 0.33 * fill.scale.y;
      vortex.visible = on && !S.reduced;
      vortex.position.y = 0.62 * fill.scale.y - 0.1;
      cont.tint(doneness(k, S, false));
      cont.sprites.forEach((s, i) => {
        const b = s.userData.base;
        const a = (on && !S.reduced ? S.t * 9 : 0) + i * (PI * 2 / cont.sprites.length);
        const r = on ? 0.17 : Math.hypot(b[0], b[2]);
        s.position.set(Math.cos(a) * r, b[1] + (on ? 0.12 * Math.sin(S.t * 5 + i) : 0), Math.sin(a) * r * 0.8);
        const sc = 0.34 * (1 - 0.55 * p);
        s.scale.set(sc, sc, 1);
        s.visible = p < 0.97;
      });
      jug.position.x = on && !S.reduced ? Math.sin(S.t * 47) * 0.018 : 0;
      jug.rotation.z = on && !S.reduced ? Math.sin(S.t * 39) * 0.015 : 0;
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- toaster ----------
function toaster(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.0, 0]);
  const toast = k.mOwn("#ead39f");
  const glow = k.mOwn("ember", { basic: true });
  const body = k.ol(k.box(1.15, 0.72, 0.7, 0.24, "accent", [0, 0.36, 0]));
  const slots = [-0.15, 0.15].map((z) => k.box(0.78, 0.02, 0.12, 0.01, glow, [0, 0.725, z]));
  const lever = k.ol(k.box(0.08, 0.1, 0.16, 0.03, "iron", [0.62, 0.45, 0]));
  const dial = k.cyl(0.07, 0.07, 0.04, "steel", [0.3, 0.3, 0.36], [PI / 2, 0, 0], 10);
  const slices = [-0.15, 0.15].map((z) => k.ol(k.box(0.66, 0.56, 0.08, 0.08, toast, [0, 0.55, z])));
  const sg = k.g(...slices);
  const root = k.g(ct.group, body, ...slots, lever, dial, sg, fx.group);
  let up = 0.2, v = 0;
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const p = clamp01(S.progress);
      toast.color.set(S.phase === "burnt" ? "#2c211c" : S.phase === "spoiled" ? "#b6c27e" : k.lerpHex("#ead39f", "#b5743a", S.phase === "done" ? 1 : p));
      glow.color.set(k.col(working(S) ? "ember" : "coal"));
      const goal = working(S) ? -0.12 : S.phase === "done" || S.phase === "burnt" ? 0.32 : 0.12;
      if (S.reduced) up = goal;
      else { v += (goal - up) * 90 * S.dt; v *= Math.exp(-6 * S.dt); up += v * S.dt; }   // spring: the pop overshoots
      sg.position.y = up;
      lever.position.y = working(S) ? 0.22 : 0.48;
      if (Math.abs(goal - up) > 0.003 || Math.abs(v) > 0.01) S.moving = true;
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- steamer ----------
function steamer(k, P) {
  const ct = counter(k), hb = hob(k), fx = k.fx([0, 1.4, 0]);
  const g = k.g(k.ol(k.lathe("spot", [[0, 0], [0.42, 0], [0.5, 0.05], [0.52, 0.28]], "steel")));
  g.position.y = 0.2;
  const baskets = [0, 1].map((i) => k.g(
    k.ol(k.cyl(0.56, 0.54, 0.26, "bamboo", [0, 0.13, 0], null, 20)),
    k.tor(0.56, 0.025, "woodDark", [0, 0.22, 0], [PI / 2, 0, 0], PI * 2, 22),
    k.tor(0.55, 0.025, "woodDark", [0, 0.05, 0], [PI / 2, 0, 0], PI * 2, 22),
  ));
  baskets.forEach((b, i) => { b.position.y = 0.46 + i * 0.27; });
  const top = 0.46 + 2 * 0.27;
  const lid = k.g(k.ol(k.cone(0.6, 0.26, "bamboo", [0, 0.13, 0], null, 20)), k.ol(k.sph(0.07, "woodDark", [0, 0.27, 0])));
  const cont = k.contents(P.contents, { y: top + 0.08, r: 0.22, scale: 0.42 });
  const steam = k.puffs("steam", 16);
  const root = k.g(ct.group, hb.group, g, ...baskets, lid, cont.group, steam.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); hb.update(S); fx.update(S);
      const on = working(S) && hb.on(S);
      lid.position.set(0, top + (on ? 0.05 + (S.reduced ? 0 : Math.abs(Math.sin(S.t * 6)) * 0.03) : 0.02), -0.35);
      lid.rotation.x = -0.45;
      cont.tint(doneness(k, S, false));
      bob(cont, S, on ? 0.015 : 0, 4);
      steam.mesh.visible = on && !S.reduced;
      if (on) {
        k.steamAt(steam, S.dt, 8, [0, top + 0.15, 0.05], 0.35, 0.55, 0.08);
      } else steam.clear();
    },
    anim: (S) => hb.on(S) || fx.busy(S),
  };
}

// ---------- grill ----------
function grill(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.3, 0]);
  const legs = [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].map(([x, z]) => k.cyl(0.05, 0.05, 0.4, "iron", [x, 0.2, z], null, 8));
  const box = k.ol(k.box(1.65, 0.42, 1.0, 0.1, "iron", [0, 0.6, 0]));
  const lidBack = k.ol(k.box(1.65, 0.12, 0.85, 0.06, "black", [0, 1.15, -0.62], [-1.25, 0, 0]));
  const coalM = k.mOwn("coal", { emissive: "ember", ei: 0 });
  const coals = [];
  for (let i = 0; i < 14; i++) coals.push(k.ico(0.1, coalM, [-0.65 + (i % 7) * 0.22, 0.8, -0.2 + Math.floor(i / 7) * 0.38]));
  const emberM = k.mOwn("ember", { basic: true });
  coals.forEach((c, i) => { if (i % 3 === 0) c.material = emberM; });
  const bars = [];
  for (let i = 0; i < 8; i++) bars.push(k.box(1.55, 0.035, 0.04, 0.01, "steel", [0, 0.86, -0.4 + i * 0.115]));
  const items = (P.contents || []).slice(0, 3);
  const food = items.map((e, i) => k.emojiPlane(e, 0.5, [(i - (items.length - 1) / 2) * 0.48, 0.92, 0.02], [-1.1, 0, 0]));
  const marks = food.map((f) => k.stripes(0.36, [f.position.x, 0.935, 0.03], [-1.1, 0, 0]));
  const smoke = k.puffs("smoke", 14);
  const root = k.g(ct.group, ...legs, box, lidBack, ...coals, ...bars, ...food, ...marks, smoke.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.7 },
    update(S) {
      ct.phase(S); fx.update(S);
      const hot = !!S.heat && (working(S) || S.phase === "burnt");
      const h = HL[S.heat] || 0.9;
      const fl = S.reduced ? 1 : 0.8 + 0.2 * Math.sin(S.t * 7);
      coalM.emissiveIntensity = hot ? 0.45 * h * fl : 0;
      emberM.color.set(hot ? k.lerpHex("coal", "ember", Math.min(1, h * fl)) : k.col("coal"));
      const tint = doneness(k, S);
      food.forEach((f) => f.material.color.set(tint));
      const p = S.phase === "done" || S.phase === "burnt" ? 1 : clamp01(S.progress);
      marks.forEach((m) => { m.material.opacity = Math.max(0, Math.min(1, (p - 0.25) * 2)); });
      smoke.mesh.visible = hot && !S.reduced;
      if (hot) k.steamAt(smoke, S.dt, 4 * h, [k.rnd(-0.4, 0.4), 1.0, 0], 0.3, 0.5, 0.07); else smoke.clear();
    },
    anim: (S) => (!!S.heat && working(S)) || fx.busy(S),
  };
}

// ---------- pressure cooker ----------
function pressure(k, P) {
  const ct = counter(k), hb = hob(k), fx = k.fx([0, 1.3, 0]);
  const g = k.g(
    k.ol(k.lathe("pc", [[0, 0], [0.42, 0], [0.5, 0.05], [0.54, 0.55], [0.56, 0.58]], "steel")),
    k.ol(k.lathe("pcl", [[0, 0.16], [0.3, 0.14], [0.5, 0.06], [0.58, 0]], "steel"), 0.018),
    k.ol(k.box(1.45, 0.08, 0.15, 0.04, "black", [0.15, 0.6, 0])),
    k.ol(k.box(0.36, 0.1, 0.18, 0.04, "black", [-0.66, 0.42, 0])),
    k.cyl(0.07, 0.07, 0.04, "red", [0.25, 0.75, 0.15], null, 10),
  );
  g.children[1].position.y = 0.58;
  g.position.y = 0.2;
  const weight = k.g(k.cyl(0.035, 0.035, 0.12, "steelDark", [0, 0.06, 0], null, 8), k.ol(k.cyl(0.09, 0.09, 0.09, "black", [0, 0.15, 0], null, 12)));
  weight.position.set(0, 0.92, 0);
  const puff = k.puffs("steam", 18);
  const peek = k.contents(P.contents, { y: 1.42, r: 0.15, scale: 0.36 });   // what is inside, as a little thought bubble
  const root = k.g(ct.group, hb.group, g, weight, puff.mesh, peek.group, fx.group);
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); hb.update(S); fx.update(S);
      const on = working(S) && hb.on(S);
      // the whistle: every 2.4 s the weight lifts and a jet of steam shoots up
      const cyc = (S.t % 2.4) / 2.4;
      const whistle = on && !S.reduced && cyc > 0.7;
      weight.position.y = 0.92 + (whistle ? Math.sin(((cyc - 0.7) / 0.3) * PI) * 0.07 : 0);
      weight.rotation.y = on && !S.reduced ? S.t * 6 : 0;
      puff.mesh.visible = on && !S.reduced;
      puff.update(on ? S.dt : 0, whistle ? 40 : 0, (p) => {
        p.x = k.rnd(-0.03, 0.03); p.y = 1.1; p.z = k.rnd(-0.03, 0.03);
        p.vx = k.rnd(-0.15, 0.15); p.vy = k.rnd(1.6, 2.2); p.vz = k.rnd(-0.15, 0.15);
        p.life = k.rnd(0.5, 0.8); p.s = 0.07; p.grow = 2.2;
      });
      peek.tint(doneness(k, S, false));
      peek.group.visible = S.phase !== "working";
    },
    anim: (S) => hb.on(S) || fx.busy(S) || puff.busy(),
  };
}

// ---------- kettle ----------
function kettle(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.4, 0]);
  const light = k.mOwn("steelDark", { basic: true });
  const base = k.g(k.ol(k.cyl(0.5, 0.52, 0.09, "black", [0, 0.045, 0], null, 20)), k.box(0.1, 0.05, 0.03, 0.01, light, [0, 0.05, 0.51]));
  const body = k.g(
    k.ol(k.lathe("ket", [[0, 0], [0.44, 0], [0.48, 0.1], [0.46, 0.6], [0.32, 0.84], [0.12, 0.88]], "accent")),
    k.ol(k.sph(0.08, "black", [0, 0.92, 0])),
    k.ol(k.cyl(0.05, 0.1, 0.5, "accent", [-0.55, 0.55, 0], [0, 0, 0.95], 10)),
    k.ol(k.tor(0.26, 0.05, "black", [0.42, 0.5, 0], [0, 0, -0.35], PI * 1.15, 14)),
  );
  body.children[3].rotation.set(0, 0, -PI / 2 + 0.25);
  body.position.y = 0.09;
  const steam = k.puffs("steam", 16);
  const root = k.g(ct.group, base, body, steam.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.65 },
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      light.color.set(k.col(on ? "low" : S.phase === "done" ? "good" : "steelDark"));
      body.position.x = on && !S.reduced ? Math.sin(S.t * 37) * 0.008 : 0;
      const v = !S.reduced && (on || S.phase === "done");
      steam.mesh.visible = v;
      const p = clamp01(S.progress);
      if (v) k.steamAt(steam, S.dt, on ? 3 + 9 * p : 6, [-0.82, 0.92, 0], 0.04, 0.7, 0.06); else steam.clear();
    },
    anim: (S) => working(S) || S.phase === "done" || fx.busy(S),
  };
}

// ---------- fridge ----------
function fridge(k, P) {
  const ct = counter(k), fx = k.fx([0, 2.1, 0.3]);
  const W = 1.2, H = 1.95, D = 0.95;
  const body = k.g(shell(k, W, 1.38, D, "card", 0, 0.1, k.m("frost", { emissive: "frost", ei: 0.5 })),
    k.ol(k.box(W, H - 1.36, D, 0.12, "card", [0, 1.36 + (H - 1.36) / 2, 0])));
  const inner = k.box(W - 0.22, 0.02, D - 0.2, 0.005, k.m("frost", { emissive: "frost", ei: 0.4 }), [0, 0.11, 0]);
  const shelves = [0.45, 0.85].map((y) => k.box(W - 0.2, 0.03, D - 0.2, 0.01, k.m("glass", { opacity: 0.6 }), [0, y, 0.08]));
  const bowl = k.g(k.ol(k.lathe("mbowl", [[0, 0], [0.14, 0], [0.26, 0.12], [0.28, 0.16]], "accent"), 0.015),
    k.disc(0.25, k.m("#9a5a2e"), [0, 0.12, 0]));
  bowl.position.set(-0.12, 0.47, 0.18);
  const cont = k.contents(P.contents, { y: 0.66, r: 0.14, scale: 0.32 });
  cont.group.position.set(-0.12, 0, 0.18);
  const drawer = k.box(W - 0.24, 0.2, D - 0.2, 0.04, k.m("glass", { opacity: 0.55 }), [0, 0.2, 0.1]);
  const fdoor = k.ol(k.box(W, 0.58, 0.12, 0.08, "card", [0, H - 0.3, D / 2 + 0.05]));
  const fh = k.box(0.3, 0.06, 0.06, 0.02, "steelDark", [-0.25, H - 0.48, D / 2 + 0.13]);
  // main door hinged on the right edge, opening toward the viewer
  // main door hinged on the left edge, swinging out to the left so the inside faces the camera
  const door = k.g(k.ol(k.box(W, 1.3, 0.12, 0.08, "card", [W / 2, 0, 0])), k.box(0.06, 0.5, 0.06, 0.02, "steelDark", [W - 0.12, 0.2, 0.08]),
    k.box(W - 0.25, 0.05, 0.12, 0.02, "frost", [W / 2, -0.25, -0.1]), k.box(W - 0.25, 0.05, 0.12, 0.02, "frost", [W / 2, 0.15, -0.1]));
  door.position.set(-W / 2, 0.68, D / 2 + 0.05);
  const mist = k.puffs("mist", 14);
  const dropM = k.m("water", { opacity: 0.9 });
  const drops = k.particles(k.sph(0.03, "water").geometry, dropM, 6);
  const sparkM = k.m("white", { basic: true });
  const sparks = [0, 1, 2, 3].map((i) => k.oct(0.035, sparkM, [-0.4 + i * 0.27, 1.1 - (i % 2) * 0.5, 0.4]));
  const root = k.g(ct.group, body, inner, ...shelves, bowl, cont.group, drawer, fdoor, fh, door, mist.mesh, drops.mesh, ...sparks, fx.group);
  let open = 0;
  return {
    root,
    cam: { ty: 0.95, d: 6.4 },
    update(S) {
      ct.phase(S); fx.update(S);
      open = S.ap(open, 1.9, 2.5);
      door.rotation.y = -open;
      cont.tint(S.phase === "spoiled" ? "#a8bd70" : "#ffffff");
      const on = working(S) && !S.reduced;
      mist.mesh.visible = on;
      // cold air spills out of the door and sinks
      mist.update(on ? S.dt : 0, 5, (p) => {
        p.x = k.rnd(-0.45, 0.45); p.y = k.rnd(0.4, 1.1); p.z = 0.5;
        p.vx = k.rnd(-0.05, 0.05); p.vy = -0.18; p.vz = k.rnd(0.15, 0.3); p.life = 1.6; p.s = 0.06; p.grow = 1.5;
      });
      // thawing: a slow drip from the bowl's shelf into the drawer
      drops.mesh.visible = on && (P.contents || []).length > 0;
      drops.update(on ? S.dt : 0, 1.4, (p) => {
        p.x = -0.12 + k.rnd(-0.18, 0.18); p.y = 0.44; p.z = 0.3; p.g = -3; p.life = 0.42; p.s = 1;
      });
      sparks.forEach((s, i) => { const tw = S.reduced ? 1 : Math.max(0, Math.sin(S.t * 3 + i * 1.9)); s.scale.setScalar(on ? tw : 0.6); s.rotation.y = S.t; });
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- chest freezer ----------
function freezer(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.3, 0]);
  const body = k.ol(k.box(1.75, 0.82, 1.0, 0.1, "card", [0, 0.41, 0]));
  const ice = k.box(1.55, 0.08, 0.82, 0.03, k.m("frost", { emissive: "frost", ei: 0.3 }), [0, 0.8, 0]);
  const frostRim = [-0.6, -0.2, 0.25, 0.65].map((x, i) => k.oct(0.06, "frost", [x, 0.85, 0.42 - (i % 2) * 0.05]));
  const cont = k.contents(P.contents, { y: 0.98, r: 0.3, scale: 0.42 });
  const lid = k.g(k.ol(k.box(1.75, 0.12, 1.0, 0.06, "card", [0, 0, 0.5])), k.box(0.4, 0.06, 0.06, 0.02, "steelDark", [0, -0.02, 1.02]));
  lid.position.set(0, 0.86, -0.5);
  const dial = k.cyl(0.06, 0.06, 0.03, "flameLow", [0.65, 0.6, 0.51], [PI / 2, 0, 0], 10);
  const mist = k.puffs("mist", 14);
  const root = k.g(ct.group, body, ice, ...frostRim, cont.group, lid, dial, mist.mesh, fx.group);
  let open = 0;
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      open = S.ap(open, S.phase === "working" ? 1.15 : 1.3, 3);
      lid.rotation.x = -open;
      // frozen food frosts over as it goes
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      cont.tint(S.phase === "spoiled" ? "#a8bd70" : S.phase === "burnt" ? "#d7e4ea" : k.lerpHex("#ffffff", "#b9dcf2", p));
      const on = working(S) && !S.reduced;
      mist.mesh.visible = on;
      if (on) k.steamAt(mist, S.dt, 5, [0, 0.95, 0], 0.55, 0.22, 0.07); else mist.clear();
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- dehydrator (round stack) ----------
function dehydrator(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.35, 0]);
  const ringM = k.mOwn("warm", { basic: true });
  const trays = [0, 1, 2, 3].map((i) => k.ol(k.cyl(0.62, 0.62, 0.17, i % 2 ? "cream" : "white", [0, 0.15 + i * 0.19, 0], null, 22), 0.018));
  const rings = [0, 1, 2].map((i) => k.tor(0.6, 0.012, ringM, [0, 0.245 + i * 0.19, 0], [PI / 2, 0, 0], PI * 2, 22));
  const baseC = k.ol(k.cyl(0.66, 0.68, 0.12, "accent", [0, 0.06, 0], null, 22));
  const top = 0.15 + 4 * 0.19;
  const lid = k.g(k.ol(k.cyl(0.64, 0.64, 0.08, k.m("glass", { opacity: 0.5 }), [0, 0, 0], null, 22)), k.ol(k.cyl(0.12, 0.12, 0.08, "accent", [0, 0.07, 0], null, 12)));
  lid.position.set(0, top + 0.16, -0.32);
  lid.rotation.x = -0.4;
  const items = (P.contents || []).slice(0, 3);
  const slices = items.map((e, i) => k.emojiPlane(e, 0.42, [(i - (items.length - 1) / 2) * 0.36, top - 0.03, 0.12], [-1.15, 0, 0]));
  const shimmer = k.puffs("steam", 8);
  const root = k.g(ct.group, baseC, ...trays, ...rings, lid, ...slices, shimmer.mesh, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      ringM.color.set(k.col(on ? "warm" : "steel"));
      // drying shrinks and darkens the slices
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      slices.forEach((s) => { s.scale.setScalar(0.42 * (1 - 0.35 * p)); s.material.color.set(doneness(k, { ...S, progress: p * 0.7 })); });
      lid.children[1].rotation.y = on && !S.reduced ? S.t * 5 : 0;
      shimmer.mesh.visible = on && !S.reduced;
      if (on) k.steamAt(shimmer, S.dt, 2.5, [0, top + 0.1, 0.1], 0.35, 0.35, 0.05); else shimmer.clear();
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- sun tray ----------
function suntray(k, P) {
  const ct = counter(k, { top: "grass", side: "grassDark" }), fx = k.fx([0, 1.0, 0]);
  const legs = [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].map(([x, z]) => k.box(0.07, 0.42, 0.07, 0.02, "woodDark", [x, 0.21, z]));
  const frame = k.g(
    k.ol(k.box(1.6, 0.08, 0.1, 0.03, "wood", [0, 0.45, -0.45])), k.ol(k.box(1.6, 0.08, 0.1, 0.03, "wood", [0, 0.45, 0.45])),
    k.ol(k.box(0.1, 0.08, 1.0, 0.03, "wood", [-0.75, 0.45, 0])), k.ol(k.box(0.1, 0.08, 1.0, 0.03, "wood", [0.75, 0.45, 0])),
    k.box(1.45, 0.02, 0.85, 0.005, "straw", [0, 0.43, 0]),
  );
  const items = (P.contents || []).slice(0, 4);
  const slices = items.map((e, i) => k.emojiPlane(e, 0.42, [(i - (items.length - 1) / 2) * 0.36, 0.5, 0.05], [-1.2, 0, 0]));
  const sun = k.g(k.sph(0.2, k.m("yellow", { basic: true }), [0, 0, 0], null, 14),
    ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * PI * 2; return k.cone(0.05, 0.16, k.m("yellow", { basic: true }), [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0], [0, 0, a - PI / 2], 4); }));
  sun.position.set(-0.6, 1.55, -0.3);
  const shimmer = k.puffs("steam", 8);
  const root = k.g(ct.group, ...legs, frame, ...slices, sun, shimmer.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); fx.update(S);
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      slices.forEach((s) => { s.scale.setScalar(0.42 * (1 - 0.35 * p)); s.material.color.set(doneness(k, { ...S, progress: p * 0.7 })); });
      const on = working(S) && !S.reduced;
      sun.rotation.z = on ? S.t * 0.8 : 0.2;
      shimmer.mesh.visible = on;
      if (on) k.steamAt(shimmer, S.dt, 2, [0, 0.55, 0], 0.6, 0.3, 0.05); else shimmer.clear();
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- smoker ----------
function smoker(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.4, 0]);
  const legs = [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].map(([x, z]) => k.cyl(0.04, 0.04, 0.4, "iron", [x, 0.2, z], null, 8));
  const barrel = k.ol(k.cyl(0.42, 0.42, 1.25, "black", [0, 0.78, 0], [0, 0, PI / 2], 18));
  const bands = [-0.4, 0.4].map((x) => k.tor(0.425, 0.02, "iron", [x, 0.78, 0], [0, PI / 2, 0], PI * 2, 20));
  const fireGlow = k.mOwn("coal", { basic: true });
  const firebox = k.g(k.ol(k.box(0.42, 0.42, 0.5, 0.06, "iron", [0, 0, 0])), k.box(0.24, 0.12, 0.02, 0.01, fireGlow, [0, -0.05, 0.26]));
  firebox.position.set(-0.8, 0.55, 0);
  const chimney = k.ol(k.cyl(0.08, 0.08, 0.6, "iron", [0.5, 1.4, -0.1], null, 10));
  const win = k.tor(0.2, 0.03, "steel", [0.05, 0.8, 0.42], null, PI * 2, 16);
  const cont = k.contents(P.contents, { y: 0.8, r: 0.1, scale: 0.36 });
  cont.group.position.set(0.05, 0, 0.45);
  const smoke = k.puffs("smoke", 16);
  const root = k.g(ct.group, ...legs, barrel, ...bands, firebox, chimney, win, cont.group, smoke.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.8 },
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      fireGlow.color.set(on ? k.lerpHex("coal", "ember", S.reduced ? 0.9 : 0.75 + 0.25 * Math.sin(S.t * 8)) : k.col("coal"));
      cont.tint(S.phase === "burnt" ? "#3d2b22" : S.phase === "spoiled" ? "#a8bd70" : k.lerpHex("#ffffff", "#c98a5a", clamp01(S.progress)));
      smoke.mesh.visible = on && !S.reduced;
      if (on) k.steamAt(smoke, S.dt, 5, [0.5, 1.72, -0.1], 0.04, 0.55, 0.07); else smoke.clear();
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- mortar & pestle ----------
function mortar(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.1, 0]);
  const bowl = k.ol(k.lathe("mort", [[0, 0], [0.32, 0], [0.45, 0.1], [0.52, 0.32], [0.5, 0.44], [0.42, 0.46], [0.38, 0.3], [0.2, 0.18], [0, 0.17]], "stone"));
  const powderM = k.mOwn("cream");
  const powder = k.disc(0.3, powderM, [0, 0.2, 0]);
  const pestle = k.ol(k.cap(0.08, 0.62, "stoneDark", [0, 0.5, 0]));
  const pg = k.g(pestle);
  pg.position.y = 0.2;
  const cont = k.contents(P.contents, { y: 0.4, r: 0.15, scale: 0.34 });
  const dust = k.particles(k.oct(0.025, "cream").geometry, powderM, 10);
  const root = k.g(ct.group, bowl, powder, pg, cont.group, dust.mesh, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      const avg = (P.contents || []).length ? k.avg(P.contents[0]) : null;
      powderM.color.set(avg ? k.lerpHex("cream", avg, 0.7) : k.col("cream"));
      powder.scale.setScalar(0.4 + 0.6 * p);
      powder.position.y = 0.19 + 0.07 * p;
      const a = on && !S.reduced ? S.t * 5 : 0.6;
      pestle.position.set(Math.cos(a) * 0.17, 0.4, Math.sin(a) * 0.12);
      pestle.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
      cont.tint(doneness(k, S, false));
      cont.sprites.forEach((s) => { const sc = 0.34 * (1 - 0.7 * p); s.scale.set(sc, sc, 1); s.visible = p < 0.95; });
      dust.mesh.visible = on && !S.reduced;
      dust.update(on ? S.dt : 0, 10, (q) => {
        q.x = Math.cos(a) * 0.2; q.y = 0.3; q.z = Math.sin(a) * 0.15; q.vx = k.rnd(-0.3, 0.3); q.vy = k.rnd(0.4, 0.8); q.vz = k.rnd(-0.3, 0.3); q.g = -3; q.life = 0.5;
      });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- hand grinder ----------
function grinder(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.4, 0]);
  const box = k.ol(k.box(0.75, 0.7, 0.75, 0.08, "wood", [0, 0.35, 0]));
  const drawer = k.g(k.box(0.55, 0.2, 0.04, 0.02, "woodDark", [0, 0.18, 0.39]), k.sph(0.04, "steel", [0, 0.18, 0.43]));
  const hopper = k.ol(k.lathe("hop", [[0.12, 0], [0.3, 0.2], [0.33, 0.28]], "steel"));
  hopper.position.y = 0.7;
  const crank = k.g(k.cyl(0.03, 0.03, 0.3, "iron", [0, 0.15, 0], null, 6), k.ol(k.box(0.5, 0.05, 0.06, 0.02, "iron", [0.22, 0.3, 0])),
    k.ol(k.cyl(0.05, 0.05, 0.16, "woodDark", [0.45, 0.38, 0], null, 8)));
  crank.position.y = 0.8;
  const cont = k.contents(P.contents, { y: 0.98, r: 0.1, scale: 0.34 });
  const pileM = k.mOwn("woodDark");
  const pile = k.cone(0.22, 0.16, pileM, [0.7, 0.08, 0.45], null, 12);
  const root = k.g(ct.group, box, drawer, hopper, crank, cont.group, pile, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      crank.rotation.y = on && !S.reduced ? S.t * 4 : 0.7;
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      const avg = (P.contents || []).length ? k.avg(P.contents[0]) : null;
      pileM.color.set(avg ? k.lerpHex("woodDark", avg, 0.6) : k.col("woodDark"));
      pile.visible = p > 0.05;
      pile.scale.setScalar(0.3 + 0.7 * p);
      cont.tint(doneness(k, S, false));
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- quern / stone mill ----------
function mill(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.2, 0]);
  const frame = k.ol(k.box(1.4, 0.2, 1.2, 0.06, "woodDark", [-0.1, 0.1, -0.05]));
  const lower = k.ol(k.cyl(0.6, 0.62, 0.22, "stone", [-0.1, 0.31, -0.05], null, 18));
  const upper = k.g(k.ol(k.cyl(0.56, 0.58, 0.22, "stoneDark", [0, 0, 0], null, 18)),
    k.cyl(0.13, 0.13, 0.23, "coal", [0, 0.005, 0], null, 12),
    k.ol(k.cyl(0.045, 0.045, 0.45, "wood", [0.42, 0.3, 0], null, 8)));
  upper.position.set(-0.1, 0.53, -0.05);
  const spout = k.box(0.22, 0.06, 0.3, 0.02, "stone", [0.25, 0.24, 0.55], [0.3, 0, 0]);
  const flourM = k.m("milk");
  const flour = k.cone(0.32, 0.26, flourM, [0.52, 0.13, 0.55], null, 14);
  const cont = k.contents(P.contents, { y: 0.78, r: 0.1, scale: 0.36 });
  cont.group.position.set(-0.1, 0, -0.05);
  const dust = k.puffs("steam", 10);
  const root = k.g(ct.group, frame, lower, upper, spout, flour, cont.group, dust.mesh, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      upper.rotation.y = on && !S.reduced ? S.t * 2.2 : 0.5;
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      flour.visible = p > 0.04;
      flour.scale.setScalar(0.35 + 0.65 * p);
      flour.position.y = 0.13 * flour.scale.y;
      cont.tint(doneness(k, S, false));
      cont.sprites.forEach((s) => { const sc = 0.36 * (1 - 0.5 * p); s.scale.set(sc, sc, 1); });
      dust.mesh.visible = on && !S.reduced;
      if (on) k.steamAt(dust, S.dt, 4, [0.5, 0.3, 0.55], 0.15, 0.25, 0.04); else dust.clear();
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- butter churn ----------
function churn(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.6, 0]);
  const barrel = k.ol(k.lathe("churn", [[0, 0], [0.36, 0], [0.43, 0.4], [0.37, 1.0], [0.33, 1.02]], "wood"));
  const bands = [0.12, 0.5, 0.88].map((y, i) => k.tor([0.39, 0.43, 0.38][i], 0.025, "woodDark", [0, y, 0], [PI / 2, 0, 0], PI * 2, 20));
  const lid = k.ol(k.cyl(0.35, 0.35, 0.07, "woodDark", [0, 1.04, 0], null, 18));
  const dasher = k.g(k.cyl(0.035, 0.035, 0.9, "woodLight", [0, 0.45, 0], null, 8), k.ol(k.sph(0.07, "woodDark", [0, 0.92, 0])));
  dasher.position.y = 0.75;
  const butterM = k.mOwn("yellow");
  const plate = k.g(k.ol(k.cyl(0.3, 0.26, 0.05, "white", [0, 0.025, 0], null, 18)), k.ol(k.box(0.34, 0.18, 0.24, 0.06, butterM, [0, 0.14, 0])));
  plate.position.set(0.72, 0, 0.42);
  const cont = k.contents(P.contents, { y: 1.45, r: 0.1, scale: 0.34 });
  cont.group.position.x = -0.55;
  const splash = k.particles(k.sph(0.035, "milk").geometry, k.m("milk"), 10);
  const root = k.g(ct.group, barrel, ...bands, lid, dasher, plate, cont.group, splash.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      const yy = on && !S.reduced ? Math.sin(S.t * 6) : 0.4;
      dasher.position.y = 0.75 + yy * 0.18;
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      plate.visible = p > 0.5 || S.phase === "done";
      plate.children[1].scale.setScalar(0.4 + 0.6 * p);
      butterM.color.set(S.phase === "spoiled" ? "#c3c780" : S.phase === "burnt" ? "#8a6a3a" : k.col("yellow"));
      cont.group.visible = S.phase !== "done";
      cont.tint(doneness(k, S, false));
      splash.mesh.visible = on && !S.reduced;
      splash.update(on ? S.dt : 0, yy < -0.9 ? 30 : 0, (q) => {
        q.x = k.rnd(-0.08, 0.08); q.y = 1.08; q.z = k.rnd(-0.08, 0.08); q.vx = k.rnd(-0.6, 0.6); q.vy = k.rnd(0.6, 1.0); q.vz = k.rnd(-0.6, 0.6); q.g = -5; q.life = 0.4;
      });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- lever citrus press ----------
function juicer(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.5, 0]);
  const base = k.ol(k.box(1.1, 0.12, 0.8, 0.05, "steel", [0, 0.06, 0]));
  const post = k.ol(k.cyl(0.06, 0.06, 1.2, "steelDark", [0, 0.72, -0.32], null, 10));
  const cup = k.g(k.ol(k.lathe("jcup", [[0, 0], [0.24, 0], [0.32, 0.12]], "steel")), k.cone(0.13, 0.16, "white", [0, 0.1, 0], null, 10));
  cup.position.set(0, 0.6, 0.05);
  const stand = k.box(0.08, 0.5, 0.08, 0.02, "steelDark", [0, 0.35, -0.2]);
  const arm = k.g(k.ol(k.box(0.12, 0.07, 0.95, 0.03, "black", [0, 0, 0.45])), k.ol(k.lathe("jpress", [[0, 0], [0.3, 0], [0.3, 0.06]], "steel")));
  arm.children[1].position.set(0, -0.09, 0.37);
  arm.children[1].rotation.x = PI;
  arm.position.set(0, 1.3, -0.32);
  const juiceM = k.mOwn("#f2c94c", { opacity: 0.9 });
  const glass = k.g(k.lathe("jglass", [[0, 0], [0.16, 0], [0.2, 0.42]], k.m("glass", { opacity: 0.3, rough: 0.1 })));
  const fill = k.cyl(0.18, 0.15, 0.36, juiceM, [0, 0.18, 0], null, 14);
  glass.add(fill);
  glass.position.set(0.55, 0.12, 0.25);
  const stream = k.cyl(0.02, 0.02, 0.5, juiceM, [0.0, 0.35, 0.05], null, 6);
  const cont = k.contents(P.contents, { y: 0.88, r: 0.06, scale: 0.36 });
  cont.group.position.z = 0.05;
  const spout = k.box(0.08, 0.04, 0.3, 0.02, "steel", [0, 0.56, 0.18], [0.3, 0, 0]);
  const root = k.g(ct.group, base, post, stand, cup, spout, arm, glass, stream, cont.group, fx.group);
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      const press = on && !S.reduced ? (Math.sin(S.t * 3) + 1) / 2 : on ? 1 : 0;
      arm.rotation.x = 0.15 + press * 0.55;
      const avg = (P.contents || []).length ? k.avg(P.contents[0]) : null;
      let jc = avg ? k.lerpHex("#f2c94c", avg, 0.6) : "#f2c94c";
      if (S.phase === "spoiled") jc = k.lerpHex(jc, "#8ea24e", 0.6);
      juiceM.color.set(jc);
      const p = S.phase === "done" ? 1 : S.phase === "idle" ? 0 : clamp01(S.progress);
      fill.visible = p > 0.03;
      fill.scale.y = Math.max(0.02, p);
      fill.position.y = 0.18 * fill.scale.y + 0.01;
      stream.visible = on && press > 0.6;
      stream.position.set(0.3, 0.42, 0.22);
      stream.rotation.z = 0.9;
      cont.group.visible = S.phase !== "done";
      cont.tint(doneness(k, S, false));
      cont.sprites.forEach((s) => { const sc = 0.36 * (1 - 0.35 * press); s.scale.set(sc, sc * (1 - 0.3 * press), 1); });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- fermenting jar ----------
function jar(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.4, 0]);
  const glassM = k.m("glass", { opacity: 0.3, rough: 0.1 });
  const jarM = k.ol(k.lathe("jar", [[0, 0], [0.4, 0], [0.45, 0.06], [0.45, 0.85], [0.34, 0.97], [0.31, 1.06]], glassM), 0.018);
  const brineM = k.mOwn("water", { opacity: 0.75 });
  const brine = k.cyl(0.42, 0.42, 0.78, brineM, [0, 0.41, 0], null, 20);
  const lid = k.g(k.ol(k.cyl(0.34, 0.34, 0.1, "steel", [0, 1.1, 0], null, 18)), k.tor(0.34, 0.02, "steelDark", [0, 1.06, 0], [PI / 2, 0, 0], PI * 2, 18));
  const cont = k.contents(P.contents, { y: 0.45, r: 0.18, scale: 0.36 });
  const mould = [0, 1, 2, 3, 4].map((i) => k.ico(0.07 + (i % 2) * 0.03, "stink", [Math.cos(i * 1.3) * 0.22, 0.82, Math.sin(i * 1.3) * 0.2]));
  const bubbles = k.particles(k.sph(0.03, "white").geometry, k.m("white", { opacity: 0.85 }), 12);
  const root = k.g(ct.group, brine, cont.group, ...mould, bubbles.mesh, jarM, lid, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      brineM.color.set(liquidColor(k, P.contents, S));
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      cont.tint(S.phase === "spoiled" ? "#a8bd70" : k.lerpHex("#ffffff", "#e6e0a0", p * 0.6));
      bob(cont, S, 0.02, 1.5);
      mould.forEach((m) => { m.visible = S.phase === "spoiled"; });
      const on = working(S) && !S.reduced;
      bubbles.mesh.visible = on;
      bubbles.update(on ? S.dt : 0, 5, (q) => {
        q.x = k.rnd(-0.3, 0.3); q.y = 0.05; q.z = k.rnd(-0.3, 0.3); q.vy = k.rnd(0.35, 0.55); q.life = 1.4; q.s = k.rnd(0.6, 1.2);
      });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- proving bowl (the game's "warm spot") ----------
function proving(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.1, 0]);
  const bowl = k.ol(k.lathe("prov", [[0, 0], [0.32, 0], [0.58, 0.22], [0.7, 0.46], [0.72, 0.5]], "cream"));
  const band = k.tor(0.66, 0.03, "accent", [0, 0.38, 0], [PI / 2, 0, 0], PI * 2, 22);
  const doughM = k.mOwn("dough");
  const dough = k.sph(0.6, doughM, [0, 0.3, 0], null, 16);
  const towel = k.g(k.ol(k.box(0.7, 0.06, 0.45, 0.03, "white", [0, 0.03, 0])), k.box(0.72, 0.065, 0.06, 0.01, "accent", [0, 0.03, 0.1]), k.box(0.72, 0.065, 0.06, 0.01, "accent", [0, 0.03, -0.1]));
  towel.position.set(0.7, 0, 0.55);
  towel.rotation.y = 0.3;
  const waveM = k.m("warm", { basic: true, opacity: 0.8 });
  const waves = [-0.25, 0, 0.25].map((x) => k.tor(0.08, 0.018, waveM, [x, 1.0, 0], [0, 0, PI / 2], PI * 1.2, 10));
  const cont = k.contents(P.contents, { y: 1.15, r: 0.1, scale: 0.32 });
  const root = k.g(ct.group, bowl, band, dough, towel, ...waves, cont.group, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      const br = S.reduced ? 0 : Math.sin(S.t * 1.6) * 0.02;
      dough.scale.set(1, 0.32 + 0.5 * p + br, 1);
      dough.position.y = 0.3 + 0.12 * p;
      doughM.color.set(S.phase === "spoiled" ? "#c9cf96" : S.phase === "burnt" ? "#9b7650" : k.col("dough"));
      const on = working(S);
      waves.forEach((w, i) => {
        w.visible = on;
        const q = S.reduced ? 0.5 : ((S.t * 0.6 + i * 0.33) % 1);
        w.position.y = 0.9 + q * 0.5;
        w.scale.setScalar(1 - Math.abs(q - 0.5));
      });
      cont.group.visible = S.phase === "idle";
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- mixing bowl ----------
function bowl(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.1, 0]);
  const b = k.ol(k.lathe("mix", [[0, 0], [0.3, 0], [0.56, 0.2], [0.68, 0.45], [0.7, 0.5]], "steel"));
  const mixM = k.mOwn("cream");
  const mix = k.disc(0.6, mixM, [0, 0.36, 0]);
  const spoon = k.g(k.ol(k.cap(0.035, 0.9, "wood", [0, 0.45, 0])), k.ol(k.sph(0.09, "wood", [0, 0, 0], [1, 0.45, 1.3])));
  const cont = k.contents(P.contents, { y: 0.48, r: 0.26, scale: 0.4 });
  const root = k.g(ct.group, b, mix, spoon, cont.group, fx.group);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      const on = working(S);
      mixM.color.set(liquidColor(k, P.contents, { ...S, progress: S.phase === "done" ? 1 : S.progress }, "cream"));
      const a = on && !S.reduced ? S.t * 4 : 0.8;
      spoon.position.set(Math.cos(a) * 0.25, 0.38, Math.sin(a) * 0.2);
      spoon.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
      cont.tint(doneness(k, S, false));
      cont.sprites.forEach((s, i) => {
        const bb = s.userData.base;
        const aa = Math.atan2(bb[2], bb[0]) + (on && !S.reduced ? S.t * 1.5 : 0);
        const r = Math.hypot(bb[0], bb[2] / 0.7);
        s.position.set(Math.cos(aa) * r, bb[1], Math.sin(aa) * r * 0.7);
      });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// anything unknown: a counter with the contents on it
export function generic(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.0, 0]);
  const plate = k.ol(k.cyl(0.6, 0.5, 0.08, "white", [0, 0.04, 0], null, 20));
  const cont = k.contents(P.contents, { y: 0.35, r: 0.25, scale: 0.46 });
  return {
    root: k.g(ct.group, plate, cont.group, fx.group),
    update(S) { ct.phase(S); fx.update(S); cont.tint(doneness(k, S, false)); },
    anim: (S) => fx.busy(S),
  };
}

export const KITCHEN_BUILDERS = {
  pot, pan, oven, airfryer, popcorn, blender, toaster, steamer, grill, pressure, kettle, fridge, freezer, dehydrator,
  suntray, smoker, mortar, grinder, mill, churn, juicer, jar, proving, bowl,
};
