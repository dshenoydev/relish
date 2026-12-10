// DELETE /api/active/tokens/:id -> { ok: true }   Revokes one of your agent tokens at once (404 if not yours).
// Auth: Firebase ID token.

import { json } from "../../../_lib/http.js";
import { requireUser } from "../../../_lib/auth.js";
import { revokeToken, errorBody } from "../../../_lib/activeSrv.js";

export async function onRequestDelete({ request, env, params }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try { return json(200, await revokeToken(env.DB, who.uid, params?.id)); }
  catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export function onRequest() {
  return json(405, { error: "DELETE only." });
}
