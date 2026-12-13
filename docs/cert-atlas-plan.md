# "Get Nutrition Certified": plan and delivery contract

Amit asked for this on 2026-12-13. His words and the master session's reading are in
`C:\Temp\claude-mailbox\relay\amit-1213-nutrition-cert.md`, and `prompts.md` has a summary.

The work is split in two:
- **The `nutrition-cert-atlas` swarm** (on the devin account) does the research and writes the content.
- **This session** (relish) owns the tab's design, how people learn from it (the learning mechanics), and fitting it
  into the site.

## Where the content arrives
The swarm delivers into `relish/inbox/nutrition-cert/`. That folder is gitignored, because the GitHub repo is public
and nothing enters it before review. Every file is JSON or Markdown, and every claim carries its source.

| Path | What it holds |
|---|---|
| `README.md` | What is done, what is not, the walls it hit, and its counts (claims checked at source vs abstract-only). |
| `routes/<id>.json` | One certification route, e.g. `us-rdn`, `us-cns`, `us-state-licensure`, `uk-rd`, `in-rd`, `coaching-certs`. Fields: `id, country, name, awardingBody, officialUrl, whatItLetsYouDo, whatItDoesNot` (scope of practice, i.e. the work the law lets a holder do), `eligibility[], steps[{n,title,detail,source}], exam{name,format,items,fee,source}, cost[{what,amount,currency,asOf,source}], time, renewal, prep[{name,url,kind,free}], lastChecked`. |
| `curriculum/<topic>.json` | Cards: `{id, title, level (0 curious to 3 exam-ready), oneLine, body, mechanism (down to the molecule), terms[] (ids of other cards, so no card is a dead end), figures[{url, licence, credit}], sources[{doi or pmid or url, read: "full" or "abstract"}], quiz[{q, options, answer, why}], flashcards[{front, back}]}`. |
| `journeys/{apple,nugget,fries}.json` | Ordered stages: `[{organ, minutesFromBite, whatHappens, molecules, feelsLike, source}]`. Share the physiology cards with med-school-atlas rather than writing them twice. |
| `field/need.json` | The unmet-need statistics: each one's exact number, population, year, and source read at source. |
| `field/voices.json` | Each person's `name, platform, officialEmbedUrl, whyNotable, credentialCheckedAt` (the URL of the register or page where their credential was checked), or `unverified`. |
| `field/books.json` | `title, author, year, isbn`, and `coverLicence` (or `none`, in which case the site draws a stand-in cover). |
| `field/mistakes.json` | Big past mistakes in nutrition: what was believed, what corrected it, and how (the method, the instrument, the person). |
| `media.json` | Videos: `platform, url`, whether it is the platform's official embed, and `consent+licence` status. |

## Rules the content must meet before it is merged
These come from Relish's CLAUDE.md and the master's reading.
- **Citations:** never fabricate one. A source we cannot check is marked `UNRESOLVED`.
- **Do-not-cite list:** Tian 2018, Storhaug 2017, and any Wansink paper.
- **No unchecked credentials:** no "verified by" or "endorsed by" unless the person's credential was checked on an
  official register.
- **Embeds:** social posts and videos only through the platform's official embed, never copied.
- **Patient videos:** before/after or patient stories only when public, consented and licensed. Otherwise the slot is
  labelled and links out.
- **Banned framings:** no weight graphs, before/after photos or calorie counting, and no clean / cheat / detox /
  guilt-free words.
- **No advice to individuals:** the tab teaches; it does not give medical advice.
- **Diya approves:** any copy that names her or invites people to "join" her.
- **Publishing** is Amit's yes.

## The design (this session)
- **Route `/certified`**, in the nav as "Get certified". It opens with fly-in sections, in this order:
  1. **The need:** an animated chart drawn from `need.json`.
  2. **Why now.**
  3. **Pick your route:** a card per route, each with its own subpage.
  4. **The curriculum:** an atlas of cards, clickable to the molecule.
  5. **The field:** its culture, top voices, books, and past mistakes.
  6. **"If the certification were perfect"**: what it would also teach.
  7. **Learn with Diya.**
- **Views by background:** curious, student, career-changer and clinician. Each gets its own landing order and
  starting level over the same cards.
- **Learning mechanics, built in two phases:**
  - **Phase 1 (no account):**
    - Quizzes and flashcards come pre-generated.
    - **Spaced repetition** uses Leitner boxes (a card you get right moves to a box you see less often; one you miss
      goes back to box 1) and is stored only on the device.
    - There are small games, with no streaks and no scores attached to the person.
  - **Phase 2 (accounts and saved decks):** needs Amit's yes, because accounts mean storing personal data.
- **3D books:** CSS 3D, rotatable, with the licensed cover where there is one and a drawn stand-in otherwise.
- **The digestion journey:** a scroll story on the existing scroll engine (`story/scrollyCore`). Apple, nugget and
  fries run side by side, with what you feel two hours later.
- **Every term is a card.** The crawler rule from the dashboard spec applies: 0 unresolved terms and 0 dead ends.

## Amit's clarification, 2026-12-13 (relayed by the master session; see the prompts file)
- **Opens on a pop-up checklist for each route.** The visitor can tick each step.
- **Every step is doable, or at least startable, on the page in one sitting of 30 to 60 minutes.** A step has a
  "start here, now" action: a quiz, a reading, a form to look at, or a deadline to note.
- **Multi-day routes save progress in the browser's local storage** (no account and nothing sent to a server). The
  progress can be exported to a file and imported back. This is the same pattern as the first-visit flow
  (`src/start/want.js`).
- **Honest timing.** Each route says plainly which steps take weeks or years: the degree, supervised practice, and
  exam windows. A route's checklist shows its total realistic time, never only the first hour.
- **Field the swarm adds to `routes/<id>.json`:** `steps[].sitting` (what can be done in 30 to 60 minutes today) and
  `steps[].realTime` (how long it really takes, with its source).
