// GET /api/active/state[?ver=N] -> { state, ver } or { same: true, ver }   (the open page polls this every 20 s)
// PUT /api/active/state { state, baseVer } -> { ver, counted, capped } or 409 { state, ver } (merge and retry)
// Auth: Firebase ID token. Contract: docs/active-mode-plan.md. Logic: functions/_lib/activeSrv.js.

import { json, readJson } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { getState, putState, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestGet({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try {
    const { state, ver } = await getState(env.DB, who.uid);
    const known = new URL(request.url).searchParams.get("ver");
    if (known != null && known !== "" && Number(known) === ver) return json(200, { same: true, ver });
    return json(200, { state, ver });
  } catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export async function onRequestPut({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  const { body, error } = await readJson(request);
  if (error) return error;
  try {
    const res = await putState(env.DB, who.uid, body?.state, Number(body?.baseVer ?? -1));
    if (res.conflict) return json(409, { state: res.state, ver: res.ver });
    return json(200, { ver: res.ver, counted: res.counted, capped: res.capped });
  } catch (e) { const { status, body: b } = errorBody(e); return json(status, b); }
}

export function onRequest() {
  return json(405, { error: "GET or PUT only." });
}
