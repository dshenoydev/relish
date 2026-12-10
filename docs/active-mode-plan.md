# Active mode, missions, crews, calendar, shopping export and the agent API

Asked by Amit, 2026-11-09/10: points for doing things, a "leaderboard" where everyone beats their own baseline, cute
missions to get moving and cooking when **active mode** is on, different for high schoolers, college students in dorms,
young adults and adults, matched to preferences people talk through; calendar and shopping-list exports with affiliate
links; an agent-ready API (MCP) so people's own agents (Gemini, Claude, ChatGPT) can read and change progress, with
live updates both ways; articles surfaced from stated goals plus current state.

Decisions (Amit, 2026-11-10, "wire everything up"; the ones he didn't answer use these defaults, easy to change):
- **No ranking of people, anywhere.** "Leaderboard" = **crews** (invite-code groups that fill one jar together) + the
  **community jar** (anonymous site-wide count). Your own progress has a **ceiling**: a weekly "enough" you pick; reach
  it and the meter says *done*, never "beat it again".
- **Points never decay**, are never lost for a missed day, no streaks (CLAUDE.md hard rule). Rest and kindness missions
  count the same as movement.
- **Actions, never bodies.** No weight, calories, steps targets, "burn". Every mission is an action you can tick.
- **Accounts required** for agents, calendar feeds, crews and cross-device live updates. Everything else works signed
  out, on this device only.
- **Age:** accounts are 13+ already. Agent tokens need an extra "I'm 18 or older" tick. Crews have no free-text names
  (generated food-animal names), so teens can join by code safely.
- **Affiliate links:** allowed (Amit, co-owner). Every page or message that shows a tagged link carries the program's
  disclosure. Tags come from env vars set by whoever owns the affiliate account; with no tag the link is plain.
- **LLM proposes, code disposes.** The talk-through uses a rule parser first; Groq may fill slots, but a schema
  validator decides, and the person confirms "here's what I heard" before anything is saved. The matcher is plain code.

## Pieces and where they live
| Piece | Files |
|---|---|
| State schema + validator (shared by browser and server) | `src/active/core/schema.js` |
| Mission catalogue | `src/active/missions.json` (checked by `scripts/active/check-active.mjs`) |
| Matcher (pure) | `src/active/core/match.js` (tests `scripts/active/test-match.mjs`) |
| Talk-through parser (pure, rule-based) | `src/active/core/prefsParse.js` |
| Calendar (.ics) builder (pure) | `src/active/core/ics.js` |
| Browser store | `src/active/store.js` (localStorage `relish-active-v1`, synced) |
| Page | `/active` → `src/active/ActivePage.jsx` |
| Server | `functions/api/active/*`, `functions/api/mcp.js`, `functions/api/cal/[token].js`, `functions/api/crews/*`, `functions/api/jar.js`, `functions/_lib/{auth,db,activeSrv}.js`; D1 database `relish-active` bound as `DB` (`wrangler.toml`), schema `db/active.sql` (tests `scripts/active/test-api.mjs`, D1 shim on `node:sqlite`) |
| Shopping export + retailers | `src/shop/` + `src/content/retailers.json`; research `research/14-active/affiliate.md` |

## State (`relish-active-v1`, see `schema.js` for the exact rules)
```
{ v: 1,
  prefs: { band, kitchen, equipment[], minutes, budget, likes[], avoid[], mobility, focus[], edSafe, updated },
  mode:  { on, until (ISO date or null), started },
  goal:  { perWeek },                        // the "enough" ceiling, 2..10
  batch: { id, made, missions[] },          // mission ids, 3..8
  log:   [ { id, m, at, by, kind } ],        // kind done|skip; by "me" or "agent:<label>"; newest 400 kept
  snap:  { shopping[], meals[], at }         // plan snapshot the browser pushes for agents and the calendar
  ver }                                      // server version, bumped on every server write
```
Points = number of `done` entries ever. Week meter = `done` this ISO week (Mon–Sun, the person's local time on the
browser; UTC on the server), shown against `goal.perWeek`, capped at "done".

## Server contract
Auth: browser → `Authorization: Bearer <Firebase ID token>` (verified with Google's public keys; env
`FIREBASE_PROJECT_ID`, no secret needed). Agents → `Authorization: Bearer rlsh_…` personal token (stored as SHA-256;
scopes `read` or `read,write`; revocable; last-used shown).
- `GET /api/active/state[?ver=N]` → `{ state, ver }` or `{ same: true, ver }`. `PUT /api/active/state` `{ state, baseVer }`
  → `{ ver }`, or 409 `{ state, ver }` (merge and retry). Server validates with `schema.js`, counts newly added `done`
  entries into the jar and crews (cap 10 per person per day).
- `GET|POST /api/active/tokens`, `DELETE /api/active/tokens/:id` (POST needs `{ label, scopes, adult: true }`; the
  token is shown once).
- `POST /api/active/cal` → `{ url }` (create or rotate the calendar feed); `GET /api/cal/<token>.ics` (no auth; the
  token is the secret; read-only; 30-day window).
- `POST /api/crews` `{ goal }` → `{ code }`; `POST /api/crews/join` `{ code }`; `POST /api/crews/leave` `{ code }`;
  `GET /api/crews/mine` → crews with members as generated names and this week's count (each capped at that member's
  enough), crew total vs crew goal, members sorted by name, never by count.
