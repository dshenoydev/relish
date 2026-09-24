#!/usr/bin/env node
// Relish newsletter sender: Notion (Subscribers + Campaigns) -> Resend.
//
//   npm run newsletter -- --list                      list Draft/Approved campaigns
//   npm run newsletter -- --draft <article-slug>      create a Draft campaign row for an article
//   npm run newsletter -- --campaign <page-id>        DRY RUN: render + report recipients (default)
//   npm run newsletter -- --campaign <page-id> --send REAL SEND (requires Status=Approved, DRY_RUN=false,
//                                                    and an approval file .claude/approvals/newsletter-<YYYY-MM-DD>.approved)
//   npm run newsletter -- --campaign <page-id> --test you@example.com   send the rendered digest to one address only
//
// Guards (all must pass for a real send; "LLM proposes, code disposes"):
//   1. Campaign Status must be Approved (a human flipped it in Notion).
//   2. DRY_RUN env must be exactly "false".
//   3. A dated approval file must exist (created by the human, never by an agent).
//   4. Ledger: a campaign whose "Article slug" was already Sent is refused.
//   5. MAX_RECIPIENTS cap.
// Env comes from .dev.vars (see .dev.vars.example) or the shell.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pickDigest, renderDigest } from "./digest.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");

// ---------- env ----------
function loadDevVars() {
  const p = path.join(ROOT, ".dev.vars");
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*(#.*)?$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}
loadDevVars();
const env = process.env;
const NOTION_VERSION = "2025-09-03";

function need(name) {
  if (!env[name]) {
    console.error(`Missing env ${name} (see .dev.vars.example)`);
    process.exit(2);
  }
  return env[name];
}

// ---------- args ----------
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const val = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);

// ---------- notion ----------
async function notion(method, p, body) {
  const res = await fetch(`https://api.notion.com${p}`, {
    method,
    headers: { Authorization: `Bearer ${need("NOTION_TOKEN")}`, "Notion-Version": NOTION_VERSION, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 429) {
    await new Promise((r) => setTimeout(r, Number(res.headers.get("retry-after") || 1) * 1000));
    return notion(method, p, body);
  }
  if (!res.ok) throw new Error(`Notion ${method} ${p} -> ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}
const text = (pg, n) => {
  const p = pg.properties[n];
  if (!p) return "";
  return p.type === "title" ? p.title.map((t) => t.plain_text).join("")
    : p.type === "rich_text" ? p.rich_text.map((t) => t.plain_text).join("")
    : p.type === "select" ? p.select?.name || ""
    : p.type === "email" ? p.email || ""
    : p.type === "url" ? p.url || ""
    : "";
};
async function queryAll(dsId, filter) {
  const out = [];
  let cursor;
  do {
    const d = await notion("POST", `/v1/data_sources/${dsId}/query`, { filter, page_size: 100, start_cursor: cursor });
    out.push(...d.results);
    cursor = d.has_more ? d.next_cursor : undefined;
  } while (cursor);
  return out;
}

// ---------- commands ----------
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "content/index.json"), "utf8"));
const SITE = env.SITE_URL || index.site;

async function listCampaigns() {
  const rows = await queryAll(need("NOTION_CAMPAIGNS_DS_ID"), { or: [
    { property: "Status", select: { equals: "Draft" } },
    { property: "Status", select: { equals: "Approved" } },
  ] });
  for (const r of rows) console.log(`${r.id}  [${text(r, "Status")}] ${text(r, "Type")}  ${text(r, "Article slug")}  "${text(r, "Subject")}"`);
  if (!rows.length) console.log("No Draft/Approved campaigns.");
}

async function draftCampaign(slug) {
  const { article, related, recipe } = pickDigest(index, slug);
  const already = await queryAll(need("NOTION_CAMPAIGNS_DS_ID"), { property: "Article slug", rich_text: { equals: slug } });
  if (already.length) {
    console.log(`A campaign for "${slug}" already exists (${already[0].id}, ${text(already[0], "Status")}). Not creating another.`);
    return;
  }
  const page = await notion("POST", "/v1/pages", {
    parent: { type: "data_source_id", data_source_id: need("NOTION_CAMPAIGNS_DS_ID") },
    properties: {
      Subject: { title: [{ text: { content: article.title } }] },
      Status: { select: { name: "Draft" } },
      Type: { select: { name: "article" } },
      "Article slug": { rich_text: [{ text: { content: slug } }] },
      "Article URL": { url: `${SITE.replace(/\/$/, "")}${article.url}` },
      "Related slugs": { rich_text: [{ text: { content: related.map((r) => r.slug).join(",") } }] },
      "Recipe slug": { rich_text: [{ text: { content: recipe?.slug || "" } }] },
      Letter: { rich_text: [{ text: { content: "(Write the 120-180 word letter here, then set Status to Approved.)" } }] },
    },
  });
  console.log(`Draft created: ${page.url}\nEdit Subject + Letter in Notion, then flip Status to Approved.`);
}

async function runCampaign(pageId, { send, testTo }) {
  const camp = await notion("GET", `/v1/pages/${pageId}`);
  const status = text(camp, "Status");
  const slug = text(camp, "Article slug");
  const letter = text(camp, "Letter");
  const subject = text(camp, "Subject");
  const relatedSlugs = text(camp, "Related slugs").split(",").map((s) => s.trim()).filter(Boolean);
  const recipeSlug = text(camp, "Recipe slug") || undefined;
  const { article, related, recipe } = pickDigest(index, slug, { relatedSlugs, recipeSlug });

  const subs = await queryAll(need("NOTION_SUBSCRIBERS_DS_ID"), { property: "Status", select: { equals: "confirmed" } });
  const recipients = subs.map((s) => ({ email: text(s, "Email").toLowerCase(), token: text(s, "Token") })).filter((r) => r.email);
  const dedup = [...new Map(recipients.map((r) => [r.email, r])).values()];

  console.log(`Campaign ${pageId}\n  status: ${status}\n  subject: ${subject}\n  article: ${article.slug}\n  related: ${related.map((r) => r.slug).join(", ") || "-"}\n  recipe: ${recipe?.slug || "-"}\n  confirmed recipients: ${dedup.length}`);

  const sample = renderDigest({ site: SITE, article, related, recipe, letter, subject, unsubscribeUrl: `${SITE}/api/unsubscribe?t=<token>`, postalAddress: env.POSTAL_ADDRESS });
  const outDir = path.join(ROOT, ".claude/state");
  fs.mkdirSync(outDir, { recursive: true });
  const preview = path.join(outDir, `newsletter-preview-${slug}.html`);
  fs.writeFileSync(preview, sample.html);
  console.log(`  preview written: ${path.relative(ROOT, preview)}`);

  if (testTo) {
    need("RESEND_API_KEY"); need("EMAIL_FROM");
    const r = await resendSend({ to: testTo, ...renderDigest({ site: SITE, article, related, recipe, letter, subject, unsubscribeUrl: `${SITE}/api/unsubscribe?t=test`, postalAddress: env.POSTAL_ADDRESS }), unsubscribeUrl: `${SITE}/api/unsubscribe?t=test`, idempotencyKey: `test-${slug}-${Date.now()}` });
    console.log(`  TEST sent to ${testTo}: ${r.id}`);
    return;
  }

  if (!send) {
    console.log("\nDRY RUN (default). Nothing sent. To send for real: Status=Approved in Notion, DRY_RUN=false, approval file present, then add --send.");
    return;
  }

  // ---- guards ----
  const problems = [];
  if (status !== "Approved") problems.push(`Status is "${status}", not Approved`);
  if (env.DRY_RUN !== "false") problems.push(`DRY_RUN is "${env.DRY_RUN}" (must be exactly "false")`);
  const approval = path.join(ROOT, `.claude/approvals/newsletter-${new Date().toISOString().slice(0, 10)}.approved`);
  if (!fs.existsSync(approval)) problems.push(`Approval file missing: ${path.relative(ROOT, approval)} (a human creates it)`);
  const sentBefore = (await queryAll(need("NOTION_CAMPAIGNS_DS_ID"), { and: [
    { property: "Article slug", rich_text: { equals: slug } },
    { property: "Status", select: { equals: "Sent" } },
  ] })).filter((p) => p.id !== pageId);
  if (sentBefore.length) problems.push(`Ledger: slug "${slug}" was already Sent (${sentBefore[0].id})`);
  const cap = Number(env.MAX_RECIPIENTS || 500);
  if (dedup.length > cap) problems.push(`Recipients ${dedup.length} exceed MAX_RECIPIENTS=${cap}`);
  if (!letter || letter.startsWith("(Write")) problems.push("Letter is empty or still the placeholder");
  need("RESEND_API_KEY"); need("EMAIL_FROM");
  if (problems.length) {
    console.error("\nREFUSED:\n  - " + problems.join("\n  - "));
    process.exit(1);
  }

  await notion("PATCH", `/v1/pages/${pageId}`, { properties: { Status: { select: { name: "Sending" } } } });
  const batchIds = [];
  let sent = 0;
  for (let i = 0; i < dedup.length; i += 100) {
    const chunk = dedup.slice(i, i + 100);
    const emails = chunk.map((r) => {
      const unsubscribeUrl = `${SITE}/api/unsubscribe?t=${r.token}`;
      const m = renderDigest({ site: SITE, article, related, recipe, letter, subject, unsubscribeUrl, postalAddress: env.POSTAL_ADDRESS });
      return {
        from: env.EMAIL_FROM, to: [r.email], subject: m.subject, html: m.html, text: m.text,
        reply_to: env.EMAIL_REPLY_TO || undefined,
        headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      };
    });
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", "Idempotency-Key": `camp-${pageId}-${i}` },
      body: JSON.stringify(emails),
    });
    if (!res.ok) {
      await notion("PATCH", `/v1/pages/${pageId}`, { properties: { Status: { select: { name: "Failed" } }, Notes: { rich_text: [{ text: { content: `batch ${i} failed: ${res.status}` } }] } } });
      throw new Error(`Resend batch ${i} -> ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
    const data = await res.json();
    batchIds.push(...(data.data || []).map((d) => d.id));
    sent += chunk.length;
    console.log(`  sent ${sent}/${dedup.length}`);
  }
  await notion("PATCH", `/v1/pages/${pageId}`, { properties: {
    Status: { select: { name: "Sent" } },
    "Sent at": { date: { start: new Date().toISOString() } },
    Recipients: { number: sent },
    "Resend batch ids": { rich_text: [{ text: { content: batchIds.join(",").slice(0, 1900) } }] },
  } });
  console.log(`DONE. ${sent} emails handed to Resend. Campaign marked Sent.`);
}

async function resendSend({ to, subject, html, text: t, unsubscribeUrl, idempotencyKey }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject, html, text: t, reply_to: env.EMAIL_REPLY_TO || undefined,
      headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }),
  });
  if (!res.ok) throw new Error(`Resend -> ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

// ---------- main ----------
try {
  if (flag("--list")) await listCampaigns();
  else if (val("--draft")) await draftCampaign(val("--draft"));
  else if (val("--campaign")) await runCampaign(val("--campaign"), { send: flag("--send"), testTo: val("--test") });
  else {
    console.log("Usage: npm run newsletter -- --list | --draft <slug> | --campaign <id> [--send] [--test you@x.com]");
    process.exit(1);
  }
} catch (e) {
  console.error(e.message || e);
  process.exit(1);
}
