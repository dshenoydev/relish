// What the first-visit tour points at. Each stop: [CSS selector, heading, one sentence]. A stop whose element is not on
// the page (or not visible) is skipped, so a page that changes loses a pointer instead of showing a wrong one.
// scripts/tabintro/check.mjs fails when a selector's class name no longer appears anywhere in src/.
// SHARED stops are shown once ever, on the first page that has them; PAGE stops once per kind of page.
export const SHARED = [
  [".rl-top-phone .rl-menu > summary, .rl-top-row .rl-menu > summary", "The menu", "Everything else on Relish is in here. So is “Replay this page’s intro”."],
  [".gl-term", "Underlined words", "Tap one and a short card opens right here. Cards open more cards."],
  [".calm-btn", "Too much on screen?", "This makes the page calmer, plainer, or shows one thing at a time."],
];

export const PAGE = {
  "/nutrients": [
    [".np-tabs", "Four kinds of nutrient", "Vitamins, minerals, fats and fibre, plant compounds. Switch here."],
    [".np-card", "One card, one nutrient", "Each opens a short article: what it does, where to get it, how much you need."],
    [".np-index .rl-more-btn", "The rest", "Only a few show at first. This opens the full list."],
  ],
  "/nutrients/:id": [
    [".np-need", "How much", "The amount per day, and who set it."],
    [".np-list", "Where to get it", "Foods that carry it, with the amount in each."],
  ],
  "/articles": [
    [".fd-field, .lib-search", "Start with why you came", "Type it in your own words. One article is picked for you."],
    [".lib-tabs", "Or browse", "The shelves: kitchen life, sleep, training, hard weeks."],
  ],
  "/articles/:slug": [
    [".ar2-skim", "Short on time?", "The whole article in a few lines."],
    [".ar2-aa", "Change the voice", "Same facts, written quicker, plainer, or deeper."],
    [".ar2-sources", "Sources", "Every claim in the article points here."],
  ],
  "/plate": [
    [".pl-sliders, .pl-knobs", "Move the plate", "Change the amounts and watch what the plate gives you."],
    [".pl-build", "Build your own", "Type or say what you ate and it lands on a plate."],
  ],
  "/plate/build": [
    [".bp-listen-b", "Say it", "“One cup rice, two spoons dal.” Foods land as you talk."],
    [".bp-mode", "Other views", "The healthy plate, a four-week plan, and what the plate is short of."],
  ],
  "/certified": [
    [".tk-panels", "Four tracks", "Pick the one that sounds like you. Each opens its routes and a checklist."],
    [".tk-straight", "Know the route already?", "Go straight to its steps."],
  ],
  "/certified/track/:id": [
    [".tk-jump", "Jump around", "People, a taste of the content, a practice quiz, the exam."],
    [".tk-routes", "The routes", "Each country’s steps, in order."],
  ],
  "/certified/:route": [
    [".ct-tick", "Tick as you go", "Saved in this browser only. Nothing is sent anywhere."],
    [".ct-src", "Where it says so", "Each step links to the certifying body’s own page."],
  ],
  "/foods": [[".fd-card", "Pick a food", "Each one opens cut in half."]],
  "/foods/:id": [
    [".fd-stage", "Tap a part", "Skin, flesh, seed: each has its own numbers."],
    [".fd-src", "Where the numbers come from", "USDA records, linked."],
  ],
  "/glossary": [
    [".gl-search", "Find a word", "Type any word you met on the site."],
    [".gl-tabs", "Or browse by kind", "Nutrients, body, food, evidence, habits, culture."],
  ],
  "/play": [
    [".pk-tabs", "Kinds of game", "Puzzles, action, worlds."],
    [".pk-cabinets", "The cabinets", "Each game is built from sourced articles and links back to them."],
  ],
  "/body": [
    [".bd-stage", "The body", "Feed it and watch where the food goes."],
    [".bd-field", "What to eat", "Pick a food and how well to chew."],
  ],
  "/diya": [[".diya-card .rl-btn", "Say hello", "The first conversation is free."]],
  "/consult": [[".consult-list", "Have these ready", "What to bring to a first conversation."]],
  "/for": [[".aud-tile", "Pick who you are", "The same evidence, gathered for one kind of reader."]],
  "/mysteries": [
    [".my-pair .my-pairno", "Mysteries and their twins", "Tap a card. You guess first, then the story opens."],
    [".my-filters", "The topic map", "Topics sorted by how settled they are."],
  ],
  "/fields": [
    [".fa-fields", "Pick a field", "Fields of nutrition science, one at a time."],
    [".fa-tabs", "Its resources", "Tap a name to see what it holds and its sources."],
  ],
  "/festivities": [[".fz-list .fz-card", "One page per festival", "The next one comes first."]],
  "/you": [[".yu-card", "Start here", "Pick what you would actually do, and how often."]],
  "/active": [[".am-big", "One small mission", "Tell it about your day and it suggests a few."]],
  "/deep/niacin": [
    [".ld-nav", "Four steps down", "Each goes further in than the one before. Stop wherever you like."],
    [".ld-puz", "Guess first", "A puzzle with the answer folded away."],
  ],
};
