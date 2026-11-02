# Handoff: putting Relish under Diya's ownership

**Principle: Diya owns, Amit operates.** Every account, domain, database and key is created under
Diya's email. Amit is invited as an admin or collaborator so he can maintain things, but nothing
depends on his accounts. Secrets never go through chat or email; they live in a password-manager
vault that Diya owns and shares with Amit.

Why now: nothing has keys or data yet. Re-pointing everything takes about an hour of Diya's time.
After launch it would mean migrating subscriber rows and re-verifying email DNS.

Status legend: ☐ to do · ◐ waiting on someone · ☑ done

## 0. Before anything (Diya, 15 min)
- ☐ Pick a password manager (1Password or Bitwarden). Create a vault "Relish". Share it with Amit.
- ☐ Decide the login email for all Relish services (recommend a dedicated one, e.g. `hello@<domain>`,
  or Diya's personal email with the business one added later).
- ☐ Turn on two-factor authentication on that email.

## 1. GitHub (code) — Diya 10 min, Amit 5 min
The repository is currently `github.com/dshenoydev/relish`. If `dshenoydev` is already Diya's
account, skip to the last bullet.
- ☐ Diya: create a GitHub account (or use hers). Recommended: create an **organization** named
  `relish-media` (Settings → Organizations → New) so ownership is not tied to any one person.
- ☐ Amit: Settings of the repo → Danger Zone → **Transfer** → to `relish-media` (or Diya's account).
- ☐ Diya: Organization → People → invite Amit as **Owner** (or repo Collaborator with Write).
- ☐ Amit: `git remote set-url origin https://github.com/relish-media/relish.git` on his machine.

## 2. Cloudflare (hosting, DNS, email plumbing) — Diya 20 min
Pages projects cannot be moved between accounts, but nothing is configured yet, so we simply
create it in Diya's account.
- ☐ Diya: create a Cloudflare account at dash.cloudflare.com with the Relish email.
- ☐ Diya: Manage Account → **Members** → invite Amit as **Administrator**.
- ☐ Diya: Workers & Pages → Create → Pages → **Connect to Git** → pick `relish` → build command
  `npm run build`, output `dist` → Save and Deploy. Note the `*.pages.dev` URL.
- ☐ Diya (if the domain is bought): Add a site → the domain → follow the nameserver change at the
  registrar → then Pages project → Custom domains → add it.
- ☐ Amit (later, when secrets exist): Pages project → Settings → Variables and Secrets. Amit can
  enter values from the shared vault; Diya can see and edit them any time.
- ☐ Amit (old account): delete the old Pages project so there is only one.

## 3. Domain registrar — Diya 10 min
- ☐ If the domain is under Amit's registrar account: transfer it to Diya (registrar → Transfer →
  auth code) or, simpler, move it to Cloudflare Registrar from inside Diya's Cloudflare account.
- ☐ Registrant contact = Diya / Relish Media, LLC.

## 4. Notion (subscriber list, campaigns, editorial board) — Diya 10 min, Amit 5 min
Integration tokens are per workspace, so the databases must live in Diya's workspace.
- ☐ Diya: in her Notion workspace, create a page **"Relish — Newsletter Ops"**.
- ☐ Diya: Share → invite Amit (his Notion email) as a **guest with Full access** on that page.
  Guests are free (up to 10). Do not add him as a workspace member; on the free plan that
  triggers a block limit.
- ◐ Amit: once the share arrives, Claude recreates the **Subscribers** and **Campaigns** databases
  there (2 minutes; schema is in `research/ONE-PAGER.md` F-01) and updates the data-source IDs in
  `.dev.vars.example`, `research/ONE-PAGER.md` and `docs/OWNER-GUIDE.md`.
- ☐ Diya: https://www.notion.so/profile/integrations → New integration → "Relish site" →
  Internal → Read/Insert/Update → copy the secret **into the vault**, not into chat.
- ☐ Diya: open each database → `•••` → Connections → add "Relish site".
- ☐ Amit: delete the placeholder databases in his own workspace.

## 5. Resend (sending email) — Diya 15 min, Amit 10 min
- ☐ Diya: https://resend.com → sign up with the Relish email → Team → invite Amit (if the plan
  allows; otherwise Amit uses the vault).
- ☐ Diya: Domains → Add `news.<domain>` → it lists DNS records.
- ☐ Amit: add those records in Diya's Cloudflare DNS (he is Administrator): MX, SPF TXT, DKIM TXT
  (**DNS only**, grey cloud), DMARC TXT. Click Verify in Resend.
- ☐ Diya: API Keys → two **sending-only** keys restricted to `news.<domain>`: "site" and
  "campaigns" → vault.
- ☐ Diya: Cloudflare → Email → Email Routing → `hello@`, `privacy@`, `unsub@` → forward to Diya.
  This mailbox is human-only; no automation ever reads it.

## 6. Claude (automations and drafting) — Diya 10 min
- ☐ Diya: a Claude account (Pro or Max) with the Relish email. Connect **her** Notion under
  Settings → Connectors. Any scheduled routine (weekly letter draft, monthly research sweep) is
  created by Diya at claude.ai/code → Routines, with only the connectors that task needs.
- ☐ Diya: install Claude Code (desktop app or the web version at claude.ai/code) and open the
  `relish` repo. `CLAUDE.md` in the repo will switch Claude into educator mode for her.
- ☐ Later: Anthropic Console (console.anthropic.com) with a monthly spend cap, only when the cited
  chatbot (F-09) or citation checks need an API key.

## 7. Everything else in the one-pager checklist
Analytics (Plausible), Stripe, Google Search Console, the lawyer, the insurance broker, the PO box:
all under Diya's name from the start. `research/ONE-PAGER.md` Part D is now written as
owner/operator columns.

## 8. After the handoff (Amit)
- ☑ Update `content/index.json` `site` and `SITE_URL` to the real domain (relish.org.uk, 2026-11-02).
- ☐ Move the `relish.org.uk` zone and the `relish-nutrient-atlas` Pages project from Amit's Cloudflare account to
  Diya's (both are on Amit's as of 2026-11-02; Cloudflare supports moving a zone between accounts without downtime).
- ☐ Firebase project (already under Diya's Google account): publish `firebase/firestore.rules`, enable Google + email
  link sign-in, add authorized domains, put the web config in Pages env vars (`docs/accounts.md`).
- ☐ Set the Pages env vars from the vault (F-01 stage 1), test the signup form, confirm a row
  appears in Diya's Subscribers database.
- ☐ Build the campaigns Worker (F-03) in Diya's Cloudflare account so that sending never needs a
  terminal: Diya writes the letter in Notion, flips Status to Approved, it goes out Tuesday.
- ☐ Remove the "needs from Amit" wording anywhere it still means "needs from the owner".

## What does NOT transfer (and does not need to)
- Claude Code sessions and memory on Amit's machine. They are development scaffolding. The
  durable knowledge is in the repo: `CLAUDE.md`, `prompts.md`, `research/`, `docs/`.
- Amit's local `.dev.vars`. Diya never needs a terminal for day-to-day operation once F-03 ships.
