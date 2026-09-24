// Minimal Resend client. All transactional sends carry List-Unsubscribe headers (RFC 8058)
// so Gmail/Yahoo bulk-sender rules are satisfied from day one.

export function resendConfigured(env) {
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

export async function sendEmail(env, { to, subject, html, text, unsubscribeUrl, idempotencyKey }) {
  const headers = {
    Authorization: `Bearer ${env.RESEND_API_KEY}`,
    "content-type": "application/json",
  };
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  const body = {
    from: env.EMAIL_FROM, // e.g. "Relish <letters@news.example.com>"
    to: [to],
    subject,
    html,
    text,
    reply_to: env.EMAIL_REPLY_TO || undefined,
    headers: unsubscribeUrl
      ? {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : undefined,
  };
  const res = await fetch("https://api.resend.com/emails", { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`Resend -> ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

export function confirmEmail({ confirmUrl, unsubscribeUrl }) {
  const subject = "Confirm your Relish subscription";
  const text = [
    "One click and you're in.",
    "",
    `Confirm: ${confirmUrl}`,
    "",
    "If you didn't sign up for Relish, ignore this email and nothing will happen.",
    "",
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;padding:32px;background:#fbf7ee;font-family:Georgia,serif;color:#1a1a17">
  <div style="max-width:560px;margin:0 auto;background:#faf5e9;border:1px solid rgba(26,26,23,.12);border-radius:16px;padding:32px">
    <p style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#3a3a33;margin:0 0 16px">Relish · Confirm</p>
    <h1 style="font-weight:400;font-size:28px;line-height:1.15;margin:0 0 16px">One click and you're in.</h1>
    <p style="font-size:17px;line-height:1.55;margin:0 0 24px">We only send when there's something worth reading. No marketing in this email, just the button.</p>
    <p style="margin:0 0 24px"><a href="${confirmUrl}" style="display:inline-block;background:#c25a38;color:#faf5e9;text-decoration:none;padding:14px 22px;border-radius:999px;font-family:Arial,sans-serif;font-weight:600">Confirm my subscription →</a></p>
    <p style="font-size:14px;color:#3a3a33;line-height:1.5;margin:0">If you didn't sign up for Relish, ignore this and nothing will happen.<br/>
    <a href="${unsubscribeUrl}" style="color:#3a3a33">Unsubscribe</a></p>
  </div></body></html>`;
  return { subject, html, text };
}
