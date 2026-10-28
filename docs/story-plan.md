# The Short Version: a scroll story on top of the atlas (plan, 2026-10-23)

## The ask, restated
Amit (voice-dictated, 2026-10-23): turn the atlas research into a scroll story for people who aren't
experts. It should feel like a New York Times scroll piece:
- Things come in from the sides as you scroll.
- Icons over paragraphs, and a few words at a time.
- No progress bar; you just keep scrolling.

It's written in Diya's voice: late-night-host sass, superhero-intern charm, a genius-billionaire swagger,
pop-queen confidence. It should be polished and cute, and use high-quality animation. Lettering is
handwritten or made of fruit. Characters are voxel or animated.

Checkpoints along the way let a reader:
- check what they understood;
- take away something real:
  - a meal plan for Notion;
  - a ready-to-send AI coach prompt for ChatGPT, Claude or Gemini;
  - a shopping list for their notes app, Alexa, an Amazon cart or Instacart.

## Decisions
- **Route.**
  - The story lives at `/story` (a lazy route, `src/story/`); the atlas stays at `/atlas` as the deep dive.
  - The preview deploy sends `/` to `/story`, set in `scripts/atlas/deploy-atlas.mjs`. It's a one-line
    change to revert.
  - Every chapter ends with "Nerd out" links into the atlas plates (`/atlas#<plate id>`). The atlas gets a
    "The short version" link on its cover.
- **No new claims.** Every fact in the story paraphrases an entry that's already in `src/atlas/data/*.json`.
  - Each fact carries the source's `{title, url}`, copied word for word from that file's `refs`.
  - `scripts/story/check-copy.mjs` enforces the rules: every URL must appear in some data file's refs; no
    banned words; steps capped at 30 words.
- **Humour by register, not by name.**
  - No celebrity names, likenesses, catchphrases or lyrics.
  - Nothing that implies anyone endorses Relish.
  - The sass stays PG-13: "unbothered", "main character", "hell yes", and never at the reader's body.
  - Health rules still hold. No calorie counting, no clean/cheat/detox/guilt-free language, no supplements.
    The lapse ≠ relapse line goes wherever fat loss comes up.
- **Progress is a garden, not a bar.** A small garden bed sits fixed bottom-left. Each finished checkpoint
  plants something there:
  - quiz → sprout;
  - plan → flower;
  - export → fruit.

  It's kept in localStorage (`relish-story-v1`) and tapping the bed opens your basket of takeaways.
- **Animation.**
  - `framer-motion` (lazy route only) handles springs, scroll-linked transforms and the drag/swipe games.
  - Panels come in from alternating sides.
  - Each chapter has a sticky scene with steps that scroll over it, the NYT pattern. Scene state is keyed
    by step `cue`.
  - Titles are written in with a pen: a clip-path wipe in the handwriting font, with a nib that follows.
  - The fruit friends from `src/atlas/garden/friends.jsx` cameo and wave.
  - Videos are muted, inline, looping, with a poster frame, and load only near the viewport.
  - `prefers-reduced-motion`: everything is static, videos show their poster, and the games still work.
- **Fonts.**
  - Handwriting: Caveat, and Kalam for the Devanagari sprinkles (one or two words a chapter, like "bas" or
    "chalo", each with a gloss).
  - The atlas fonts carry the body text.
- **Art.**
  - Registry is `src/story/art.js`, entries `{kind:"img"|"video", aspect, ready}`, files in `public/story/`.
  - Images come from Gemini (Nano Banana) and videos from Google Flow (Veo), both under Amit's Google
    account /u/1.
  - Styles mix on purpose so the set doesn't read as AI: voxel characters, risograph, papercut, gouache,
    fruit lettering.
  - Art goes on a white ground and is printed onto the cream page with `mix-blend-mode: multiply`.
  - The Method line credits Gemini and Flow.

## Chapters (scene, then steps, then the checkpoint)
| # | id | Title idea | Data it draws from | Checkpoint |
|---|----|-----------|--------------------|------------|
| 0 | cover | "Eat like you mean it" in fruit lettering | - | "scroll, I'll keep it short" |
| 1 | hunger | Full is not the same as fed | `hunger.json`, `geo-g.json` hiddenHunger | quiz (2 questions) |
| 2 | gaps | What you're probably short on | `regions.json` (India/South Asia), `planner.json`, India lens | 3-tap plan: sex, pattern, goal → your 3 lowest nutrients (real planner engine via `planStore`) |
| 3 | pairing | Foods have chemistry (the dating kind) | nutrient entries: iron + vitamin C, calcium vs iron, fat + carotenoids | match-the-pairs game |
| 4 | meals | Three meals, everything covered | `minimum-solved.json`, `minimum.json` | export the meal plan: copy for Notion (Markdown pastes as blocks), .md, CSV, .ics prep days, print |
| 5 | timing | Your body owns a clock | `timing.json` | true/false quiz |
| 6 | myths | Myths, roasted | `myths.json` | swipe true/false on 6 myths |
| 7 | treats | Dessert is not a moral event | `treats.json` rooms | pick a reframe, save it to your notes |
| 8 | shop | Shop like a main character | `groceries.json`, plan batch shop list | shopping list: share sheet / notes, Reminders, Google Keep, Alexa, Amazon (Fresh), Instacart, .txt |
| 9 | coach | Hire a coach for $0 | `planner.json` prototypes, plan model | AI coach prompt, one click to ChatGPT / Claude / Gemini (prefill where the site supports it) |
| 10 | finale | Your garden | - | the basket of takeaways; Ask Relish chat; into the atlas |

## Copy schema (`src/story/copy.js`)
```js
export const CHAPTERS = [{
  id: "hunger", n: 1,
  title: "Full is not fed",            // handwritten display, 2 to 5 words
  hand: { word: "bas", gloss: "enough" }, // optional Devanagari/Hinglish sprinkle
  scene: "hunger",                      // which scene component renders the sticky graphic
  art: ["story-hunger"],                // art keys, may be empty
  steps: [{ text: "≤ 30 words", cue: "plate-full", fact: { claim, src: { title, url }, file: "hunger.json" } }],
  nerdOut: [["hunger", "Hidden hunger"]], // atlas plate ids
  checkpoint: { type: "quiz", items: [{ q, options: [..], answer: 0, why, src }] },
}];
```
Checkpoint types: `quiz`, `plan3`, `pairs`, `meals-export`, `swipe`, `reframe`, `shop-export`, `coach`, `finale`.

## Exports (verified endpoints only; see `docs/story-exports.md`)
Fallback when a target has no web API: copy the text, open the target app, and tell the reader what to
paste. Personal numbers (age, weight, height) never go into a URL. They're opt-in and only ever copied.

## Ownership while building
- **Copywriter agent** writes `src/story/copy.js`.
- **Builder agent** writes the engine, scenes, checkpoints and CSS in `src/story/`, plus the route and the
  checker.
- **Research agent** writes `docs/story-exports.md`.
- **Amit's session (Claude)** makes the art in Chrome, then integrates, reviews and deploys.
