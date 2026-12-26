// Voxel spice characters for the reading guide. Each builder returns a list of [x, y, z, hex] cubes, y up, face on +z.
// Poses change only the face and the little arms: idle, blink, speak, hop, cheer. Rendered by render.html.
// Colours are picked to read as the real spice at 64 px; faces follow the site's voxel friends (big dark eyes with a
// white catch-light, pink cheeks, small mouth).

const jitter = (hex, seed, amt = 0.07) => {
  // small per-cube shade change, like the hand-made voxel art on the site
  const r = Math.sin(seed * 12.9898) * 43758.5453; const f = 1 + ((r - Math.floor(r)) - 0.5) * 2 * amt;
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};

class Grid {
  constructor() { this.m = new Map(); }
  set(x, y, z, c) { this.m.set(`${x},${y},${z}`, [x, y, z, c]); }
  get(x, y, z) { return this.m.get(`${x},${y},${z}`); }
  del(x, y, z) { this.m.delete(`${x},${y},${z}`); }
  // the front-most cube in a column (largest z) at x, y
  front(x, y) { let best = null; for (const v of this.m.values()) if (v[0] === x && v[1] === y && (!best || v[2] > best[2])) best = v; return best; }
  paint(x, y, c, depth = 0) { const f = this.front(x, y); if (f) { this.set(x, y, f[2] + depth, c); } }
  list() { return [...this.m.values()]; }
}

// face drawn onto the front surface; cx = centre column, ey = eye row
function face(g, pose, { cx = 0, ey = 0, gap = 3, skin }) {
  const L = cx - gap - 3, R = cx + gap;           // left-eye and right-eye left columns (eyes are 3 wide)
  const eye = (x0) => {
    if (pose === "blink") { for (let dx = 0; dx < 3; dx++) g.paint(x0 + dx, ey - 1, "#1b1410", 1); return; }
    if (pose === "cheer") { g.paint(x0, ey - 1, "#1b1410", 1); g.paint(x0 + 1, ey, "#1b1410", 1); g.paint(x0 + 2, ey, "#1b1410", 1); g.paint(x0 + 3, ey - 1, "#1b1410", 1); return; }
    if (pose === "blink") return;
    for (let dx = 0; dx < 3; dx++) for (let dy = -1; dy < 2; dy++) g.paint(x0 + dx, ey + dy, "#1b1410", 1);
    g.paint(x0, ey + 1, "#ffffff", 1);             // catch-light, top left
  };
  eye(L); eye(R);
  g.paint(L - 1, ey - 2, "#f08a8a", 1); g.paint(L - 2, ey - 2, "#f08a8a", 1);   // cheeks
  g.paint(R + 3, ey - 2, "#f08a8a", 1); g.paint(R + 4, ey - 2, "#f08a8a", 1);
  const my = ey - 3;
  if (pose === "speak" || pose === "cheer") {
    g.paint(cx - 1, my, "#7a2020", 1); g.paint(cx, my, "#7a2020", 1);
    g.paint(cx - 1, my - 1, "#e86b6b", 1); g.paint(cx, my - 1, "#e86b6b", 1);
  } else if (pose === "hop") {
    g.paint(cx, my, "#7a2020", 1); g.paint(cx - 1, my, "#7a2020", 1);
  } else {
    g.paint(cx - 1, my, "#7a2020", 1); g.paint(cx, my, "#7a2020", 1);
    g.paint(cx - 2, my + 1, "#7a2020", 1); g.paint(cx + 1, my + 1, "#7a2020", 1);  // small smile
  }
  void skin;
}

// stubby arms: idle down, hop out, cheer up; z is the arm's depth row
function arms(g, pose, { x0, x1, y, z, c }) {
  const arm = (x, dir) => {
    const pts = pose === "cheer" ? [[0, 0], [1, 1], [1, 2], [2, 3], [2, 4]]
      : pose === "hop" ? [[0, 0], [1, 0], [2, 1], [3, 1]]
      : [[0, 0], [1, -1], [1, -2], [1, -3]];
    for (const [dx, dy] of pts) for (let t = 0; t < 2; t++) g.set(x + dir * dx, y + dy, z + t, jitter(c, x * 7 + dy * 3 + t));
  };
  arm(x0, -1); arm(x1, 1);
}
function feet(g, { xs, y, z, c }) { for (const x of xs) for (let dx = 0; dx < 2; dx++) for (let dz = 0; dz < 3; dz++) g.set(x + dx, y, z + dz, jitter(c, x + dz)); }

