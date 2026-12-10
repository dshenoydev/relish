// POST /api/active/cal -> { url }   Creates the calendar feed, or rotates it (the old URL stops working at once).
// The URL is the secret: https://<site>/api/cal/<token>.ics, served by functions/api/cal/[token].js.
// Auth: Firebase ID token. Base URL: SITE_URL, else this request's origin.

import { json } from "../../_lib/http.js";
import { requireUser } from "../../_lib/auth.js";
import { rotateCal, errorBody } from "../../_lib/activeSrv.js";

export async function onRequestPost({ request, env }) {
  const who = await requireUser(request, env);
  if (who.error) return who.error;
  try {
    const token = await rotateCal(env.DB, who.uid);
    const base = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
    return json(200, { url: `${base}/api/cal/${token}.ics` });
  } catch (e) { const { status, body } = errorBody(e); return json(status, body); }
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
