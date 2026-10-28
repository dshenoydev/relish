// POST /api/activities  { lat?, lon?, place?, interests: string[], radiusKm }
//   -> { venues, picks, planB, free, explanation: { text, by: "ai"|"template" }, links, center, placeLabel, attribution }
//
// The Activity Finder ("Future You"). Finds real places near the reader from OpenStreetMap (Overpass API), ranks them
// with a fixed rule (functions/_lib/activities.js: rankVenues), picks "your three for the next 3 months" + Plan B,
// and optionally asks Groq to write 2-3 warm sentences about THAT list. Groq never chooses or names places: its text
// is checked against the venue names (guardExplanation) and replaced by a template sentence if anything looks off.
//
// Privacy: the location arrives in the POST body (never a URL we build), is rounded to 3 decimals (~100 m), is not
// logged and is not stored. The Cache API key is a SHA-256 hash of the rounded query, so it holds no readable
// location. A typed place is geocoded once by Nominatim (cached a day, so repeats don't hit Nominatim again).
//
// Data sources and their policies:
//   Overpass  https://overpass-api.de/api/interpreter  (POST; free; be gentle; results ODbL, attribute OSM)
//   Nominatim https://nominatim.openstreetmap.org/search (usage policy: identifying User-Agent, max 1 req/s, cache
//             results, no autocomplete/bulk: https://operations.osmfoundation.org/policies/nominatim/)
//
// Env:  GROQ_API_KEY  (optional here; without it the explanation is the template)
//       GROQ_MODEL    (optional, default openai/gpt-oss-120b, same as /api/chat)
//       SITE_URL      (optional; its host is allowed as an Origin and goes in the User-Agent)
//       OVERPASS_URL  (optional override, e.g. a mirror)
//       RL            (optional Workers rate-limit binding)
//
// Local testing: `vite` alone does not run functions. Build once, then `npx wrangler pages dev dist` (put
// GROQ_API_KEY in .dev.vars if you want the AI sentence) and open the page wrangler prints. The pure helpers are
// tested without a server by `node scripts/you/test-finder.mjs`.

import { json, sha256 } from "../_lib/http.js";
import {
  ATTRIBUTION, INTEREST_BY_ID, parseRequest, buildOverpassQuery, processElements, recommend,
  templateExplanation, guardExplanation, meetupLinks, round,
} from "../_lib/activities.js";

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const MAX_BODY = 4 * 1024;
const DAY = 86400;
const CACHE_HOST = "https://relish-activities.cache";

const hits = new Map();
async function allowed(env, ip) {
  try {
    if (env.RL?.limit) return (await env.RL.limit({ key: `activities:${ip}` })).success;
  } catch (_) { /* fail open */ }
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length <= 8;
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

const userAgent = (env) => `Relish/1.0 (activity finder; ${env.SITE_URL || "https://relish-nutrient-atlas.pages.dev"})`;

async function fetchWithTimeout(url, init, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctl.signal }); } finally { clearTimeout(timer); }
}

