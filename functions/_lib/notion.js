// Minimal Notion API client for Cloudflare Pages Functions (no SDK, no deps).
// Uses the 2025-09-03 API shape: pages are created under a *data source*, not a database.
// Docs: https://developers.notion.com/docs/upgrade-guide-2025-09-03

const NOTION_VERSION = "2025-09-03";

export async function notion(env, method, path, body, attempt = 0) {
  const res = await fetch(`https://api.notion.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.NOTION_TOKEN}`,
      "Notion-Version": NOTION_VERSION,
      "content-type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 429 && attempt < 3) {
    const wait = Number(res.headers.get("retry-after") || 1) * 1000;
    await new Promise((r) => setTimeout(r, wait));
    return notion(env, method, path, body, attempt + 1);
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Notion ${method} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

/** Find a subscriber page by email (case-insensitive match is done by lowercasing on write). */
export async function findSubscriber(env, email) {
  const data = await notion(env, "POST", `/v1/data_sources/${env.NOTION_SUBSCRIBERS_DS_ID}/query`, {
    filter: { property: "Email", email: { equals: email } },
    page_size: 1,
  });
  return data.results?.[0] || null;
}

export async function findSubscriberByToken(env, token) {
  const data = await notion(env, "POST", `/v1/data_sources/${env.NOTION_SUBSCRIBERS_DS_ID}/query`, {
    filter: { property: "Token", rich_text: { equals: token } },
    page_size: 1,
  });
  return data.results?.[0] || null;
}

export async function createSubscriber(env, { email, source, token, ipHash, userAgent, status }) {
  const now = new Date().toISOString();
  return notion(env, "POST", "/v1/pages", {
    parent: { type: "data_source_id", data_source_id: env.NOTION_SUBSCRIBERS_DS_ID },
    properties: {
      Name: { title: [{ text: { content: email } }] },
      Email: { email },
      Status: { select: { name: status } },
      Source: { select: { name: source } },
      "Signed up": { date: { start: now } },
      ...(status === "confirmed" ? { "Confirmed at": { date: { start: now } } } : {}),
      Token: { rich_text: [{ text: { content: token } }] },
      "Consent text v": { rich_text: [{ text: { content: env.CONSENT_TEXT_VERSION || "v1-2026-09" } }] },
      "IP hash": { rich_text: [{ text: { content: ipHash } }] },
      UA: { rich_text: [{ text: { content: (userAgent || "").slice(0, 200) } }] },
    },
  });
}

export async function setSubscriberStatus(env, pageId, status) {
  const now = new Date().toISOString();
  const extra =
    status === "confirmed"
      ? { "Confirmed at": { date: { start: now } } }
      : status === "unsubscribed"
        ? { "Unsubscribed at": { date: { start: now } } }
        : {};
  return notion(env, "PATCH", `/v1/pages/${pageId}`, {
    properties: { Status: { select: { name: status } }, ...extra },
  });
}

export function propText(page, name) {
  const p = page?.properties?.[name];
  if (!p) return "";
  if (p.type === "email") return p.email || "";
  if (p.type === "rich_text") return p.rich_text.map((t) => t.plain_text).join("");
  if (p.type === "title") return p.title.map((t) => t.plain_text).join("");
  if (p.type === "select") return p.select?.name || "";
  return "";
}
