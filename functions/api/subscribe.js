// POST /api/subscribe  { email, source?, turnstile?, website? (honeypot) }
//
// Stage 1 (Notion only):     NOTION_TOKEN + NOTION_SUBSCRIBERS_DS_ID  -> row created, Status=confirmed
// Stage 2 (+ bot protection): TURNSTILE_SECRET (+ VITE_TURNSTILE_SITE_KEY on the client)
// Stage 3 (+ double opt-in):  RESEND_API_KEY + EMAIL_FROM + SITE_URL -> Status=pending until /api/confirm
//
// Always returns 202 {ok:true} for a syntactically valid email so the endpoint never leaks
// whether an address is already on the list.

import { json, sha256, EMAIL_RE, verifyTurnstile, rateLimitOk } from "../_lib/http.js";
import { findSubscriber, createSubscriber, setSubscriberStatus, propText } from "../_lib/notion.js";
import { resendConfigured, sendEmail, confirmEmail } from "../_lib/resend.js";

const SOURCES = new Set(["homepage", "article", "goal", "quiz", "guide"]);

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.NOTION_TOKEN || !env.NOTION_SUBSCRIBERS_DS_ID) {
    return json(503, { error: "not_configured", hint: "Set NOTION_TOKEN and NOTION_SUBSCRIBERS_DS_ID on the Pages project." });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "bad_json" });
  }

  const { website: honeypot, turnstile } = body;
  const email = String(body.email || "").trim().toLowerCase();
  const source = SOURCES.has(body.source) ? body.source : "homepage";

  if (honeypot) return json(202, { ok: true }); // bots fill hidden fields; pretend success
  if (!EMAIL_RE.test(email) || email.length > 200) return json(400, { error: "bad_email" });

  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  if (!(await rateLimitOk(env, ip))) return json(429, { error: "slow_down" });
  if (!(await verifyTurnstile(env, turnstile, ip))) return json(403, { error: "bot_check_failed" });

  const doubleOptIn = resendConfigured(env) && Boolean(env.SITE_URL);
  const token = crypto.randomUUID();

  try {
    const existing = await findSubscriber(env, email);
    if (existing) {
      const status = propText(existing, "Status");
      // Re-subscribing after unsubscribing is allowed; resend confirmation if pending.
      if (status === "unsubscribed") await setSubscriberStatus(env, existing.id, doubleOptIn ? "pending" : "confirmed");
      if (doubleOptIn && status !== "confirmed") {
        const existingToken = propText(existing, "Token") || token;
        waitUntil(sendConfirmation(env, email, existingToken));
      }
      return json(202, { ok: true });
    }

    const ipHash = await sha256(ip + (env.DAILY_SALT || "relish") + new Date().toISOString().slice(0, 10));
    await createSubscriber(env, {
      email,
      source,
      token,
      ipHash,
      userAgent: request.headers.get("user-agent"),
      status: doubleOptIn ? "pending" : "confirmed",
    });
    if (doubleOptIn) waitUntil(sendConfirmation(env, email, token));
    return json(202, { ok: true, confirm: doubleOptIn });
  } catch (err) {
    console.error("subscribe failed", err);
    return json(502, { error: "upstream", detail: String(err.message || err).slice(0, 200) });
  }
}

async function sendConfirmation(env, email, token) {
  const base = env.SITE_URL.replace(/\/$/, "");
  const confirmUrl = `${base}/api/confirm?t=${token}`;
  const unsubscribeUrl = `${base}/api/unsubscribe?t=${token}`;
  const msg = confirmEmail({ confirmUrl, unsubscribeUrl });
  await sendEmail(env, { to: email, ...msg, unsubscribeUrl, idempotencyKey: `confirm-${token}` });
}
