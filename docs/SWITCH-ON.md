# Switching on Relish accounts: the clicks, in order

Two people, two short lists. **The owner** (whose Google account owns the Firebase project) goes first; **the operator**
does the rest once added to the project. Nothing here needs a password or secret to be shared: the values copied in the
operator's list are public identifiers that every visitor's browser receives anyway.

Each step says what it does and how to undo it. Menu names were checked against Firebase's help pages on 2026-12-26.
Firebase has been renaming its menus: where the help pages say **Security > Authentication** your console may still say
**Build > Authentication**, and **Databases & Storage > Firestore** may still be **Build > Firestore Database**. They are
the same pages.

**Words used below**
- *Firebase*: Google's service that runs the sign-in (Authentication) and the database (Cloud Firestore).
- *Rules*: the file `firebase/firestore.rules`; the database enforces it on every request, so a browser can only touch
  its own person's records.
- *App Check*: Firebase's bot check. The browser gets a short-lived pass from Google's reCAPTCHA by proving it is a
  real browser on our site; the database and our `/api` routes can refuse requests without a valid pass.
- *Cloudflare Pages variables*: settings read when the site is built (names starting `VITE_`) or by our server code.

---

## The owner: about 6 minutes

1. **Create the project** (skip if it exists). https://console.firebase.google.com > *Create a project* > name `relish`.
   Google Analytics: **off** (Relish has no trackers).
   - *Does:* makes the empty Firebase project, owned by your Google account.
   - *Undo:* Project settings > General > *Delete project* (30-day grace period).
2. **Add the operator.** Gear icon > *Users and permissions* (help page calls it *Permissions*) > *Add member* > the
   operator's Google address > role **Owner** (the earlier plan; *Editor* is likely enough, not verified) > *Add*.
   - *Does:* lets the operator do the list below. The project stays yours.
   - *Undo:* same page > the member's row > *Remove member*.
3. **Decide the four blanks on /privacy** and send them to the operator (or edit `src/account/PrivacyPage.jsx`):
   the contact email that is really read; how many days you promise for an email deletion request; the region (step 3
   below; the operator can choose a default); a legal read, if you want one, of the health-data paragraph.
   - *Does:* nothing goes live while any `[BLANK]` is on the page (`node scripts/accounts/check-accounts.mjs --launch` fails).

## The operator: about 10 minutes

Do these signed in with your own Google account, after the owner's step 2.

1. **Turn on Google sign-in.** Security > Authentication > *Get started* > *Sign-in method* > **Google** > *Enable* >
   choose the support email > *Save*. Leave **Email/Password and Email link off**: the site's email link is behind its own
   flag (`VITE_ACCOUNTS_EMAIL_LINK`), because the no-cost plan sends only 5 sign-in emails a day for the whole site.
   - *Undo:* same row > toggle *Enable* off > *Save*. Existing accounts stay but cannot sign in with Google.
2. **Authorized domains.** Authentication > *Settings* > *Authorized domains* > *Add domain*, once each:
   `v2.relish-nutrient-atlas.pages.dev`, `accounts.relish-nutrient-atlas.pages.dev` (the test preview), and later
   `relish.org.uk` and `www.relish.org.uk`. Projects made after April 2025 do not list `localhost` by default: add it
   only if testing on your own computer.
   - *Does:* sign-in only works on addresses in this list.
   - *Undo:* the row's delete icon.
3. **Create the database.** Databases & Storage > Firestore > *Create database* > **Standard** edition > location
   **`nam5 (United States)`** unless the owner chose another > **Production mode** > *Create*.
   **The location can never be changed afterwards.**
   - *Does:* makes an empty database that refuses everything until step 4.
   - *Undo:* Firestore > Data tab > the menu > *Delete database* (only while it holds nothing worth keeping).
