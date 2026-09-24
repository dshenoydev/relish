export function json(status, body = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export function redirect(location, status = 302) {
  return new Response(null, { status, headers: { location, "cache-control": "no-store" } });
}

export async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Verify a Cloudflare Turnstile token. Returns true when Turnstile is not configured (stage 1). */
export async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!data.success) return false;
  if (env.SITE_URL && data.hostname && data.hostname !== new URL(env.SITE_URL).host) return false;
  return true;
}

/** Best-effort rate limit. Uses the Workers rate-limit binding if bound as RL, else a KV counter, else allows. */
export async function rateLimitOk(env, key) {
  try {
    if (env.RL?.limit) {
      const { success } = await env.RL.limit({ key });
      return success;
    }
    if (env.SUBS) {
      const bucket = `rl:${key}:${Math.floor(Date.now() / 60000)}`;
      const n = Number((await env.SUBS.get(bucket)) || 0) + 1;
      await env.SUBS.put(bucket, String(n), { expirationTtl: 120 });
      return n <= 5;
    }
  } catch (_) {
    // fail open: a broken limiter must not block signups
  }
  return true;
}
