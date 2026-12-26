# Calendar: what works today, and what "sign in with Google and find me free time" would need

Written 2026-12-26 from Google's own documentation pages, read in full that day. Every quote and link is in the
research note this file summarises (kept beside the worker's state file as `research/google-calendar-findings.md`).
Nothing here was tested against a live Google account. Lines marked UNVERIFIED are not confirmed on a Google page.

## 1. Today: no sign-in, nothing stored (built, in `src/articles/go/`)
- **One calendar file (.ics)** holds every block of an article's plan, each with its own alert. It opens in Apple
  Calendar, Outlook, Google Calendar and most others. Times are the reader's wall-clock time.
- **"Add to Google Calendar"** on each block opens Google's documented pre-filled event link in a new tab:
  `https://calendar.google.com/calendar/r/eventedit?action=TEMPLATE` with `text`, `dates` (UTC), `stz` and `etz`
  (the browser's time-zone name), `details` and `location`. Nothing is saved until the reader presses Save there.
  Google documents only those fields: repeats and alerts are not part of the link, so the file carries them.
- **Reminders are the calendar event's own alert.** A website cannot ring a reminder reliably by itself (web
  notifications need permission, a service worker and, on iPhones, the site installed to the home screen), so the
  tools say so and let the reader's calendar app do the ringing.
- **The week view in the sheet is Relish's own.** It shows only blocks made here. It does not read anyone's calendar.

## 2. Later, behind a flag: find free time and add the blocks
The site must keep working exactly as in section 1 when this is off (flag `VITE_GCAL` unset, the default).

### The narrowest permission
| Need | Scope (prefix `https://www.googleapis.com/auth/`) | What the app can then see |
|---|---|---|
| When is the reader busy this week | `calendar.freebusy` ("View your availability in your calendars.") | Busy start and end times only: no titles, guests or descriptions |
| Add the blocks | `calendar.app.created` ("Make secondary Google calendars, and see, create, change, and delete events on them.") | Only a calendar the app itself made (for example "Relish plan") and the events on it |

Writing straight into the reader's main calendar instead needs `calendar.events.owned`, which also lets the app read
every event the person owns. That breaks "never see calendar contents", so it is not recommended. The trade-off of
the recommended pair: blocks sit in a separate "Relish plan" calendar, which the reader can hide or delete in one tap.

### How it would run (no server, nothing stored)
1. The reader taps "Find free time with Google" in the sheet. Only then is Google's small sign-in script loaded.
2. Google Identity Services' token flow (`google.accounts.oauth2.initTokenClient`) asks for the two scopes and hands
   the browser an access token that lasts about an hour. There is no refresh token and no backend.
3. The browser calls `freebusy.query` for the next seven days, passes the busy intervals to `suggest()` in
   `src/articles/go/when.js` (its `busy` argument exists for this), and shows the adjusted blocks.
4. On "Add", the browser creates the app's calendar if missing and inserts the events. The token is dropped when
   the tab closes. Busy times are never written to storage or sent to Relish.

### Google's review
- No Calendar scope is on Google's restricted list, so no paid security audit.
- UNVERIFIED: whether these two scopes count as "sensitive". Google's pages do not print the class per Calendar
  scope; the Cloud Console's Data Access page shows it when a scope is added. Looking is free and submits nothing.
- If non-sensitive: brand verification only (minutes, or 2 to 3 working days if manual).
- If sensitive: a written reason per scope and an unlisted demo video; Google says up to 10 days. Until approved,
  readers see an "unverified app" warning and the project has a lifetime cap of 100 new users.
- While the consent screen is in "Testing", only listed test users (at most 100) can grant calendar access, and each
  grant expires after 7 days.
- Needed either way: the domain verified in Search Console by a project owner or editor, a homepage and a privacy
  policy on that domain, a support email, and the site's addresses listed as authorised JavaScript origins. Adding
  an origin after approval means verification again, so list production and the preview address together.
- Google's "Limited Use" rules apply: calendar data only for the feature the reader sees, no transfer, no ads.

### Who must own it
A Firebase project is a Google Cloud project, so the sign-in the accounts work is preparing (`docs/accounts.md`) and
this feature share one project, one consent screen and one review. That project belongs to the site's owner. One
shared design: Firebase sign-in asks for basic profile only; calendar scopes are asked for separately, on tap,
through the token flow above, so signing in never shows a calendar permission.

### Cost and limits
Free on the default tier: 10,000 requests a minute per project, 600 a minute per user. A paid tier exists from
1 April 2027 only for projects that opt in.

## 3. What the owner decides
1. Whether to do section 2 at all, given section 1 already puts blocks in any calendar in two taps.
2. If yes: recommended pair (separate "Relish plan" calendar) or main-calendar writing (wider permission).
3. The privacy-policy wording for calendar access, before any review is requested.
