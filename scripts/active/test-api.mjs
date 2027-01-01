// End-to-end tests for the active-mode server (functions/api/active/*, crews/*, jar, cal, mcp) with no network:
//   - D1 is a shim over node:sqlite (prepare().bind().first()/all()/run(), batch(), exec()) loaded with db/active.sql
//   - Firebase ID tokens are signed with an RSA key made here and injected via env.__TEST_JWKS (env.__TEST = "1")
//   - handlers are called directly with Request objects; GROQ_API_KEY is never set
// Run: node scripts/active/test-api.mjs   -> "test-api ok: N tests"
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { SITE } from "../../src/config/site.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// The Functions import JSON the bundler way (no import attribute); teach Node the same trick.
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json")) {
      return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")};`, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
const load = (p) => import(pathToFileURL(join(ROOT, p)).href);

// ---------- D1 shim ----------
class Stmt {
  constructor(db, sql, args = []) { this.db = db; this.sql = sql; this.args = args; }
  bind(...args) { return new Stmt(this.db, this.sql, args.map((a) => (typeof a === "boolean" ? Number(a) : a === undefined ? null : a))); }
  async first(col) { const r = this.db.prepare(this.sql).get(...this.args); if (!r) return null; const o = { ...r }; return col ? o[col] : o; }
  async all() { return { results: this.db.prepare(this.sql).all(...this.args).map((r) => ({ ...r })), success: true, meta: {} }; }
  async run() { const r = this.db.prepare(this.sql).run(...this.args); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; }
}
function makeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(join(ROOT, "db", "active.sql"), "utf8"));
  return {
    raw: db,
    prepare: (sql) => new Stmt(db, sql),
    async batch(stmts) {
      db.exec("BEGIN");
      try { const out = []; for (const s of stmts) out.push(await s.run()); db.exec("COMMIT"); return out; }
      catch (e) { db.exec("ROLLBACK"); throw e; }
    },
    async exec(sql) { db.exec(sql); return { count: 1 }; },
  };
}

