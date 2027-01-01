// POST /api/mcp: Relish's MCP server, so a person's own agent (Claude, ChatGPT, Gemini…) can read and change their
// active-mode progress. Streamable HTTP transport, stateless, plain JSON responses (no SSE, no session id).
// Spec: https://modelcontextprotocol.io/specification/2025-06-18 (basic/transports, server/tools); 2025-03-26 clients
// are accepted too. JSON-RPC 2.0, one message per POST (batches were dropped in 2025-06-18). GET/DELETE -> 405.
// Auth: Authorization: Bearer rlsh_… (a personal token from /api/active/tokens) on everything except initialize and
// ping; missing or bad -> 401 + WWW-Authenticate. Write tools need the "write" scope (-32001 "read-only token").
// Rules: nothing an agent can do that the page can't; no calories, weight or streaks; safety phrases show the help
// card and change nothing; agent text is data (clipped, control chars stripped, only ever sent to Groq as quoted JSON);
// no affiliate links in agent output. 60 tool calls per token per minute.

import { json, readJson } from "../_lib/http.js";
import { verifyAgent } from "../_lib/auth.js";
import { getState, recordEvent, newBatch, setPrefs, setMode, status, talk, missionsFor, isEligible, reasons,
  MISSION, MISSIONS, clipText, safetyCard, SrvError } from "../_lib/activeSrv.js";
import { validatePrefs, tally } from "../../src/active/core/schema.js";
import INDEX from "../_data/articles-index.json";
import { SITE, SITE_HOST } from "../../src/config/site.js";

const VERSION = "1.0.0";
const SUPPORTED = ["2025-06-18", "2025-03-26"];
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const ART = Object.fromEntries((INDEX.articles || []).map((a) => [a.slug, a]));

const INSTRUCTIONS = "Relish is a whole-foods nutrition library with an 'active mode': small missions (move, cook, set up, sleep, kindness) matched to the person's stated preferences. Rules you must keep: missions are actions, never bodies, so never talk about weight, calories, steps targets or 'burning' anything. There are no streaks and nothing is lost for a missed day; points never decay; the weekly meter stops at the person's own 'enough' and then says done, so never push for more. Rest and kindness missions count the same as movement. Only tick a mission done when the person tells you they did it. If a tool returns a help card (crisis, eating disorder, medical, food money), show its title, body and lines to the person plainly and stop suggesting missions. Articles are linked, not quoted in full.";

const hits = new Map();
function rateOk(id) {
  const now = Date.now();
  const recent = (hits.get(id) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(id, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length <= 60;
}

const obj = (properties = {}, required = []) => ({ type: "object", properties, required, additionalProperties: false });
const TOOLS = [
  { name: "get_status", write: false, description: "The person's active mode (on/off, last day), preferences summary, this week's meter (done vs their own weekly 'enough'; it stops at enough), total points, and the current mission batch titles. Call this first.", inputSchema: obj() },
  { name: "list_missions", write: false, description: "The current batch of missions with every field (title, how-to, minutes, cost, where…) and why each was picked. With all=true, also the ids and titles of every mission that fits their preferences.", inputSchema: obj({ all: { type: "boolean", description: "Also list every eligible mission (id + title)." } }) },
  { name: "complete_mission", write: true, description: "Tick a mission done, only after the person says they did it. mission_id must be in the current batch or fit their preferences. Returns the updated weekly meter. note is optional and is echoed back, not stored.", inputSchema: obj({ mission_id: { type: "string", description: "Mission id from list_missions." }, note: { type: "string", maxLength: 200 } }, ["mission_id"]) },
  { name: "skip_mission", write: true, description: "Skip a mission from the current batch (no penalty, nothing is lost).", inputSchema: obj({ mission_id: { type: "string" } }, ["mission_id"]) },
  { name: "new_batch", write: true, description: "Draw a fresh batch of missions (avoids repeating the last batch).", inputSchema: obj() },
  { name: "set_preferences", write: true, description: "Update preferences. Either text (what the person said, in their words; parsed by Relish's rules, safety-checked) or slots (band hs|college|young|adult, kitchen none|micro|shared|full, equipment[], minutes 5|15|30|60, budget tight|some|ok, likes[], avoid[], mobility full|limited|seated, focus[] of move|cook|setup|sleep|kind, edSafe true for the gentle set). Draws a new batch. A safety hit returns a help card and changes nothing.", inputSchema: obj({ text: { type: "string", maxLength: 2000 }, slots: { type: "object" } }) },
  { name: "set_active_mode", write: true, description: "Switch active mode on or off. until: 'today', 'week' (through Sunday, UTC) or a date YYYY-MM-DD (last day on, at most 90 days ahead); leave out for no end.", inputSchema: obj({ on: { type: "boolean" }, until: { type: "string" } }, ["on"]) },
  { name: "get_shopping_list", write: false, description: "The shopping list from the person's current plan (names and amounts).", inputSchema: obj() },
  { name: "get_meal_plan", write: false, description: "The person's planned meals (date, meal, dish).", inputSchema: obj() },
  { name: "recommend_articles", write: false, description: "Relish articles for the person's goal (in their words) and current preferences. Returns title, one-line summary and URL.", inputSchema: obj({ goal: { type: "string", maxLength: 300 } }) },
  { name: "search_articles", write: false, description: "Search Relish articles by words. Returns title, one-line summary and URL.", inputSchema: obj({ query: { type: "string", maxLength: 300 } }, ["query"]) },
  { name: "get_article", write: false, description: "One article's title, short skim and URL (not the full text; link the person to it).", inputSchema: obj({ slug: { type: "string" } }, ["slug"]) },
];
const BY_NAME = Object.fromEntries(TOOLS.map((t) => [t.name, t]));

// ---------- JSON-RPC plumbing ----------
const rpc = (id, result) => json(200, { jsonrpc: "2.0", id, result });
const rpcErr = (id, code, message, status = 200, headers = {}) => {
  const res = json(status, { jsonrpc: "2.0", id: id ?? null, error: { code, message } });
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
  return res;
};
const ok = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data, isError: false });
const fail = (message) => ({ content: [{ type: "text", text: message }], isError: true });

