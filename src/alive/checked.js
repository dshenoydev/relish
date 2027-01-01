// Shared by the fibre card (src/alive/scenes.jsx), the food list (src/nutrients/FoodList.jsx) and the tab intro
// (src/alive/TabIntro.jsx), so one page never says two things.
// Fibre: 25 g a day is the goal for women 31 to 50 in the Dietary Guidelines for Americans 2020-2025, Appendix 1,
// Table A1-2 (28 g at 19 to 30). The foods below were opened at USDA FoodData Central by two readers on 2027-01-01
// (per 100 g and the 1-cup weight): 173799 chickpeas 7.6 g, 164 g; 175194 kidney beans 7.4 g, 177 g; 172421 lentils
// 7.9 g, 198 g. Other fibre foods keep the "unverified" label until they are opened the same way.
export const FIBER_OPENED = new Set([173799, 175194, 172421]);

// Magnesium's 320 mg and fibre's 25 g are the figures for women 31 to 50; the rest hold from 19 to 50.
export const whoFor = (id) => (id === "magnesium" || id === "fiber" ? "31 to 50" : "19 to 50");

export const fiberNote = "25 g is the figure for women 31 to 50 in the Dietary Guidelines for Americans 2020-2025 (Appendix 1, Table A1-2), and the US Adequate Intake under How much. For women 19 to 30 the Adequate Intake is also 25 g, but the Dietary Guidelines set 28 g (14 g per 1,000 calories), so by that goal the share is a little lower.";
