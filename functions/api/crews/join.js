// POST /api/crews/join { code } -> { code, goal, name }   Join by invite code (6 characters, case and spaces ignored).
// Joining twice is a no-op. Errors: 404 not_found, 409 crew_full | too_many_crews. Auth: Firebase ID token.

import { json, readJson } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { joinCrew, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestPost({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  const { body, error } = await readJson(request);
  if (error) return error;
  try { return json(200, await joinCrew(env.DB, who.uid, body || {})); }
  catch (e) { const { status, body: b } = errorBody(e); return json(status, b); }
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
