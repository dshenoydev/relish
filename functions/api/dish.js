// POST /api/dish  { name }  ->  { dish, serves, ingredients: ["1 cup dry red lentils", …], by: "ai" }  |  { unknown: true }
//
// "Estimate the recipe" on /plate/build (src/plate/build/RecipeImport.jsx). When a reader names a dish the food tables
// don't have ("my mum's sambar"), Groq suggests a typical home ingredient list with household amounts. That is ALL
// it returns: the browser maps every line through the same parser and USDA/IFCT records as a pasted recipe, shows
// unmatched lines as unmatched, and labels the dish "Estimated recipe — check it". No nutrient number comes from here.
//
// Privacy: the dish name is not logged or stored. Origin-locked and rate-limited like /api/activities.
// Env:  GROQ_API_KEY (required; without it the reply is { unknown: true, reason: "off" })
//       GROQ_MODEL   (optional, default openai/gpt-oss-120b, same as /api/chat)
//       SITE_URL     (optional; its host is allowed as an Origin)
//       RL           (optional Workers rate-limit binding)
import { json } from "../_lib/http.js";
import { parseDishRequest, parseDishReply, systemPrompt } from "../_lib/dish.js";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const MAX_BODY = 1024;

const hits = new Map();
async function allowed(env, ip) {
  try {
    if (env.RL?.limit) return (await env.RL.limit({ key: `dish:${ip}` })).success;
  } catch (_) { /* fail open */ }
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length <= 6;
}

function originOk(request, env) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  let host;
  try { host = new URL(origin).hostname; } catch { return false; }
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (host === "relish-nutrient-atlas.pages.dev" || host.endsWith(".relish-nutrient-atlas.pages.dev")) return true;
  if (host === new URL(request.url).hostname) return true;
  if (env.SITE_URL) { try { if (host === new URL(env.SITE_URL).hostname) return true; } catch { /* bad SITE_URL */ } }
  return false;
}

export async function onRequestPost({ request, env }) {
  if (!originOk(request, env)) return json(403, { error: "This only answers from the Relish site itself." });
  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  if (!(await allowed(env, ip))) return json(429, { error: "Too many at once. Try again in a minute." });
  const text = await request.text();
  if (text.length > MAX_BODY) return json(413, { error: "Too long." });
  let body;
  try { body = JSON.parse(text); } catch { return json(400, { error: "Bad request." }); }
  const req = parseDishRequest(body);
  if (req.error) return json(400, { error: req.error });
  if (!env.GROQ_API_KEY) return json(200, { unknown: true, reason: "off" });

  const model = env.GROQ_MODEL || DEFAULT_MODEL;
  const thinks = model.startsWith("openai/gpt-oss");
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      signal: ctl.signal,
      headers: { authorization: `Bearer ${env.GROQ_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt() }, { role: "user", content: JSON.stringify({ dish: req.name }) }],
        max_completion_tokens: thinks ? 900 : 400,
        temperature: 0.2,
        response_format: { type: "json_object" },
        ...(thinks ? { reasoning_effort: "low" } : {}),
      }),
    });
    if (!res.ok) { console.log("dish: groq status", res.status); return json(502, { error: "The recipe helper is busy. Try again soon." }); }
    const data = await res.json();
    const out = parseDishReply(data?.choices?.[0]?.message?.content);
    return json(200, out.unknown ? { unknown: true } : { ...out, by: "ai" });
  } catch {
    return json(504, { error: "The recipe helper took too long. Try again." });
  } finally {
    clearTimeout(timer);
  }
}
