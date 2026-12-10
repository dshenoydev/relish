// Garden and farm pieces. Same builder contract as kitchen.js; `stage` 0..1 drives growth (tweened, so a jump in
// stage animates), `watered` darkens the soil (and rains for a moment when it turns on), `compost` adds a heap.
import { counter } from "./kitchen.js";

const PI = Math.PI;
const clamp01 = (x) => Math.max(0, Math.min(1, x || 0));
const working = (S) => S.phase === "working";
const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// crop families; colours are game art (what the produce looks like), not data
export const CROP = {
  tomato: { fam: "fruit", c: "#d8402e", e: "🍅" }, pepper: { fam: "fruit", c: "#d23b2a", e: "🫑" },
  beans: { fam: "fruit", c: "#5aa03a", e: "🫛", pod: true }, peas: { fam: "fruit", c: "#6cb23f", e: "🫛", pod: true },
  cucumber: { fam: "ground", c: "#3f7d34", e: "🥒", long: true }, watermelon: { fam: "ground", c: "#2f6b2f", e: "🍉", big: true },
  pumpkin: { fam: "ground", c: "#e98a2a", e: "🎃", big: true }, strawberries: { fam: "ground", c: "#e0353a", e: "🍓" },
  lettuce: { fam: "leafy", c: "#a5d36a", e: "🥬" }, spinach: { fam: "leafy", c: "#3f7d36", e: "🥬" },
  kale: { fam: "leafy", c: "#3b6a3f", e: "🥬" }, cabbage: { fam: "leafy", c: "#bfe09a", e: "🥬", head: true },
  broccoli: { fam: "leafy", c: "#3a6f37", e: "🥦", floret: true },
  carrot: { fam: "root", c: "#e8822c", e: "🥕" }, beet: { fam: "root", c: "#8e2043", e: "🫜" },
  potato: { fam: "root", c: "#c7a26a", e: "🥔" }, "sweet-potato": { fam: "root", c: "#b5553a", e: "🍠" },
  onion: { fam: "root", c: "#c98f4a", e: "🧅", spiky: true }, garlic: { fam: "root", c: "#efe6d6", e: "🧄", spiky: true },
  radish: { fam: "root", c: "#d8344f", e: "🌱" },
  corn: { fam: "grain", c: "#f2c73d", e: "🌽" }, wheat: { fam: "grain", c: "#d9b25a", e: "🌾", wheat: true },
  rice: { fam: "grain", c: "#d9c27a", e: "🌾", wheat: true },
};
const cropOf = (id) => CROP[String(id || "").replace(/^x:/, "")] || CROP.tomato;

