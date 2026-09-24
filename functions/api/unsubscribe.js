// GET  /api/unsubscribe?t=<token>  -> human clicked the footer link
// POST /api/unsubscribe?t=<token>  -> RFC 8058 one-click (Gmail/Yahoo press the List-Unsubscribe-Post header)
import { redirect, json } from "../_lib/http.js";
import { findSubscriberByToken, setSubscriberStatus, propText } from "../_lib/notion.js";

async function unsubscribe(request, env) {
  const token = new URL(request.url).searchParams.get("t") || "";
  if (!/^[0-9a-f-]{36}$/i.test(token)) return { ok: false, reason: "bad_token" };
  const page = await findSubscriberByToken(env, token);
  if (!page) return { ok: false, reason: "unknown" };
  if (propText(page, "Status") !== "unsubscribed") await setSubscriberStatus(env, page.id, "unsubscribed");
  return { ok: true };
}

export async function onRequestGet({ request, env }) {
  try {
    const r = await unsubscribe(request, env);
    return redirect(r.ok ? "/welcome?state=unsubscribed" : "/welcome?state=unknown");
  } catch (err) {
    console.error("unsubscribe failed", err);
    return redirect("/welcome?state=error");
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const r = await unsubscribe(request, env);
    return json(r.ok ? 200 : 400, r);
  } catch (err) {
    console.error("unsubscribe failed", err);
    return json(502, { error: "upstream" });
  }
}
