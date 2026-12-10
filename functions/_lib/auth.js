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
    if (!(claims.exp > now - SKEW) || !(claims.iat <= now + SKEW)) return null;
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

/** Browser endpoints: { uid } or { error: Response } (503 when accounts or the database are not set up, else 401). */
export async function requireUser(request, env) {
  if (!env.FIREBASE_PROJECT_ID || !env.DB) return { error: json(503, { error: "not_configured" }) };
  const uid = await verifyFirebase(request, env);
  return uid ? { uid } : { error: json(401, { error: "sign_in" }) };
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
