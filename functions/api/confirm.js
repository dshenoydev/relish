// GET /api/confirm?t=<token>  -> flips Status to confirmed, redirects to /welcome
import { redirect, json } from "../_lib/http.js";
import { findSubscriberByToken, setSubscriberStatus, propText } from "../_lib/notion.js";

export async function onRequestGet({ request, env }) {
  const token = new URL(request.url).searchParams.get("t") || "";
  if (!/^[0-9a-f-]{36}$/i.test(token)) return json(400, { error: "bad_token" });
  try {
    const page = await findSubscriberByToken(env, token);
    if (!page) return redirect("/welcome?state=unknown");
    if (propText(page, "Status") !== "confirmed") await setSubscriberStatus(env, page.id, "confirmed");
    return redirect("/welcome?state=confirmed");
  } catch (err) {
    console.error("confirm failed", err);
    return redirect("/welcome?state=error");
  }
}