- `GET /api/jar` → `{ week, done }`.
- `POST /api/active/prefs` `{ text }` → `{ slots, heard[], safety }` (rule parser, then Groq to fill gaps if
  `GROQ_API_KEY`; schema-validated; a safety hit returns the help card id and no slots).
- `POST /api/mcp`: MCP over streamable HTTP, stateless JSON responses (protocol `2025-06-18`). Tools: `get_status`,
  `list_missions`, `complete_mission`, `skip_mission`, `new_batch`, `set_preferences`, `set_active_mode`,
  `get_shopping_list`, `get_meal_plan`, `recommend_articles`, `search_articles`, `get_article`. Write tools need the
  `write` scope. Nothing an agent can do that the page can't; no tool sets calories, weight or a streak.
- Live updates: the open page polls `GET /api/active/state?ver=N` every 20 s while visible and signed in; an agent's
  change shows within that window. Agents see the page's changes on their next call.

## Shopping links and affiliate tags
Code: `src/shop/links.js` (pure rules), `src/shop/ShopExport.jsx` (the one export panel, used by the plate builder's
shopping list, the rotation planner's batch and month lists, and the atlas plan builder's batch list), store list
`src/content/retailers.json`, tests `node scripts/shop/test-shop.mjs`. Research and sources: `research/14-active/affiliate.md`.
- **Programs.** Only Amazon Associates (US) has a verified tag (`tag=` URL parameter). Instacart's full-list button
  (`/api/instacart`) is tracked by Instacart itself once the developer account is linked to Impact; never add `utm_*`.
  Walmart, Target, Kroger, Weee!, iShopIndian, Ocado, Tesco and Sainsbury's are plain search links (their programs or
  link formats are UNRESOLVED). Amazon UK/India, Amazon Fresh and BigBasket are left out until their search URLs are
  checked from the right country.
- **Who sets what.** Diya owns the affiliate accounts and sets the build-time env vars in Cloudflare Pages (Preview and
  Production), then rebuilds: `VITE_AMAZON_TAG` (e.g. `relish-20`) after Amazon approval; `VITE_INSTACART_AFFILIATE=1`
  after Impact approval (turns on Instacart's disclosure; tracking itself is Instacart's). With no tag, links are plain
  and no disclosure shows.
- **Disclosure rule.** Whenever any shown link is tagged, the program's disclosure sits directly above the links in
  normal text (Amazon: "As an Amazon Associate I earn from qualifying purchases."; others: "Paid link: Relish may earn a
  commission if you buy through these links."; UK readers get "Ad: " first). Tagged links use
  `rel="sponsored noopener"` and `target="_blank"`. No prices next to links. No redirects or shorteners.
- **Never tagged:** Copy, Share text, .txt, .csv, print, calendar (.ics), email/newsletter and agent (MCP) output. Those
  carry the plain list, or plain store links, or the relish.org.uk plan URL.
- **Age.** Instacart's developer guidelines say the app must not target under-18s, so the Instacart button and Instacart
  store links are hidden for the active-mode high-school band (`prefs.band === "hs"`), which also gets no tagged links
  at all.

## Safety
- Safety phrases (`src/content/safety.json` via the lexicon) are checked on every talk-through and on
  `set_preferences`; a hit shows the help card and does not switch active mode on.
- `edSafe` (from "recovery", "eating disorder", "ED" or the person ticking "no food or exercise goals") limits missions
  to `kind` / `sleep` / non-food `setup`.
- Banned words in missions and UI: streak, burn, clean eating, cheat, guilt-free, detox, earn your food.
- Free text from agents is shown as plain text only.
