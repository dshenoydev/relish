// Voxel characters for the reading guide, built in layers: body (a spice, sweet or snack) + face + costume.
// build(body, costume, pose) returns [[x, y, z, hex], ...], y up, face on +z. Rendered by render.html (three.js).
// Poses change the face and arms: idle, blink, speak, hop, cheer. Every body reports anchors (top of head, eye row,
// hands, feet, front surface) so every costume fits every body. Original designs only: no mascots, kits or logos.

const jitter = (hex, seed, amt = 0.07) => {
  const r = Math.sin(seed * 12.9898) * 43758.5453; const f = 1 + ((r - Math.floor(r)) - 0.5) * 2 * amt;
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};

class Grid {
  constructor() { this.m = new Map(); }
  set(x, y, z, c) { if (c) this.m.set(`${x},${y},${z}`, [x, y, z, c]); }
  get(x, y, z) { return this.m.get(`${x},${y},${z}`); }
  del(x, y, z) { this.m.delete(`${x},${y},${z}`); }
  frontZ(x, y) { let z = null; for (const v of this.m.values()) if (v[0] === x && v[1] === y && (z === null || v[2] > z)) z = v[2]; return z; }
  topY(x, z) { let y = null; for (const v of this.m.values()) if (v[0] === x && v[2] === z && (y === null || v[1] > y)) y = v[1]; return y; }
  paint(x, y, c, lift = 1) { const z = this.frontZ(x, y); if (z !== null) this.set(x, y, z + lift, c); }
  ellipsoid(cx, cy, cz, rx, ry, rz, color) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) for (let z = -rz; z <= rz; z++)
      if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1) this.set(cx + x, cy + y, cz + z, typeof color === "function" ? color(cx + x, cy + y, cz + z) : jitter(color, (cx + x) * 31 + (cy + y) * 17 + cz + z));
  }
  box(x0, y0, z0, x1, y1, z1, color) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, jitter(color, x * 7 + y * 13 + z));
  }
  list() { return [...this.m.values()]; }
}

const INK = "#1b1410", SHINE = "#ffffff", CHEEK = "#f39a9a", LIP = "#6d1c1c", TONGUE = "#e86b6b";

// big eyes (4 wide, 4 tall, a catch-light), cheeks, a small mouth; drawn on the front surface
function face(g, pose, { cx = 0, ey = 0, gap = 2 }) {
  const L = cx - gap - 4, R = cx + gap;
  const eye = (x0) => {
    if (pose === "blink") { for (let dx = 0; dx < 4; dx++) g.paint(x0 + dx, ey - 1, INK); return; }
    if (pose === "cheer") { [[0, -1], [1, 0], [2, 0], [3, -1]].forEach(([dx, dy]) => g.paint(x0 + dx, ey + dy, INK)); return; }
    for (let dx = 0; dx < 4; dx++) for (let dy = -2; dy < 2; dy++) g.paint(x0 + dx, ey + dy, INK);
    g.paint(x0, ey + 1, SHINE); g.paint(x0 + 1, ey + 1, SHINE); g.paint(x0, ey, SHINE);
  };
  eye(L); eye(R);
  for (const x of [L - 2, L - 1, R + 4, R + 5]) g.paint(x, ey - 3, CHEEK);
  const my = ey - 4;
  if (pose === "speak" || pose === "cheer") { g.paint(cx - 1, my, LIP); g.paint(cx, my, LIP); g.paint(cx - 1, my - 1, TONGUE); g.paint(cx, my - 1, TONGUE); }
  else if (pose === "hop") { g.paint(cx - 1, my, LIP); g.paint(cx, my, LIP); }
  else { g.paint(cx - 1, my, LIP); g.paint(cx, my, LIP); g.paint(cx - 2, my + 1, LIP); g.paint(cx + 1, my + 1, LIP); }
}