4. **Publish the rules.** Firestore > *Rules* tab > replace everything with the contents of `firebase/firestore.rules` >
   *Publish*. Takes a few minutes to apply everywhere.
   - *Does:* each person can read and write only their own records; caps on fields, size and write rate.
   - *Undo:* the Rules tab keeps history: pick the previous version > *Publish*.
5. **Register the web app and copy four values.** Project overview > the **`</>`** (Web) icon > nickname `relish-web` >
   *Register app* (do **not** set up Firebase Hosting). Copy `apiKey`, `authDomain`, `projectId`, `appId` from the
   config block. Also copy the **Project number** from Project settings > General.
   - *Undo:* Project settings > Your apps > the app > *Remove this app*.
6. **Set up the bot check (App Check), in watch mode.**
   a. Google Cloud console for the same project > Security > **reCAPTCHA** > *Create key* > type **Website**, domains as in
      step 2, no checkbox challenge > *Create*; copy the **key ID**. (If asked, enable the reCAPTCHA Enterprise API.)
   b. Firebase > Build > **App Check** > *Apps* > `relish-web` > **reCAPTCHA Enterprise** > paste the key ID > *Save*.
   **Do not press Enforce yet.**
   - *Does:* browsers of signed-in readers start collecting passes; nothing is refused yet. Free for 10,000 checks a
     month (Google's reCAPTCHA pricing); the site only checks when someone signs in or saves.
   - *Undo:* App Check > the app > remove the provider; in Google Cloud > reCAPTCHA > delete the key.
7. **Put the values in Cloudflare Pages, Preview environment only.** Cloudflare > Workers & Pages > the Relish project >
   Settings > Variables and Secrets > **Preview**:

   | Variable | Value |
   |---|---|
   | `VITE_ACCOUNTS` | `1` |
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |
   | `VITE_APPCHECK_SITE_KEY` | the reCAPTCHA key ID |
   | `FIREBASE_PROJECT_ID` | `projectId` (our server checks sign-ins with it) |
   | `APPCHECK_PROJECT_NUMBER` | the project number |

   Then add the server's small "recently deleted" table once: `node scripts/active/migrate.mjs --remote` prints the
   command (it only adds tables that are missing). Then deploy a preview. (Or hand the values to the Relish session,
   which can do this step and the deploy.)
   - *Undo:* delete `VITE_ACCOUNTS` and redeploy: the page goes back to "Accounts are coming soon" and no Firebase code
     is downloaded.
8. **Test on the preview** (5 minutes): sign in with Google; read a normal article and a sensitive one; open *Download my
   data* and check the sensitive one is not in it; tick and untick the body-numbers box; *Delete my account* and watch
   the three parts turn to "deleted, checked". Then Security > Authentication > Users: your account is gone.

## Later, after a few days of real use

9. **Enforce the bot check.** App Check > *APIs* > **Cloud Firestore** > look at the share of verified requests; when
   nearly all are verified, *Enforce*. Then set `APPCHECK_ENFORCE=1` in Cloudflare (Production and Preview) and redeploy.
   - *Does:* scripts without a pass can no longer write. Readers whose browsers block Google's script then can't save,
     download or delete their Firebase progress from the page (Firebase checks every request); the page sends them to
     deletion by email (docs/accounts-delete-requests.md), and our own server still deletes their active-mode data.
   - *Undo:* App Check > Cloud Firestore > *Unenforce*; delete `APPCHECK_ENFORCE`.
10. **Production.** Repeat step 7 for **Production** only when the owner has filled every `[BLANK]` on /privacy and says go.

## If something goes wrong
- "Sign-in isn't enabled for this web address yet": the address is missing from step 2.
- Saving says "Couldn't reach your account": check step 4 was published; check App Check is not enforced before step 9.
- Everything off at once: delete `VITE_ACCOUNTS` in Cloudflare and redeploy. Data already saved stays in Firebase until
  deleted; each reader can still delete theirs once accounts are back on, or by email (docs/accounts-delete-requests.md).
