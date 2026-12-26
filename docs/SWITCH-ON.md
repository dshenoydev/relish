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

## Calendar sign-in (not built; the flag `VITE_GCAL` stays unset)
Nothing here is switched on. The site works without it: the "Let's go" blocks go into any calendar as a file
(.ics) or a plain link (docs/CALENDAR.md, section 1). This section is the route for the day the owner says yes to
"Find free time with Google" (docs/CALENDAR.md, section 2). Every step below is a click the owner does, one at a
time, and each says what it does and how to undo it. Do none of them until the owner has said yes to section 2 of
docs/CALENDAR.md, and until the privacy wording in section 3 is written.

The owner uses the same Google Cloud project as the sign-in in steps 1 to 10 above (one project, one consent
screen, one review: docs/CALENDAR.md, "Who must own it").

1. **Turn on the Calendar API.** Google Cloud console > the `relish` project > *APIs & Services* > *Library* >
   *Google Calendar API* > **Enable**.
   - *Does:* lets the project ask for calendar access at all. Free; no quota is used until the site calls it.
   - *Undo:* the same page > *Manage* > *Disable API*.
2. **Look at the scope classes (looking only).** *APIs & Services* > *OAuth consent screen* > *Data Access* >
   *Add or remove scopes*. Add `calendar.freebusy` and `calendar.app.created` in the filter, and read the sensitivity
   column that Google shows for each. Then cancel without saving.
   - *Does:* shows whether Google counts the two scopes as sensitive, which decides the review in docs/CALENDAR.md.
     Nothing is submitted. This is the check the UNVERIFIED line in docs/CALENDAR.md is waiting for.
   - *Undo:* not needed; nothing was saved.
3. **Write the calendar privacy wording** (the owner's text, not ours). It goes on /privacy beside the sign-in text,
   and must say: calendar access is asked on tap, only for free-time lookup and for adding blocks; busy times are not
   stored or sent to Relish; the blocks go to a calendar the site creates.
   - *Does:* the text Google's reviewers will read. Changing it later means another review.
   - *Undo:* edit the page; a review already started keeps the version it was given.
4. **Request verification only when the owner says so.** *OAuth consent screen* > *Publish app* (or *Prepare for
   verification*). This is an outward act: Google reads the app, the privacy page and the demo video.
   - *Does:* starts Google's review. Until approved, readers see an "unverified app" warning and at most 100 users can
     be added as testers.
   - *Undo:* *Back to testing*, which removes the public grant and keeps the project.
   - Needs: the domain verified in Search Console, the homepage and privacy page on it, and the preview and production
     addresses as authorised origins (docs/CALENDAR.md). UNVERIFIED in this doc: the exact labels in Google's console
     change; re-read the page before clicking.

When the flag is set on purpose, the operator sets `VITE_GCAL=1` in Cloudflare (Preview first) and redeploys. The
operator's test: a reader without an account can still add blocks by file; a reader who taps "Find free time" sees the
Google prompt asking only for free-busy and the app's own calendar.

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
