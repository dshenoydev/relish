// Who is calling? Two kinds of caller (docs/active-mode-plan.md, "Server contract"):
//   browser -> Authorization: Bearer <Firebase ID token>. Verified here with WebCrypto (RS256) against Google's public
//              keys for securetoken@system.gserviceaccount.com; no admin SDK, no secret. Env FIREBASE_PROJECT_ID.
//              Checks (Firebase "Verify ID tokens using a third-party JWT library"): alg RS256, kid in the key set,
//              aud = project id, iss = https://securetoken.google.com/<project id>, exp in the future, iat/auth_time
//              in the past (5 min skew), sub non-empty.
//   agent   -> Authorization: Bearer rlsh_<base32>. A personal token from the tokens table, looked up by SHA-256.
// Tests inject keys with env.__TEST_JWKS ({ keys: [...] }), honoured only when env.__TEST === "1".

import { json, sha256 } from "./http.js";

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const SKEW = 300;
let cache = { at: 0, ttl: 0, keys: new Map() }; // per isolate: kid -> CryptoKey

const b64u = (s) => {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};
const parse = (s) => JSON.parse(new TextDecoder().decode(b64u(s)));

async function importKeys(jwks) {
  const keys = new Map();
  for (const k of jwks?.keys || []) {
    if (k.kty !== "RSA" || !k.kid) continue;
    try {
      keys.set(k.kid, await crypto.subtle.importKey("jwk", { kty: "RSA", n: k.n, e: k.e, alg: "RS256", ext: true },
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
    } catch { /* skip a bad key */ }
  }
  return keys;
}

async function keyFor(kid, env) {
  if (env.__TEST === "1" && env.__TEST_JWKS) return (await importKeys(env.__TEST_JWKS)).get(kid) || null;
  const fresh = Date.now() - cache.at < cache.ttl;
  if (fresh && cache.keys.has(kid)) return cache.keys.get(kid);
  if (fresh && Date.now() - cache.at < 60_000) return null; // unknown kid just after a fetch: don't hammer Google
  const res = await fetch(JWKS_URL);
  if (!res.ok) return null;
  const age = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") || "")?.[1] || 3600);
  cache = { at: Date.now(), ttl: Math.min(Math.max(age, 60), 86400) * 1000, keys: await importKeys(await res.json()) };
  return cache.keys.get(kid) || null;
}

const bearer = (request) => /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") || "")?.[1] || "";

/** Firebase ID token -> uid, or null. */
export async function verifyFirebase(request, env) {
  const pid = env.FIREBASE_PROJECT_ID;
  const tok = bearer(request);
  if (!pid || !tok || tok.startsWith("rlsh_")) return null;
  const parts = tok.split(".");
  if (parts.length !== 3) return null;
  try {
    const head = parse(parts[0]), claims = parse(parts[1]);
    if (head.alg !== "RS256" || !head.kid) return null;
    const now = Math.floor(Date.now() / 1000);
    if (claims.aud !== pid || claims.iss !== `https://securetoken.google.com/${pid}`) return null;
    if (!(claims.exp > now) || !(claims.iat <= now + SKEW)) return null; // skew only for iat/auth_time, never past exp
    if (claims.auth_time != null && !(claims.auth_time <= now + SKEW)) return null;
    if (typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 128) return null;
    const key = await keyFor(head.kid, env);
    if (!key) return null;
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
    return ok ? claims.sub : null;
  } catch {
    return null;
  }
}

// ---------- bot check: Firebase App Check tokens (docs/accounts-bot-check.md) ----------
// Env APPCHECK_PROJECT_NUMBER (the numeric project number, not the id) turns verification on; APPCHECK_ENFORCE=1 makes
// a missing or bad token on a WRITE (anything but GET/HEAD) a 401. Without APPCHECK_ENFORCE it only counts as "unverified"
// so the owner can watch before enforcing, the same two steps the Firebase console uses.
// Checks (Firebase "Verify App Check tokens using a JWT library"): RS256, kid in the App Check key set, iss =
// https://firebaseappcheck.googleapis.com/<project number>, aud contains projects/<project number>, not expired.
const APPCHECK_JWKS = "https://firebaseappcheck.googleapis.com/v1/jwks";
let acCache = { at: 0, keys: new Map() };
async function appCheckKey(kid, env) {
  if (env.__TEST === "1" && env.__TEST_APPCHECK_JWKS) return (await importKeys(env.__TEST_APPCHECK_JWKS)).get(kid) || null;
  if (Date.now() - acCache.at < 6 * 3600_000 && acCache.keys.has(kid)) return acCache.keys.get(kid);
  if (Date.now() - acCache.at < 60_000) return null; // unknown kid just after a fetch
  const res = await fetch(APPCHECK_JWKS);
  if (!res.ok) return null;
  acCache = { at: Date.now(), keys: await importKeys(await res.json()) };
  return acCache.keys.get(kid) || null;
}
/** true when the request carries a valid App Check token for this project. */
export async function verifyAppCheck(request, env) {
  const num = String(env.APPCHECK_PROJECT_NUMBER || "");
  const tok = request.headers.get("x-firebase-appcheck") || "";
  if (!/^\d{3,20}$/.test(num) || !tok || tok.length > 4096) return false;
  const parts = tok.split(".");
  if (parts.length !== 3) return false;
  try {
    const head = parse(parts[0]), claims = parse(parts[1]);
    if (head.alg !== "RS256" || head.typ !== "JWT" || !head.kid) return false;
    const now = Math.floor(Date.now() / 1000);
    if (claims.iss !== `https://firebaseappcheck.googleapis.com/${num}`) return false;
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes(`projects/${num}`)) return false;
    if (!(claims.exp > now - SKEW)) return false;
    if (typeof claims.sub !== "string" || !claims.sub) return false;
    const key = await appCheckKey(head.kid, env);
    if (!key) return false;
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  } catch {
    return false;
  }
}
const READ = new Set(["GET", "HEAD", "OPTIONS"]);

/** Browser endpoints: { uid } or { error: Response } (503 when accounts or the database are not set up, else 401).
 *  Writes also need a valid App Check token once APPCHECK_ENFORCE=1 (401 { error: "bot_check" }). Deleting your own
 *  data is exempt, so a reader whose browser blocks the check can still leave. */
export async function requireUser(request, env) {
  if (!env.FIREBASE_PROJECT_ID || !env.DB) return { error: json(503, { error: "not_configured" }) };
  const uid = await verifyFirebase(request, env);
  if (!uid) return { error: json(401, { error: "sign_in" }) };
  const method = String(request.method || "GET").toUpperCase();
  if (env.APPCHECK_ENFORCE === "1" && !READ.has(method) && method !== "DELETE" && !(await verifyAppCheck(request, env)))
    return { error: json(401, { error: "bot_check" }) };
  if (!READ.has(method) && method !== "DELETE" && (await recentlyDeleted(env.DB, uid))) return { error: json(401, { error: "deleted" }) };
  return { uid };
}

const GONE_MS = 2 * 3600_000;
/** true when this account was deleted in the last 2 hours (db/active.sql, table gone); also clears older rows. */
async function recentlyDeleted(db, uid) {
  try {
    const cut = Date.now() - GONE_MS;
    await db.prepare("DELETE FROM gone WHERE at < ?").bind(cut).run();
    return !!(await db.prepare("SELECT 1 AS x FROM gone WHERE uid = ?").bind(uid).first());
  } catch { return false; } // schema not migrated yet: behave as before
}

export const TOKEN_RE = /^rlsh_[a-z2-7]{32,64}$/;

/** Agent token -> { uid, scopes[], id, label }, or null. Updates last_used at most once a minute. */
export async function verifyAgent(request, env) {
  const tok = bearer(request);
  if (!env.DB || !TOKEN_RE.test(tok)) return null;
  const row = await env.DB.prepare("SELECT id, uid, label, scopes, last_used FROM tokens WHERE hash = ? AND revoked IS NULL")
    .bind(await sha256(tok)).first();
  if (!row) return null;
  const now = Date.now();
  if (!row.last_used || now - row.last_used > 60_000) {
    await env.DB.prepare("UPDATE tokens SET last_used = ? WHERE id = ?").bind(now, row.id).run();
  }
  return { uid: row.uid, scopes: String(row.scopes).split(","), id: row.id, label: row.label };
}
