// POST /api/scan  { image: <base64 JPEG>, consent: true } -> { items: [{ id, x, y, r }] }
// Option B of Scan your plate (docs/plate-scan.md). OFF unless SCAN_SERVER === "on" and ANTHROPIC_API_KEY is set; turning
// it on is Amit's decision (money per scan, and the photo goes to Anthropic). Nothing is stored or logged here.
// The model only names foods from our list and says where they are. It gives no nutrient numbers: those come from our tables.
import Anthropic from "@anthropic-ai/sdk";
import { json } from "../_lib/http.js";
import { DISHES } from "../../src/plate/scan/dishes.js";

const MAX_IMAGE = 2_000_000;   // base64 characters, about 1.5 MB of JPEG

export async function onRequestPost({ request, env }) {
  if (env.SCAN_SERVER !== "on" || !env.ANTHROPIC_API_KEY) return json(503, { error: "Online scanning is not switched on." });
  const origin = request.headers.get("origin");
  let from = "";
  try { from = new URL(origin).host; } catch { /* missing or "null" */ }
  if (from !== new URL(request.url).host) return json(403, { error: "Not allowed." });
  // a paid call needs a real limit, not a per-isolate counter: no rate-limit binding, no service
  if (!env.RL?.limit) return json(503, { error: "Online scanning is not set up." });
  if (!(await env.RL.limit({ key: "scan:" + (request.headers.get("cf-connecting-ip") || "?") })).success) return json(429, { error: "Too many scans just now." });
  if (Number(request.headers.get("content-length") || 0) > MAX_IMAGE + 20_000) return json(413, { error: "That photo is too large." });
  let body;
  try {
    const text = await request.text();   // the header can be left out, so measure what arrived
    if (text.length > MAX_IMAGE + 20_000) return json(413, { error: "That photo is too large." });
    body = JSON.parse(text);
  } catch { return json(400, { error: "Bad request." }); }
  const { image, consent } = body || {};
  if (consent !== true) return json(400, { error: "Consent is needed before a photo is sent." });
  if (typeof image !== "string" || image.length > MAX_IMAGE || !/^[A-Za-z0-9+/=]+$/.test(image)) return json(400, { error: "Bad photo." });
  const list = DISHES.map((d) => [d.id, d.name]);   // ours, never the caller's: it goes into the prompt

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const item = { type: "object", additionalProperties: false, required: ["id", "x", "y", "r"], properties: { id: { type: "string", enum: list.map((d) => d[0]) }, x: { type: "number" }, y: { type: "number" }, r: { type: "number" } } };
  let res;
  try {
    res = await client.beta.messages.create({
      model: env.SCAN_MODEL || "claude-opus-5-6",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: { type: "object", additionalProperties: false, required: ["items"], properties: { items: { type: "array", items: item } } } } },
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
        { type: "text", text: "Name the foods visible on this plate, using only ids from this list (id: name):\n" + list.map((d) => `${d[0]}: ${d[1]}`).join("\n") + "\nFor each food give the centre x and y as fractions of the image width and height, and r, the radius of a circle round that food as a fraction of the image width. Leave out anything you cannot see or cannot match." },
      ] }],
    });
  } catch { return json(502, { error: "The online model did not answer." }); }
  if (res.stop_reason !== "end_turn") return json(502, { error: "The online model could not read that photo." });
  try {
    const out = JSON.parse(res.content.find((b) => b.type === "text").text);
    const unit = (v) => Math.min(1, Math.max(0, Number(v) || 0));
    return json(200, { items: out.items.slice(0, 12).map((i) => ({ id: i.id, x: unit(i.x), y: unit(i.y), r: unit(i.r) })) });
  } catch { return json(502, { error: "The online model sent an unreadable answer." }); }
}
