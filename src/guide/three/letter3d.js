// A real solid letter in the page's own typeface: the glyph is drawn with the sentence's computed font, its outline is
// traced from the pixels, and the outline is extruded. No font files are read and nothing in the page is changed.
import { Color, ExtrudeGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, Path, Vector2, Group } from "three";

const PX = 160;   // size the glyph is traced at

function trace(alpha, w, h) {
  // marching squares over "inside = alpha >= 128": segments, then chained into closed loops
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : alpha[(y * w + x) * 4 + 3]);
  const segs = new Map();
  const lerp = (a, b) => (128 - a) / (b - a || 1);
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1);
    const code = (a >= 128 ? 8 : 0) | (b >= 128 ? 4 : 0) | (c >= 128 ? 2 : 0) | (d >= 128 ? 1 : 0);
    if (code === 0 || code === 15) continue;
    const T = () => [x + lerp(a, b), y, `h${x},${y}`], R = () => [x + 1, y + lerp(b, c), `v${x + 1},${y}`];
    const B = () => [x + lerp(d, c), y + 1, `h${x},${y + 1}`], L = () => [x, y + lerp(a, d), `v${x},${y}`];
    // each segment keeps the inside on the same hand, so loops chain head to tail
    const table = { 1: [[B, L]], 2: [[R, B]], 3: [[R, L]], 4: [[T, R]], 5: [[T, L], [B, R]], 6: [[T, B]], 7: [[T, L]], 8: [[L, T]], 9: [[B, T]], 10: [[L, B], [R, T]], 11: [[R, T]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]] };
    for (const [from, to] of table[code]) { const p = from(), q = to(); segs.set(p[2], { p, next: q[2] }); }
  }
  const loops = [];
  while (segs.size) {
    const start = segs.keys().next().value, pts = [];
    for (let k = start; segs.has(k);) { const s = segs.get(k); segs.delete(k); pts.push(new Vector2(s.p[0], s.p[1])); k = s.next; }
    if (pts.length > 6) loops.push(pts);
  }
  return loops;
}
function simplify(pts, eps = 0.9) {
  if (pts.length < 4) return pts;
  const a = pts[0], b = pts[pts.length - 1];
  let far = 0, idx = 0;
  const len = a.distanceTo(b) || 1e-9;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = len < 1e-6 ? pts[i].distanceTo(a) : Math.abs((b.x - a.x) * (a.y - pts[i].y) - (a.x - pts[i].x) * (b.y - a.y)) / len;
    if (d > far) { far = d; idx = i; }
  }
  if (far <= eps) return [a, b];
  return [...simplify(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplify(pts.slice(idx), eps)];
}
const inside = (p, poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++)
    if (poly[i].y > p.y !== poly[j].y > p.y && p.x < ((poly[j].x - poly[i].x) * (p.y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c;
  return c;
};

/**
 * ch in the font of `style` (a computed style). Returns { group, width, height, em } in CSS pixels, the group centred on
 * the glyph's ink, plus `ink`: the ink's centre relative to the glyph's origin on the baseline (y downwards).
 */
export function makeLetter(ch, style) {
  const font = `${style.fontStyle} ${style.fontWeight} ${PX}px ${style.fontFamily}`;
  const c = document.createElement("canvas"); c.width = c.height = PX * 2;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.font = font; g.textBaseline = "alphabetic"; g.fillStyle = "#000";
  const ox = PX * 0.4, oy = PX * 1.4;
  g.fillText(ch, ox, oy);
  const m = g.measureText(ch);
  const loops = trace(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)
    .map((l) => simplify([...l, l[0]]).slice(0, -1)).filter((l) => l.length > 2);
  if (!loops.length) return null;
  const xs = loops.flat().map((p) => p.x), ys = loops.flat().map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = parseFloat(style.fontSize) / PX;
  const flip = (l) => l.map((p) => new Vector2((p.x - cx) * k, -(p.y - cy) * k));
  const depthOf = loops.map((l, i) => loops.filter((o, j) => i !== j && inside(l[0], o)).length);
  const shapes = [];
  loops.forEach((l, i) => {
    if (depthOf[i] % 2) return;
    const s = new Shape(flip(l));
    loops.forEach((h, j) => { if (depthOf[j] === depthOf[i] + 1 && inside(h[0], l)) s.holes.push(new Path(flip(h))); });
    shapes.push(s);
  });
  const em = parseFloat(style.fontSize), depth = em * 0.16;
  const geo = new ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: em * 0.025, bevelSize: em * 0.012, bevelOffset: -em * 0.012, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, -depth / 2);
  const colour = new Color(style.color);
  // the face is unlit, so at rest it is exactly the colour of the text; the sides catch the light as it turns
  const face = new MeshBasicMaterial({ color: colour });
  const side = new MeshStandardMaterial({ color: colour.clone().lerp(new Color("#c9a86a"), 0.55), roughness: 0.55 });
  const group = new Group();
  group.add(new Mesh(geo, [face, side]));
  group.userData.dispose = () => { geo.dispose(); face.dispose(); side.dispose(); };
  return { group, width: (x1 - x0) * k, height: (y1 - y0) * k, em, ink: { x: (cx - ox) * k, y: (cy - oy) * k },
    ascent: m.fontBoundingBoxAscent * k, descent: m.fontBoundingBoxDescent * k };
}
