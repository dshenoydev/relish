# Story checkpoints: what one-click exports actually work (verified 2026-10-23)

Research for `docs/story-plan.md` (chapters 4 meals, 8 shop, 9 coach). Every claim below cites a page
that was fetched and read on **2026-10-23** unless marked otherwise. **UNVERIFIED** means no primary
source confirmed it; use the fallback. Nothing here was tested from a logged-in browser by us; the first
build should do a 10-minute manual check of each button on the preview deploy.

**Universal fallback (use it everywhere):** `navigator.clipboard.writeText(text)` → toast "Copied" → open
the target site in a new tab. It always works, needs no key, and is the only path that sends nothing.

---

## 1. AI assistants with a prompt preloaded

| Target | URL (no key) | Prefill or auto-send | Status |
|---|---|---|---|
| ChatGPT | `https://chatgpt.com/?q=<enc>` (+ optional `&hints=search` etc.) | Was auto-submit; OpenAI added "auto-submit protections based on the sec-fetch-site header" (2025-07). From a cross-site link (ours) expect **prefill, user presses send** (inference, not tested). | Undocumented by OpenAI, but confirmed to exist by Tenable |
| Claude (web) | `https://claude.ai/new?q=<enc>` | Prefill (community reports) | Web form **UNVERIFIED** officially; desktop form is official |
| Claude (desktop app) | `claude://claude.ai/new?q=<enc>` | **Prefill only**: "prefilled with that text so you can review and send it". Truncated at ~14,000 chars. "All parameter values must be URL-encoded." | Official |
| Gemini | No native `?q=`. Only reported native form: `https://gemini.google.com/guided-learning?query=<enc>` (prefills, does not send, switches into Guided Learning mode) | Prefill | `app?q=` / `?prompt=` work **only with a browser extension** (extension README: "Gemini currently does not natively support passing prompts via the URL") |
| Microsoft Copilot | `https://copilot.microsoft.com/?q=` used to auto-execute (Varonis "Reprompt"); reported **quietly disabled** by Microsoft (Aug 2026) | n/a | Do not use |
| Perplexity | `https://www.perplexity.ai/search?q=<enc>` | Runs a search (third-party reports) | **UNVERIFIED** officially; works for search, not a "coach" |
| Meta AI | none found | n/a | **UNVERIFIED**; copy + open `https://www.meta.ai/` |

ChatGPT `hints` values (third-party, Nov 2025, "treat as experimental"): `search`, `research`, `picture_v2`,
`canvas`, `agent`, `tatertot` (study). `model=` and `temporary-chat=true`: **UNVERIFIED**, do not rely on them.

- **Login:** all of these land on the vendor's own login wall if the user is signed out; the prompt may be
  lost across the login redirect (**UNVERIFIED**). The copy-first fallback covers that.
- **Length:** no vendor publishes a web URL limit. Claude desktop truncates at ~14,000 chars. Keep the
  encoded URL **under ~2,000 chars** for safety (common browser / email-client guidance; Outlook write-up
  below found ~31,000 accepted by one server, "keep them under a couple thousand" for shared links).
  If the coach prompt is longer, **copy the full prompt and put a short "paste the prompt I copied"
  line in `q`**.
- **Encoding:** `encodeURIComponent(prompt)` (spaces → `%20`, newlines → `%0A`; never `+`).
- **Security note (why we must never auto-send):** Tenable (TRA-2025-22) and Varonis (Reprompt) show `?q=`
  links are a 1-click prompt-injection vector. Our prompt is static, readable text the user can see before
  sending; say so on the button ("Opens ChatGPT with this prompt typed in. You press send.").

**Recommended button behaviour (all assistants):** on click, (1) copy the full prompt to the clipboard,
(2) `window.open(url, "_blank", "noopener")` with the prompt in `q` when it fits in 2,000 chars, else
with no `q`, (3) toast "Prompt copied. If it isn't typed in already, paste it (Ctrl/Cmd+V)."
Buttons: ChatGPT (`chatgpt.com/?q=`), Claude (`claude.ai/new?q=`), Gemini (copy + open
`gemini.google.com/app`; do not use guided-learning, it changes the mode). Skip Copilot/Perplexity/Meta.

