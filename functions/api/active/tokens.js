// GET  /api/active/tokens -> { tokens: [{ id, label, scopes, created, last_used }] }  (never the hash)
// POST /api/active/tokens { label, scopes: "read"|"read,write", adult: true } -> { id, token, label, scopes, created }
//      The plaintext token (rlsh_…) is in this response only; the server keeps its SHA-256. Max 10 active.
// Auth: Firebase ID token. Agents use the token at POST /api/mcp.

import { json, readJson } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { listTokens, createToken, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestGet({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try { return json(200, { tokens: await listTokens(env.DB, who.uid) }); }
  catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export async function onRequestPost({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  const { body, error } = await readJson(request);
  if (error) return error;
  try { return json(200, await createToken(env.DB, who.uid, body || {})); }
  catch (e) { const { status, body: b } = errorBody(e); return json(status, b); }
}

export function onRequest() {
  return json(405, { error: "GET or POST only." });
}