// ---- 1. green cardamom: an upright ribbed pod with a pointed tip and a little stalk ----------------------------
export function cardamom(pose) {
  const g = new Grid();
  const RY = 11, RX = 7, RZ = 6;
  for (let y = -RY; y <= RY + 2; y++) for (let x = -RX; x <= RX; x++) for (let z = -RZ; z <= RZ; z++) {
    const yy = y > RY - 3 ? (y - (RY - 3)) * 1.9 + (RY - 3) : y;       // taper to a point at the top
    const k = (x / RX) ** 2 + (yy / RY) ** 2 + (z / RZ) ** 2;
    if (k > 1) continue;
    const ang = Math.atan2(z, x);
    const rib = Math.abs(Math.sin(ang * 1.5 - Math.PI / 4)) < 0.16;    // three long ridges, two flanking the face
    const base = rib ? "#5d8a33" : y > 4 ? "#a3c766" : "#88b24f";
    g.set(x, y, z, jitter(base, x * 31 + y * 17 + z));
  }
  for (let y = -RY - 2; y < -RY + 1; y++) g.set(0, y, 0, jitter("#a58a52", y));   // stalk
  let top = -99; for (const [x, y, z] of g.list()) if (x === 0 && z === 0 && y > top) top = y;
  g.set(0, top + 1, 0, "#6f9a3a"); g.set(0, top + 2, 0, "#5d8a33");                 // pointed tip
  face(g, pose, { cx: 0, ey: 1, gap: 2 });
  arms(g, pose, { x0: -RX - 1, x1: RX + 1, y: -2, z: -1, c: "#88b24f" });
  feet(g, { xs: [-4, 2], y: -RY - 1, z: -1, c: "#6f9a3a" });
  return g.list();
}

// ---- 2. turmeric root: a knobbly ringed rhizome with one bright cut finger ----------------------------------
export function turmeric(pose) {
  const g = new Grid();
  const blob = (cx, cy, cz, rx, ry, rz, skin) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) for (let z = -rz; z <= rz; z++) {
      if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 > 1) continue;
      const ring = ((y + cy + 40) % 4) === 0;                          // the root's rings
      g.set(cx + x, cy + y, cz + z, jitter(ring ? "#9a6224" : skin, (cx + x) * 13 + (cy + y) * 7 + z));
    }
  };
  blob(0, 0, 0, 8, 9, 6, "#c98a3a");                 // body
  blob(7, 6, -1, 4, 3, 3, "#c98a3a");                // finger out to the right
  blob(10, 9, -1, 2, 3, 2, "#c4843a");               // its tip, cut
  blob(-5, 8, -2, 2, 2, 2, "#c4843a");               // small bud top-left
  // cut top of the right finger shows the orange inside
  for (let x = 8; x <= 12; x++) for (let z = -3; z <= 1; z++) { g.del(x, 12, z); if (g.get(x, 11, z)) g.set(x, 11, z, jitter("#f39a1d", x + z, 0.05)); }
  face(g, pose, { cx: 0, ey: 1, gap: 2 });
  arms(g, pose, { x0: -9, x1: 9, y: -3, z: -1, c: "#c98a3a" });
  feet(g, { xs: [-4, 2], y: -10, z: -1, c: "#9a6224" });
  return g.list();
}

// ---- 3. star anise: an eight-pointed star of boat-shaped pods, a shiny seed in each, face on the hub ---------
export function staranise(pose) {
  const g = new Grid();
  const R = 12, T = 3;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const r = Math.hypot(x, y); if (r > R) continue;
    const a = Math.atan2(y, x) + Math.PI / 8;                          // a point straight up
    const s = Math.abs(Math.cos(a * 4));                               // 1 on a point, 0 between
    const reach = 5 + 7 * s ** 1.6;
    if (r > reach) continue;
    const th = r < 5 ? T : Math.max(1, Math.round(T * (1 - (r - 5) / 9) + 0.6));
    for (let z = -th; z <= th; z++) {
      const seed = r > 6 && r < 9 && s > 0.8 && z === th;              // glossy seed showing in each pod
      const edge = r > reach - 1.2;
      const c = seed ? "#b77a3e" : edge ? "#5a2c17" : r < 4.5 ? "#8e4a28" : "#7a3d20";
      g.set(x, y, z, jitter(c, x * 19 + y * 5 + z));
    }
  }
  face(g, pose, { cx: 0, ey: 1, gap: 2 });
  if (pose === "cheer" || pose === "hop") arms(g, pose, { x0: -5, x1: 5, y: -4, z: 3, c: "#8e4a28" });
  return g.list();
}

export const CHARACTERS = { cardamom, turmeric, staranise };
export const POSES = ["idle", "blink", "speak", "hop", "cheer"];