// stubby arms; returns the two hand positions so costumes can put gloves or items there
function arms(g, pose, { x0, x1, y, z, c }) {
  const pts = pose === "cheer" ? [[0, 0], [1, 1], [1, 2], [2, 3], [2, 4]]
    : pose === "hop" ? [[0, 0], [1, 0], [2, 1], [3, 1]]
    : [[0, 0], [1, -1], [1, -2], [1, -3]];
  const hands = [];
  for (const [x, dir] of [[x0, -1], [x1, 1]]) {
    for (const [dx, dy] of pts) for (let t = 0; t < 2; t++) g.set(x + dir * dx, y + dy, z + t, jitter(c, x * 7 + dy * 3 + t));
    const [ex, ey] = pts[pts.length - 1]; hands.push([x + dir * ex, y + ey, z]);
  }
  return hands;
}
function feet(g, { xs, y, z, c }) { for (const x of xs) g.box(x, y, z, x + 2, y, z + 3, c); return xs.map((x) => [x + 1, y, z + 1]); }

// ---- bodies: each returns anchors { top, ey, hands, feet, w (half width), front (z of the face) } -------------
const BODIES = {
  // green cardamom: an upright ribbed pod with a pointed tip and a little stalk
  cardamom(g, pose) {
    const RY = 13, RX = 9, RZ = 7;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => {
      const ang = Math.atan2(z, x), rib = Math.abs(Math.sin(ang * 1.5 - Math.PI / 4)) < 0.16;
      return jitter(rib ? "#5d8a33" : y > 5 ? "#a3c766" : "#88b24f", x * 31 + y * 17 + z);
    });
    for (let y = RY - 3; y <= RY; y++) for (let x = -RX; x <= RX; x++) for (let z = -RZ; z <= RZ; z++) {   // taper the top
      const k = (x / RX) ** 2 + (((y - (RY - 3)) * 1.9 + (RY - 3)) / RY) ** 2 + (z / RZ) ** 2; if (k > 1) g.del(x, y, z);
    }
    const top = g.topY(0, 0); g.set(0, top + 1, 0, "#6f9a3a"); g.set(0, top + 2, 0, "#5d8a33");
    for (let y = -RY - 2; y < -RY + 1; y++) g.set(0, y, 0, jitter("#a58a52", y));
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -3, z: -1, c: "#88b24f" });
    const ft = feet(g, { xs: [-5, 2], y: -RY - 1, z: -1, c: "#6f9a3a" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // cinnamon stick: a rolled bark quill, layers of tan and brown wound round a pale inner core, a cut tip at the top
  cinnamon(g, pose) {
    const RY = 13, RX = 8, RZ = 6;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => {
      const ang = Math.atan2(z, x), groove = ((Math.round(ang * 2.5) + y) % 4 + 4) % 4 === 0;   // one dark spiral groove per turn of the roll
      return jitter(groove ? "#5a2e16" : "#b8713e", x * 29 + y * 11 + z, 0.03);
    });
    for (let y = RY - 2; y <= RY; y++) for (let x = -RX; x <= RX; x++) for (let z = -RZ; z <= RZ; z++) {   // flatten the top into a quill end
      if (y === RY && (x / RX) ** 2 + (z / RZ) ** 2 > 0.55) g.del(x, y, z);
    }
    for (let x = -5; x <= 5; x++) { const z = g.frontZ(x, -7); if (z !== null) g.set(x, -7, z + 1, jitter("#e8b982", x * 3)); }   // pale inner layer below the face
    const top = g.topY(0, 0); g.set(0, top + 1, 0, "#f2d3a4");
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -3, z: -1, c: "#a0643a" });
    const ft = feet(g, { xs: [-4, 2], y: -RY - 1, z: -1, c: "#7a4424" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // cumin: a long ridged seed, pale grey-brown with darker ridges, standing up on its end
  cumin(g, pose) {
    const RY = 13, RX = 5, RZ = 4;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => jitter((y % 3 === 0) ? "#7d5a34" : "#a8895c", x * 17 + y * 5 + z, 0.04));
    const top = g.topY(0, 0); g.set(0, top + 1, 0, "#7d5a34");
    face(g, pose, { ey: 1, gap: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -3, z: -1, c: "#a8895c" });
    const ft = feet(g, { xs: [-4, 1], y: -RY - 1, z: -1, c: "#7d5a34" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // black mustard seed: a small round seed, reddish brown with a dark rim, low and wide
  mustard(g, pose) {
    const RY = 8, RX = 9, RZ = 8;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => jitter(Math.hypot(x / RX, y / RY, z / RZ) > 0.8 ? "#2a1a10" : "#6b3f22", x * 23 + y * 7 + z, 0.05));
    const top = g.topY(0, 0);
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -2, z: -1, c: "#6b3f22" });
    const ft = feet(g, { xs: [-5, 2], y: -RY - 1, z: -1, c: "#2a1a10" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // dried red chilli: a wrinkled red pod, narrowing at the bottom and curving a little, with a stalk on top
  chilli(g, pose) {
    const RY = 13, RX = 7, RZ = 5;
    for (let y = -RY; y <= RY; y++) {
      const k = (y + RY) / (2 * RY), rx = RX * (1 - 0.45 * (1 - k)), shift = Math.round((k - 0.5) * 2);
      for (let x = -RX; x <= RX; x++) for (let z = -RZ; z <= RZ; z++) {
        if ((x - shift) ** 2 / rx ** 2 + z ** 2 / RZ ** 2 > 1) continue;
        g.set(x + shift, y, z, jitter((x + y + z) % 4 === 0 ? "#7d1a14" : "#b3261e", x * 11 + y * 3 + z, 0.05));
      }
    }
    const top = g.topY(0, 0);
    g.set(1, top + 1, 0, "#5b7a2a"); g.set(2, top + 2, 0, "#5b7a2a"); g.set(2, top + 3, 0, "#4a6a22");
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -4, z: -1, c: "#b3261e" });
    const ft = feet(g, { xs: [-4, 1], y: -RY - 1, z: -1, c: "#7d1a14" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // clove: a round flower bud on a long stalk (the stalk is the clove's stem), brown and dry
  clove(g, pose) {
    const HY = 5, R = 7;
    g.ellipsoid(0, HY, 0, R, R, R - 1, (x, y, z) => jitter(y > HY + 2 ? "#8a4a22" : "#6b3418", x * 19 + y * 3 + z, 0.05));
    for (let y = -10; y <= 0; y++) for (const x of [-1, 0, 1]) g.set(x, y, 0, jitter("#8a6a3a", x + y, 0.04));
    const top = g.topY(0, 0);
    face(g, pose, { ey: HY - 3 });
    const hands = arms(g, pose, { x0: -R - 1, x1: R + 1, y: HY - 2, z: -1, c: "#8a4a22" });
    const ft = feet(g, { xs: [-4, 2], y: -11, z: -1, c: "#6b3418" });
    return { top, ey: HY - 3, hands, feet: ft, w: R, front: R - 1 };
  },
  // vanilla pod: a long dark glossy pod with fine ridges and a pale shine down one side
  vanilla(g, pose) {
    const RY = 14, RX = 4, RZ = 4;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => jitter(x > 2 ? "#8a5a30" : (y % 2 === 0 ? "#3d2212" : "#4f2c16"), x * 9 + y * 13 + z, 0.04));
    const top = g.topY(0, 0);
    face(g, pose, { ey: 1, gap: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -4, z: -1, c: "#4f2c16" });
    const ft = feet(g, { xs: [-3, 1], y: -RY - 1, z: -1, c: "#3d2212" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // black peppercorn: a dark wrinkled ball with a small stalk on top
  peppercorn(g, pose) {
    const RY = 9, RX = 9, RZ = 8;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => jitter((x * 5 + y * 3 + z * 7) % 6 === 0 ? "#4a3b2c" : "#241b14", x * 13 + y * 7 + z, 0.05));
    const top = g.topY(0, 0); g.set(0, top + 1, 0, "#4a3b2c");
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -3, z: -1, c: "#241b14" });
    const ft = feet(g, { xs: [-5, 2], y: -RY - 1, z: -1, c: "#241b14" });
    return { top, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // star anise: an eight-pointed star of boat-shaped pods, a seed in each, face on the hub
  staranise(g, pose) {
    const R = 14, T = 3;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const r = Math.hypot(x, y); if (r > R) continue;
      const a = Math.atan2(y, x) + Math.PI / 8, s = Math.abs(Math.cos(a * 4)), reach = 6 + 8 * s ** 1.6;
      if (r > reach) continue;
      const th = r < 6 ? T : Math.max(1, Math.round(T * (1 - (r - 6) / 10) + 0.6));
      for (let z = -th; z <= th; z++) {
        const seed = r > 7 && r < 10.5 && s > 0.8 && z === th, edge = r > reach - 1.2;
        g.set(x, y, z, jitter(seed ? "#b77a3e" : edge ? "#5a2c17" : r < 5.5 ? "#8e4a28" : "#7a3d20", x * 19 + y * 5 + z));
      }
    }
    face(g, pose, { ey: 1, gap: 1 });
    const hands = (pose === "cheer" || pose === "hop") ? arms(g, pose, { x0: -7, x1: 7, y: -5, z: 3, c: "#8e4a28" }) : [[-9, -6, 2], [9, -6, 2]];
    return { top: 8, ey: 1, hands, feet: [[-3, -R, 0], [3, -R, 0]], w: 7, front: T };
  },
  // turmeric root: a knobbly ringed rhizome with one cut finger showing the orange inside
  turmeric(g, pose) {
    const ring = (sk) => (x, y, z) => jitter(((y + 40) % 4) === 0 ? "#9a6224" : sk, x * 13 + y * 7 + z);
    g.ellipsoid(0, 0, 0, 10, 11, 7, ring("#c98a3a"));
    g.ellipsoid(9, 7, -1, 4, 3, 3, ring("#c98a3a"));
    g.ellipsoid(12, 10, -1, 2, 3, 2, ring("#c4843a"));
    g.ellipsoid(-6, 10, -2, 2, 2, 2, ring("#c4843a"));
    for (let x = 10; x <= 14; x++) for (let z = -3; z <= 1; z++) { g.del(x, 13, z); if (g.get(x, 12, z)) g.set(x, 12, z, jitter("#f39a1d", x + z, 0.05)); }
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -11, x1: 11, y: -3, z: -1, c: "#c98a3a" });
    const ft = feet(g, { xs: [-5, 2], y: -12, z: -1, c: "#9a6224" });
    return { top: 11, ey: 1, hands, feet: ft, w: 9, front: 7 };
  },
  // laddoo: a round golden sweet ball, speckled with nut bits; face on the front
  laddoo(g, pose) {
    const R = 11;
    g.ellipsoid(0, 0, 0, R, R - 1, R - 1, (x, y, z) => ((x * 73 + y * 151 + z * 37) % 23 === 0 ? jitter("#b8742a", x + y) : jitter("#f5c542", x * 5 + y * 11 + z * 3)));
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -R - 1, x1: R + 1, y: -3, z: -1, c: "#f5c542" });
    const ft = feet(g, { xs: [-5, 2], y: -R, z: -1, c: "#e0a52a" });
    return { top: R - 1, ey: 1, hands, feet: ft, w: R - 1, front: R - 1 };
  },
  // jalebi: a flat coil of syrup-bright spirals, the spiral bands in three oranges; face on the front of the disc
  jalebi(g, pose) {
    const RX = 12, RY = 11, RZ = 3;
    g.ellipsoid(0, 0, 0, RX, RY, RZ, (x, y, z) => {
      const r = Math.hypot(x / RX, y / RY), a = Math.atan2(y, x);
      const band = Math.floor(r * 7 + a * 1.6) % 3;
      return jitter(["#ff8a1f", "#ffa640", "#e5680d"][((band % 3) + 3) % 3], x * 3 + y * 5 + z);
    });
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -3, z: 0, c: "#ff8a1f" });
    const ft = feet(g, { xs: [-5, 2], y: -RY, z: -1, c: "#e5680d" });
    return { top: RY, ey: 1, hands, feet: ft, w: RX, front: RZ };
  },
  // mochi: a soft white rice-cake, squashed, with a pale pink dusting on one shoulder
  mochi(g, pose) {
    g.ellipsoid(0, 0, 0, 11, 10, 9, (x, y, z) => (x > 3 && y > 3 && z > 0 ? jitter("#f6c6d0", x + y * 3) : jitter("#fbf7ef", x * 7 + y * 3 + z)));
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -12, x1: 12, y: -3, z: -1, c: "#fbf7ef" });
    const ft = feet(g, { xs: [-5, 2], y: -11, z: -1, c: "#ece5d6" });
    return { top: 10, ey: 1, hands, feet: ft, w: 11, front: 9 };
  },
  // samosa: a triangular pastry seen from the front (point up), golden with a darker crimped rim; face on the wide part
  samosa(g, pose) {
    for (let y = -9; y <= 10; y++) {
      const hw = Math.round((13 * (10 - y)) / 19);
      for (let x = -hw; x <= hw; x++) for (let z = -4; z <= 4; z++) {
        const rim = Math.abs(x) >= hw - 1 || z === 4 || z === -4;
        g.set(x, y, z, jitter(rim ? "#b9782a" : "#d9a14a", x * 9 + y * 4 + z));
      }
    }
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -8, x1: 8, y: -3, z: 0, c: "#d9a14a" });
    const ft = feet(g, { xs: [-5, 2], y: -10, z: -1, c: "#b9782a" });
    return { top: 10, ey: 1, hands, feet: ft, w: 6, front: 4 };
  },
  // popcorn: a cluster of cream puffs with a few butter-yellow ones; face on the big front puff
  popcorn(g, pose) {
    const puffs = [[0, 2, 0, 9], [-6, -4, 2, 6], [6, -4, 2, 6], [0, 8, -2, 5], [-3, -6, -3, 4]];
    for (const [cx, cy, cz, r] of puffs) g.ellipsoid(cx, cy, cz, r, r, r, (x, y, z) => ((x + 2 * y + z) % 5 === 0 ? jitter("#f2c44a", x + y) : jitter("#fff3c4", x * 3 + y * 5 + z)));
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -11, x1: 11, y: -3, z: 0, c: "#fff3c4" });
    const ft = feet(g, { xs: [-5, 2], y: -11, z: -1, c: "#e9d9a3" });
    return { top: 11, ey: 1, hands, feet: ft, w: 10, front: 9 };
  },
  // pretzel: a fat brown twist-knot, a darker band running across it like the crossed strands, coarse salt on the shell
  pretzel(g, pose) {
    g.ellipsoid(0, 0, 0, 11, 9, 6, (x, y, z) => {
      const band = Math.abs(((x + y) % 9 + 9) % 9 - 4) < 1.5;
      if ((x * 31 + y * 17 + z * 7) % 13 === 0) return jitter("#fbf7ef", x + y);
      return jitter(band ? "#6e3a17" : "#a8662f", x * 5 + y + z * 9);
    });
    face(g, pose, { ey: 1 });
    const hands = arms(g, pose, { x0: -12, x1: 12, y: -3, z: -1, c: "#a8662f" });
    const ft = feet(g, { xs: [-5, 2], y: -9, z: -1, c: "#6e3a17" });
    return { top: 9, ey: 1, hands, feet: ft, w: 11, front: 6 };
  },
};

