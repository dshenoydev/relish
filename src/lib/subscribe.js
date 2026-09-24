// Shared client for POST /api/subscribe (Cloudflare Pages Function in /functions/api/subscribe.js).
// Works in three stages depending on which env vars the owner has set on the Pages project:
//   1. Notion only (row is created as "confirmed")
//   2. + Turnstile (VITE_TURNSTILE_SITE_KEY present -> widget token is attached)
//   3. + Resend double opt-in (server returns {confirm:true}; the reader must click the email link)

export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";

let turnstileLoading;
export function loadTurnstile() {
  if (!TURNSTILE_SITE_KEY || typeof window === "undefined") return Promise.resolve(null);
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!turnstileLoading) {
    turnstileLoading = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
  }
  return turnstileLoading;
}

/**
 * @param {{email:string, source?:string, turnstile?:string, website?:string}} payload
 * @returns {Promise<{ok:boolean, confirm?:boolean, error?:string}>}
 */
export async function subscribe(payload) {
  try {
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 202) return { ok: true, confirm: Boolean(data.confirm) };
    return { ok: false, error: data.error || `http_${res.status}` };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const ERROR_COPY = {
  bad_email: "That email doesn't look right. One more try?",
  bot_check_failed: "Our bot check didn't like that. Reload and try again.",
  slow_down: "Too many tries from this connection. Give it a minute.",
  not_configured: "Signups aren't switched on yet. Check back soon.",
  upstream: "Something upstream hiccuped. Try again in a moment.",
  network: "Couldn't reach the server. Are you online?",
};

export function errorMessage(code) {
  return ERROR_COPY[code] || "Something went wrong. Try again in a moment.";
}
