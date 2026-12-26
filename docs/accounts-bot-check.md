# The bot check for accounts: what we chose and why

**Choice: Firebase App Check with reCAPTCHA Enterprise**, started only when someone signs in or a signed-in browser
saves, never for signed-out readers. Our own `/api` routes check the same pass. Off until the owner registers a site key
(docs/SWITCH-ON.md step 6), and only refuses anything after step 9 (enforce).

## The problem
Accounts let a browser write to a database. The database rules (`firebase/firestore.rules`) already make sure each
person can only touch their own records. What rules cannot stop is a **script** that signs in with a real Google
account and then writes junk to its own records over and over, which costs storage and money. A bot check makes each
write come from a real browser on our own site.

## The two candidates

| | Firebase App Check (reCAPTCHA Enterprise) | Cloudflare Turnstile |
|---|---|---|
| Protects Firestore writes | **Yes**: Firestore refuses requests without a valid pass once enforced. Firestore "lite" (what Relish uses) sends the pass: read in the SDK source, `x-firebase-appcheck` header (firebase 13.1.0, `@firebase/firestore/dist/lite`). No Firebase doc page states this. | **No**: Firestore has no idea what Turnstile is. We would have to send every save through our own server first. |
| Protects our `/api` routes | Yes: `functions/_lib/auth.js` verifies the pass (signature against Google's published keys, issuer, audience, expiry). Tested in `npm run test:active`. | Yes, with a server check against Cloudflare's `siteverify` endpoint. |
| Protects sign-in itself | Only as a Firebase preview feature ("as is"); we do not rely on it. Firebase already limits new accounts to 100 an hour per address. | No. |
| Web providers | reCAPTCHA Enterprise (Firebase's recommended one), reCAPTCHA v3 (older), or a custom one you build yourself. Turnstile is not an official provider. | — |
| What the reader sees | Nothing: an invisible check, no puzzle. | Usually nothing ("managed" mode can show a click). |
| Script added | Google's `www.google.com/recaptcha/enterprise.js`, loaded only at sign-in or save. | Cloudflare's `challenges.cloudflare.com/turnstile/v0/api.js`. |
| Cost | Free for 10,000 checks a month, then charged (Google's reCAPTCHA tiers page). Works on Firebase's no-cost plan with fewer score levels. | Free, no limit on checks. |

Sources (read 2026-12-26 through a fetch tool that returns a summary, so quotes are not verbatim; details in the session's
research notes): firebase.google.com/docs/app-check, .../web/recaptcha-enterprise-provider, .../web/custom-provider;
docs.cloud.google.com/recaptcha/docs/compare-tiers; developers.cloudflare.com/turnstile; firebase.google.com/docs/auth/limits.

**Why App Check wins:** it is the only one that protects the database directly, which is where the writes go. Turnstile
would mean routing all saving through our own server, which is a larger change and a new place for faults. Using one
check for both the database and `/api` means one script, not two.

## What it does NOT stop (say this plainly)
- **A real browser driven by a script** (browser automation) can pass, because it *is* a real browser. Firebase's own
  page says App Check stops "some, but not all" abuse. What limits that case is the rules: one person can only write
  their own seven documents, each field at most 100,000 characters, only listed fields, at most one write every 3
  seconds per document. So the worst one bot account can store is bounded.
- **Deleting and re-creating.** Rules cannot see a document that was deleted, so a cap can't survive deletion. Saved
  documents can only be deleted after the profile is gone, so the loop has to go through the profile (delete it, create
  it again with a fresh consent stamp, then the documents): four writes a turn, and not capped by the rules. The reviewer
  measured 465 delete+create pairs in 3 seconds on the emulator before this change. What bounds it is the bot check (each
  request needs a pass that only a real browser on our site can get), Firestore's fixed daily free quota on the no-cost plan (the
  number is on Firebase's pricing page; not re-checked for this note; if a bot used it up, saving would stop for everyone until the next day,
  which is why enforcing the bot check matters), and disabling the account in Authentication > Users.
- **Signing in many Google accounts.** Each one is a real Google account; Firebase caps new accounts at 100 an hour per
  internet address. If this happens, the Authentication > Users list shows it, and accounts can be disabled there.
- **Reading and deleting, once enforced.** Firebase's enforcement covers every Firestore request, reads and deletes too.
  Our own server exempts deleting (`DELETE /api/active/me`), but Firebase does not. So once step 9 is done, a reader whose
  browser blocks Google's script can't download or delete their saved progress from the page; the page then points them
  to deletion by email (docs/accounts-delete-requests.md).
- **Readers whose browsers block reCAPTCHA** (some privacy tools do) cannot *save* once enforcement is on. Their
  progress stays on their device. That is the price; watch the App Check metrics before enforcing.

## Caps in the rules (the part that does not depend on the bot check)
- Only the fields listed per document in `fields()` (the same list as `src/account/specs.js`, checked by
  `node scripts/accounts/check-accounts.mjs`).
- Each field is `{ s, t }` only: `s` a string of at most 100,000 characters (or null), `t` a non-negative number.
- `updatedAt` must be the server's time, so the client cannot fake it; an update must be at least 3 seconds after the
  last. The browser waits 4 seconds after the last change anyway, and retries if a save is refused.
- Rules cannot measure bytes; Firestore itself refuses any document over 1 MiB.

## Privacy
`/privacy` names the script, says when it loads, and links Google's privacy policy and terms. It is never loaded for
signed-out readers: `ensureAppCheck()` in `src/account/firebase.js` runs on sign-in and before the first database call,
which for a signed-in reader happens on every page (the background sync), so it loads on every page while signed in.
