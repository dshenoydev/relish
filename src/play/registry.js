// Every game in the arcade (/play). Each entry is the cabinet card on the hub and the frame text around the game.
// `articles` are the sourced articles a game is built from (and links to when you finish). `challenge` is the optional
// goal that makes the sticker shiny; finishing at all earns the plain sticker. Rules for games: docs/play.md.
// `tab` is the hub's genre tab; `photo` is the Grounded cabinet picture (a key of src/atlas/data/images.json; the
// Approachable cabinet shows the voxel `mascot`); `relaxable` games offer "Relaxed mode" (no clock, no beat).
import { lazy } from "react";

export const GAMES = [
  {
    id: "thali-match", tab: "puzzle", photo: "Idli", title: "Thali Crush", genre: "Match-3", mascot: "char-dal", color: "#e3a33b",
    blurb: "Match three of a food to fill your thali's protein, fibre, iron, calcium and vitamin C.",
    how: "Swap two neighbouring foods to line up three or more. Each match pours that food's real nutrients into the meters.",
    challenge: "Fill all five meters within the moves you get.",
    articles: ["plant-bowl-math", "find-the-protein", "dal-chawal-full-set"], minutes: 3,
    load: lazy(() => import("./games/ThaliMatch")),
  },
  {
    id: "twin-plates", tab: "puzzle", photo: "Almond", title: "Twin Plates", genre: "Memory", mascot: "char-lemon", color: "#86a24c",
    blurb: "Flip the cards and pair each food with its swap: the one that does the same job.",
    how: "Turn two cards at a time. A pair is two foods with nearly the same amount of one nutrient.",
    challenge: "Clear the board with no more than 4 misses.",
    articles: ["vegetarian-and-jain-gaps", "five-minute-protein-shelf"], minutes: 2,
    load: lazy(() => import("./games/TwinPlates")),
  },
  {
    id: "kitchen-rush", tab: "action", photo: "Bisi Bele Bhat", title: "Order Up!", genre: "Real-time", mascot: "char-carrot", color: "#c9452e",
    blurb: "Tickets keep coming. Build each plate to the order before the next one lands.",
    how: "Read the ticket, tap ingredients onto the plate in 50 g scoops, and send it when it hits the target.",
    challenge: "Send 6 plates in one shift. Relaxed mode has no clock.",
    articles: ["cook-like-you-play", "five-minute-protein-shelf", "protein-spread-or-total"], minutes: 3, relaxable: true,
    load: lazy(() => import("./games/KitchenRush")),
  },
  {
    id: "gut-run", tab: "worlds", photo: "Lentil soup", title: "The Long Way Down", genre: "Exploration", mascot: "char-dal", color: "#3e4a6d",
    blurb: "Ride a bite of dal-chawal from first chew to the colon and find what happens at every stop.",
    how: "Steer through the tract, collect the facts glowing at each stop, and open the map to see where you've been.",
    challenge: "Find every fact on the way down.",
    articles: ["journey-of-dal-chawal", "journey-of-an-apple"], minutes: 4,
    load: lazy(() => import("./games/GutRun")),
  },
  {
    id: "sleep-defense", tab: "action", photo: "Camellia sinensis", title: "Guard the Night", genre: "Lane defence", mascot: "char-lemon", color: "#1f3d2e",
    blurb: "Late coffee, bright screens and a heavy late dinner march on your sleep. Place your defences.",
    how: "Threats come down three lanes through the evening. Spend your energy on the habits that stop each one.",
    challenge: "Reach lights-out with your sleep meter at three-quarters or more.",
    articles: ["journey-of-caffeine", "two-minute-wind-down", "sleep-is-training"], minutes: 4, relaxable: true,
    load: lazy(() => import("./games/SleepDefense")),
  },
  {
    id: "garden-plot", tab: "worlds", photo: "Beetroot", title: "Plot Twist", genre: "World-building", mascot: "char-carrot", color: "#6f7f3c",
    blurb: "Plant a little kitchen garden that covers every nutrient. Neighbours help each other grow.",
    how: "Place crops on your plot. Each harvest adds its real nutrients; cover all six with the space you have.",
    challenge: "Cover all six nutrients on a 5 × 5 plot.",
    articles: ["plant-bowl-math", "grandma-was-right", "vegetarian-and-jain-gaps"], minutes: 5,
    load: lazy(() => import("./games/GardenPlot")),
  },
  {
    id: "more-or-less", tab: "quick", photo: "Guava", title: "Which Has More?", genre: "Quick quiz", mascot: "char-mango", color: "#b27d2b",
    blurb: "Six head-to-heads on real numbers.",
    how: "Pick the food with more of the nutrient, per 100 grams.",
    challenge: "Get 5 of 6.",
    articles: ["find-the-protein", "grandma-was-right"], minutes: 1,
    load: lazy(() => import("./games/Classic").then((m) => ({ default: m.MoreOrLessGame }))),
  },
  {
    id: "complete-the-set", tab: "quick", photo: "Khichdi", title: "Complete the Set", genre: "Puzzle", mascot: "char-dal", color: "#7a2e1a",
    blurb: "Mix dal and grain until every amino-acid bar clears the line.",
    how: "Slide the mix. Watch which bar is short and which food fixes it.",
    challenge: "Find a mix where all three bars clear.",
    articles: ["dal-chawal-full-set", "vegetarian-muscle"], minutes: 1,
    load: lazy(() => import("./games/Classic").then((m) => ({ default: m.CompleteTheSetGame }))),
  },
  // round 2 (2026-11-02): six new genres. Facts: src/play/data/sources.json + atlas data + the food deck.
  {
    id: "knead-the-dough", tab: "action", photo: "Paratha", title: "Knead the Dough", genre: "Rhythm", mascot: "char-dal", color: "#b27d2b",
    blurb: "Push, fold, turn. Keep a steady beat and the atta comes together into a smooth roti dough.",
    how: "Tap, click or press Space on the beat to knead. Then let the dough rest, and roll it out.",
    challenge: "Knead with at least 16 strokes on the beat, then let the dough rest before rolling. In relaxed mode, just let it rest.",
    articles: ["kal-ka-khana-remix", "sunday-pot", "first-time-cook"], minutes: 2, relaxable: true,
    load: lazy(() => import("./games/KneadDough")),
  },
  {
    id: "pantry-tetris", tab: "puzzle", photo: "Lentil", title: "Pantry Tetris", genre: "Packing puzzle", mascot: "char-carrot", color: "#3e4a6d",
    blurb: "A week's shop, three places to keep it. Pack every item where it keeps best.",
    how: "Pick an item, turn it if you like, and drop it on the shelf, the fridge or the freezer. Each spot shows how long it keeps there.",
    challenge: "Pack the whole shop with no more than 2 items coming back to the bag.",
    articles: ["fridge-clock", "rice-cooker-rules", "snowed-in-pantry"], minutes: 3,
    load: lazy(() => import("./games/PantryTetris")),
  },
  {
    id: "spice-spell", tab: "quick", photo: "Curry tree", title: "Spice Spell", genre: "Word game", mascot: "char-lemon", color: "#c9452e",
    blurb: "Read what a spice does in the pot, then spell it from the jar of letters.",
    how: "Tap letters (or type) to spell the spice. Stuck? Ask for a letter; there's no penalty.",
    challenge: "Spell 5 spices with no more than 3 letters given.",
    articles: ["first-time-cook", "many-kitchens"], minutes: 2,
    load: lazy(() => import("./games/SpiceSpell")),
  },
  {
    id: "myth-busters", tab: "quick", photo: "Boiled egg", title: "Myth Busters", genre: "Detective", mascot: "char-mango", color: "#1f3d2e",
    blurb: "Six case files of kitchen wisdom. Read the clues, make your call, then open the evidence.",
    how: "Each case is a common belief. Open any clue you want, pick a verdict, and see what the studies found.",
    challenge: "Match the evidence on 4 of 6 cases.",
    articles: ["grandma-was-right", "gym-myths-checked", "thyroid-myths"], minutes: 3,
    load: lazy(() => import("./games/MythBusters")),
  },
  {
    id: "thali-deck", tab: "puzzle", photo: "Avial", title: "Thali Deck", genre: "Deck builder", mascot: "char-dal", color: "#6f7f3c",
    blurb: "Deal a hand of foods and lay out a thali: half vegetables and fruit, a quarter grains, a quarter protein.",
    how: "Each round, place four cards on the thali's quarters. Then add one new card to your deck for the next plate.",
    challenge: "Serve 3 of 4 plates in Healthy Eating Plate proportions.",
    articles: ["plant-bowl-math", "dal-chawal-full-set", "one-pot-three-plates"], minutes: 3,
    load: lazy(() => import("./games/ThaliDeck")),
  },
  {
    id: "kitchen-garden", tab: "worlds", photo: "Tomato", title: "Kitchen Garden", genre: "Seasons", mascot: "char-carrot", color: "#86a24c",
    blurb: "A year in four beds. Sow cool crops in spring and fall, warm crops after the frost, and fill the pantry shelf.",
    how: "Pick a seed and a bed. Crops grow when their season comes; harvest them into the pantry. Nothing withers: a crop sown early simply waits.",
    challenge: "Harvest a cool-season crop in early spring and in fall, and a warm-season crop after the last frost.",
    articles: ["farmers-market-season", "grandma-was-right"], minutes: 4,
    load: lazy(() => import("./games/KitchenGarden")),
  },
  // round 3 (2026-11-03): a discovery sim. Facts: sources.json (FoodSafety.gov, NCHFP, Iowa State, BakeInfo, UC Davis
  // slides) + the plate builder's USDA table + the atlas planner's reference intakes (data/atlas-rda.json).
  {
    id: "from-scratch", tab: "worlds", photo: "Dahi (curd)", title: "From Scratch", genre: "Discovery sim", mascot: "char-carrot", color: "#7a5a2e",
    blurb: "Grow it, raise it or catch it, then cook, ferment, freeze and blend it into new foods. Fill mystery orders by knowing what each food carries.",
    how: "Sow beds and keep them watered; collect eggs, milk and fish; take staples from the market. In the kitchen, put foods in a tool and take them off when they look ready. Time races while you wait and slows when something is about to change.",
    challenge: "Fill 3 mystery orders and find 2 kitchen secrets.",
    articles: ["kitchen-lab", "first-time-cook", "farmers-market-season"], minutes: 10,
    load: lazy(() => import("./games/FromScratch")),
  },
  // digestion games (2026-12-29): D:/scratch/relish-digestion/CONTRACT.md. Data: src/digestion/data/.
  {
    id: "enzyme-cut", tab: "puzzle", photo: "Boiled egg", title: "Cut Here", genre: "Enzyme puzzle", mascot: "char-dal", color: "#c9452e",
    blurb: "A real piece of a food protein. Pick the enzyme, then tap the bond it cuts. Guess first; the pocket shows why.",
    how: "Each round, pick an enzyme card and tap the bond it cuts in a real peptide from egg white or milk. Some rounds name the enzyme from a cut, or ask about starch and fat. Cut rules are the sourced rules in each enzyme card.",
    challenge: "Get 5 of 6 rounds right on the first try.",
    articles: ["find-the-protein", "gut-trouble"], minutes: 5,
    load: lazy(() => import("./games/EnzymeCut")),
  },
  {
    id: "name-that-microbe", tab: "puzzle", photo: "Dahi (curd)", title: "Name That Microbe", genre: "Name the bug", mascot: "char-carrot", color: "#4f7a5a",
    blurb: "Clues about one real gut microbe, hardest first. Name it with as few clues as you can.",
    how: "Each round shows one clue at a time. Fewer clues used means more points. After you answer, the microbe's card opens with its evidence and how strong that evidence is.",
    challenge: "Name 4 of 6 microbes with two clues or fewer each.",
    articles: ["gut-trouble", "find-the-protein"], minutes: 5,
    load: lazy(() => import("./games/NameThatMicrobe")),
  },
  // round 4 (2026-12-29): a quiz on the experimentally recorded modification sites. Facts: src/nutrients/games/ptm/data.json
  // (UniProt, CC BY 4.0). No article in src/articles/content covers protein modifications, so articles is empty.
  {
    id: "ptm-sites", tab: "quick", photo: "Dahi (curd)", title: "Spot the Mark", genre: "Spot the site", mascot: "char-dal", color: "#6f7f3c",
    blurb: "Each round shows 25 building blocks (amino acids) from a human protein, with one boxed. Which chemical tag sits on it?",
    how: "Pick a tag, or Not sure. Then the UniProt record opens: the enzyme that adds it, the evidence, and how many studies looked at that exact site.",
    challenge: "Get 8 of 10 right in one run. Not sure counts as a miss.",
    articles: [], minutes: 3,
    load: lazy(() => import("./games/PtmGame")),
  },
];

/** genre tabs on the hub (one tab row = one entity) */
export const TABS = [
  { id: "all", label: "All" },
  { id: "puzzle", label: "Puzzles" },
  { id: "quick", label: "Quick" },
  { id: "action", label: "Action" },
  { id: "worlds", label: "Worlds" },
];

export const GAME = Object.fromEntries(GAMES.map((g) => [g.id, g]));