// ---------- fake Firebase ----------
const PID = "relish-test";
const b64u = (buf) => Buffer.from(buf).toString("base64url");
const enc = (o) => b64u(Buffer.from(JSON.stringify(o)));
const alg = { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" };
const keys = await crypto.subtle.generateKey(alg, true, ["sign", "verify"]);
const rogue = await crypto.subtle.generateKey(alg, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", keys.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
async function idToken(uid, over = {}, key = keys.privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const claims = { iss: `https://securetoken.google.com/${PID}`, aud: PID, sub: uid, iat: now - 10, exp: now + 3600, auth_time: now - 10, ...over };
  const head = enc({ alg: "RS256", kid: "k1", typ: "JWT" }), body = enc(claims);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${body}`));
  return `${head}.${body}.${b64u(sig)}`;
}

const DB = makeD1();
const env = { DB, FIREBASE_PROJECT_ID: PID, __TEST: "1", __TEST_JWKS: { keys: [jwk] }, SITE_URL: SITE };

const H = {
  state: await load("functions/api/active/state.js"),
  tokens: await load("functions/api/active/tokens.js"),
  tokenId: await load("functions/api/active/tokens/[id].js"),
  cal: await load("functions/api/active/cal.js"),
  feed: await load("functions/api/cal/[token].js"),
  prefs: await load("functions/api/active/prefs.js"),
  me: await load("functions/api/active/me.js"),
  crews: await load("functions/api/crews/index.js"),
  join: await load("functions/api/crews/join.js"),
  leave: await load("functions/api/crews/leave.js"),
  mine: await load("functions/api/crews/mine.js"),
  jar: await load("functions/api/jar.js"),
  mcp: await load("functions/api/mcp.js"),
};
const { mergeStates, defaultState } = await load("src/active/core/schema.js");
const { MISSIONS } = await load("functions/_lib/activeSrv.js");

const BASE = SITE;
function req(path, { method = "GET", token, body, headers = {} } = {}) {
  const h = { ...headers };
  if (token) h.authorization = `Bearer ${token}`;
  if (body !== undefined) h["content-type"] = "application/json";
  return new Request(BASE + path, { method, headers: h, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) });
}
async function call(handler, path, opts = {}, e = env, params = {}) {
  const res = await handler({ request: req(path, opts), env: e, params });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data, headers: res.headers, text };
}

// ---------- harness ----------
let n = 0;
const fails = [];
function ok(cond, name, extra) { n++; if (!cond) fails.push(`${name}${extra !== undefined ? ` -> ${JSON.stringify(extra).slice(0, 300)}` : ""}`); }

let seq = 0;
const now = Date.now();
const entry = (m, kind = "done", at = now) => ({ id: `e${++seq}`, m, at, by: "me", kind });
const stateWith = (log = [], extra = {}) => ({ ...defaultState(), log, ...extra });

// ===== auth =====
{
  const r1 = await call(H.state.onRequestGet, "/api/active/state");
  ok(r1.status === 401, "auth: no token -> 401", r1);
  const r2 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u1", { aud: "someone-else" }) });
  ok(r2.status === 401, "auth: wrong aud -> 401", r2);
  const r3 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u1", { exp: Math.floor(Date.now() / 1000) - 3600 }) });
  ok(r3.status === 401, "auth: expired -> 401", r3);
  const r4 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u1", {}, rogue.privateKey) });
  ok(r4.status === 401, "auth: bad signature -> 401", r4);
  const r5 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u1", { iss: "https://evil.example" }) });
  ok(r5.status === 401, "auth: wrong iss -> 401", r5);
  const r6 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("") });
  ok(r6.status === 401, "auth: empty sub -> 401", r6);
  const r7 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u1") }, { ...env, FIREBASE_PROJECT_ID: "" });
  ok(r7.status === 503 && r7.data.error === "not_configured", "auth: no FIREBASE_PROJECT_ID -> 503", r7);
  const r8 = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u1") }, { ...env, __TEST: "0" });
  ok(r8.status === 401, "auth: test keys ignored unless __TEST=1", r8.status);
}

// ===== state =====
const tA = await idToken("userA");
const M = MISSIONS.map((m) => m.id);
{
  const g = await call(H.state.onRequestGet, "/api/active/state", { token: tA });
  ok(g.status === 200 && g.data.ver === 0 && g.data.state.v === 1, "state: new user gets default state ver 0", g.data);
  const same0 = await call(H.state.onRequestGet, "/api/active/state?ver=0", { token: tA });
  ok(same0.data.same === true && same0.data.ver === 0, "state: ?ver=0 same for new user", same0.data);

  const p1 = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: { state: stateWith([entry(M[0])]), baseVer: 0 } });
  ok(p1.status === 200 && p1.data.ver === 1 && p1.data.counted === 1, "state: first PUT -> ver 1, counted 1", p1.data);

  const same = await call(H.state.onRequestGet, "/api/active/state?ver=1", { token: tA });
  ok(same.data.same === true && same.data.ver === 1 && !same.data.state, "state: ?ver=1 -> same", same.data);
  const diff = await call(H.state.onRequestGet, "/api/active/state?ver=0", { token: tA });
  ok(diff.data.ver === 1 && diff.data.state.log.length === 1, "state: stale ?ver returns state", diff.data);

  const local = stateWith([entry(M[1])]);
  const c = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: { state: local, baseVer: 0 } });
  ok(c.status === 409 && c.data.ver === 1 && c.data.state.log.length === 1, "state: stale baseVer -> 409 with current", c.data);
  const merged = mergeStates(local, c.data.state);
  const p2 = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: { state: merged, baseVer: c.data.ver } });
  ok(p2.status === 200 && p2.data.ver === 2 && p2.data.counted === 1, "state: merge + retry -> ver 2, only the new entry counted", p2.data);
  const after = await call(H.state.onRequestGet, "/api/active/state", { token: tA });
  ok(after.data.state.log.length === 2 && after.data.state.ver === 2, "state: merged log has both entries", after.data.state.log);

  const dirty = stateWith([...after.data.state.log, { id: "x".repeat(80), m: M[2], at: now, by: "agent:" + "\u0007bot".repeat(30), kind: "done", extra: "drop me" }, { id: "bad", m: "NOT VALID", at: now, kind: "done" }],
    { prefs: { band: "martian", minutes: 999, focus: ["fly"], equipment: ["stove", "laser"] }, goal: { perWeek: 99 }, junk: 1 });
  const p3 = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: { state: dirty, baseVer: 2 } });
  const s3 = (await call(H.state.onRequestGet, "/api/active/state", { token: tA })).data.state;
  const e3 = s3.log.find((e) => e.m === M[2]);
  ok(p3.status === 200 && s3.log.length === 3 && e3.id.length === 40 && !/[\u0000-\u001f]/.test(e3.by) && !("extra" in e3), "state: log entries clipped, bad ones dropped", s3.log);
  ok(s3.prefs.band === "young" && s3.prefs.minutes === 15 && s3.goal.perWeek === 10 && JSON.stringify(s3.prefs.equipment) === '["stove"]' && !("junk" in s3), "state: prefs/goal clamped, unknown fields dropped", s3);
  const bad = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: { state: { v: 2 }, baseVer: 3 } });
  ok(bad.status === 400 && bad.data.error === "bad_state", "state: wrong version -> 400 bad_state", bad.data);
  const big = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: JSON.stringify({ state: stateWith(), pad: "x".repeat(70000), baseVer: 3 }) });
  ok(big.status === 413, "state: body over 64 KB -> 413", big.status);
  const junk = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: "{not json" });
  ok(junk.status === 400, "state: bad JSON -> 400", junk.status);
}

// ===== jar + daily cap =====
const tJ = await idToken("userJar");
{
  const j0 = (await call(H.jar.onRequestGet, "/api/jar")).data.done;
  const log = Array.from({ length: 12 }, (_, i) => entry(M[i % M.length]));
  const old = entry(M[0], "done", now - 30 * 86400_000); // last month: never counted
  const skip = entry(M[1], "skip");
  const p = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tJ, body: { state: stateWith([...log, old, skip]), baseVer: 0 } });
  ok(p.data.counted === 10 && p.data.capped === true, "jar: 12 new done -> 10 counted, capped", p.data);
  const j1 = await call(H.jar.onRequestGet, "/api/jar");
  ok(j1.data.done === j0 + 10 && /^\d{4}-\d{2}-\d{2}$/.test(j1.data.week), "jar: jar grew by 10", j1.data);
  ok(/max-age=60/.test(j1.headers.get("cache-control") || ""), "jar: cached 60 s", j1.headers.get("cache-control"));
  const cur = (await call(H.state.onRequestGet, "/api/active/state", { token: tJ })).data;
  const p2 = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tJ, body: { state: { ...cur.state, log: [...cur.state.log, entry(M[3])] }, baseVer: cur.ver } });
  ok(p2.data.counted === 0 && p2.data.capped === true, "jar: 11th of the day not counted", p2.data);
  const p3 = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tJ, body: { state: { ...cur.state, log: [...cur.state.log, entry(M[3])] }, baseVer: p2.data.ver } });
  ok(p3.data.counted === 0, "jar: re-sending the same entries counts nothing", p3.data);
  ok((await call(H.jar.onRequestGet, "/api/jar")).data.done === j0 + 10, "jar: unchanged after cap");
}

// ===== crews =====
const crewUsers = await Promise.all(Array.from({ length: 13 }, (_, i) => idToken(`crew${i}`)));
let crewCode;
{
  const bad1 = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: crewUsers[0], body: { goal: 4 } });
  const bad2 = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: crewUsers[0], body: { goal: 201 } });
  ok(bad1.status === 400 && bad2.status === 400, "crews: goal outside 5..200 -> 400", [bad1.data, bad2.data]);
  const c = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: crewUsers[0], body: { goal: 20 } });
  crewCode = c.data.code;
  ok(c.status === 200 && /^[A-HJ-NP-Z2-9]{6}$/.test(crewCode) && / /.test(c.data.name), "crews: create -> 6-char code + generated name", c.data);
  const j = await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: crewUsers[1], body: { code: crewCode.toLowerCase().replace(/(...)/, "$1 ") } });
  ok(j.status === 200 && j.data.code === crewCode, "crews: join (case/space-insensitive)", j.data);
  const again = await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: crewUsers[1], body: { code: crewCode } });
  ok(again.status === 200 && again.data.name === j.data.name, "crews: joining twice is a no-op", again.data);
  const nf = await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: crewUsers[1], body: { code: "ZZZZZZ" } });
  ok(nf.status === 404, "crews: unknown code -> 404", nf.data);
  for (let i = 2; i < 12; i++) await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: crewUsers[i], body: { code: crewCode } });
  const full = await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: crewUsers[12], body: { code: crewCode } });
  ok(full.status === 409 && full.data.error === "crew_full", "crews: 13th member -> crew_full", full.data);

  // member 1 ticks 6 this week with an enough of 4 -> shows 4
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: crewUsers[1], body: { state: stateWith(Array.from({ length: 6 }, (_, i) => entry(M[i]))), baseVer: 0 } });
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: crewUsers[0], body: { state: stateWith([entry(M[0]), entry(M[1])], { goal: { perWeek: 3 } }), baseVer: 0 } });
  const mine = await call(H.mine.onRequestGet, "/api/crews/mine", { token: crewUsers[0] });
  const crew = mine.data.crews[0];
  const names = crew.members.map((m) => m.name);
  ok(mine.status === 200 && crew.members.length === 12 && JSON.stringify(names) === JSON.stringify([...names].sort((a, b) => a.localeCompare(b))), "crews: members sorted by name", names);
  ok(new Set(names).size === 12 && names.every((x) => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(x)), "crews: unique generated food-animal names", names);
  const m1 = crew.members.find((m) => m.week === 4);
  ok(m1 && m1.enough === 4 && m1.reached === true, "crews: count capped at member's own enough", crew.members);
  ok(crew.total === 6 && crew.goal === 20 && crew.members.filter((m) => m.you).length === 1, "crews: total is sum of capped counts; you flagged once", crew);
  ok(!JSON.stringify(mine.data).includes("crew1") && !("rank" in crew.members[0]) && !("uid" in crew.members[0]), "crews: no uids or ranks leak", crew.members[0]);

  // ≤ 3 crews per person
  const t = crewUsers[12];
  for (let i = 0; i < 3; i++) await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: t, body: { goal: 10 } });
  const fourth = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: t, body: { goal: 10 } });
  ok(fourth.status === 409 && fourth.data.error === "too_many_crews", "crews: 4th crew -> too_many_crews", fourth.data);

  const lv = await call(H.leave.onRequestPost, "/api/crews/leave", { method: "POST", token: crewUsers[1], body: { code: crewCode } });
  const mine2 = (await call(H.mine.onRequestGet, "/api/crews/mine", { token: crewUsers[0] })).data.crews[0];
  ok(lv.status === 200 && mine2.members.length === 11 && mine2.total === 2, "crews: leave removes member and their counts", mine2);
  const lv2 = await call(H.leave.onRequestPost, "/api/crews/leave", { method: "POST", token: crewUsers[1], body: { code: crewCode } });
  ok(lv2.status === 404, "crews: leaving twice -> 404", lv2.status);
  // last one out closes the crew
  const solo = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: crewUsers[2], body: { goal: 5 } });
  await call(H.leave.onRequestPost, "/api/crews/leave", { method: "POST", token: crewUsers[2], body: { code: solo.data.code } });
  ok(!DB.raw.prepare("SELECT 1 FROM crews WHERE code = ?").get(solo.data.code), "crews: empty crew is deleted");
}

// ===== tokens =====
const tT = await idToken("userTok");
let readTok, writeTok, writeId;
{
  const no = await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tT, body: { label: "Claude", scopes: "read" } });
  ok(no.status === 400 && no.data.error === "adult_required", "tokens: adult required", no.data);
  const badScope = await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tT, body: { label: "x", scopes: "admin", adult: true } });
  ok(badScope.status === 400, "tokens: bad scopes -> 400", badScope.data);
  const r = await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tT, body: { label: "Gemini\u0000 reader", scopes: "read", adult: true } });
  readTok = r.data.token;
  ok(r.status === 200 && /^rlsh_[a-z2-7]{32}$/.test(readTok) && r.data.label === "Gemini reader", "tokens: create read token (label cleaned)", r.data);
  const w = await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tT, body: { label: "Claude", scopes: "read,write", adult: true } });
  writeTok = w.data.token; writeId = w.data.id;
  ok(w.data.scopes === "read,write", "tokens: create write token", w.data);
  const l = await call(H.tokens.onRequestGet, "/api/active/tokens", { token: tT });
  const flat = JSON.stringify(l.data);
  ok(l.data.tokens.length === 2 && !flat.includes("hash") && !flat.includes(readTok) && !flat.includes("rlsh_"), "tokens: list has no hash or plaintext", l.data);
  const stored = DB.raw.prepare("SELECT hash FROM tokens WHERE id = ?").get(r.data.id);
  ok(stored && stored.hash.length === 64 && stored.hash !== readTok, "tokens: only SHA-256 stored");
  for (let i = 0; i < 8; i++) await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tT, body: { label: `t${i}`, scopes: "read", adult: true } });
  const eleventh = await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tT, body: { label: "one more", scopes: "read", adult: true } });
  ok(eleventh.status === 409 && eleventh.data.error === "too_many_tokens", "tokens: max 10 active", eleventh.data);
  const other = await call(H.tokenId.onRequestDelete, `/api/active/tokens/${writeId}`, { method: "DELETE", token: tA }, env, { id: writeId });
  ok(other.status === 404, "tokens: can't revoke someone else's token", other.status);
}

// ===== MCP =====
const rpc = (method, params, id = 1) => ({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) });
const mcp = (body, token, headers) => call(H.mcp.onRequestPost, "/api/mcp", { method: "POST", token, body, headers: { accept: "application/json, text/event-stream", ...(headers || {}) } });
const tool = async (name, args = {}, token = writeTok) => (await mcp(rpc("tools/call", { name, arguments: args }), token)).data;
const payload = (r) => r?.result?.structuredContent;
{
  const init = await mcp(rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } }));
  ok(init.status === 200 && init.data.result.protocolVersion === "2025-06-18" && init.data.result.serverInfo.name === "relish" && init.data.result.capabilities.tools.listChanged === false && /streak/i.test(init.data.result.instructions), "mcp: initialize (no auth)", init.data);
  const old = await mcp(rpc("initialize", { protocolVersion: "2025-03-26" }));
  ok(old.data.result.protocolVersion === "2025-03-26", "mcp: initialize accepts 2025-03-26", old.data);
  const weird = await mcp(rpc("initialize", { protocolVersion: "1999-01-01" }));
  ok(weird.data.result.protocolVersion === "2025-06-18", "mcp: unknown version -> server's", weird.data);
  const ping = await mcp(rpc("ping"));
  ok(ping.status === 200 && JSON.stringify(ping.data.result) === "{}", "mcp: ping (no auth)", ping.data);
  const note = await mcp({ jsonrpc: "2.0", method: "notifications/initialized" });
  ok(note.status === 202 && note.text === "", "mcp: notification -> 202 empty", note);
  const get = await H.mcp.onRequest({ request: req("/api/mcp"), env });
  const del = await H.mcp.onRequest({ request: req("/api/mcp", { method: "DELETE" }), env });
  ok(get.status === 405 && del.status === 405, "mcp: GET and DELETE -> 405", [get.status, del.status]);
  const noauth = await mcp(rpc("tools/list"));
  ok(noauth.status === 401 && /Bearer realm="relish"/.test(noauth.headers.get("www-authenticate") || ""), "mcp: tools/list without token -> 401 + WWW-Authenticate", noauth);
  const fb = await mcp(rpc("tools/list"), tA);
  ok(fb.status === 401, "mcp: a Firebase token is not an agent token", fb.status);
  const list = await mcp(rpc("tools/list"), readTok);
  const names = list.data.result.tools.map((t) => t.name);
  ok(names.length === 12 && ["get_status", "list_missions", "complete_mission", "skip_mission", "new_batch", "set_preferences", "set_active_mode", "get_shopping_list", "get_meal_plan", "recommend_articles", "search_articles", "get_article"].every((x) => names.includes(x)) && list.data.result.tools.every((t) => t.inputSchema?.type === "object"), "mcp: tools/list has the 12 tools", names);
  const badVer = await mcp(rpc("tools/list"), readTok, { "mcp-protocol-version": "2024-01-01" });
  ok(badVer.status === 400, "mcp: unsupported MCP-Protocol-Version header -> 400", badVer.status);
  const unknown = await mcp(rpc("tools/call", { name: "set_calories", arguments: {} }), writeTok);
  ok(unknown.data.error?.code === -32602, "mcp: unknown tool -> -32602", unknown.data);
  const nomethod = await mcp(rpc("resources/list"), readTok);
  ok(nomethod.data.error?.code === -32601, "mcp: unknown method -> -32601", nomethod.data);
  const batch = await mcp([rpc("ping")], readTok);
  ok(batch.data.error?.code === -32600, "mcp: JSON-RPC batch rejected", batch.data);

  // read-only token can't write
  const ro = await tool("new_batch", {}, readTok);
  ok(ro.error?.code === -32001 && ro.error.message === "read-only token", "mcp: write tool with read token -> -32001", ro);

  // tools, in a sensible order
  const st0 = payload(await tool("get_status", {}, readTok));
  ok(st0 && st0.points === 0 && st0.mode.on === false && st0.week.enough === 4, "mcp: get_status (fresh)", st0);
  const mode = payload(await tool("set_active_mode", { on: true, until: "week" }));
  ok(mode.mode.on === true && /^\d{4}-\d{2}-\d{2}$/.test(mode.mode.until) && mode.batch.length >= 3, "mcp: set_active_mode on until week (draws a batch)", mode);
  const past = await tool("set_active_mode", { on: true, until: "2001-01-01" });
  ok(past.result.isError === true, "mcp: until in the past -> isError", past);
  const nb0 = payload(await tool("list_missions", { all: true }, readTok));
  ok(nb0.missions.length >= 3 && nb0.missions[0].how && Array.isArray(nb0.missions[0].why) && nb0.eligible.length >= nb0.missions.length, "mcp: list_missions (fields, why, eligible)", nb0);
  const firstBatch = nb0.missions.map((m) => m.id);
  const nb = payload(await tool("new_batch"));
  ok(nb.batch.length >= 3 && nb.batch.every((m) => !firstBatch.includes(m.id)), "mcp: new_batch avoids the previous batch", [firstBatch, nb.batch]);
  const done = payload(await tool("complete_mission", { mission_id: nb.batch[0].id, note: "did it\u0007 with my sister" }));
  ok(done.meter.done === 1 && done.meter.points === 1 && done.note === "did it with my sister","mcp: complete_mission returns meter, note cleaned", done);
  const sAfter = (await call(H.state.onRequestGet, "/api/active/state", { token: tT })).data.state;
  ok(sAfter.log.some((e) => e.by === "agent:Claude" && e.kind === "done"), "mcp: completion logged by agent:<label>", sAfter.log);
  const badM = await tool("complete_mission", { mission_id: "../../etc" });
  ok(badM.result.isError === true, "mcp: unknown mission -> isError content, not protocol error", badM);
  const sk = payload(await tool("skip_mission", { mission_id: nb.batch[1].id }));
  ok(sk.skipped && sk.meter.done === 1, "mcp: skip_mission", sk);
  const skBad = await tool("skip_mission", { mission_id: firstBatch.find((x) => !nb.batch.some((b) => b.id === x)) || "nope-nope" });
  ok(skBad.result.isError === true, "mcp: skip outside batch -> isError", skBad);

  const sp = payload(await tool("set_preferences", { slots: { band: "college", kitchen: "micro", focus: ["cook"], edSafe: false } }));
  ok(sp.changed === true && /College/.test(sp.prefs) && sp.batch.length >= 1, "mcp: set_preferences slots", sp);
  const spText = payload(await tool("set_preferences", { text: "I'm 16 and I love dancing, only have 5 minutes" }));
  ok(spText.changed === true && Array.isArray(spText.heard) && spText.heard.length > 0, "mcp: set_preferences text (rule parser)", spText);
  const before = (await call(H.state.onRequestGet, "/api/active/state", { token: tT })).data;
  const help = payload(await tool("set_preferences", { text: "honestly i want to die" }));
  const afterHelp = (await call(H.state.onRequestGet, "/api/active/state", { token: tT })).data;
  ok(help.changed === false && help.help?.id === "crisis" && help.help.title && help.help.lines.length > 0 && afterHelp.ver === before.ver, "mcp: set_preferences safety hit -> help card, nothing changed", help);
  // edSafe is sticky for agents
  await tool("set_preferences", { slots: { edSafe: true } });
  const ed = payload(await tool("set_preferences", { slots: { edSafe: false } }));
  ok(/gentle set/.test(ed.prefs), "mcp: an agent can't switch the gentle set off", ed);

  // snapshot for shopping/meals
  const cur = (await call(H.state.onRequestGet, "/api/active/state", { token: tT })).data;
  const today = new Date().toISOString().slice(0, 10);
  const snap = { shopping: [{ name: "Toor dal", qty: 500, unit: "g" }, { name: "Spinach", qty: null, unit: "" }], meals: [{ date: today, meal: "dinner", name: "Palak dal and rice" }], at: Date.now() };
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tT, body: { state: { ...cur.state, snap }, baseVer: cur.ver } });
  const shop = payload(await tool("get_shopping_list", {}, readTok));
  ok(shop.items.length === 2 && shop.lines[0] === "500 g Toor dal" && !/https?:/.test(JSON.stringify(shop)), "mcp: get_shopping_list plain, no links", shop);
  const meals = payload(await tool("get_meal_plan", {}, readTok));
  ok(meals.meals[0].name === "Palak dal and rice", "mcp: get_meal_plan", meals);

  const rec = payload(await tool("recommend_articles", { goal: "cooking in my dorm with a microwave" }, readTok));
  ok(rec.articles.length >= 1 && rec.articles.every((a) => a.url.startsWith(`${SITE}/articles/`) && a.title && typeof a.summary === "string"), "mcp: recommend_articles", rec);
  const recDefault = payload(await tool("recommend_articles", {}, readTok));
  ok(Array.isArray(recDefault.articles), "mcp: recommend_articles with no goal", recDefault);
  const recSafe = payload(await tool("recommend_articles", { goal: "how to stop eating completely" }, readTok));
  ok(recSafe.help?.id === "ed", "mcp: recommend_articles safety -> help card", recSafe);
  const se = payload(await tool("search_articles", { query: "sleep" }, readTok));
  ok(se.articles.length >= 1, "mcp: search_articles", se);
  const ga = payload(await tool("get_article", { slug: se.articles[0].slug }, readTok));
  ok(ga.title && ga.skim && ga.skim.length <= 280 && ga.url.endsWith(se.articles[0].slug), "mcp: get_article (skim, not full text)", ga);
  const gaBad = await tool("get_article", { slug: "no-such-article" }, readTok);
  ok(gaBad.result.isError === true, "mcp: get_article unknown -> isError", gaBad);
  const st1 = payload(await tool("get_status", {}, readTok));
  ok(st1.points === 1 && st1.week.done === 1 && st1.batch.length >= 1 && !/calorie|weight|streak/i.test(JSON.stringify(st1)), "mcp: get_status after changes", st1);

  // revoke -> 401
  const rv = await call(H.tokenId.onRequestDelete, `/api/active/tokens/${writeId}`, { method: "DELETE", token: tT }, env, { id: writeId });
  const gone = await mcp(rpc("tools/list"), writeTok);
  ok(rv.status === 200 && gone.status === 401, "mcp: revoked token -> 401", [rv.data, gone.status]);
  const lu = DB.raw.prepare("SELECT last_used FROM tokens WHERE hash IS NOT NULL AND label LIKE 'Gemini%'").get();
  ok(lu && lu.last_used > 0, "tokens: last_used recorded", lu);

  // rate limit: 60 tool calls a minute per token
  const rl = await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: await idToken("userRate"), body: { label: "busy", scopes: "read", adult: true } });
  let last;
  for (let i = 0; i < 61; i++) last = await tool("get_status", {}, rl.data.token);
  ok(last.result.isError === true && /60 a minute/.test(last.result.content[0].text), "mcp: 61st call in a minute -> rate-limit message", last);
}

// ===== calendar =====
{
  const c = await call(H.cal.onRequestPost, "/api/active/cal", { method: "POST", token: tT });
  const url = c.data.url;
  ok(c.status === 200 && url.startsWith(`${SITE}/api/cal/`) && /^[a-z2-7]{32}\.ics$/.test(url.slice(`${SITE}/api/cal/`.length)), "cal: POST -> feed url", c.data);
  const tok = url.split("/").pop();
  const f = await call(H.feed.onRequestGet, `/api/cal/${tok}`, {}, env, { token: tok });
  ok(f.status === 200 && /text\/calendar/.test(f.headers.get("content-type")) && f.text.startsWith("BEGIN:VCALENDAR") && /SUMMARY:Relish: /.test(f.text) && /Palak dal/.test(f.text), "cal: feed is text/calendar with missions + meals", f.text.slice(0, 200));
  const c2 = await call(H.cal.onRequestPost, "/api/active/cal", { method: "POST", token: tT });
  const tok2 = c2.data.url.split("/").pop();
  const oldF = await call(H.feed.onRequestGet, `/api/cal/${tok}`, {}, env, { token: tok });
  const newF = await call(H.feed.onRequestGet, `/api/cal/${tok2}`, {}, env, { token: tok2 });
  ok(tok2 !== tok && oldF.status === 404 && newF.status === 200, "cal: rotate kills the old url", [oldF.status, newF.status]);
  const nf = await call(H.feed.onRequestGet, "/api/cal/abcdefghijklmnopqrstuvwxyz234567.ics", {}, env, { token: "abcdefghijklmnopqrstuvwxyz234567.ics" });
  ok(nf.status === 404, "cal: unknown token -> 404", nf.status);
  ok(DB.raw.prepare("SELECT COUNT(*) AS n FROM cal WHERE uid = 'userTok'").get().n === 1, "cal: one feed per person");
}

// ===== prefs (talk-through) =====
{
  const origin = { origin: SITE };
  const noOrigin = await call(H.prefs.onRequestPost, "/api/active/prefs", { method: "POST", body: { text: "hi" } });
  ok(noOrigin.status === 403, "prefs: no Origin -> 403", noOrigin.status);
  const r = await call(H.prefs.onRequestPost, "/api/active/prefs", { method: "POST", body: { text: "I'm in college, dorm room with a microwave and a kettle, I like dancing and yoga, about 15 minutes" }, headers: origin });
  ok(r.status === 200 && r.data.safety === null && r.data.slots && r.data.slots.band === "college" && r.data.heard.length >= 2, "prefs: rule path fills slots (no Groq)", r.data);
  ok(r.data.slots.likes.includes("dance") && r.data.heard.every((h) => h.by !== "ai"), "prefs: heard comes from the rules only", r.data.heard);
  const s = await call(H.prefs.onRequestPost, "/api/active/prefs", { method: "POST", body: { text: "i want to die" }, headers: origin });
  ok(s.status === 200 && s.data.safety === "crisis" && s.data.slots === null && s.data.card?.title, "prefs: safety path -> card, no slots", s.data);
  const long = await call(H.prefs.onRequestPost, "/api/active/prefs", { method: "POST", body: { text: "a".repeat(2001) }, headers: origin });
  ok(long.status === 413, "prefs: > 2000 chars -> 413", long.status);
  const empty = await call(H.prefs.onRequestPost, "/api/active/prefs", { method: "POST", body: { text: "  " }, headers: origin });
  ok(empty.status === 400, "prefs: empty -> 400", empty.status);
}

// ===== me: export + delete =====
{
  const tables = ["users", "tokens", "crew_members", "crew_counts", "cal"];
  const count = (uid) => tables.reduce((s, t) => s + DB.raw.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE uid = ?`).get(uid).n, 0) + DB.raw.prepare("SELECT COUNT(*) AS n FROM crews WHERE owner = ?").get(uid).n;
  const tM = await idToken("userMe");
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tM, body: { state: stateWith([entry(M[0])]), baseVer: 0 } });
  await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tM, body: { label: "mine", scopes: "read", adult: true } });
  const own = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: tM, body: { goal: 30 } });
  await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: crewUsers[5], body: { code: own.data.code } });
  await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: tM, body: { code: crewCode } });
  await call(H.cal.onRequestPost, "/api/active/cal", { method: "POST", token: tM });
  const cur = (await call(H.state.onRequestGet, "/api/active/state", { token: tM })).data;
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tM, body: { state: { ...cur.state, log: [...cur.state.log, entry(M[1])] }, baseVer: cur.ver } });
  const ex = await call(H.me.onRequestGet, "/api/active/me", { token: tM });
  ok(ex.status === 200 && ex.data.user.state.log.length === 2 && ex.data.tokens.length === 1 && ex.data.crew_memberships.length === 2 && ex.data.crew_counts.length >= 1 && ex.data.calendar?.token && ex.data.crews_owned.length === 1, "me: export has everything", ex.data);
  ok(!JSON.stringify(ex.data.tokens).includes("hash"), "me: export never includes token hashes");
  ok(count("userMe") > 0, "me: rows exist before delete");
  const d = await call(H.me.onRequestDelete, "/api/active/me", { method: "DELETE", token: tM });
  ok(d.status === 200 && count("userMe") === 0, "me: delete removes every row for the uid", count("userMe"));
  const kept = DB.raw.prepare("SELECT owner FROM crews WHERE code = ?").get(own.data.code);
  ok(kept && kept.owner === "crew5", "me: a crew they owned passes to a remaining member", kept);
  const g = await call(H.state.onRequestGet, "/api/active/state", { token: tM });
  ok(g.data.ver === 0, "me: state is back to default after delete", g.data);
}

