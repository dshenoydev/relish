# Relish accounts (sign-in + saved progress)

Optional sign-in so a reader's progress follows them between devices. **Off on every deployed build until the owner
turns it on** (docs/SWITCH-ON.md: the clicks, in order). The owner's Google account owns the Firebase project; the
operator runs it. Code: `src/account/`. Rules (the data contract): `firebase/firestore.rules`. Privacy notice:
`src/account/PrivacyPage.jsx` (`/privacy`, has marked blanks to fill before launch). Bot check: docs/accounts-bot-check.md.
Deletion by email: docs/accounts-delete-requests.md.

## What it does
- `/account`: **"Continue with Google"**. The emailed sign-in link is built but behind its own flag,
  `VITE_ACCOUNTS_EMAIL_LINK=1`, **off**: Firebase's no-cost plan sends only 5 such emails a day for the whole site
  (firebase.google.com/docs/auth/limits). A required "I am 13 or older" box and a consent line link to `/privacy`.
  Signing in is optional; the page says so.
- After sign-in, this device's progress is merged with the account without asking: settings by newest change, collections
  (reading, parts read, insights, stickers, garden, checklists, points, certificates) by a three-way merge against the
  copy both sides last agreed on (`src/account/merge.js`): additions from every device are kept, removals stick, and
  clearing on one device never removes another device's newer items. Changes keep saving in the background (4 s after the last change, one small document per
  feature; a save refused by the rules' 3-second cap is retried once).
- Signed in: what's saved, "Download my data" (JSON of every document plus active mode), "Delete my account", "Sign out".
- **Delete** first stops this device's background saves (the account sync and active mode's own), then runs three parts in
  order and proves each by reading back: active-mode data on our server
  (`DELETE /api/active/me`, then `GET` must be empty), every Firestore document (each read back must be missing), then
  the sign-in (`deleteUser`, then asking Google about the account must answer "no such user"). Firestore order: the
  profile first, then the saved documents (the rules allow deleting those only once the profile is gone). After the
  sign-in, the server copy is checked once more; the server refuses saves for an account deleted in the last 2 hours
  (D1 table `gone`; run `node scripts/active/migrate.mjs --remote` once to add it). If one part fails the page
  says which; "Try again" resumes from it. Download first is offered, never required. Deleting needs no bot check.
- With `VITE_ACCOUNTS` unset the page says "Accounts are coming soon" and no Firebase code is downloaded anywhere.
  With it on, the Firebase SDK is downloaded only on `/account`, or on other pages once this device is signed in.
- `VITE_ACCOUNTS_DEMO=1` (previews only): the live page on a simulated backend (`demo.js`) with a "Test, not connected"
  label. No Firebase code, nothing sent or stored. `?demo-fail=active|docs|signin` shows a failing part and the retry.

## Every value on the device, and what happens to it
Decided key by key (inventory of every localStorage, sessionStorage and IndexedDB value, 2026-12-26). **SAVE** = in
`src/account/specs.js`; **DEVICE** = stays on the device by decision; **NEVER** = never saved, by rule.

