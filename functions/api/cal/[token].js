// GET /api/cal/<token>.ics -> text/calendar   A person's missions and planned meals (built by src/active/core/ics.js).
// No auth: the 32-character token is the secret (made or rotated by POST /api/active/cal). Read-only. 404 if unknown.

import { calFeed } from "../../_lib/activeSrv.js";

const text = (status, body) => new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

export async function onRequestGet({ request, env, params }) {
  if (!env.DB) return text(503, "not configured");
  const token = String(params?.token || "").replace(/\.ics$/i, "").toLowerCase();
  try {
    const site = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
    const ics = await calFeed(env.DB, token, `${site}/active`);
    if (ics == null) return text(404, "not found");
    return new Response(ics, {
      status: 200,
      headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "private, max-age=900", "x-robots-tag": "noindex", "content-disposition": 'inline; filename="relish.ics"' },
    });
  } catch (e) {
    console.log("cal error", e?.message);
    return text(500, "error");
  }
}

export function onRequest() {
  return text(405, "GET only.");
}
