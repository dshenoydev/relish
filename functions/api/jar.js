// GET /api/jar -> { week, done }   The community jar: how many missions everyone ticked this UTC week. Anonymous,
// public, cached 60 s. Filled by PUT /api/active/state (new done entries, at most 10 a person a day).

import { json } from "../_lib/http.js";
import { getJar } from "../_lib/activeSrv.js";

export async function onRequestGet({ env }) {
  if (!env.DB) return json(503, { error: "not_configured" });
  try {
    const res = json(200, await getJar(env.DB));
    res.headers.set("cache-control", "public, max-age=60");
    return res;
  } catch (e) {
    console.log("jar error", e?.message);
    return json(500, { error: "server_error" });
  }
}

export function onRequest() {
  return json(405, { error: "GET only." });
}
