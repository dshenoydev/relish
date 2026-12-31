// Option A: the picture model runs in this browser (docs/plate-scan.md). It is fetched only when Scan is used.
// SigLIP2 base (Google, Apache-2.0), picture half only. The text half was run once offline over our dish names, and its
// vectors are in vectors.json (scripts/scan/eval_modal.py), so the model can only answer with a name from our list.
// The photo never leaves the device: the only request is for the model file itself.
import VEC from "./vectors.json";

const BASE = `https://huggingface.co/${VEC.repo}/resolve/${VEC.revision}/onnx/`;
export const MODEL_MB = VEC.mb;
const SIZE = 224;
const NOT_FOOD = "not-food";

const LABELS = VEC.labels.map(({ id, v }) => {
  const raw = Int8Array.from(atob(v), (c) => (c.charCodeAt(0) << 24) >> 24);
  const n = Math.hypot(...raw) || 1;
  return { id, v: Float32Array.from(raw, (x) => x / n) };
});

let ready = null;

// Keeps the model on the device after the first fetch, so it is not fetched again.
async function fetchModel(url, onProgress) {
  let cache = null;
  try { cache = await caches.open("relish-scan-model"); const hit = await cache.match(url); if (hit) return new Uint8Array(await hit.arrayBuffer()); } catch { /* private mode */ }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error("model fetch " + res.status);
  const total = Number(res.headers.get("content-length")) || MODEL_MB * 1e6;
  const reader = res.body.getReader();
  const parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    onProgress?.(Math.min(99, Math.round((got / total) * 100)));
  }
  const bytes = new Uint8Array(await new Blob(parts).arrayBuffer());
  try { await cache?.put(url, new Response(bytes, { headers: { "content-type": "application/octet-stream" } })); } catch { /* no room */ }
  return bytes;
}

export function loadRecogniser(onProgress) {
  if (!ready) {
    ready = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.numThreads = 1;   // more threads need cross-origin isolation headers, which the site does not send
      ort.env.wasm.proxy = false;
      const bytes = await fetchModel(BASE + VEC.file, onProgress);
      const session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
      return { ort, session, device: "wasm" };
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

/** A square around a marked food, as the model sees it (padded with black where it leaves the photo). */
export function cropCanvas(photo, x, y, r) {
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const side = 2 * r;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingQuality = "high";
  g.drawImage(photo, x - r, y - r, side, side, 0, 0, SIZE, SIZE);
  return c;
}

async function embed(canvas) {
  const { ort, session } = await loadRecogniser();
  const px = canvas.getContext("2d").getImageData(0, 0, SIZE, SIZE).data;
  const data = new Float32Array(3 * SIZE * SIZE);
  for (let i = 0; i < SIZE * SIZE; i++) for (let c = 0; c < 3; c++) data[c * SIZE * SIZE + i] = px[i * 4 + c] / 127.5 - 1;
  const out = await session.run({ pixel_values: new ort.Tensor("float32", data, [1, 3, SIZE, SIZE]) });
  const v = out.pooler_output.data;
  const n = Math.hypot(...v) || 1;
  return Float32Array.from(v, (x) => x / n);
}

/** Dish scores for one picture vector: a softmax over all our names, best wording per dish. */
export function rank(vec, labels = LABELS, scale = VEC.scale) {
  const best = new Map();
  for (const l of labels) {
    let dot = 0;
    for (let i = 0; i < l.v.length; i++) dot += l.v[i] * vec[i];
    if (!best.has(l.id) || dot > best.get(l.id)) best.set(l.id, dot);
  }
  const top = Math.max(...best.values());
  const exp = [...best].map(([id, s]) => [id, Math.exp(scale * (s - top)), s]);
  const sum = exp.reduce((a, [, e]) => a + e, 0);
  return exp.map(([id, e, sim]) => ({ id, score: e / sum, sim })).sort((a, b) => b.score - a.score);
}

/** Up to three dishes this patch might be, best first. */
export async function guess(canvas) {
  return rank(await embed(canvas)).filter((h) => h.id !== NOT_FOOD).slice(0, 3);
}

/** Places on the plate worth a look: the middle and a ring of six, in plate radii. */
export const REGIONS = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [0.56 * Math.cos((i * Math.PI) / 3), 0.56 * Math.sin((i * Math.PI) / 3)])];
export const REGION_R = 0.34;

/** Likely foods over the whole plate: one mark per dish, never more than five, each still to be confirmed. */
export async function suggest(photo, ring, onStep) {
  const found = [];
  let i = 0;
  for (const [dx, dy] of REGIONS) {
    await new Promise((r) => setTimeout(r, 30));   // let the page paint and take taps between looks
    const at = { x: ring.x + dx * ring.r, y: ring.y + dy * ring.r, r: REGION_R * ring.r };
    const all = rank(await embed(cropCanvas(photo, at.x, at.y, at.r)));
    onStep?.(++i, REGIONS.length);
    if (all[0].id === NOT_FOOD || all[0].sim < VEC.minSim) continue;
    found.push({ ...at, sim: all[0].sim, id: all[0].id, guesses: all.filter((h) => h.id !== NOT_FOOD).slice(0, 3) });
  }
  found.sort((a, b) => b.sim - a.sim);
  return found.filter((f, k) => found.findIndex((g) => g.id === f.id) === k).slice(0, 5);
}