// ---- Cache API (best effort; a no-op where the cache isn't available) ------------------------------------------
async function cacheGet(key) {
  try {
    const hit = await caches.default.match(`${CACHE_HOST}/${key}`);
    return hit ? await hit.json() : null;
  } catch { return null; }
}
async function cachePut(key, value, waitUntil) {
  try {
    const res = new Response(JSON.stringify(value), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${DAY}` } });
    const p = caches.default.put(`${CACHE_HOST}/${key}`, res);
    if (waitUntil) waitUntil(p); else await p;
  } catch { /* ignore */ }
}

// Nominatim allows 1 request/second. This per-isolate gate keeps one isolate under that; the day-long cache keeps
// repeat searches off Nominatim entirely. Heavy traffic would need our own geocoder (see the report/README).
let lastNominatim = 0;
async function geocode(place, env, waitUntil) {
  const key = `geo-${await sha256(place.toLowerCase())}`;
  const cached = await cacheGet(key);
  if (cached) return cached;
  const wait = lastNominatim + 1100 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastNominatim = Date.now();
  const params = new URLSearchParams({ q: place, format: "jsonv2", limit: "1", addressdetails: "0" });
  // This is a server-to-server GET to Nominatim (their API takes the query in the URL). It is not a URL our site
  // builds for the browser, and nothing about the reader except the typed place goes into it.
  const res = await fetchWithTimeout(`${NOMINATIM_URL}?${params}`, { headers: { "user-agent": userAgent(env), "accept-language": "en" } }, 8000);
  if (!res.ok) throw Object.assign(new Error("geocode"), { status: res.status });
  const arr = await res.json();
  const hit = Array.isArray(arr) && arr[0];
  const out = hit ? { lat: round(Number(hit.lat), 3), lon: round(Number(hit.lon), 3), label: String(hit.display_name || place).split(",").slice(0, 3).join(",").slice(0, 120) } : { none: true };
  await cachePut(key, out, waitUntil);
  return out;
}

// The main Overpass instance sometimes refuses requests from cloud IP ranges, so fall through public mirrors
// (listed on https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances) before giving up.
const OVERPASS_MIRRORS = ["https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];

async function overpass(q, env) {
  const urls = [env.OVERPASS_URL || OVERPASS_URL, ...OVERPASS_MIRRORS];
  let res = null;
  let lastStatus = 0;
  for (const url of urls) {
    try {
      res = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": userAgent(env), accept: "application/json" },
        body: `data=${encodeURIComponent(q)}`,
      }, 12000);
      if (res.ok) break;
      lastStatus = res.status;
      console.log("overpass instance status", res.status);
    } catch (e) {
      lastStatus = 0;
      console.log("overpass instance error", e?.name || "network");
    }
    res = null;
  }
  if (!res) throw Object.assign(new Error("overpass"), { status: lastStatus || 502 });
  const data = await res.json();
  if (data.remark && /runtime error|timed out|out of memory/i.test(data.remark) && !(data.elements || []).length) {
    throw Object.assign(new Error("overpass"), { status: 504 });
  }
  return data.elements || [];
}

// ---- Groq: 2-3 sentences about the list we already chose ---------------------------------------------------
async function aiExplanation(env, rec, byId) {
  if (!env.GROQ_API_KEY) return null;
  const brief = (id) => { const v = byId[id]; return v && { name: v.name, activity: INTEREST_BY_ID[v.kind]?.label, distance_km: v.distanceKm, free_public_space: v.costTier === "free" }; };
  const list = { three_to_try: rec.picks.map(brief).filter(Boolean), plan_b: rec.planB.map(brief).filter(Boolean), free_option: rec.free ? brief(rec.free) : null };
  if (!list.three_to_try.length) return null;
  const model = env.GROQ_MODEL || DEFAULT_MODEL;
  const thinks = model.startsWith("openai/gpt-oss");
  const system = `You write two or three short, warm sentences for Relish ("advice from your older sister, the one who reads") explaining a plan to try some activities for the next 3 months.
RULES, never break them:
- Mention ONLY the place names given in the JSON, spelled exactly as given. Never name any other place, brand, person, city or website.
- No prices, costs, fees, opening hours, days, times, ratings, reviews or claims about how good a place is. You only know names, activity type and distance.
- No digits at all except in "3 months". Write numbers as words.
- Say: try the three for the next 3 months, roughly one a week each, and keep whichever sticks; if one falls through, Plan B is there. If there is a free option, you may say it costs nothing because it is a public space.
- Plain text only: no markdown, no lists, no emoji, no quotes. Under 70 words.
- Never mention weight, calories or body shape. Moving is for feeling good and meeting people.`;
  try {
    const res = await fetchWithTimeout(GROQ_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${env.GROQ_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, { role: "user", content: JSON.stringify(list) }],
        max_completion_tokens: thinks ? 700 : 220,
        temperature: 0.3,
        ...(thinks ? { reasoning_effort: "low" } : {}),
      }),
    }, 9000);
    if (!res.ok) { console.log("groq status", res.status); return null; }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    const venues = [...rec.picks, ...rec.planB, rec.free].filter(Boolean).map((id) => byId[id]).filter(Boolean);
    return guardExplanation(text, venues);
  } catch {
    return null;
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const waitUntil = (p) => { try { context.waitUntil(p); } catch { /* not available: let it run */ } };
  if (!originOk(request, env)) return json(403, { error: "This only answers from the Relish site itself." });
  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_BODY) return json(413, { error: "That request is too big." });
  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json(413, { error: "That request is too big." });
    body = JSON.parse(text);
  } catch {
    return json(400, { error: "Something went wrong sending that. Try again." });
  }
  const parsed = parseRequest(body);
  if (!parsed.ok) return json(400, { error: parsed.error });
  const q = parsed.value;

  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  if (!(await allowed(env, ip))) return json(429, { error: "That's a lot of searches. Give it a minute and try again." });

  let center = q.lat != null ? { lat: q.lat, lon: q.lon } : null;
  let placeLabel = null;
  if (!center) {
    try {
      const g = await geocode(q.place, env, waitUntil);
      if (g.none) return json(404, { error: "We couldn't find that place. Try a town or neighbourhood name, maybe with the city." });
      center = { lat: g.lat, lon: g.lon };
      placeLabel = g.label;
    } catch (e) {
      console.log("nominatim status", e?.status || "network");
      return json(503, { error: "The place search is busy. Try again in a minute, or use your location." });
    }
  }

  const key = `act-${await sha256(JSON.stringify([center.lat, center.lon, q.radiusKm, [...q.interests].sort()]))}`;
  let result = await cacheGet(key);
  if (!result) {
    let elements;
    try {
      elements = await overpass(buildOverpassQuery({ ...center, radiusKm: q.radiusKm, interests: q.interests }), env);
    } catch (e) {
      console.log("overpass status", e?.status || "network");
      return json(503, { error: "OpenStreetMap's search (Overpass) is busy. Try again in a minute." });
    }
    const venues = processElements(elements, center, q.interests);
    const rec = recommend(venues);
    const byId = Object.fromEntries(venues.map((v) => [v.id, v]));
    const ai = await aiExplanation(env, rec, byId);
    result = {
      venues,
      ...rec,
      explanation: ai ? { text: ai, by: "ai" } : { text: templateExplanation(rec, byId), by: "template" },
      interests: q.interests,
      radiusKm: q.radiusKm,
    };
    await cachePut(key, result, waitUntil);
  }

  return json(200, { ...result, links: meetupLinks(q.interests), placeLabel, attribution: ATTRIBUTION });
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
