// POST /api/crews { goal: 5..200 } -> { code, goal, name }   Start a crew; you join it under a generated name.
// Crews fill one jar together; nobody is ranked. A person can be in at most 3 crews; a crew holds 12.
// Auth: Firebase ID token. Logic: functions/_lib/activeSrv.js.

import { json, readJson } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { createCrew, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestPost({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  const { body, error } = await readJson(request);
  if (error) return error;
  try { return json(200, await createCrew(env.DB, who.uid, body || {})); }
  catch (e) { const { status, body: b } = errorBody(e); return json(status, b); }
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
