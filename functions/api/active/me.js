// GET    /api/active/me -> everything the active-mode database holds about you, as JSON ("Download my data").
// DELETE /api/active/me -> { ok: true }: every row for your uid in every table (state, tokens, crews, counts, calendar).
// Auth: Firebase ID token. The community jar keeps only anonymous weekly totals.

import { json } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { exportAll, deleteAll, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestGet({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try {
    const res = json(200, await exportAll(env.DB, who.uid));
    res.headers.set("content-disposition", 'attachment; filename="relish-active-data.json"');
    return res;
  } catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export async function onRequestDelete({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try { return json(200, await deleteAll(env.DB, who.uid)); }
  catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export function onRequest() {
  return json(405, { error: "GET or DELETE only." });
}
