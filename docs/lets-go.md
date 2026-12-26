# "Let's go": every step of every weekly plan, doable on the page

Each article opens with "Your plan this week": three short sentences. Each sentence is now a button. Tapping it
opens a sheet with the one small tool that fits that step, in place. The "Let's go" button opens the whole week.
Rule for all of it: **nothing makes the reader leave the site; leaving is a second, labelled choice** (a map, a
calendar, a share sheet), and the tool says what goes with them when they do.

Code: `src/articles/go/`. Data: `scripts/articles/go-steps/*.jsonl` -> `node scripts/articles/build-go-data.mjs`
-> `src/articles/go/data/`. Checks at the end of this file.

## 1. How a sentence gets its tool
Rules could not sort 906 hand-written sentences well (a first keyword pass left 166 unsorted and mistook "make one
if-then" for cooking). So each sentence was **read and typed by a reader**, then a second, independent reader
checked a sample blind and scanned all of them for six named risks; its corrections sit in the file that sorts last
(`zz-fixes.jsonl`) and win. The build script then refuses any typed step whose copied words (options, items,
dishes, the line to say, a phone number) are not in the article's own sentence, character for character. The
sentence itself is never rewritten.

| Type | The reader... | Tool that opens | Steps |
|---|---|---|---|
| eat | changes what, how or when they eat at a meal | the options as cards if the sentence offers some, a recipe if it names a dish, and a nudge at that meal | 250 |
| reach | contacts a professional, a service or a helpline, or books something | the words ready to copy, the number as a call button when the sentence gives one, a time to make the call | 116 |
| set | changes their surroundings, phone or routine once | tick it done; optional calendar nudge | 84 |
| cook | cooks or assembles a dish | closest recipe with allergens, and calendar time (with a shop block first when the article has a list) | 79 |
| notice | observes, counts or tracks | dated lines on the device, nothing scored; optional daily nudge | 69 |
| say | says or asks something to someone in their life | the line, editable, to copy and practise | 56 |
| stock | gets named foods home | each item opens its own card; tick what is at home; the rest is the list, split by store; store search; time to shop | 55 |
| move | walks, lifts, trains | calendar time, repeating when the sentence says daily or weekdays | 50 |
| safety | first aid, food safety in the moment, "get care now" | **no tool, on purpose**: never scheduled, never a game; a call button if the sentence has a number | 45 |
| card | writes a card, a rule, a list | sketch pad plus a typed line; the typed line finds the closest recipe | 32 |
| choose | picks foods or a meal | cards to flick through per slot, or type your own; the picks become a plate with a recipe | 32 |
| prep | soaks, chops, freezes ahead | calendar time | 23 |
| shop | makes a shopping trip with nothing named | store search and calendar time | 7 |
| none | nothing to do (reassurance, permission) | **marked honestly as needing none** | 8 |

A step that only applies on an occasion ("Next time...", "If...", a question lead, "Right now") is marked
conditional: its tool opens, but no day is guessed for it. The reader can say "I know when" and pick one.

## 2. Design decisions and the reasons
- **Handwriting is not read.** The sketch pad keeps strokes as a picture. Browser handwriting recognition exists in
  some Chromium builds only, so it cannot be relied on; none was added. The **typed line is what gets matched**, and
  the pad's label says so. If recognition is ever added it must be tested per browser and stay optional.
- **A recipe match is never forced.** A close match must share at least 60% of the typed dish words with the
  dish's name or its other names. "Masala omelette" shares only "masala" with "Masala chaas", so the tool says "no
  close match" and lists the nearest as "not the same dish". Each match prints **why** (which words matched, in the
  name or only in the ingredients) and offers two others.
- **Allergens show at every match**, from the recipe's `contains` list, with "check your own packets". An empty list
  prints "none of the allergens we list", never silence. `scripts/articles/go-walk.mjs` fails if a recipe shows
  without them. The recipe set is today's 74; more arrive in the shape in `docs/recipe-card-format.md`.
- **Reminders are the calendar's.** A website cannot ring reliably by itself, so each block carries its own alert
  in the calendar file, and the sheet says so. "After work" is the reader's own setting, kept on the device.
- **Stores: a map search, not our own list.** Open map data found 48 of about 51 shops of the largest US Indian
  grocery chain but 2 of 28 independent Indian grocers in a Greater Boston sample, and opening hours for about a
  third (measured 2026-12-26; method in the worker's research note). A list that thin would hide real shops. So
  the tool builds a search the reader opens (Google Maps, Apple Maps or OpenStreetMap), asks for no location, and
  tells them to check opening hours with the shop. The list is split: any supermarket / Indian or South Asian
  store / other specialist store.
- **Instacart**: the one-tap list needs the production key (`docs/active-mode-plan.md`). Until then the shared
  shopping export shows per-item store search links from `src/content/retailers.json`.
- **On the device only.** Ticks, picks, cards, drawings, notes, times and the after-work time live in
  `localStorage` (`relish-go-v1`). Nothing is uploaded. Saving to an account is a later, separate choice for the
  reader once sign-in is on. The sheet has "Clear everything saved by these tools".
- **No streaks, scores or counts** on any tool; exercise blocks are not offered a tally. Safety steps get no tool.
- **Talk with the coach** (`Talk.jsx`): one setting, `src/content/community.json` -> `diya.booking`. Empty: readers
  see nothing; a preview build shows a labelled placeholder. Set: an optional tick at the start of the article and
  in the sheet; at the end, a bar offers "Take me there" to the contact step. Articles that carry a crisis or
  eating-disorder helpline show that card first. Nothing about the reader or the article is passed to the link.
- **Calendar sign-in** is not built: `docs/CALENDAR.md` says what it needs. The scheduler already accepts busy times.

## 3. Checks
- `node scripts/articles/build-go-data.mjs --table`: rebuilds data, verifies every copied word, prints steps by type.
- `node scripts/articles/test-go.mjs`: recipe matching (including the no-match cases), food cards, store split,
  first times, the calendar file and the Google link.
- `node scripts/articles/go-walk.mjs --width 360|390|1280`: the four example steps end to end with screenshots
  (choose, write a card with a real drawn stroke, stock up, cook with calendar time, the finish).
- `node scripts/articles/go-sweep.mjs`: opens all 906 steps and prints the table of steps whose tool opened cleanly.

## 4. Not done, said plainly
- Sign-in with Google to find free time (needs the owner's Google Cloud project and Google's review).
- Saving notes to an account (waits for sign-in).
- A built-in nearby-store list (held on the evidence above; supermarkets alone would be feasible).
- Per-item cards are the plate builder's 151 foods; an item with no close food shows its store only.
- Some newer food emoji show as empty boxes on old systems (seen in this box's headless Chrome).
