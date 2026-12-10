// GET /api/crews/mine -> { crews: [{ code, week, goal, total, full, members: [{ name, week, enough, reached, you }] }] }
// Members are listed by generated name, never by count; each count is capped at that member's own weekly "enough".
// Auth: Firebase ID token.

import { json } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { myCrews, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestGet({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try { return json(200, { crews: await myCrews(env.DB, who.uid) }); }
  catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export function onRequest() {
  return json(405, { error: "GET only." });
}