Sources (read 2026-10-23):
- Tenable advisory TRA-2025-22: https://www.tenable.com/security/research/tra-2025-22 ("The query is automatically inserted into the chat input and submitted"; fix "implemented auto-submit protections based on the sec-fetch-site header", 2025-07-11)
- Tenable HackedGPT blog, 2025-11-05: https://www.tenable.com/blog/hackedgpt-novel-ai-vulnerabilities-open-the-door-for-private-data-leakage
- ChatGPT hints list (Trevor Fox, 2025-11-03): https://trevorfox.com/2025/11/chatgpt-hints-and-modes-exploring-the-growth-opportunities-behind-them/
- Bookmarklets for ChatGPT/Claude `?q=` prefill (2025-02-28): https://www.vincentschmalbach.com/claude-chatgpt-bookmarklets/
- Claude official deep links: https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link
- Gemini: extension README https://github.com/elliot79313/gemini-url-prompt ; guided-learning `?query=` (2025-12-15) https://learninginhand.com/blog/2025/12/15/preload-learning-prompts-for-students-in-google-gemini
- Copilot: Varonis Reprompt https://www.varonis.com/blog/reprompt ; disabled report (2026-08-18) https://hwbusters.com/news/copilot-prompt-injection-the-chatbot-named-an-undocumented-autorun-parameter-when-asked/

---

## 2. Notion

- **Import .md (official):** Settings → Import → Text & Markdown. Extensions `.md .markdown .mdown .mkdn .mkd .rmd`
  (and `.txt`). Converts plain text, standard Markdown, headings, lists, code blocks; "anchor links and
  nonstandard Markdown extensions may not import cleanly". Limits 5 MB/file (Free), 50 MB (paid).
- **Import .csv (official):** Settings → Import → CSV. "CSV files import as a Notion database": rows → pages,
  columns → properties. First row = header, save as UTF-8, dates read as MM/DD/YYYY; formulas/rollups not created.
- **Pasting Markdown text into a page:** Notion's help center does **not** document paste conversion.
  Third-party guides say Notion detects Markdown on paste and builds headings, lists, `- [ ]` to-dos and
  quotes; tables are uncertain. **UNVERIFIED** officially → test once on the preview. Typed shortcuts are
  official (`[]` + space = to-do, `#` = H1).
- **"Add to Notion" URL without OAuth:** none exists. The API needs an internal-connection token, a
  personal access token, or a public OAuth connection, and pages must be shared with the connection.
- **Recommended:** "Copy for Notion" writes **both** `text/plain` (Markdown) and `text/html` (headings,
  `<ul>`, `<table>`, checkbox lists) with `navigator.clipboard.write([new ClipboardItem({...})])`; rich
  HTML paste is the robust path, Markdown is the backup. Plus "Download .md" and "Download .csv" (one row
  per meal: Day, Meal, Dish, Prep note) with a one-line hint "Notion → Settings → Import".
- Sources: https://www.notion.com/help/import-data-into-notion ; https://www.notion.com/help/keyboard-shortcuts ;
  https://developers.notion.com/docs/authorization (all read 2026-10-23).

---

## 3. Alexa shopping list

- **Third-party access ended (official):** "As of July 1, 2024, List skills and the List Management REST API
  to access Alexa lists, such as the Alexa Shopping and To-Do lists, in your skills or apps are no longer
  supported." Customers still reach lists in the Alexa app, Amazon app and Amazon retail site.
