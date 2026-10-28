// POST /api/instacart  { title, items: [{ name, display?, grams }] }  ->  { url }
//
// Creates an Instacart shopping-list page from a batch's shopping list and returns its link.
// Docs verified 2026-10-21:
//   https://docs.instacart.com/developer_platform_api/api/products/create_shopping_list_page
//     POST /idp/v1/products/products_link, Bearer API key, body { title, link_type, expires_in, line_items[],
//     landing_page_configuration }, response { products_link_url }.
//     Base URLs: development https://connect.dev.instacart.tools, production https://connect.instacart.com
//   https://docs.instacart.com/developer_platform_api/api/units_of_measurement  ("g" / "kg" are accepted units)
//
// Env:  INSTACART_API_KEY (secret; without it the endpoint answers 503 and the client falls back to copy + open)
//       INSTACART_ENV     ("production" uses connect.instacart.com; anything else uses the development server,
//                          since new keys start as development keys)
//       SITE_URL          (optional; used as the partner link-back)
//
// Only food names and amounts are sent. No profile data.

import { json } from "../_lib/http.js";

const BASE = { production: "https://connect.instacart.com", development: "https://connect.dev.instacart.tools" };

const clip = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n);

function originOk(request, env) {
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

export async function onRequestPost({ request, env }) {
  if (!originOk(request, env)) return json(403, { error: "forbidden" });
  if (!env.INSTACART_API_KEY) return json(503, { error: "not_configured" });

  let body;
  try {
    const text = await request.text();
    if (text.length > 32 * 1024) return json(413, { error: "too_large" });
    body = JSON.parse(text);
  } catch {
    return json(400, { error: "bad_json" });
  }

  const items = (Array.isArray(body?.items) ? body.items : []).slice(0, 80)
    .map((it) => {
      const name = clip(it?.name, 80);
      const grams = Number(it?.grams);
      if (!name) return null;
      const li = { name, display_text: clip(it?.display || it?.name, 120) };
      if (Number.isFinite(grams) && grams > 0) {
        li.line_item_measurements = [grams >= 1000 ? { quantity: Math.round(grams / 100) / 10, unit: "kg" } : { quantity: Math.max(1, Math.round(grams)), unit: "g" }];
      }
      return li;
    })
    .filter(Boolean);
  if (!items.length) return json(400, { error: "empty_list" });

  const base = env.INSTACART_ENV === "production" ? BASE.production : BASE.development;
  const linkback = env.SITE_URL ? `${env.SITE_URL.replace(/\/$/, "")}/atlas` : new URL("/atlas", request.url).toString();
  let res;
  try {
    res = await fetch(`${base}/idp/v1/products/products_link`, {
      method: "POST",
      headers: { authorization: `Bearer ${env.INSTACART_API_KEY}`, accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        title: clip(body?.title, 100) || "Relish shopping list",
        link_type: "shopping_list",
        expires_in: 30,
        line_items: items,
        landing_page_configuration: { partner_linkback_url: linkback },
      }),
    });
  } catch {
    return json(502, { error: "upstream_unreachable" });
  }
  if (!res.ok) {
    console.log("instacart upstream status", res.status);
    return json(502, { error: "upstream_error" });
  }
  const data = await res.json().catch(() => ({}));
  const url = typeof data.products_link_url === "string" ? data.products_link_url : "";
  if (!/^https?:\/\//.test(url)) return json(502, { error: "upstream_error" });
  return json(200, { url });
}

export function onRequest() {
  return json(405, { error: "POST only." });
}
