// Voxel models for the first-visit flow (/start): floating foods and the playful guide.
// CSS 3D only (no WebGL, no downloads): each voxel is a cube of up to six faces, and a face is drawn only when the
// neighbouring cell is empty (face culling), which keeps a model to a few hundred elements. Models are generated
// from simple shapes so they stay editable as numbers, not art files. Reduced motion: models still render, static.
import { useMemo } from "react";

const PAL = {
  mango: "#f4a62a", mango2: "#e8862a", leaf: "#4f9a4a", stem: "#6b4a2b",
  cup: "#f3ede2", cup2: "#d9cfbf", chai: "#b9773e", roti: "#e9c27f", roti2: "#c98f4a",
  laddoo: "#f0a531", laddoo2: "#d98a1f", dal: "#f2c14e", bowl: "#7c5a3a", rice: "#fbf7ee",
  eye: "#2a1d12", blush: "#f08b7a", steam: "#ffffff",
};

const k = (x, y, z) => x + "," + y + "," + z;

function ellipsoid(a, b, c, col, col2, oy = 0) {
  const out = [];
  for (let x = -Math.ceil(a); x <= Math.ceil(a); x++)
    for (let y = -Math.ceil(b); y <= Math.ceil(b); y++)
      for (let z = -Math.ceil(c); z <= Math.ceil(c); z++)
        if ((x * x) / (a * a) + (y * y) / (b * b) + (z * z) / (c * c) <= 1)
          out.push([x, y + oy, z, (x + y + z) % 3 === 0 && col2 ? col2 : col]);
  return out;
}

function cylinder(r, h, col, { hollow = false, y0 = 0, col2 } = {}) {
  const out = [];
  for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
    for (let z = -Math.ceil(r); z <= Math.ceil(r); z++) {
      const d = x * x + z * z;
      if (d > r * r) continue;
      for (let y = y0; y < y0 + h; y++) {
        const edge = d > (r - 1) * (r - 1);
        if (hollow && !edge && y > y0) continue;
        out.push([x, y, z, col2 && (x * 7 + z * 3) % 5 === 0 ? col2 : col]);
      }
    }
  return out;
}

export const MODELS = {
  mango: () => [
    ...ellipsoid(2.2, 2.9, 1.9, PAL.mango, PAL.mango2),
    [0, 3, 0, PAL.stem], [1, 4, 0, PAL.leaf], [2, 4, 0, PAL.leaf], [2, 5, 0, PAL.leaf],
  ],
  chai: () => [
    ...cylinder(2.3, 4, PAL.cup, { hollow: true, col2: PAL.cup2 }),
    ...cylinder(1.4, 1, PAL.chai, { y0: 3 }),
    [3, 1, 0, PAL.cup], [3, 2, 0, PAL.cup], [4, 1, 0, PAL.cup], [4, 2, 0, PAL.cup],
  ],
  roti: () => cylinder(3.2, 1, PAL.roti, { col2: PAL.roti2 }),
  laddoo: () => ellipsoid(1.7, 1.7, 1.7, PAL.laddoo, PAL.laddoo2),
  dal: () => [
    ...cylinder(2.6, 2, PAL.bowl, { hollow: true }),
    ...cylinder(1.8, 1, PAL.dal, { y0: 1 }),
  ],
  // the playful guide: a small mango with a face (eyes and cheeks are voxels on the front, z = +2)
  guide: () => {
    const body = ellipsoid(2.2, 2.6, 1.9, PAL.mango, null);
    const face = [[-1, 1, 2, PAL.eye], [1, 1, 2, PAL.eye], [-2, 0, 2, PAL.blush], [2, 0, 2, PAL.blush]];
    const keyed = new Map(body.map((v) => [k(v[0], v[1], v[2]), v]));
    for (const f of face) keyed.set(k(f[0], f[1], f[2]), f);
    return [...keyed.values(), [0, 3, 0, PAL.stem], [1, 4, 0, PAL.leaf], [2, 4, 0, PAL.leaf]];
  },
};

const FACES = [
  ["t", 0, 1, 0, "rotateX(90deg)"],
  ["b", 0, -1, 0, "rotateX(-90deg)"],
  ["f", 0, 0, 1, ""],
  ["k", 0, 0, -1, "rotateY(180deg)"],
  ["r", 1, 0, 0, "rotateY(90deg)"],
  ["l", -1, 0, 0, "rotateY(-90deg)"],
];

export function Voxel({ model, size = 10, className = "", label }) {
  const faces = useMemo(() => {
    const vox = (MODELS[model] || MODELS.mango)();
    const has = new Set(vox.map((v) => k(v[0], v[1], v[2])));
    const out = [];
    vox.forEach(([x, y, z, col], n) => {
      for (const [id, dx, dy, dz, rot] of FACES) {
        if (has.has(k(x + dx, y + dy, z + dz))) continue;
        out.push({ key: n + id, x, y, z, col, id, rot });
      }
    });
    return out;
  }, [model]);
  return (
    <div className={"vx " + className} style={{ "--s": size + "px" }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <div className="vx-model">
        {faces.map((f) => (
          <i key={f.key} className={"vx-f vx-" + f.id}
            style={{ background: f.col, transform: `translate3d(calc(${f.x} * var(--s)), calc(${-f.y} * var(--s)), calc(${f.z} * var(--s))) ${f.rot} translateZ(calc(var(--s) / 2))` }} />
        ))}
      </div>
    </div>
  );
}

// Slow-floating foods behind a scene. Positions are percentages of the stage; depth is a scale.
export function FloatField({ items = DEFAULT_FIELD }) {
  return (
    <div className="vx-field" aria-hidden="true">
      {items.map((it, n) => (
        <div key={n} className="vx-float" style={{ left: it.x + "%", top: it.y + "%", "--d": it.d || 1, "--delay": n * -1.7 + "s" }}>
          <Voxel model={it.m} size={it.s || 9} />
        </div>
      ))}
    </div>
  );
}

const DEFAULT_FIELD = [
  { m: "mango", x: 8, y: 14, s: 9 },
  { m: "chai", x: 80, y: 10, s: 8 },
  { m: "roti", x: 86, y: 64, s: 8 },
  { m: "laddoo", x: 12, y: 72, s: 10 },
  { m: "dal", x: 50, y: 86, s: 7, d: 0.8 },
];
