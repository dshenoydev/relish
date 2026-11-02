# Relish accounts (sign-in + saved progress)

Optional sign-in so a reader's progress follows them between devices. **Off until Diya turns it on.** Diya owns the
Firebase project (it lives under her Google account); Amit operates. Code: `src/account/`. Rules (the data contract):
`firebase/firestore.rules`. Privacy notice draft: `src/account/PrivacyPage.jsx` (`/privacy`, must be reviewed before launch).

## What it does
- `/account`: "Continue with Google" or "Email me a sign-in link" (Firebase Authentication). A required "I am 13 or older"
  box and a consent line ("Save my reading and plate progress to my account", linking to `/privacy`).
- After sign-in, this device's progress (look, reading voice/length, plate plan, arcade stickers and garden, Future You
  character) is merged with the account, newest change per item wins, nothing is asked. Changes keep saving in the
  background (4 s after the last change, one small document per feature).
- Never uploaded: Future You height, weight and calendar busy times (on-device by design); the atlas experiment tracker;
  plate weight/height unless the person ticks the separate "Also save my plate body numbers" box.
- Signed in: what's saved, "Download my data" (JSON of every document), "Delete my account" (Firestore documents first,
  then the sign-in; asks to sign in again when the last sign-in is old), "Sign out".
- With `VITE_ACCOUNTS` unset the page says "Accounts are coming soon" and no Firebase code is downloaded anywhere.
  With it on, the Firebase SDK is downloaded only on `/account`, or on other pages once this device is signed in.

## Diya's 15-minute setup
Do this signed in to **your** Google account (not Amit's). Amit can be added later as a project member if needed
(Project settings → Users and permissions), but the project stays yours.

1. **Create the project.** Go to https://console.firebase.google.com → *Create a project* → name it `relish`
   (the ID it suggests, e.g. `relish-1a2b3`, is the *project ID*). Google Analytics: **off** (no trackers on Relish).
2. **Add a web app.** Project overview → the `</>` (Web) icon → nickname `relish-web` → *Register app*. Don't set up
   Firebase Hosting (the site stays on Cloudflare Pages). You'll see a `firebaseConfig` block; keep that tab open.
3. **Put the four values in Cloudflare Pages.** Cloudflare dashboard → Workers & Pages → the Relish Pages project →
   Settings → Variables and Secrets. Add these as plain text (they are public identifiers, not secrets), for **both**
   *Production* and *Preview*:

   | Variable | From `firebaseConfig` |
   |---|---|
   | `VITE_ACCOUNTS` | `1` (leave it out to keep accounts off) |
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` (e.g. `relish-1a2b3.firebaseapp.com`) |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

   They are read when the site is *built*, so trigger a new deploy afterwards.
4. **Turn on the two sign-in methods.** Build → Authentication → *Get started* → Sign-in method:
   - *Google* → Enable → choose your support email → Save.
   - *Email/Password* → Enable, then also enable **Email link (passwordless sign-in)** → Save.
     (Leave plain email/password sign-up off in the app; Relish only uses the link.)
5. **Authorized domains.** Authentication → Settings → Authorized domains → *Add domain* for each address the site
   is served from:
   - `relish-nutrient-atlas.pages.dev`
   - each branch alias you use, e.g. `v2.relish-nutrient-atlas.pages.dev`, `feat-nutrient-atlas.relish-nutrient-atlas.pages.dev`
     (Firebase does not accept wildcards; add each alias you want sign-in to work on)
   - the production domain `relish.org.uk` and `www.relish.org.uk`
   `localhost` is there by default for local testing.
6. **Create the database.** Build → Firestore Database → *Create database* → **Standard edition**, *Production mode*.
   **Pick the region carefully; it can't be changed later.** For US readers `nam5 (United States)` or a single region
   such as `us-east1`; write the one you chose into `/privacy` ("[REGION — Diya to fill in]").
7. **Deploy the rules** (from the repo folder, once; then again whenever `firebase/firestore.rules` changes):
   ```
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --config firebase/firebase.json --project <your project id>
   ```
   (Or paste the contents of `firebase/firestore.rules` into Firestore → Rules → Publish.)
8. **Email link settings.** Nothing to configure in code: the link returns to `/account` on the site the person is on,
   so in production the action URL is `https://relish.org.uk/account` (on a preview, that preview's `/account`), which
   is why each domain must be in step 5. Optional: Authentication → Templates → *Email address sign-in* to
   change the sender name to "Relish".
9. **Fill in `/privacy`** (`src/account/PrivacyPage.jsx`): the region, a contact email, and read every line. It is
   a plain-language draft, not legal advice; consider a lawyer's read before launch, especially the consumer-health-data
   paragraph (Washington My Health My Data Act and similar state laws).
10. **Test on the preview**: sign in with Google, then sign out and sign in with an email link on your phone; tick
    and untick the body-numbers box; Download my data; Delete my account.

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

## What Amit must not do
- Don't create the Firebase project under Amit's account, and don't paste the config into the repo. The values live
  only in Cloudflare Pages variables (and, for local runs, in a gitignored `.env.local`).
- Don't commit service-account keys, `firebase-debug.log`, or any `.env*` file. The browser app needs no admin key;
  nothing in this feature uses one.
- Don't loosen `firebase/firestore.rules` to make something work; run `node scripts/accounts/test-rules.mjs` after
  any change (needs Java; it starts the Firestore emulator from `~/.cache/firebase/emulators`).
- Don't add analytics, Crashlytics or any other Firebase product without Diya's decision and a `/privacy` update.

## For developers
- Flag + config: `src/account/config.js` (tiny, imports nothing). SDK wrapper (the only Firebase import):
  `src/account/firebase.js`, Firestore *lite* (REST). Sync: `src/account/sync.js` (`SPECS` maps localStorage keys to
  state docs and holds the privacy filters). Resume on other pages: `src/account/boot.js` → `bootAccounts()`, which
  loads the SDK only when the device has the signed-in marker `relish-account=1`.
- State doc shape: `users/{uid}/state/{articles|plate|games|you|sim|settings}` =
  `{ data: { <field>: { s: <the localStorage string or null>, t: <ms of last change> } }, updatedAt: <server>, v: 1 }`.
  A new synced key = one row in `SPECS` (≤ 16 per doc, per the rules). Reserved keys: `relish-articles-v1`
  (reading progress), `relish-sim-v1` (the upcoming sim).
- Data pulled from the account is written to localStorage and announced with a `storage` event; stores that keep an
  in-memory copy (plate plan, sticker book, garden) show it on the next page load.
- Local test: put the five `VITE_*` values in `.env.local`, `npx vite`, open `http://localhost:5173/account`.
