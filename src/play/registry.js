// Every game in the arcade (/play). Each entry is the cabinet card on the hub and the frame text around the game.
// `articles` are the sourced articles a game is built from (and links to when you finish). `challenge` is the optional
// goal that makes the sticker shiny; finishing at all earns the plain sticker. Rules for games: docs/play.md.
import { lazy } from "react";

export const GAMES = [
  {
    id: "thali-match", title: "Thali Crush", genre: "Match-3", mascot: "char-dal", color: "#e3a33b",
    blurb: "Match three of a food to fill your thali's protein, fibre, iron, calcium and vitamin C.",
    how: "Swap two neighbouring foods to line up three or more. Each match pours that food's real nutrients into the meters.",
    challenge: "Fill all five meters within the moves you get.",
    articles: ["plant-bowl-math", "find-the-protein", "dal-chawal-full-set"], minutes: 3,
    load: lazy(() => import("./games/ThaliMatch")),
  },
  {
    id: "twin-plates", title: "Twin Plates", genre: "Memory", mascot: "char-lemon", color: "#86a24c",
    blurb: "Flip the cards and pair each food with its swap: the one that does the same job.",
    how: "Turn two cards at a time. A pair is two foods with nearly the same amount of one nutrient.",
    challenge: "Clear the board with no more than 4 misses.",
    articles: ["vegetarian-and-jain-gaps", "five-minute-protein-shelf"], minutes: 2,
    load: lazy(() => import("./games/TwinPlates")),
  },
  {
    id: "kitchen-rush", title: "Order Up!", genre: "Real-time", mascot: "char-carrot", color: "#c9452e",
    blurb: "Tickets keep coming. Build each plate to the order before the next one lands.",
    how: "Read the ticket, tap ingredients onto the plate in 50 g scoops, and send it when it hits the target.",
    challenge: "Send 6 plates in one shift. Relaxed mode has no clock.",
    articles: ["cook-like-you-play", "five-minute-protein-shelf", "protein-spread-or-total"], minutes: 3,
    load: lazy(() => import("./games/KitchenRush")),
  },
  {
    id: "gut-run", title: "The Long Way Down", genre: "Exploration", mascot: "char-dal", color: "#3e4a6d",
    blurb: "Ride a bite of dal-chawal from first chew to the colon and find what happens at every stop.",
    how: "Steer through the tract, collect the facts glowing at each stop, and open the map to see where you've been.",
    challenge: "Find every fact on the way down.",
    articles: ["journey-of-dal-chawal", "journey-of-an-apple"], minutes: 4,
    load: lazy(() => import("./games/GutRun")),
  },
  {
    id: "sleep-defense", title: "Guard the Night", genre: "Lane defence", mascot: "char-lemon", color: "#1f3d2e",
    blurb: "Late coffee, bright screens and a heavy late dinner march on your sleep. Place your defences.",
    how: "Threats come down three lanes through the evening. Spend your energy on the habits that stop each one.",
    challenge: "Reach lights-out with your sleep meter at three-quarters or more.",
    articles: ["journey-of-caffeine", "two-minute-wind-down", "sleep-is-training"], minutes: 4,
    load: lazy(() => import("./games/SleepDefense")),
  },
  {
    id: "garden-plot", title: "Plot Twist", genre: "World-building", mascot: "char-carrot", color: "#6f7f3c",
    blurb: "Plant a little kitchen garden that covers every nutrient. Neighbours help each other grow.",
    how: "Place crops on your plot. Each harvest adds its real nutrients; cover all six with the space you have.",
    challenge: "Cover all six nutrients on a 5 × 5 plot.",
    articles: ["plant-bowl-math", "grandma-was-right", "vegetarian-and-jain-gaps"], minutes: 5,
    load: lazy(() => import("./games/GardenPlot")),
  },
  {
    id: "more-or-less", title: "Which Has More?", genre: "Quick quiz", mascot: "char-mango", color: "#b27d2b",
    blurb: "Six head-to-heads on real numbers. Some of them will surprise you.",
    how: "Pick the food with more of the nutrient, per 100 grams.",
    challenge: "Get 5 of 6.",
    articles: ["find-the-protein", "grandma-was-right"], minutes: 1,
    load: lazy(() => import("./games/Classic").then((m) => ({ default: m.MoreOrLessGame }))),
  },
  {
    id: "complete-the-set", title: "Complete the Set", genre: "Puzzle", mascot: "char-dal", color: "#7a2e1a",
    blurb: "Mix dal and grain until every amino-acid bar clears the line.",
    how: "Slide the mix. Watch which bar is short and which food fixes it.",
    challenge: "Find a mix where all three bars clear.",
    articles: ["dal-chawal-full-set", "vegetarian-muscle"], minutes: 1,
    load: lazy(() => import("./games/Classic").then((m) => ({ default: m.CompleteTheSetGame }))),
  },
];

export const GAME = Object.fromEntries(GAMES.map((g) => [g.id, g]));
