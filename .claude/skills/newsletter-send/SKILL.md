---
name: newsletter-send
description: Draft, preview and (only with human approval) send a Relish newsletter from the Notion Subscribers + Campaigns databases via Resend. Use when Amit says "send the newsletter", "draft the digest for <article>", or "preview the email".
user-invocable: true
---

# /newsletter-send

Relish's rule is **"LLM proposes, code disposes."** Claude may draft and preview. Only the
script sends, and only when a human has flipped Status to Approved in Notion, set
`DRY_RUN=false`, and created today's approval file. Claude must never create the approval file.

## Steps
1. Confirm the content index is current: open `content/index.json` and check the article the
   user names has an entry (slug, title, dek, url, tags). If not, add it (never reuse a slug).
2. Draft: `npm run newsletter -- --draft <article-slug>`. This creates a Draft row in the Notion
   Campaigns DB with related items and a recipe picked by tag overlap.
3. Write the letter: draft 120–180 words in Diya's voice ("older sister who reads": warm, plain,
   one honest admission, one concrete Tuesday action, no hype, no "detox/clean/cheat"). Put it in
   the Notion row's **Letter** field via the Notion connector, and improve the Subject (≤ 55 chars,
   no clickbait, no emoji).
4. Preview: `npm run newsletter -- --campaign <page-id>` (dry run by default). Open the preview
   HTML it writes under `.claude/state/` and sanity-check links, unsubscribe footer, postal address.
5. Optional test: `npm run newsletter -- --campaign <page-id> --test <amit's email>`.
6. STOP. Tell Amit: "Ready. To send: set Status=Approved in Notion, put DRY_RUN=false in
   .dev.vars, create `.claude/approvals/newsletter-<today>.approved`, then run
   `npm run newsletter -- --campaign <page-id> --send`." Do not run `--send` yourself unless Amit
   explicitly says so in this session after those three things exist.

## Never
- Never touch the Subscribers DB except to read counts.
- Never reply to, forward, or auto-answer inbound mail. The reply-to mailbox is human-only.
- Never set Campaign Status to Approved or Sent yourself.
- Never send from Gmail/Outlook connectors; Resend is the only bulk path.
