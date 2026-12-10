// POST /api/active/prefs { text, base? } -> { slots, heard[], safety: null } or { safety: "<card id>", card, slots: null }
// The talk-through: rule parser first (src/active/core/prefsParse.js) with the safety phrases from
// src/articles/lexicon.json; then, only if GROQ_API_KEY is set and some slots are still default, Groq fills those
// slots, schema.validatePrefs decides, and slots the rules heard are never overwritten. Nothing is saved here: the
// page shows "here's what I heard" and saves through PUT /api/active/state. Works signed out; origin-locked like chat.js.

import { json, readJson, originOk } from "../../_lib/http.js";
import { talk, errorBody } from "../../_lib/activeSrv.js";

const hits = new Map();
function allowed(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length <= 20;
}

export async function onRequestPost({ request, env }) {
  if (!originOk(request, env)) return json(403, { error: "forbidden" });
  const { body, error } = await readJson(request);
  if (error) return error;
  const text = typeof body?.text === "string" ? body.text : "";
  if (!text.trim()) return json(400, { error: "empty" });
  if (text.length > 2000) return json(413, { error: "too_long" });
  if (!allowed(request.headers.get("cf-connecting-ip") || "0.0.0.0")) return json(429, { error: "slow_down" });
  try {
    const r = await talk(env, text, body?.base && typeof body.base === "object" ? body.base : null);
    if (r.safety) return json(200, { safety: r.safety, card: r.card, slots: null, heard: [] });
    return json(200, { slots: r.slots, heard: r.heard, safety: null });
  } catch (e) { const { status, body: b } = errorBody(e); return json(status, b); }
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