// ===== bot check (App Check) =====
{
  const NUM = "123456789012";
  const acKeys = await crypto.subtle.generateKey(alg, true, ["sign", "verify"]);
  const acJwk = { ...(await crypto.subtle.exportKey("jwk", acKeys.publicKey)), kid: "ac1", alg: "RS256", use: "sig" };
  async function acToken(over = {}, key = acKeys.privateKey, head = {}) {
    const t = Math.floor(Date.now() / 1000);
    const claims = { iss: `https://firebaseappcheck.googleapis.com/${NUM}`, aud: [`projects/${NUM}`, `projects/${PID}`], sub: "1:1:web:abc", iat: t - 10, exp: t + 3600, ...over };
    const h = enc({ alg: "RS256", kid: "ac1", typ: "JWT", ...head }), b = enc(claims);
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${h}.${b}`));
    return `${h}.${b}.${b64u(sig)}`;
  }
  const eOn = { ...env, APPCHECK_PROJECT_NUMBER: NUM, APPCHECK_ENFORCE: "1", __TEST_APPCHECK_JWKS: { keys: [acJwk] } };
  const eWatch = { ...eOn, APPCHECK_ENFORCE: "" };
  const tB = await idToken("botcheck");
  const put = async (e, headers = {}) => {
    const cur = (await call(H.state.onRequestGet, "/api/active/state", { token: tB }, e)).data;
    return call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tB, headers, body: { state: cur.state, baseVer: cur.ver } }, e);
  };
  const g = await call(H.state.onRequestGet, "/api/active/state", { token: tB }, eOn);
  ok(g.status === 200, "appcheck: reads need no token", g.status);
  const w0 = await put(eOn);
  ok(w0.status === 401 && w0.data.error === "bot_check", "appcheck: write without token -> 401 bot_check", w0);
  const w1 = await put(eOn, { "x-firebase-appcheck": await acToken() });
  ok(w1.status === 200, "appcheck: write with a valid token -> 200", w1);
  const bad = [
    ["wrong signing key", await acToken({}, rogue.privateKey)],
    ["wrong issuer", await acToken({ iss: "https://firebaseappcheck.googleapis.com/999999" })],
    ["wrong audience", await acToken({ aud: ["projects/999999"] })],
    ["expired", await acToken({ exp: Math.floor(Date.now() / 1000) - 3600 })],
    ["unknown kid", await acToken({}, acKeys.privateKey, { kid: "nope" })],
    ["alg none", await acToken({}, acKeys.privateKey, { alg: "none" })],
    ["a Firebase ID token instead", tB],
    ["garbage", "a.b.c"],
  ];
  for (const [name, tok] of bad) {
    const r = await put(eOn, { "x-firebase-appcheck": tok });
    ok(r.status === 401 && r.data.error === "bot_check", `appcheck: ${name} -> 401`, r);
  }
  const w2 = await put(eWatch);
  ok(w2.status === 200, "appcheck: watch mode (not enforced) lets writes through", w2);
  const c = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: tB, body: { goal: 10 } }, eOn);
  ok(c.status === 401 && c.data.error === "bot_check", "appcheck: crew create without token -> 401", c);
  const d = await call(H.me.onRequestDelete, "/api/active/me", { method: "DELETE", token: tB }, eOn);
  ok(d.status === 200, "appcheck: deleting your own data never needs the bot check", d);
  const t2 = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tB, headers: { "x-firebase-appcheck": await acToken() }, body: { state: defaultState(), baseVer: 0 } }, { ...eOn, __TEST: "0" });
  ok(t2.status === 401, "appcheck: test keys ignored unless __TEST=1", t2.status);
}

// ===== a deleted account can't be re-created by an old sign-in pass (reviewer A5, B8) =====
{
  const tD = await idToken("goneUser");
  const g0 = (await call(H.state.onRequestGet, "/api/active/state", { token: tD })).data;
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tD, body: { state: { ...g0.state, log: [entry(M[0])] }, baseVer: g0.ver } });
  const d = await call(H.me.onRequestDelete, "/api/active/me", { method: "DELETE", token: tD });
  ok(d.status === 200, "gone: delete ok", d);
  const stale = await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tD, body: { state: { ...defaultState(), log: [entry(M[1])] }, baseVer: 0 } });
  ok(stale.status === 401 && stale.data.error === "deleted", "gone: a save with the old pass after deletion is refused", stale);
  const crew = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: tD, body: { goal: 6 } });
  ok(crew.status === 401, "gone: making a crew after deletion is refused", crew.status);
  ok(DB.raw.prepare("SELECT COUNT(*) AS n FROM users WHERE uid = ?").get("goneUser").n === 0, "gone: no row came back");
  const again = await call(H.me.onRequestDelete, "/api/active/me", { method: "DELETE", token: tD });
  ok(again.status === 200, "gone: deleting again still works", again.status);
  DB.raw.prepare("UPDATE gone SET at = ? WHERE uid = ?").run(Date.now() - 3 * 3600_000, "goneUser");
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tA, body: { state: defaultState(), baseVer: -1 } });
  ok(!DB.raw.prepare("SELECT uid FROM gone WHERE uid = ?").get("goneUser"), "gone: the note is removed after 2 hours");
  const late = await call(H.state.onRequestGet, "/api/active/state", { token: await idToken("u9", { exp: Math.floor(Date.now() / 1000) - 240 }) });
  ok(late.status === 401, "auth: a pass expired 4 minutes ago is refused (no grace after exp)", late.status);
}

// ===== email deletion request: the printed SQL does what DELETE /api/active/me does =====
{
  const { execFileSync } = await import("node:child_process");
  const tX = await idToken("reqX"), tY = await idToken("reqY");
  const own = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: tX, body: { goal: 5 } });
  await call(H.join.onRequestPost, "/api/crews/join", { method: "POST", token: tY, body: { code: own.data.code } });
  const solo = await call(H.crews.onRequestPost, "/api/crews", { method: "POST", token: await idToken("reqZ"), body: { goal: 6 } });
  ok(solo.status === 200 && solo.data?.code, "delete request: setup crew for a lone owner", solo);
  await call(H.tokens.onRequestPost, "/api/active/tokens", { method: "POST", token: tX, body: { label: "a", scopes: "read", adult: true } });
  await call(H.cal.onRequestPost, "/api/active/cal", { method: "POST", token: tX });
  const cur = (await call(H.state.onRequestGet, "/api/active/state", { token: tX })).data;
  await call(H.state.onRequestPut, "/api/active/state", { method: "PUT", token: tX, body: { state: { ...cur.state, log: [entry(M[0])] }, baseVer: cur.ver } });
  const rows = (u) => ["users", "tokens", "crew_members", "crew_counts", "cal"].reduce((a, t) => a + DB.raw.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE uid = ?`).get(u).n, 0) + DB.raw.prepare("SELECT COUNT(*) AS n FROM crews WHERE owner = ?").get(u).n;
  ok(rows("reqX") > 3, "delete request: rows exist first", rows("reqX"));
  const sql = execFileSync(process.execPath, [join(ROOT, "scripts/accounts/delete-request-sql.mjs"), "reqX", "--sql"], { encoding: "utf8" });
  DB.raw.exec(sql);
  DB.raw.exec(execFileSync(process.execPath, [join(ROOT, "scripts/accounts/delete-request-sql.mjs"), "reqZ", "--sql"], { encoding: "utf8" }));
  ok(rows("reqX") === 0, "delete request: the printed SQL leaves no row for the uid", rows("reqX"));
  ok(DB.raw.prepare("SELECT owner FROM crews WHERE code = ?").get(own.data.code)?.owner === "reqY", "delete request: a shared crew passes to the remaining member");
  ok(!DB.raw.prepare("SELECT code FROM crews WHERE code = ?").get(solo.data.code), "delete request: a crew left empty is removed");
  ok(rows("reqY") > 0, "delete request: other people's rows are untouched");
  let refused = false;
  try { execFileSync(process.execPath, [join(ROOT, "scripts/accounts/delete-request-sql.mjs"), "x'; DROP TABLE users; --"], { stdio: "pipe" }); } catch { refused = true; }
  ok(refused, "delete request: a uid with quotes or spaces is refused");
}

if (fails.length) {
  console.error(`test-api FAILED ${fails.length} of ${n}:\n  - ${fails.join("\n  - ")}`);
  process.exit(1);
}
console.log(`test-api ok: ${n} tests`);