| Key | Holds | Decision | Document / field, merge |
|---|---|---|---|
| `relish.world`, `relish-play-sound`, `relish-plate-mode`, `relish-plate-energy`, `relish-plate-view`, `relish.plate3d`, `relish-music`, `relish.still`, `relish.calm`, `relish.contrast`, `relish-shop-v1` | small switches | SAVE | `settings`, newest wins |
| `relish-account-body` | consent to save plate body numbers | SAVE | `settings/bodyOk` |
| `relish-voice`, `relish-voice-asked`, `relish-length` | reading voice and length | SAVE | `articles`, newest wins |
| `relish.read.v1` | progress per article | SAVE minus sensitive articles | `articles/read`, union (max progress; read on either) |
| `rl-read-folds` | parts read, `slug:part` | SAVE minus sensitive articles | `articles/parts`, union |
| `relish.insights.v1` | insights basket (60 max) | SAVE minus sensitive articles and terms | `articles/insights`, union, newest 60 |
| `relish-plan-v2` | plate plan | SAVE; weight, height and goal only with the box | `plate/plan`, newest wins |
| `relish-plates-v1`, `relish-rotation-v1` | saved plates, 4-week plan | SAVE | `plate/built`, `plate/rotation` |
| `relish-play-v1` | stickers, best scores | SAVE | `games/stickers`, union, shiny kept, best = max |
| `relish-story-v1` | garden, basket | SAVE | `games/garden`, union |
| `relish.nutcert.v1` | /certified checklists and notes | SAVE | `games/certified`, its own never-remove merge |
| `relish-you-v1` | Future You | SAVE minus height, weight, calendar, free-text note | `you/character`, newest wins |
| `relish.sim` | body simulator | SAVE | `sim/sim` |
| `relish.guide.v1`, `relish.points.v1`, `relish.certs.v1` | the guide (not built yet) | SAVE | `guide/*`, see "The guide's keys" |
| `rl-intro-v1`, `relish.montage.v1`, `relish.tabintro.v1`, `relish.tour.v1`, `relish.xmas.hide` | intros and tours seen | SAVE | `guide/*` (tabintro: union) |
| `relish-dishes-v1` | lookup cache | DEVICE | rebuilt on demand |
| `relish.nutcert.plan.<track>` | free-text plans | DEVICE | (could join later) |
| `relish.start` | first-visit answers (food feelings, weight, GLP-1) | **NEVER** | sensitive |
| `relish-experiment-v1` | experiment tracker | **NEVER** | promises "nothing is sent" |
| `relish-active-v1` | active mode | own server copy | `/api/active` (D1), not Firestore |
| `relish-account`, `relish-account-pending`, `relish-sync-meta`, `relish-sync-base`, `relish-device` | account plumbing | **NEVER** | |
| sessionStorage `relish-chat-v1`, `relish-finder-q` | typed text | **NEVER** | |

**Sensitive articles** (`src/account/sensitive.json`, generated by `scripts/accounts/build-sensitive.mjs` on every
build): the article's own `sensitive` flag OR a tag about eating disorders, body image, weight, mental health or crisis
help. 72 of 302 today. The flag alone missed about 20 such articles. Glossary terms are decided one by one (87 of 377
today, listed in the same file) by their name, aliases, definition and links; a pattern also covers terms added later. Calories are never stored (the plate's energy view is a display switch only); meal photos are not
part of accounts.

## Known limits (accepted, written down)
- Settings use each device's clock: a device whose clock is far behind can lose its own newer change of a setting.
- Pages that keep a store in memory (plate plan, sticker book, garden) pick up values pulled from the account on the
  next page load; an edit made on an open page before that can overwrite the newer value for settings-type keys.
- If a device loses only its `relish-device` id, its old anonymous points line stays and a new one is added.
- The same sensitive award earned on two devices counts on both (the price of not naming the article).
- Deleting and re-creating the profile is not rate-capped by the rules (docs/accounts-bot-check.md).

## The guide's keys (contract for the guide feature)
The guide is not built yet; these names and shapes are reserved so its progress saves from day one:
- `relish.guide.v1`: its switches, any JSON object (e.g. `{ "sprite": "on", "offered": true }`); newest change wins.
- `relish.points.v1`: `{ "v": 1, "earned": { "<award id>": { "n": <points>, "at": <ms> } } }`. **Never store a running
  total**: compute it with `pointsTotal()` from `src/account/merge.js`. One entry per award id (e.g. `read:<slug>`,
  `term:<id>`, `game:<id>:sticker`); awarding the same id twice changes nothing. That is what makes two devices merge
  without losing or doubling points. Awards whose id names a sensitive article or term never leave the device; the
  account gets one anonymous line per device, `device:<random>`, holding only their sum (no dates), so other devices show the right
  total. Known limit: the same sensitive award earned on two devices counts on both.
- `relish.certs.v1`: `{ "v": 1, "earned": { "<certificate id>": { "at": <ms> } } }`, union.
A new key = a row in `specs.js` and the field name in `fields()` in the rules (`check-accounts.mjs` fails if they differ).

## Tests
- `node scripts/accounts/check-accounts.mjs --rules`: sensitive list fresh, rules and `specs.js` agree, the merge and
  sync simulation (`test-merge.mjs`: 2-3 simulated devices, 150 random runs, no lost or doubled points, nothing sensitive
  uploaded, syncs settle), and the Firestore emulator tests (`test-rules.mjs`: own data only, another user, signed out,
  extra and oversized fields, the write cap, delete and read-back). `--launch` also refuses blanks left on /privacy.
- `npm run test:active`: the server side, including the bot check on `/api` writes and the email-deletion SQL.

## The "firebaseapp.com" name in the Google window
Google's account chooser says "to continue to **relish-1a2b3.firebaseapp.com**" because sign-in runs on Firebase's
default auth domain. It is safe but looks unfamiliar, and Safari's tracking protection can break the *redirect*
fallback (used only when a browser blocks the popup) when the auth domain differs from the site's domain.
Later fix: a custom auth domain, `auth.relish.org.uk`. In Firebase → Hosting, add `auth.relish.org.uk` as a custom
domain (Firebase serves its auth helper there; add the DNS records it shows in Cloudflare DNS, DNS only / grey cloud),
or proxy `https://relish.org.uk/__/auth/*` to `https://<project>.firebaseapp.com/__/auth/*` from a Pages Function.
Then set `VITE_FIREBASE_AUTH_DOMAIN=auth.relish.org.uk` (or `relish.org.uk` for the proxy), add it to Authorized
domains, add `https://auth.relish.org.uk/__/auth/handler` to the Google OAuth client's *Authorized redirect URIs* (Google Cloud console →
APIs & Services → Credentials), and set the OAuth consent screen's app name to "Relish". Firebase documents this as
"Best practices for using signInWithRedirect on browsers that block third-party storage access" (option 3, proxy).

