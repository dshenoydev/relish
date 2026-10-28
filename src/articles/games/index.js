// Mini-games and tools an article hosts between sections. Ungraded (no timer, leaderboard or streak), built only on
// sourced data, lazy-loaded. Rules: docs/articles-reading.md. An article's own JSON may set "game": {...}; otherwise
// ARTICLE_GAMES below assigns one. `after` is the section index the game follows (0 = after the first section).
import { lazy } from "react";

export const GAMES = {
  "more-or-less": lazy(() => import("./MoreOrLess")),
  "complete-the-set": lazy(() => import("./CompleteTheSet")),
  "budget-picker": lazy(() => import("./BudgetPicker")),
};

export const ARTICLE_GAMES = {
  "vegetarian-muscle": { type: "complete-the-set", after: 0 },
  "dal-chawal-full-set": { type: "complete-the-set", after: 0 },
  "journey-of-dal-chawal": { type: "complete-the-set", after: 1 },
  "find-the-protein": { type: "more-or-less", after: 1, nutrients: ["protein"], title: "Spot the protein" },
  "gym-beginner-plate": { type: "more-or-less", after: 1, nutrients: ["protein", "fiber"] },
  "five-minute-protein-shelf": { type: "more-or-less", after: 0, nutrients: ["protein"], title: "Which has more protein?" },
  "vegetarian-and-jain-gaps": { type: "more-or-less", after: 0, nutrients: ["iron", "calcium"], title: "Iron and calcium, head to head" },
  "iron-food-or-tablet": { type: "more-or-less", after: 0, nutrients: ["iron"], title: "Which has more iron?" },
  "menopause-bones": { type: "more-or-less", after: 1, nutrients: ["calcium"], title: "Which has more calcium?" },
  "grandma-was-right": { type: "more-or-less", after: 1, nutrients: ["vitaminC", "iron", "fiber"] },
  "gut-trouble": { type: "more-or-less", after: 1, nutrients: ["fiber"], title: "Which has more fibre?" },
  "strong-at-65": { type: "more-or-less", after: 1, nutrients: ["protein", "calcium"] },
  "order-out-by-budget": { type: "budget-picker", after: 0 },
  "plans-for-people-who-hate-plans": { type: "budget-picker", after: 1, title: "Your planned order-out night" },
};

export const gameFor = (a) => a?.game || ARTICLE_GAMES[a?.slug] || null;