// a cap or helmet: the part of an ellipsoid above `cut`, resting on the head
function cap(g, a, color, extra = 0) {
  const rx = a.w + 1 + extra, rz = a.front + 1 + extra, cy = a.top - 3, cut = a.top - 4;
  g.ellipsoid(0, cy, 0, rx, 5, rz, (x, y, z) => (y < cut ? null : jitter(y > cy + 2 ? color[0] : color[1], x + y * 3 + z)));
}

// ---- costumes: drawn from the anchors, so each fits every body ------------------------------------------------
const COSTUMES = {
  none() {},
  // boxing: red gloves on both hands with white cuffs, a white headband with red stripes (no brand, no badge)
  boxing(g, a) {
    for (const [x, y, z] of a.hands) g.box(x - 1, y - 3, z - 1, x + 1, y - 2, z + 2, "#f3f0e8");
    for (const [x, y, z] of a.hands) g.ellipsoid(x, y, z + 1, 2, 2, 2, (X, Y, Z) => jitter(Y > y ? "#e04a3a" : "#c62f22", X + Y * 3 + Z));
    const hy = a.ey + 5;
    for (let x = -a.w - 2; x <= a.w + 2; x++) for (const dy of [0, 1]) { const z = g.frontZ(x, hy + dy); if (z !== null) g.set(x, hy + dy, z + 1, jitter(Math.abs(x) % 4 === 1 ? "#d23b2c" : "#f3f0e8", x + dy)); }
  },
  // climbing: a yellow helmet with a dark strap, a blue rope coil on the front, a purple chalk bag at the side
  climbing(g, a) {
    cap(g, a, ["#f2c230", "#d9a516"], 1);
    for (let y = a.top - 4; y > a.ey + 2; y--) { const x = a.w; const z = g.frontZ(x, y); if (z !== null) g.set(x, y, z + 1, "#333"); }
    for (let t = 0; t < 24; t++) { const ang = (t / 24) * Math.PI * 2; const x = Math.round(-a.w * 0.5 + Math.cos(ang) * 3.4), y = Math.round(a.ey - 7 + Math.sin(ang) * 3.4); const z = g.frontZ(x, y); if (z !== null) g.set(x, y, z + 1, jitter("#2f8fbf", t)); }
    const hx = a.w - 2, hy = a.ey - 9; g.box(hx, hy - 2, a.front - 1, hx + 3, hy, a.front + 1, "#7a4bbf"); g.box(hx, hy + 1, a.front - 1, hx + 3, hy + 1, a.front + 1, "#f5f5f5");
  },
  // cricket: a white cap with a red band, and a wooden bat held in the right hand (no team, no badge)
  cricket(g, a) {
    cap(g, a, ["#f4f4f0", "#dcdcd4"]);
    for (let x = -a.w; x <= a.w; x++) { const z = g.frontZ(x, a.top - 5); if (z !== null) g.set(x, a.top - 5, z + 1, "#c62f22"); }
    const [hx, hy, hz] = a.hands[1];
    g.box(hx + 1, hy - 1, hz - 1, hx + 2, hy + 7, hz + 1, "#d9a441");   // blade
    g.box(hx + 1, hy - 3, hz, hx + 2, hy - 2, hz + 1, "#7a4424");        // handle
  },
  // running: a green and white sweatband across the forehead (no bib: it read as teeth)
  running(g, a) {
    const hy = a.ey + 5;
    for (let x = -a.w - 2; x <= a.w + 2; x++) { const z = g.frontZ(x, hy); if (z !== null) g.set(x, hy, z + 1, jitter(Math.abs(x) % 4 === 1 ? "#f3f0e8" : "#2fb06a", x)); }
  },
  // swimming: a blue cap, goggles pushed up on the forehead (eyes stay visible), a striped float ring at the waist
  swimming(g, a) {
    cap(g, a, ["#2a6fdb", "#1f5fc4"]);
    const gy = a.ey + 4;
    for (let x = -a.w - 1; x <= a.w + 1; x++) { const z = g.frontZ(x, gy); if (z !== null) g.set(x, gy, z + 1, "#1d1d1d"); }
    for (const cx of [-5, 2]) for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < 2; dy++) { const z = g.frontZ(cx + dx, gy + dy); if (z !== null) g.set(cx + dx, gy + dy, z + 1, dy ? "#9fe3ff" : "#4cc4f5"); }
    const ry = a.ey - 9, R = a.w + 2;
    for (let t = 0; t < 72; t++) { const ang = (t / 72) * Math.PI * 2; for (const rr of [R, R + 1]) for (const yy of [ry, ry + 1]) g.set(Math.round(Math.cos(ang) * rr), yy, Math.round(Math.sin(ang) * (a.front + 2)), (t / 9 | 0) % 2 ? "#ffffff" : "#f0503c"); }
  },
};

export const BODY_NAMES = Object.keys(BODIES);
export const COSTUME_NAMES = Object.keys(COSTUMES);
export const POSES = ["idle", "blink", "speak", "hop", "cheer"];
export function build(body, costume = "none", pose = "idle") {
  const g = new Grid();
  const a = BODIES[body](g, pose);
  COSTUMES[costume](g, a, pose);
  return g.list();
}