// one plant: seed mound -> two-leaf sprout -> grown plant -> produce ripening
function plant(k, crop) {
  const info = cropOf(crop);
  const leaf = k.m("leaf"), leafDark = k.m("leafDark");
  const fruitM = k.mOwn(info.c);
  const mound = k.sph(0.09, "soilWet", [0, 0.0, 0], [1, 0.35, 1], 8);
  const sprout = k.g(k.cyl(0.012, 0.016, 0.16, "stem", [0, 0.08, 0], null, 5),
    k.sph(0.06, leaf, [-0.05, 0.16, 0], [1, 0.3, 0.6], 8), k.sph(0.06, leaf, [0.05, 0.16, 0], [1, 0.3, 0.6], 8));
  const adult = k.g();
  const fruit = [];
  if (info.fam === "fruit") {
    adult.add(k.cyl(0.015, 0.015, 0.75, "woodLight", [0.06, 0.37, -0.03], null, 5));
    adult.add(k.ol(k.ico(0.15, leaf, [0, 0.22, 0])), k.ol(k.ico(0.13, leafDark, [0.03, 0.42, 0.02])), k.ol(k.ico(0.1, leaf, [-0.02, 0.6, 0])));
    [[0.1, 0.25, 0.1], [-0.11, 0.36, 0.08], [0.08, 0.5, 0.1]].forEach((p) => {
      const f = info.pod ? k.cap(0.025, 0.1, fruitM, p, [0.2, 0, 0.3]) : k.ol(k.sph(0.07, fruitM, p, null, 10), 0.012);
      fruit.push(f); adult.add(f);
    });
  } else if (info.fam === "ground") {
    for (let i = 0; i < 4; i++) { const a = i * 1.6; adult.add(k.ol(k.sph(0.13, i % 2 ? leafDark : leaf, [Math.cos(a) * 0.14, 0.06, Math.sin(a) * 0.12], [1, 0.4, 0.8], 8), 0.012)); }
    const f = info.long ? k.ol(k.cap(0.06, 0.18, fruitM, [0.05, 0.07, 0.14], [0, 0.4, PI / 2])) : k.ol(k.sph(info.big ? 0.16 : 0.08, fruitM, [0.05, info.big ? 0.12 : 0.07, 0.14], info.big ? [1.15, 0.95, 1] : null, 12));
    fruit.push(f); adult.add(f);
  } else if (info.fam === "leafy") {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      const l = k.ol(k.sph(0.14, i % 2 ? leafDark : leaf, [Math.cos(a) * 0.12, 0.09, Math.sin(a) * 0.12], [1, 0.35, 0.6], 8), 0.012);
      l.rotation.set(0, -a, 0.55);
      adult.add(l);
    }
    const head = info.floret
      ? k.g(k.cyl(0.03, 0.04, 0.2, "stem", [0, 0.12, 0], null, 6), ...[0, 1, 2, 3, 4].map((i) => k.ico(0.06, fruitM, [Math.cos(i * 1.26) * 0.06, 0.25, Math.sin(i * 1.26) * 0.06])), k.ico(0.07, fruitM, [0, 0.29, 0]))
      : k.ol(k.sph(info.head ? 0.13 : 0.1, fruitM, [0, 0.13, 0], null, 12), 0.012);
    fruit.push(head); adult.add(head);
  } else if (info.fam === "root") {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2;
      const c = info.spiky ? k.cyl(0.012, 0.02, 0.38, leaf, [Math.cos(a) * 0.03, 0.2, Math.sin(a) * 0.03], [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2], 5)
        : k.ol(k.cone(0.07, 0.34, i % 2 ? leaf : leafDark, [Math.cos(a) * 0.06, 0.2, Math.sin(a) * 0.06], [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45], 5), 0.01);
      adult.add(c);
    }
    const r = k.ol(k.sph(0.09, fruitM, [0, 0.01, 0], [1, 0.8, 1], 10), 0.012);
    fruit.push(r); adult.add(r);
  } else {
    // grain: tall stalks with ears
    const n = info.wheat ? 3 : 1;
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * 0.09;
      adult.add(k.cyl(0.018, 0.022, 0.8, info.wheat ? "straw" : "stem", [x, 0.4, 0], null, 5));
      if (!info.wheat) [0.25, 0.45].forEach((y, i) => adult.add(k.box(0.36, 0.015, 0.06, 0.005, leaf, [x + (i ? -0.15 : 0.15), y, 0], [0, 0, i ? 0.5 : -0.5])));
      const ear = info.wheat ? k.cap(0.035, 0.14, fruitM, [x, 0.86, 0]) : k.ol(k.cap(0.06, 0.18, fruitM, [x + 0.07, 0.55, 0.03], [0, 0, -0.35]));
      fruit.push(ear); adult.add(ear);
    }
  }
  const group = k.g(mound, sprout, adult);
  return {
    group, info,
    set(st, sway = 0) {
      mound.visible = st < 0.35;
      sprout.visible = st >= 0.06 && st < 0.32;
      sprout.scale.setScalar(0.5 + 1.8 * clamp01(st / 0.3));
      adult.visible = st >= 0.3;
      adult.scale.setScalar(0.5 + 0.5 * ss(0.3, 0.85, st));
      adult.rotation.z = sway;
      const rip = ss(0.7, 1, st);
      fruit.forEach((f) => { f.visible = st >= 0.62 || info.fam === "leafy"; });
      fruitM.color.set(k.lerpHex(info.fam === "leafy" ? "leaf" : "stem", info.c, info.fam === "leafy" ? 0.4 + 0.6 * rip : rip));
    },
  };
}

// watering can + falling drops, shared by the bed and the greenhouse
function rain(k) {
  const can = k.g(k.ol(k.cyl(0.16, 0.18, 0.28, "accent", [0, 0, 0], null, 12)), k.ol(k.cyl(0.025, 0.04, 0.38, "accent", [0.25, 0.08, 0], [0, 0, -1.0], 8)),
    k.tor(0.12, 0.025, "accent", [-0.05, 0.16, 0], [0, 0, 0.3], PI, 10));
  const drops = k.particles(k.sph(0.035, "water", null, [0.7, 1.4, 0.7]).geometry, k.m("water"), 16);
  return { can, drops };
}