// ---------- articles ----------
const FOCUS_WORDS = { move: "move more get active", cook: "cook simple meals kitchen", setup: "set up kitchen pantry", sleep: "sleep better", kind: "be kind to myself stress" };
const BAND_WORDS = { hs: "high school teen", college: "college dorm student", young: "first job new city", adult: "busy adult family" };
const card = (a) => ({ slug: a.slug, title: a.title, summary: clipText(a.dek || ART[a.slug]?.skim || "", 160), url: `${SITE}/articles/${a.slug}` });
let REC = null;
const finder = async () => (REC ||= await import("../../src/articles/recommend.js"));

// ---------- tools ----------
async function callTool(name, args, who, env) {
  const db = env.DB, uid = who.uid, by = `agent:${clipText(who.label, 40)}`;
  const meter = (s) => { const t = tally(s, Date.now(), true); return { done: Math.min(t.week, t.perWeek), enough: t.perWeek, reached: t.enough, points: t.points }; };
  const mission = (id) => { const m = ID_RE.test(String(id || "")) ? MISSION[id] : null; return m || null; };

  switch (name) {
    case "get_status": {
      const { state } = await getState(db, uid);
      return ok(status(state));
    }
    case "list_missions": {
      const { state } = await getState(db, uid);
      const out = { missions: missionsFor(state).map((m) => ({ ...m, why: reasons(state, m) })) };
      if (!out.missions.length) out.hint = "No batch yet: call new_batch.";
      if (args.all === true) out.eligible = MISSIONS.filter((m) => isEligible(state, m)).map((m) => ({ id: m.id, title: m.title }));
      return ok(out);
    }
    case "complete_mission": {
      const m = mission(args.mission_id);
      if (!m) return fail("Unknown mission_id. Call list_missions for valid ids.");
      const { state } = await getState(db, uid);
      if (!(state.batch?.missions || []).includes(m.id) && !isEligible(state, m)) return fail("That mission isn't in the current batch and doesn't fit this person's preferences.");
      const res = await recordEvent(db, uid, m.id, "done", by);
      const out = { done: m.title, meter: meter(res.state) };
      if (res.capped) out.message = "Logged. Today's jar and crew counts are full (10 a day), so this one counts for the person only.";
      if (out.meter.reached) out.message = (out.message ? out.message + " " : "") + "The weekly enough is reached: that's done for the week, no need for more.";
      if (args.note) out.note = clipText(args.note, 200);
      return ok(out);
    }
    case "skip_mission": {
      const m = mission(args.mission_id);
      const { state } = await getState(db, uid);
      if (!m || !(state.batch?.missions || []).includes(m.id)) return fail("Only missions in the current batch can be skipped. Call list_missions.");
      const res = await recordEvent(db, uid, m.id, "skip", by);
      return ok({ skipped: m.title, meter: meter(res.state) });
    }
    case "new_batch": {
      const res = await newBatch(db, uid);
      return ok({ batch: missionsFor(res.state).map((x) => ({ id: x.id, title: x.title })) });
    }
    case "set_preferences": {
      const { state } = await getState(db, uid);
      let slots, heard = [];
      if (typeof args.text === "string" && args.text.trim()) {
        if (args.text.length > 2000) return fail("text is limited to 2000 characters.");
        const r = await talk(env, args.text, state.prefs);
        if (r.safety) return ok({ changed: false, help: r.card || { id: r.safety } });
        slots = r.slots; heard = r.heard;
      } else if (args.slots && typeof args.slots === "object" && !Array.isArray(args.slots)) {
        try { slots = validatePrefs({ ...(state.prefs || {}), ...args.slots }); } catch { return fail("slots could not be read."); }
      } else return fail("Give text or slots.");
      const res = await setPrefs(db, uid, slots, { agent: true });
      return ok({ changed: true, heard, prefs: status(res.state).prefs, batch: missionsFor(res.state).map((x) => ({ id: x.id, title: x.title })) });
    }
    case "set_active_mode": {
      if (typeof args.on !== "boolean") return fail("on must be true or false.");
      const res = await setMode(db, uid, args.on, args.until ? clipText(args.until, 10) : null);
      return ok(status(res.state));
    }
    case "get_shopping_list": {
      const { state } = await getState(db, uid);
      const items = (state.snap?.shopping || []).map((x) => ({ name: x.name, qty: x.qty, unit: x.unit }));
      return ok({ items, lines: items.map((x) => [x.qty, x.unit, x.name].filter((v) => v != null && v !== "").join(" ")), updated: state.snap?.at || null, ...(items.length ? {} : { hint: "No shopping list yet: the person builds one on relish.org.uk/plate/build." }) });
    }
    case "get_meal_plan": {
      const { state } = await getState(db, uid);
      const meals = state.snap?.meals || [];
      return ok({ meals, updated: state.snap?.at || null, ...(meals.length ? {} : { hint: `No meal plan yet: the person plans meals on ${SITE_HOST}/plate/build.` }) });
    }
    case "recommend_articles":
    case "search_articles": {
      const { recommend, search } = await finder();
      const q = clipText(name === "search_articles" ? args.query : args.goal, 300);
      if (name === "search_articles" && !q) return fail("query is empty.");
      let query = q;
      if (name === "recommend_articles") {
        const { state } = await getState(db, uid);
        const p = state.prefs;
        query = q || (p ? [BAND_WORDS[p.band], ...p.focus.map((f) => FOCUS_WORDS[f])].join(" ") : "where to start");
        if (p?.edSafe && !q) query = "be kind to myself sleep better";
      }
      const r = recommend(query, { n: 5 });
      if (r.safety) return ok({ help: safetyCard(r.safety) || { id: r.safety }, articles: r.best ? [card(r.best)] : [] });
      const list = name === "search_articles" ? search(q).slice(0, 8) : [r.best, ...r.more].filter(Boolean);
      return ok({ articles: list.map(card) });
    }
    case "get_article": {
      const slug = String(args.slug || "").toLowerCase();
      const a = ID_RE.test(slug) || /^[a-z0-9-]{2,80}$/.test(slug) ? ART[slug] : null;
      if (!a) return fail("No article with that slug. Use search_articles.");
      return ok({ slug: a.slug, title: a.title, kind: a.kind, skim: a.skim, url: `${SITE}/articles/${a.slug}` });
    }
  }
  return null;
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json(503, { error: "not_configured" });
  const hv = request.headers.get("mcp-protocol-version");
  if (hv && !SUPPORTED.includes(hv)) return rpcErr(null, -32600, `Unsupported MCP-Protocol-Version ${clipText(hv, 20)}`, 400);
  const { body, error } = await readJson(request);
  if (error) return rpcErr(null, -32700, "Parse error", error.status === 413 ? 413 : 400);
  if (Array.isArray(body) || !body || typeof body !== "object" || body.jsonrpc !== "2.0") return rpcErr(body?.id, -32600, "Invalid Request");
  const { id, method } = body;
  const params = body.params && typeof body.params === "object" ? body.params : {};
  // notifications and client responses get 202 with no body
  if (id === undefined || id === null || typeof method !== "string") return new Response(null, { status: 202 });

  if (method === "initialize") {
    const asked = String(params.protocolVersion || "");
    return rpc(id, {
      protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "relish", title: "Relish", version: VERSION },
      instructions: INSTRUCTIONS,
    });
  }
  if (method === "ping") return rpc(id, {});

  const who = await verifyAgent(request, env);
  if (!who) return rpcErr(id, -32000, `Unauthorized: send Authorization: Bearer rlsh_… (make a token on ${SITE_HOST}/active).`, 401, { "www-authenticate": 'Bearer realm="relish"' });

  if (method === "tools/list") return rpc(id, { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
  if (method !== "tools/call") return rpcErr(id, -32601, "Method not found");

  const tool = BY_NAME[params.name];
  if (!tool) return rpcErr(id, -32602, `Unknown tool: ${clipText(params.name, 40)}`);
  if (tool.write && !who.scopes.includes("write")) return rpcErr(id, -32001, "read-only token");
  if (!rateOk(who.id)) return rpc(id, fail("Too many calls: 60 a minute per token. Wait a minute and try again."));
  const args = params.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments) ? params.arguments : {};
  try {
    return rpc(id, await callTool(tool.name, args, who, env));
  } catch (e) {
    if (e instanceof SrvError) return rpc(id, fail(`Couldn't do that: ${e.code}.`));
    console.log("mcp tool error", tool.name, e?.message);
    return rpc(id, fail("Something went wrong on Relish's side. Try again."));
  }
}

export function onRequest() {
  const res = json(405, { error: "POST only (stateless MCP, no SSE stream)." });
  res.headers.set("allow", "POST");
  return res;
}
