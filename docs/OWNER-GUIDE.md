# Relish owner's guide (for Diya)

Plain-language instructions for running Relish day to day. You do not need a terminal for any of
this once the setup in `HANDOFF-TO-DIYA.md` is complete. Where a step still needs Amit or Claude,
it says so.

## The three places you work
| Place | What it is for |
|---|---|
| **Notion → "Relish — Newsletter Ops"** | Your subscriber list and your newsletter drafts. This is where you approve sends. |
| **Claude Code** (desktop app, web at claude.ai/code, or inside your editor) | Asking for changes to the site, new articles, research, fixes. Open the `relish` project. |
| **GitHub → relish repo** | The site's source. You rarely open it; every change Claude makes lands here, and Cloudflare publishes it. |

## Sending a newsletter
1. Open the **Campaigns** database in Notion. New articles appear as rows with Status = **Draft**
   (created by Claude or, later, automatically).
2. Open the row. Write the **Letter** (120–180 words, in your voice: warm, plain, one honest
   admission, one concrete thing to try this week). Fix the **Subject** (under 55 characters,
   no clickbait).
3. Ask Claude for a preview if you want one: *"Preview campaign <paste the row link>"*. It writes
   a preview file and can send a test to your own inbox.
4. When you are happy, change **Status** to **Approved**. That is the only switch that matters.
   Until the automatic sender exists, tell Amit "campaign X is approved" and he runs the send.
   After the automatic sender exists, it goes out on Tuesday morning by itself.
5. Afterwards the row shows Status = **Sent**, the number of recipients, and a timestamp.

Rules the system enforces so you cannot accidentally spam people: it only sends to **confirmed**
subscribers, it refuses to send the same article twice, it caps recipients per send, and it
refuses to send anything not marked Approved by a human.

## Reading the subscriber list
Open **Subscribers** in Notion. Status meanings: `pending` (signed up, has not clicked the
confirmation email yet), `confirmed` (will receive sends), `unsubscribed` (never email again),
`bounced` / `complained` (their mail server rejected us or they marked us as spam; never email
again). Do not delete rows; do not change Status by hand except to fix an obvious mistake.

## Someone asks to be removed or wants their data
Every email has a one-click unsubscribe link, so this is rare. If someone writes to `privacy@`,
set their row to `unsubscribed`, then ask Claude: *"Handle a deletion request for <email>"* and it
will walk through the rest (the process is in `research/06-growth-email-community/raw/email-law-and-consent.md`).

## Asking Claude for changes to the site
Open the repo in Claude Code and describe what you want in plain words. Examples that work well:
- *"Add a new article about iron for vegetarian women. Claims first, then sources, then prose."*
- *"The lean track step 03 reads too harsh. Soften it in our voice and keep the citation."*
- *"Show me what the homepage looks like on a phone and fix anything that overflows."*
- *"Run the article reviewer and evidence auditor on src/config/longevity.js."*
Claude will explain what it is doing because `CLAUDE.md` puts it in **educator mode** for you (see
`docs/LEARNING-TO-DEVELOP.md`). Say *"turn off educator mode"* whenever you want it to stop.

Things Claude will refuse, on purpose: inventing a citation, a statistic, a testimonial or a
credential; adding streaks or calorie counters; sending email without your Approved status;
calling anyone a dietitian who is not a real licensed one.

## Publishing a change
Claude makes the change on a branch and shows you a preview link (`*.pages.dev`). If it looks
right, say *"merge it"*. Cloudflare publishes the live site within a minute or two. If something
looks wrong after publishing, say *"roll back"*; Cloudflare keeps every previous version.

## Corrections
Every article should carry a last-reviewed date. If a reader points out an error: ask Claude
*"Log a correction on <article>: <what was wrong>"*. It updates the article, the date, and the
public corrections log (once that page exists, see one-pager F-08).

## Where the money and legal things live
All under your name: Cloudflare, Resend, Notion, Stripe (when coaching launches), the lawyer, the
insurance, the PO box for the email footer. The list with what each one needs is
`research/ONE-PAGER.md`, Part D.

## Never
- Never paste an API key or password into Claude, Notion, email or chat. Keys live in the
  password-manager vault only.
- Never approve a campaign whose Letter is still the placeholder text.
- Never let anyone put a supplement, drug, or sponsor link on the site without the policy pages
  from F-08 in place. "No supplements sold" is Relish's legal moat.