## What the operator must not do
- Don't create the Firebase project under the operator's account, and don't paste the config into the repo. The values live
  only in Cloudflare Pages variables (and, for local runs, in a gitignored `.env.local`).
- Don't commit service-account keys, `firebase-debug.log`, or any `.env*` file. The browser app needs no admin key;
  nothing in this feature uses one.
- Don't loosen `firebase/firestore.rules` to make something work; run `node scripts/accounts/test-rules.mjs` after
  any change (needs Java; it starts the Firestore emulator from `~/.cache/firebase/emulators`).
- Don't add analytics, Crashlytics or any other Firebase product without the owner's decision and a `/privacy` update.

## For developers
- Flag + config: `src/account/config.js` (tiny, imports nothing). SDK wrapper (the only Firebase import):
  `src/account/firebase.js`, Firestore *lite* (REST). Sync: `src/account/sync.js`; `src/account/specs.js` (`SPECS` maps localStorage keys to
  state docs and holds the privacy filters). Resume on other pages: `src/account/boot.js` → `bootAccounts()`, which
  loads the SDK only when the device has the signed-in marker `relish-account=1`.
- State doc shape: `users/{uid}/state/{articles|plate|games|you|sim|settings|guide}` =
  `{ data: { <field>: { s: <the localStorage string or null>, t: <ms of last change> } }, updatedAt: <server>, v: 1 }`.
  A new synced key = one row in `SPECS` (`specs.js`, at most 12 per doc) and its field in the rules' `fields()`.
- Per-field decision: `syncCore.js` `planDoc()` (pure; run by the tests). Merges and privacy filters: `merge.js` (pure).
- Bot check: `ensureAppCheck()` / `appCheckHeaders()` in `firebase.js`; server side `verifyAppCheck()` in
  `functions/_lib/auth.js` (env `APPCHECK_PROJECT_NUMBER`, `APPCHECK_ENFORCE=1`).
- Data pulled from the account is written to localStorage and announced with a `storage` event; stores that keep an
  in-memory copy (plate plan, sticker book, garden) show it on the next page load.
- Local test: put the five `VITE_*` values in `.env.local`, `npx vite`, open `http://localhost:5173/account`.
