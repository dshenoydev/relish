// POST /api/crews/leave { code } -> { ok: true }   Leave a crew; your counts in it go too. The last one out closes it.
// Auth: Firebase ID token.

import { json, readJson } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { leaveCrew, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestPost({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  const { body, error } = await readJson(request);
  if (error) return error;
  try { return json(200, await leaveCrew(env.DB, who.uid, body || {})); }
  catch (e) { const { status, body: b } = errorBody(e); return json(status, b); }
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
