# The big read: how Relish articles look, scroll and sound (2026-10-28)

Evidence: `research/15-attention-and-voice/` (a newsrooms, b readability and media, c attention elsewhere, d voices).
Code: `src/articles/ReadScrolly.jsx` (engine), `beats.js`, `voices.js`, `ArticlePage.jsx`, `articles.css` ("the big read").
Check: `node scripts/articles/check-articles.mjs` validates beats, marks, skim lines and every voice file.

## Layout
- **The words are the show.** Step text is 23px on phones, rising to 34px on wide screens (Rello et al. 2016:
  readability rose with size up to the largest tested). No card behind the text; the art is a small sticky
  scene beside the text on desktop and tucked into the bottom corner on phones.
- **Beats.** Each step appears one beat (usually one sentence) per scroll; the beats already shown stay. The reader
  sets the pace (reading speeds differ and a timer can outrun a reader; Rey 2019 found automatic pacing also helps recall, so do not claim that only reader pacing works), so nothing advances on a timer.
- **The mark.** One short phrase per step gets a highlighter swipe when its beat appears. Read only the marks and you
  have the article: that is the skim layer (NN/g: readers take in ~20–28% of words; bold keywords draw the eye).
- **The 10-second version** sits under the hero: `skim` (3 lines) or the first three checklist items, plus a jump to
  the take-away card. A thin progress bar orients; it is not claimed to lift completion.
- **Media.** Our own art and Flow clips only: muted, looping MP4, paused off-screen, a pause button on every clip
  (WCAG 2.2.2), still under reduced motion. No GIFs (10× heavier), no autoplay third-party video; if a YouTube clip
  is ever needed it is a click-to-load poster on youtube-nocookie.com. Decorative art never carries a claim.
- **Reduced motion and "Just the text"** show every beat at once with no sticky blocks.

## Beats and marks (schema, per step; optional, but every article now has them)
```json
{ "text": "Step one: the next decent meal. Not a make-up meal, not a skipped one.",
  "beats": ["Step one: the next decent meal.", "Not a make-up meal, not a skipped one."],
  "mark": "the next decent meal" }
```
- `beats` must join (with single spaces) back to `text` exactly. 1–4 beats. Split where a pause lands: the turn, the
  number, the punchline. A beat of three words is fine when it is the punch ("Good. Start small.").
- `mark` is copied exactly from `text`, at most 7 words: the phrase a skimmer needs. Never mark a number alone, a
  disclaimer, or a helpline (those are never skipped anyway).
- Article-level `skim`: exactly 3 lines, at most 16 words each, saying what the article tells you to do. Built only
  from the article's own content; no new claims, numbers or advice.

## Voices
Same article, same facts, same sources, same order; only the words change. Default (Didi) lives in
`content/<slug>.json`; the others in `src/articles/voices/<slug>.json`:
```json
{ "slug": "back-on-track",
  "voices": {
    "quick": { "dek": "…", "sections": [ { "title": "…", "steps": [ { "text": "…", "beats": ["…"], "mark": "…" } ] } ] },
    "easy": { … }, "playful": { … }, "deep": { … } } }
```
Every section and step of the article appears in the same order (same counts). Facts, cues, sources, the checkpoint,
the take-away card, care line and community blocks are never in the overlay; they stay as written.

| Voice | id | Who | Rules | Max words/step |
|---|---|---|---|---|
| Didi | sister | everyone (default) | 8–18-word sentences, grade 7–8, one dry aside per section, kitchen and family analogies | 32 |
| Quick | quick | busy, knows the topic | lead with the action, ≤12-word sentences, imperatives, no jokes or analogies, ~60% of Didi | 22 |
| Easy read | easy | 60+, simpler English, parents sent a link | ≤15-word sentences, one idea each, grade 5–6, name foods concretely ("dal or eggs", not "a protein"), no word over three syllables unless explained, kind not bossy | 32 |
| Playful | playful | 18–30, students, new grads living alone | 6–16-word sentences, at most one joke per step and it must carry the point; jokes about the situation only, never bodies, weight, the reader, a culture or the eating itself; hostel kitchen, group chat, cricket, Bollywood | 32 |
| Deep dive | deep | source-checkers | 15–28-word sentences, names the study type and size from the step's `fact.claim` ("a meta-analysis of 23 studies"), says how sure ("one lab study", "observational"), explains mechanism only where the claim does | 42 |

**Hard rules for every voice** (enforced by the checker where it can be):
- No new claims, foods, advice or numbers. Every number in the Didi step stays; a new number may come only from that
  step's `fact.claim`. Helplines, "doctor", 911/988/Tele-MANAS, ANAD stay word-for-word.
- A step with a `fact` must still state that fact; a step without one must not gain one.
- Banned everywhere: clean/cheat/detox/guilt-free/superfood/fat-burning/boosts immunity, calorie or weight talk, streaks,
  body jokes, shame. Never cite anything new.
- **Locks:** `sensitive: true` articles get Easy read only (humor 0, no numbers added). Articles tagged budget/snap
  (food money) get no Playful. The finder and help cards are unchanged in every voice.
- Ask and toggle: readers pick once from a skippable card on their first article ("How do you like your advice?"),
  and can switch any time from the top bar. We never ask age and never infer a voice from a name or place.