- **Web view (official help, Alexa+ only):** "Sign in at alexa.com with an account that has Alexa+" → Lists
  in the left nav → Add. The same help page says you can type requests into Alexa+ browser chat ("add
  tomatoes and lettuce to my Shopping List"). A non-Alexa+ amazon.com list URL: **UNVERIFIED**.
- **Recommended button "Alexa":** copy the text `Add <item>, <item>, ... to my shopping list` and open
  `https://alexa.com/` in a new tab; caption: "Paste into Alexa+ chat, or say it to your Echo." Never
  claim it adds items automatically.
- Sources: https://developer.amazon.com/en-US/docs/alexa/ask-overviews/deprecated-features.html ;
  Alexa+ browser lists help (Amazon help node TkhsDG4Xlxa07xDPFF, read via the mirror
  https://digprjsurvey.amazon.com/csad/help/node/TkhsDG4Xlxa07xDPFF because amazon.com/gp/help returned 503).

---

## 4. Amazon cart

**(a) AFX ingredients landing (Amazon Fresh / Whole Foods).** No official Amazon spec was found. The only
reproducible write-up (Lime Daley, 2020-07-29) shows a browser **form POST** (server-side cURL got HTML back):

```html
<form method="POST" action="https://www.amazon.com/afx/ingredients/landing" target="_blank">
  <input type="hidden" name="ingredients" value='{"ingredients":[{"name":"red lentils","quantityList":[{"unit":"GRAMS","amount":200}]}]}'>
  <button>Buy on Amazon</button>
</form>
```

Field names `ingredients` → `name`, `quantityList[]` → `unit`, `amount` come from that post; the allowed
**unit vocabulary, Associates tag parameter, and country coverage are UNVERIFIED** (an Amazon developer-forum
thread "AmazonFresh Recipe Associates production URL" exists but the forum host no longer resolves).
The unit value above is a placeholder, not verified.

**(b) Classic Add-to-Cart form.** Old Associates/PA-API docs: `GET https://www.amazon.com/gp/aws/cart/add.html`
(also .co.uk, .de, .fr, .ca, .co.jp) with `ASIN.1=…&Quantity.1=…&ASIN.2=…`; `AssociateTag` for
attribution; Quantity.x required with an ASIN/OfferListingId. Needs **ASINs per product** (we have food
names, not products), and PA-API 5 is now **deprecated** (replaced by the Creators API; calls get 403).
Not usable for us.

**Recommendation:** ship AFX only as an "experimental" button behind a feature flag after a manual test on
the preview (US only). Default Amazon button = copy list + open `https://www.amazon.com/` (the Fresh
storefront path is **UNVERIFIED**, so do not hard-code it) with the caption "paste items into search".
Sources: https://limedaley.com/post/amazon-fresh-api ;
https://images-na.ssl-images-amazon.com/images/G/09/associates/paapi/dg/AddToCartForm.html ;
https://affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation (read 2026-10-23).

---

## 5. Instacart

- **Needs a key (official):** `POST https://connect.instacart.com/idp/v1/products/products_link`
  (dev host `https://connect.dev.instacart.tools`), header `Authorization: Bearer <API key>`. Body: `title`
  (required), `line_items[]` (required: `name`; optional `display_text`, `line_item_measurements[{quantity,unit}]`,
  `product_ids`, `upcs`, `filters`), plus `image_url`, `link_type`, `expires_in`, `instructions`,
  `landing_page_configuration{partner_linkback_url, enable_pantry_items}`. Response: `products_link_url`.
- **Production key needs approval:** key sits "Pending approval" and does not function until review
  (terms compliance, error handling, screen-recording demo); docs estimate ~30–40 days.
- **Keyless deep link:** none documented → **UNVERIFIED / does not exist officially**.
- **Already built:** `functions/api/instacart.js` (answers 503 without `INSTACART_API_KEY`). Must run
  server-side; the key never reaches the browser.
- **Recommended button:** POST to `/api/instacart`; on 200 open `products_link_url`; on 503/any error, copy
  the list and open `https://www.instacart.com/`. Production key is a Diya-account task (HANDOFF).
- Sources: https://docs.instacart.com/developer_platform_api/api/products/create_shopping_list_page ;
  https://docs.instacart.com/developer_platform_api/guide/concepts/shopping_list ;
  https://docs.instacart.com/developer_platform_api/get_started/api-keys ;
  https://docs.instacart.com/developer_platform_api/guide/concepts/launch_activities/approval_process (read 2026-10-23).

---

## 6. Notes, to-do and recipe apps

**Web Share API** (`navigator.share({title, text, url, files})`): HTTPS only; must run inside a click
(transient activation); rejects `AbortError` on cancel (treat as no-op), `NotAllowedError`, `TypeError`.
Support (MDN browser-compat-data, read 2026-10-23):

| Browser | `share()` | `text` | `files` |
|---|---|---|---|
| Safari macOS / iOS | 12.1 | 14 | 14 |
| Chrome Android | 61 | 76 | 76 |
| Chrome desktop | 128 (89–127 Windows/ChromeOS only) | 89 | 89 |
| Edge desktop | 93 (81–92 Windows only) | 81 | 81 |
| Firefox desktop | behind `dom.webshare.enabled` flag (off) | flag | no |
| Firefox Android | 79 | 79 | no |

Always feature-detect `navigator.share` and, for files, `navigator.canShare({files})`. The OS share sheet
is how text reaches **Apple Notes / Reminders** (iOS/macOS share sheet) and **Google Keep** (Android share
sheet); which targets appear is up to the OS (not documented per app). Prefer `text` over `files` for
notes apps; a `.txt` file is the fallback download.

- **Google Keep:** no create-note URL found; the Keep REST API needs OAuth scope `.../auth/keep`. → share sheet or copy.
- **Todoist:** app scheme `todoist://addtask?content=<enc>` (Todoist developer guides, per search excerpt;
  section not readable in full → treat as **partly verified**, mobile/desktop app only). Web
  `https://todoist.com/add?content=<enc>` is community-reported (2022) → **UNVERIFIED**. Todoist pastes
  multi-line text as multiple tasks (help article "Add or manage multiple tasks", not read in full).
- **Microsoft To Do:** no URL scheme found (Graph API needs `Tasks.ReadWrite`). → share sheet / copy.
- **AnyList (official):** paste "one item per line" into Add Item → items auto-categorised. → copy as one-per-line.
- **Paprika (official):** clips recipes from "hundreds of different recipe sites" via its browser/bookmarklet;
  imports `.paprikarecipes` and YAML. No grocery-list paste documented. Not a shopping-list target for v1.
- Sources: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share ;
  https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/Navigator.json ;
  https://developers.google.com/workspace/keep/api/guides/create-notes ; https://developer.todoist.com/guides/ ;
  https://help.anylist.com/articles/paste-items/ ; https://www.paprikaapp.com/help/ios/ (read 2026-10-23).

---

## 7. Calendar ("prep days")

**.ics (RFC 5545, official):** CRLF line endings; lines SHOULD be ≤75 octets (fold with CRLF + space);
escape `\\`, `\,`, `\;`, newline as `\n` in TEXT (do not escape `:`). VEVENT requires `UID`, `DTSTAMP`,
and `DTSTART` (no METHOD). All-day uses `VALUE=DATE`, `DTEND` is the day **after** (non-inclusive).
VALARM `ACTION:DISPLAY` requires `TRIGGER` and `DESCRIPTION`. Serve as `text/calendar` (MIME per RFC §8.1, not read in full).

```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Relish//Story//EN
BEGIN:VEVENT
UID:prep-sun-<plan-id>@relish
DTSTAMP:20261023T120000Z
DTSTART;VALUE=DATE:20261025
DTEND;VALUE=DATE:20261026
RRULE:FREQ=WEEKLY;BYDAY=SU;COUNT=4
SUMMARY:Relish prep day: dal + rice batch
DESCRIPTION:Soak lentils Sat night.\nShopping list: https://…
BEGIN:VALARM
ACTION:DISPLAY
TRIGGER:-PT12H
DESCRIPTION:Prep day tomorrow
END:VALARM
END:VEVENT
END:VCALENDAR
```

Whether Google Calendar's .ics import keeps the VALARM: **UNVERIFIED**; do not promise reminders.

**Google Calendar template URL** (InteractionDesignFoundation docs, last checked 2026-08-19):
`https://calendar.google.com/calendar/render?action=TEMPLATE&text=<enc>&dates=20261025/20261026&details=<enc>&ctz=America/New_York`
`dates` required: timed `YYYYMMDDTHHmmSS/…` (add `Z` to both halves for UTC), all-day `YYYYMMDD/YYYYMMDD+1`.
`details` accepts simple `<b>`, `<a href>`. `recur=RRULE:FREQ=WEEKLY;BYDAY=SU` exists but "not handled by the
client side deep link parser" → **unreliable**; use the .ics for repeats. Opens a prefilled editor; user saves.

**Outlook web** (same docs, checked 2026-08-19 on outlook.live.com):
`https://outlook.live.com/calendar/deeplink/compose?path=/calendar/action/compose&rru=addevent&subject=<enc>&startdt=2026-10-25&enddt=2026-10-26&allday=true&body=<enc>`
(work accounts: `outlook.office.com`, not retested). `body` renders HTML. No recurrence or reminder params.

- Sources: https://www.rfc-editor.org/rfc/rfc5545 ;
  https://github.com/InteractionDesignFoundation/add-event-to-calendar-docs/blob/master/services/google.md ;
  https://github.com/InteractionDesignFoundation/add-event-to-calendar-docs/blob/master/services/outlook-web.md (read 2026-10-23).

---

## Button → behaviour (implement directly)

| Button | Click does | Fallback |
|---|---|---|
| ChatGPT | copy prompt; open `chatgpt.com/?q=<enc>` (omit `q` if URL > 2,000) | toast "paste it" |
| Claude | copy prompt; open `claude.ai/new?q=<enc>` (same rule) | toast "paste it" |
| Gemini | copy prompt; open `gemini.google.com/app` | toast "paste it" |
| Copy for Notion | `clipboard.write` text/html + text/plain (Markdown) | `writeText` Markdown |
| Download .md / .csv | Blob download; hint "Notion → Settings → Import" | n/a |
| Share (notes) | `navigator.share({title, text})` if available | copy text + "paste into your notes app" |
| Reminders / Keep | same as Share (OS share sheet picks the app) | copy one-item-per-line |
| Todoist | copy; on mobile try `todoist://addtask?content=<enc>` | copy + open `todoist.com/app` |
| AnyList | copy one-item-per-line | n/a |
| Alexa | copy "Add a, b, c to my shopping list"; open `alexa.com` | caption: say it to Echo |
| Amazon | copy list; open `amazon.com` in new tab (AFX form POST only behind flag after manual test) | copy list |
| Instacart | POST `/api/instacart` → open `products_link_url` | 503/error → copy + open `instacart.com` |
| Download .txt | Blob `text/plain;charset=utf-8` | n/a |
| Prep days (.ics) | Blob `text/calendar`, filename `relish-prep-days.ics`, RRULE + VALARM | n/a |
| Google Calendar | open render?action=TEMPLATE link (first prep day, all-day) | .ics |
| Outlook | open outlook.live.com deeplink/compose link | .ics |
| Print | `window.print()` with a print stylesheet | n/a |

Rules for every button: run only from a click; send nothing to any service except Instacart (server-side,
food names and grams only); never auto-send a prompt; show what will be copied before the click.
