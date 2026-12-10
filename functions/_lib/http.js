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

/** Read a JSON body of at most `max` bytes. Returns { body } or { error: Response }. */
export async function readJson(request, max = 64 * 1024) {
  if (Number(request.headers.get("content-length") || 0) > max) return { error: json(413, { error: "too_large" }) };
  let text;
  try { text = await request.text(); } catch { return { error: json(400, { error: "bad_json" }) }; }
  if (new TextEncoder().encode(text).length > max) return { error: json(413, { error: "too_large" }) };
  try { return { body: text ? JSON.parse(text) : {} }; } catch { return { error: json(400, { error: "bad_json" }) }; }
}

/** Same rule as chat.js: the site itself, its previews, localhost, or SITE_URL's host. */
export function originOk(request, env) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  let host;
  try { host = new URL(origin).hostname; } catch { return false; }
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (host === "relish-nutrient-atlas.pages.dev" || host.endsWith(".relish-nutrient-atlas.pages.dev")) return true;
  if (host === new URL(request.url).hostname) return true;
  if (env.SITE_URL) { try { if (host === new URL(env.SITE_URL).hostname) return true; } catch { /* bad SITE_URL */ } }
  return false;
}

export const EMAIL_RE =/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