// ---------- soil bed ----------
function bed(k, P) {
  const ct = counter(k, { top: "grass", side: "grassDark" }), fx = k.fx([0, 1.1, 0]);
  const soilM = k.mOwn("soil");
  const frame = k.g(
    k.ol(k.box(1.8, 0.26, 0.12, 0.04, "wood", [0, 0.13, -0.6])), k.ol(k.box(1.8, 0.26, 0.12, 0.04, "wood", [0, 0.13, 0.6])),
    k.ol(k.box(0.12, 0.26, 1.3, 0.04, "wood", [-0.86, 0.13, 0])), k.ol(k.box(0.12, 0.26, 1.3, 0.04, "wood", [0.86, 0.13, 0])),
    k.box(1.62, 0.2, 1.12, 0.04, soilM, [0, 0.12, 0]),
  );
  const rows = [-0.27, 0.27].map((z) => k.box(1.5, 0.05, 0.16, 0.025, soilM, [0, 0.23, z]));
  const plants = [];
  for (const z of [-0.27, 0.27]) for (const x of [-0.52, 0, 0.52]) {
    const pl = plant(k, P.crop);
    pl.group.position.set(x, 0.25, z);
    pl.group.rotation.y = x * 2 + z;
    plants.push(pl);
  }
  const compost = k.g(k.ol(k.ico(0.2, "compost", [0, 0.1, 0], 0)), k.ico(0.12, "compost", [0.15, 0.08, 0.1]), k.ico(0.04, "shell", [0.05, 0.22, 0.08]),
    k.ico(0.04, "leaf", [-0.08, 0.19, 0.1]));
  compost.position.set(0.82, 0, 0.72);
  const flecks = [0, 1, 2, 3, 4, 5].map((i) => k.ico(0.04, "compost", [-0.7 + i * 0.28, 0.25, (i % 2 ? 0.02 : -0.04)]));
  const { can, drops } = rain(k);
  can.position.set(-0.75, 1.2, 0.1);
  can.rotation.z = -0.5;
  const sprite = k.emoji(plants[0].info.e, 0.5, [0, 1.35, 0]);
  const root = k.g(ct.group, frame, ...rows, ...plants.map((p) => p.group), compost, ...flecks, can, drops.mesh, sprite, fx.group);
  let st = clamp01(P.stage), rainT = 0, wasWet = !!P.watered;
  return {
    root,
    cam: { ty: 0.55 },
    update(S) {
      ct.phase(S); fx.update(S);
      st = S.ap(st, clamp01(S.stage), 2.2);
      if (S.watered && !wasWet) rainT = 2.2;
      wasWet = !!S.watered;
      rainT = Math.max(0, rainT - S.dt);
      const raining = !S.reduced && (rainT > 0 || working(S));
      const sway = S.reduced || !S.anim ? 0 : Math.sin(S.t * 2) * 0.04;
      plants.forEach((p, i) => p.set(S.phase === "spoiled" ? Math.min(st, 0.6) : st, sway * (i % 2 ? 1 : -1)));
      soilM.color.set(k.col(S.watered ? "soilWet" : "soil"));
      compost.visible = !!S.compost;
      flecks.forEach((f) => { f.visible = !!S.compost; });
      can.visible = raining;
      drops.mesh.visible = raining;
      drops.update(S.dt, raining ? 22 : 0, (q) => {
        q.x = -0.5 + k.rnd(-0.08, 0.08); q.y = 1.15; q.z = 0.1 + k.rnd(-0.08, 0.08); q.vx = k.rnd(0.5, 1.0); q.vy = -0.4; q.vz = k.rnd(-0.2, 0.2); q.g = -6; q.life = 0.5;
      });
      sprite.visible = st >= 0.98 && S.phase !== "spoiled";
      sprite.position.y = 1.35 + (S.reduced ? 0 : Math.sin(S.t * 2.5) * 0.05);
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving || rainT > 0 || drops.busy(),
  };
}

// ---------- fruit tree ----------
const TREE_FRUIT = { apple: "#d23b2f", orange: "#f08a24", lemon: "#f2d34a", mango: "#f2a83a", pear: "#b8c94a", plum: "#7b3a6e", peach: "#f3a37a" };
const TREE_EMOJI = { apple: "🍎", orange: "🍊", lemon: "🍋", mango: "🥭", pear: "🍐", plum: "🫐", peach: "🍑" };
function tree(k, P) {
  const ct = counter(k, { top: "grass", side: "grassDark" }), fx = k.fx([0, 2.0, 0]);
  const fc = TREE_FRUIT[P.crop] || TREE_FRUIT.apple;
  const fruitM = k.mOwn(fc);
  const t = k.g(
    k.ol(k.cyl(0.11, 0.17, 0.95, "woodDark", [0, 0.47, 0], null, 8)),
    k.ol(k.cyl(0.05, 0.07, 0.45, "woodDark", [0.2, 0.9, 0], [0, 0, -0.7], 6)),
    k.ol(k.ico(0.52, "leaf", [0, 1.35, 0], 1)), k.ol(k.ico(0.38, "leafDark", [0.42, 1.12, 0.1], 1)), k.ol(k.ico(0.36, "leaf", [-0.4, 1.15, 0.05], 1)), k.ol(k.ico(0.32, "leafDark", [0.05, 1.7, -0.05], 1)),
  );
  const fruits = [[0.25, 1.1, 0.42], [-0.3, 1.0, 0.38], [0.05, 1.45, 0.5], [0.55, 1.3, 0.3], [-0.5, 1.35, 0.28], [0.3, 1.65, 0.3], [-0.18, 1.7, 0.32]]
    .map((p) => k.ol(k.sph(0.08, fruitM, p, null, 10), 0.012));
  t.add(...fruits);
  const basket = k.g(k.ol(k.lathe("bask", [[0, 0], [0.22, 0], [0.3, 0.2], [0.31, 0.22]], "straw")), k.tor(0.3, 0.025, "wood", [0, 0.21, 0], [PI / 2, 0, 0], PI * 2, 16));
  basket.position.set(0.75, 0, 0.5);
  const inBasket = [0, 1, 2].map((i) => k.sph(0.08, fruitM, [0.75 + (i - 1) * 0.12, 0.22 + (i % 2) * 0.05, 0.5], null, 10));
  const root = k.g(ct.group, t, basket, ...inBasket, fx.group);
  let st = clamp01(P.stage);
  void TREE_EMOJI;
  return {
    root,
    cam: { ty: 0.95, d: 5.9 },
    update(S) {
      ct.phase(S); fx.update(S);
      st = S.ap(st, clamp01(S.stage), 2);
      t.scale.setScalar(0.4 + 0.6 * ss(0, 0.6, st));
      t.rotation.z = S.reduced || !S.anim ? 0 : Math.sin(S.t * 1.7) * 0.025;
      const rip = ss(0.6, 1, st);
      fruits.forEach((f, i) => { f.visible = st > 0.55 && i < 3 + Math.round(rip * 4); });
      fruitM.color.set(S.phase === "spoiled" ? "#7a6a3a" : k.lerpHex("stem", fc, rip));
      inBasket.forEach((f, i) => { f.visible = st >= 0.98 && (S.phase === "done" || i < 1); });
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- greenhouse ----------
function greenhouse(k, P) {
  const ct = counter(k, { top: "grass", side: "grassDark" }), fx = k.fx([0, 1.6, 0]);
  const glass = k.m("glass", { opacity: 0.26, rough: 0.1 });
  const fr = "white";
  const W = 1.7, D = 1.15, H = 0.72;
  const walls = k.box(W, H, D, 0.02, glass, [0, H / 2, 0]);
  const roofL = k.box(W, 0.03, D * 0.62, 0.01, glass, [0, H + 0.2, -D * 0.25], [0.68, 0, 0]);
  const roofR = k.box(W, 0.03, D * 0.62, 0.01, glass, [0, H + 0.2, D * 0.25], [-0.68, 0, 0]);
  const posts = [];
  for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, D / 2]) posts.push(k.ol(k.box(0.05, H, 0.05, 0.015, fr, [x, H / 2, z]), 0.012));
  const beams = [k.box(W + 0.04, 0.05, 0.05, 0.015, fr, [0, H + 0.43, 0]), k.box(W, 0.05, 0.05, 0.015, fr, [0, H, -D / 2]), k.box(W, 0.05, 0.05, 0.015, fr, [0, H, D / 2])];
  const gables = [-W / 2, W / 2].map((x) => k.ol(k.cone(D * 0.6, 0.45, glass, [x, H + 0.22, 0], null, 4), 0.01));
  gables.forEach((g) => { g.scale.set(0.04, 1, 0.82); });   // a flattened 4-sided cone = the triangular end wall
  const soil = k.box(W - 0.15, 0.08, D - 0.2, 0.02, "soil", [0, 0.04, 0]);
  const plants = [-0.5, 0, 0.5].map((x) => { const p = plant(k, P.crop || "pepper"); p.group.position.set(x, 0.08, 0); return p; });
  const sparkM = k.m("white", { basic: true });
  const sparks = [0, 1, 2, 3].map((i) => k.oct(0.03, sparkM, [-0.6 + i * 0.4, 0.4 + (i % 2) * 0.25, D / 2 + 0.01]));
  const door = k.box(0.38, 0.6, 0.02, 0.01, k.m("glass", { opacity: 0.4 }), [0.45, 0.32, D / 2 + 0.01]);
  const root = k.g(ct.group, soil, ...plants.map((p) => p.group), walls, roofL, roofR, ...posts, ...beams, ...gables, door, ...sparks, fx.group);
  let st = clamp01(P.stage);
  return {
    root,
    cam: { ty: 0.6 },
    update(S) {
      ct.phase(S); fx.update(S);
      st = S.ap(st, clamp01(S.stage), 2);
      plants.forEach((p) => p.set(st, 0));
      // condensation glints on the glass
      sparks.forEach((s, i) => { s.visible = working(S) || S.reduced; s.scale.setScalar(S.reduced ? 0.8 : Math.max(0, Math.sin(S.t * 2.5 + i * 1.7))); });
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- beehive ----------
function beehive(k, P) {
  const ct = counter(k, { top: "grass", side: "grassDark" }), fx = k.fx([0, 1.6, 0]);
  const stand = k.g(...[[-0.35, -0.28], [0.35, -0.28], [-0.35, 0.28], [0.35, 0.28]].map(([x, z]) => k.box(0.07, 0.25, 0.07, 0.02, "woodDark", [x, 0.12, z])));
  const boxes = [0, 1, 2].map((i) => k.ol(k.box(0.92, 0.32, 0.76, 0.05, i % 2 ? "straw" : "honey", [0, 0.42 + i * 0.33, 0])));
  const roof = k.ol(k.box(1.04, 0.1, 0.88, 0.04, "accent", [0, 1.4, 0]));
  const entrance = k.box(0.4, 0.06, 0.04, 0.01, "coal", [0, 0.3, 0.39]);
  const board = k.box(0.5, 0.03, 0.18, 0.01, "woodDark", [0, 0.26, 0.47]);
  const honeyM = k.mOwn("honey", { opacity: 0.95 });
  const drip = k.cap(0.035, 0.08, honeyM, [0.1, 0.18, 0.52]);
  const bees = [0, 1, 2, 3, 4].map(() => k.g(
    k.sph(0.055, "yellow", [0, 0, 0], [1.35, 1, 1], 8), k.tor(0.05, 0.012, "black", [0, 0, 0], [0, PI / 2, 0], PI * 2, 10),
    k.sph(0.045, k.m("white", { opacity: 0.8 }), [0, 0.05, 0.03], [1, 0.3, 0.6], 6), k.sph(0.045, k.m("white", { opacity: 0.8 }), [0, 0.05, -0.03], [1, 0.3, 0.6], 6),
  ));
  const flowers = [[-0.8, 0.55], [0.8, 0.45], [-0.6, -0.55]].map(([x, z], i) => k.g(
    k.cyl(0.012, 0.012, 0.3, "stem", [0, 0.15, 0], null, 5), k.sph(0.04, "yellow", [0, 0.31, 0], null, 8),
    ...[0, 1, 2, 3, 4].map((j) => k.sph(0.045, i % 2 ? "white" : "#f39ab7", [Math.cos(j * 1.256) * 0.06, 0.31, Math.sin(j * 1.256) * 0.06], [1, 0.4, 1], 6)),
  )).map((f, i) => { f.position.set([-0.8, 0.8, -0.6][i], 0, [0.55, 0.45, -0.55][i]); return f; });
  const root = k.g(ct.group, stand, ...boxes, roof, entrance, board, drip, ...bees, ...flowers, fx.group);
  return {
    root,
    cam: { ty: 0.75 },
    update(S) {
      ct.phase(S); fx.update(S);
      bees.forEach((b, i) => {
        const t = S.reduced ? i * 1.3 : S.t * (0.9 + i * 0.13) + i * 1.3;
        b.position.set(Math.sin(t * 1.3) * (0.75 + 0.1 * i), 0.5 + 0.35 * Math.sin(t * 2.1 + i) + i * 0.1, 0.35 + Math.cos(t) * 0.45);
        b.rotation.y = -t * 1.3;
        const flap = S.reduced ? 0 : Math.sin(S.t * 60 + i) * 0.5;
        b.children[2].rotation.x = flap; b.children[3].rotation.x = -flap;
        b.visible = S.phase !== "spoiled" || i < 1;
      });
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      drip.visible = p > 0.4;
      drip.scale.set(1, 0.5 + p, 1);
    },
    anim: (S) => !S.reduced,
  };
}

// ---------- hen house ----------
function henhouse(k, P) {
  const ct = counter(k, { top: "grass", side: "grassDark" }), fx = k.fx([0, 1.6, 0]);
  const coop = k.g(
    ...[[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]].map(([x, z]) => k.box(0.07, 0.3, 0.07, 0.02, "woodDark", [x, 0.15, z])),
    k.ol(k.box(1.0, 0.62, 0.8, 0.05, "red", [0, 0.6, 0])),
    k.ol(k.box(1.15, 0.07, 0.56, 0.02, "woodDark", [0, 1.06, -0.22], [0.62, 0, 0])), k.ol(k.box(1.15, 0.07, 0.56, 0.02, "woodDark", [0, 1.06, 0.22], [-0.62, 0, 0])),
    k.disc(0.15, "coal", [0, 0.62, 0.405]),
    k.box(0.22, 0.04, 0.62, 0.01, "wood", [0, 0.24, 0.62], [0.55, 0, 0]),
  );
  coop.children[7].rotation.set(0, 0, 0);   // the door hole faces the viewer
  coop.position.set(-0.35, 0, -0.2);
  const hen = k.g(
    k.ol(k.sph(0.22, "hen", [0, 0.24, 0], [1.2, 0.95, 0.9], 12)),
    k.ol(k.cone(0.12, 0.22, "hen", [-0.26, 0.36, 0], [0, 0, 0.9], 6)),
  );
  const head = k.g(k.ol(k.sph(0.12, "hen", [0, 0, 0], null, 10)), k.cone(0.04, 0.1, "yellow", [0.12, -0.01, 0], [0, 0, -PI / 2], 6),
    k.sph(0.04, "comb", [0, 0.11, 0], null, 6), k.sph(0.035, "comb", [-0.05, 0.1, 0], null, 6), k.sph(0.03, "comb", [0.09, -0.07, 0], null, 6),
    k.sph(0.02, "black", [0.07, 0.03, 0.08], null, 6), k.sph(0.02, "black", [0.07, 0.03, -0.08], null, 6));
  head.position.set(0.22, 0.48, 0);
  hen.add(head);
  hen.position.set(0.55, 0, 0.45);
  hen.rotation.y = -0.6;
  const nest = k.g(k.ol(k.cyl(0.24, 0.2, 0.1, "straw", [0, 0.05, 0], null, 12)));
  nest.position.set(-0.6, 0, 0.6);
  const eggs = [0, 1, 2].map((i) => k.ol(k.sph(0.075, "shell", [-0.6 + (i - 1) * 0.12, 0.15, 0.6 + (i % 2) * 0.04], [0.85, 1.15, 0.85], 10), 0.012));
  const root = k.g(ct.group, coop, hen, nest, ...eggs, fx.group);
  return {
    root,
    cam: { ty: 0.65 },
    update(S) {
      ct.phase(S); fx.update(S);
      // pecking
      const peck = S.reduced ? 0 : Math.max(0, Math.sin(S.t * 3.2)) ** 6;
      head.rotation.z = -peck * 0.9;
      head.position.y = 0.48 - peck * 0.12;
      hen.position.y = S.reduced ? 0 : Math.abs(Math.sin(S.t * 1.6)) * 0.015;
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      eggs.forEach((e, i) => { e.visible = p > (i + 0.5) / 3.2; e.rotation.z = !S.reduced && working(S) ? Math.sin(S.t * 8 + i) * 0.15 : 0; });
    },
    anim: (S) => !S.reduced,
  };
}

// ---------- dairy pail ----------
function dairy(k, P) {
  const ct = counter(k, { top: "straw", side: "woodDark" }), fx = k.fx([0, 1.2, 0]);
  const stool = k.g(k.ol(k.cyl(0.26, 0.26, 0.07, "wood", [0, 0.36, 0], null, 14)),
    ...[0, 1, 2].map((i) => k.cyl(0.03, 0.03, 0.38, "woodDark", [Math.cos(i * 2.09) * 0.16, 0.18, Math.sin(i * 2.09) * 0.16], [Math.sin(i * 2.09) * 0.2, 0, -Math.cos(i * 2.09) * 0.2], 6)));
  stool.position.set(-0.6, 0, -0.25);
  const milkM = k.mOwn("milk");
  const pail = k.g(k.ol(k.lathe("pail", [[0, 0], [0.32, 0], [0.4, 0.55], [0.42, 0.58]], "steel")),
    k.tor(0.41, 0.012, "steelDark", [0, 0.57, 0], [PI / 2, 0, 0], PI * 2, 20), k.tor(0.42, 0.015, "steelDark", [0, 0.58, 0], [0, 0, 0], PI, 16));
  const milk = k.disc(0.38, milkM, [0, 0.5, 0]);
  pail.add(milk);
  pail.position.set(0.25, 0, 0.15);
  const can = k.g(k.ol(k.lathe("mcan", [[0, 0], [0.22, 0], [0.24, 0.5], [0.12, 0.66], [0.12, 0.76]], "steel")), k.ol(k.cyl(0.14, 0.14, 0.06, "steelDark", [0, 0.78, 0], null, 12)));
  can.position.set(-0.55, 0, 0.5);
  const drops = k.particles(k.sph(0.035, "milk", null, [0.7, 1.5, 0.7]).geometry, milkM, 10);
  const root = k.g(ct.group, stool, pail, can, drops.mesh, fx.group);
  return {
    root,
    cam: { ty: 0.5 },
    update(S) {
      ct.phase(S); fx.update(S);
      const p = S.phase === "done" ? 1 : clamp01(S.progress);
      milk.visible = p > 0.03;
      milk.position.y = 0.06 + 0.48 * p;
      milk.scale.setScalar(0.82 + 0.18 * p);
      milkM.color.set(S.phase === "spoiled" ? "#d9dca0" : k.col("milk"));
      const on = working(S) && !S.reduced;
      drops.mesh.visible = on;
      drops.update(on ? S.dt : 0, 10, (q) => { q.x = 0.25 + k.rnd(-0.05, 0.05); q.y = 1.5; q.z = 0.15; q.vy = -1; q.g = -4; q.life = 0.38; });
    },
    anim: (S) => working(S) || fx.busy(S),
  };
}

// ---------- fishing boat ----------
function boat(k, P) {
  const water = k.g(k.ol(k.box(2.1, 0.26, 1.7, 0.07, "sea", [0, -0.13, 0])), k.box(2.02, 0.03, 1.62, 0.012, "water", [0, 0, 0]));
  const fx = k.fx([0, 1.3, 0]);
  const ringM = k.mOwn("white", { opacity: 0.7 });
  const rings = [0, 1].map(() => k.tor(0.7, 0.015, ringM, [0, 0.02, 0], [PI / 2, 0, 0], PI * 2, 28));
  const hull = k.g(
    k.ol(k.box(1.05, 0.3, 0.52, 0.14, "red", [0, 0.12, 0])),
    k.ol(k.cone(0.26, 0.4, "red", [0.66, 0.12, 0], [0, 0, -PI / 2], 4)),
    k.box(1.02, 0.06, 0.5, 0.03, "white", [0, 0.25, 0]),
    k.ol(k.box(0.34, 0.26, 0.34, 0.06, "white", [-0.22, 0.4, 0])),
    k.box(0.36, 0.06, 0.36, 0.03, "accent", [-0.22, 0.55, 0]),
    k.cyl(0.025, 0.025, 1.1, "woodDark", [0.15, 0.8, 0], null, 6),
    k.cyl(0.012, 0.012, 0.9, "black", [-0.6, 0.6, 0.2], [0.6, 0, 0.8], 5),
  );
  hull.children[1].scale.set(1, 1, 0.78);
  const sail = k.ol(k.cone(0.38, 0.8, "sail", [0.34, 0.85, 0], null, 3), 0.012);
  sail.scale.set(1, 1, 0.08);
  sail.rotation.y = 0;
  hull.add(sail);
  const fish = k.emoji("🐟", 0.42, [0.4, 0.2, 0.6]);
  const catchS = k.emoji("🐟", 0.36, [-0.05, 0.42, 0.12]);
  const root = k.g(water, ...rings, hull, fish, catchS, fx.group);
  return {
    root,
    cam: { ty: 0.45 },
    update(S) {
      fx.update(S);
      const t = S.reduced ? 0 : S.t;
      hull.position.y = Math.sin(t * 1.8) * 0.03;
      hull.rotation.z = Math.sin(t * 1.4) * 0.05;
      hull.rotation.x = Math.sin(t * 1.1 + 1) * 0.04;
      rings.forEach((r, i) => {
        const q = S.reduced ? 0.4 + i * 0.3 : ((S.t * 0.35 + i * 0.5) % 1);
        r.scale.setScalar(0.6 + q * 0.6);
        r.material.opacity = 0.7 * (1 - q);
      });
      // a fish leaps every 2.5 s while fishing
      const cyc = (S.t % 2.5) / 2.5;
      const jump = working(S) && !S.reduced && cyc < 0.45;
      fish.visible = jump;
      if (jump) { const q = cyc / 0.45; fish.position.set(0.85 - q * 0.6, 0.05 + Math.sin(q * PI) * 0.65, 0.55); fish.material.rotation = -0.8 + q * 1.6; }
      catchS.visible = S.phase === "done" || (S.progress || 0) >= 1;
      catchS.material.color.set(S.phase === "spoiled" ? "#a8bd70" : "#ffffff");
    },
    anim: (S) => !S.reduced,
  };
}

// ---------- mushroom log ----------
function mushroomlog(k, P) {
  const ct = counter(k, { top: "grassDark", side: "soil" }), fx = k.fx([0, 1.2, 0]);
  const log = k.g(
    k.ol(k.cyl(0.34, 0.36, 1.55, "woodDark", [0, 0, 0], [0, 0, PI / 2], 12)),
    k.cyl(0.3, 0.3, 0.02, "woodLight", [0.785, 0, 0], [0, 0, PI / 2], 12), k.cyl(0.32, 0.32, 0.02, "woodLight", [-0.785, 0, 0], [0, 0, PI / 2], 12),
    k.tor(0.18, 0.015, "wood", [0.79, 0, 0], [0, PI / 2, 0], PI * 2, 14), k.tor(0.18, 0.015, "wood", [-0.79, 0, 0], [0, PI / 2, 0], PI * 2, 14),
    ...[0, 1, 2].map((i) => k.ico(0.1, "leafDark", [-0.5 + i * 0.45, 0.28, -0.12 + (i % 2) * 0.2])),
  );
  log.position.y = 0.34;
  const capM = k.mOwn("cap");
  const shrooms = [[-0.45, 0.62, 0.15, 1], [-0.1, 0.66, 0.05, 1.25], [0.3, 0.62, 0.18, 0.9], [0.55, 0.55, 0.28, 0.75], [0.05, 0.45, 0.34, 0.8]].map(([x, y, z, s]) => {
    const g = k.g(k.cyl(0.04, 0.05, 0.16, "cream", [0, 0.08, 0], null, 8), k.ol(k.sph(0.12, capM, [0, 0.16, 0], [1, 0.55, 1], 12), 0.012));
    g.position.set(x, y, z);
    g.userData.s = s;
    return g;
  });
  const spores = k.puffs("steam", 6);
  const root = k.g(ct.group, log, ...shrooms, spores.mesh, fx.group);
  let st = clamp01(P.stage);
  return {
    root,
    cam: { ty: 0.45 },
    update(S) {
      ct.phase(S); fx.update(S);
      st = S.ap(st, clamp01(S.stage), 2);
      shrooms.forEach((g, i) => {
        const v = ss(0.1 + i * 0.12, 0.55 + i * 0.1, st);
        g.visible = v > 0.02;
        g.scale.setScalar(Math.max(0.01, v * g.userData.s));
      });
      capM.color.set(S.phase === "spoiled" ? "#6a6a3a" : k.col("cap"));
      const on = working(S) && !S.reduced;
      spores.mesh.visible = on;
      if (on) k.steamAt(spores, S.dt, 2, [0, 0.8, 0.15], 0.4, 0.2, 0.03); else spores.clear();
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

// ---------- sprouting jar ----------
function sproutjar(k, P) {
  const ct = counter(k), fx = k.fx([0, 1.3, 0]);
  const glass = k.m("glass", { opacity: 0.3, rough: 0.1 });
  const jarG = k.g(
    k.ol(k.lathe("sjar", [[0, 0], [0.32, 0], [0.36, 0.05], [0.36, 0.75], [0.28, 0.85], [0.26, 0.95]], glass), 0.016),
    k.ol(k.cyl(0.29, 0.29, 0.08, "steel", [0, 0.97, 0], null, 16)),
    k.disc(0.24, k.m("steelDark", { opacity: 0.6 }), [0, 1.015, 0], 16),
  );
  const seeds = [], tails = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 0.05 + (i % 4) * 0.06, y = 0.07 + Math.floor(i / 5) * 0.08;
    seeds.push(k.sph(0.035, "straw", [Math.cos(a) * r, y, Math.sin(a) * r], null, 6));
    const tail = k.g(k.cyl(0.008, 0.01, 0.16, "white", [0, 0.08, 0], null, 4), k.sph(0.025, "leaf", [0, 0.17, 0], [1, 0.5, 1], 6));
    tail.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    tail.rotation.set(Math.sin(a) * 0.7, 0, Math.cos(a) * 0.7);
    tails.push(tail);
  }
  jarG.add(...seeds, ...tails);
  jarG.position.set(-0.1, 0.32, -0.1);
  jarG.rotation.z = -0.95;
  const stand = k.ol(k.box(0.18, 0.4, 0.5, 0.04, "wood", [0.42, 0.2, -0.1], [0, 0, 0.3]));
  const bowl = k.ol(k.lathe("sbowl", [[0, 0], [0.18, 0], [0.3, 0.16], [0.32, 0.18]], "accent"));
  bowl.position.set(0.82, 0, 0.0);
  const drops = k.particles(k.sph(0.03, "water", null, [0.7, 1.4, 0.7]).geometry, k.m("water"), 10);
  const root = k.g(ct.group, stand, jarG, bowl, drops.mesh, fx.group);
  let st = clamp01(P.stage);
  return {
    root,
    update(S) {
      ct.phase(S); fx.update(S);
      st = S.ap(st, clamp01(S.stage ?? S.progress), 2);
      tails.forEach((t, i) => {
        const v = ss(0.05 + (i % 5) * 0.05, 0.6 + (i % 4) * 0.08, st);
        t.visible = v > 0.03;
        t.scale.set(1, Math.max(0.01, v * (1.4 + (i % 3) * 0.3)), 1);
      });
      const on = working(S) && !S.reduced;
      drops.mesh.visible = on;
      drops.update(on ? S.dt : 0, 8, (q) => { q.x = 0.72 + k.rnd(-0.05, 0.05); q.y = 0.62; q.z = k.rnd(-0.08, 0.08); q.g = -4; q.life = 0.35; });
    },
    anim: (S) => working(S) || fx.busy(S) || S.moving,
  };
}

export const FARM_BUILDERS = { bed, tree, greenhouse, beehive, henhouse, dairy, boat, mushroomlog, sproutjar };
