// The "Why did food get bigger and richer?" card, from research/bigger/card-draft.md (built 2026-12-26 from evidence.json).
// "Shown" = someone measured it. "Argued" = reasoned from evidence. Full citations: src/festivities/bigger-sources.json
// (from research/bigger/SOURCES.md). Read method is given where a claim rests on an abstract.
// The card tests the claim; it does not settle it.
export const BIGGER = {
  title: "Why did food get bigger and richer?",
  one: "Mostly because more food is now sold in big, cheap-to-make packs and eaten away from the kitchen. The evidence does not show that a wish to make everything big, by itself, did it.",
  shown: [
    { t: "Packs got bigger", w: "Single-serve packaged foods sold today come in portions up to five times the size they first were, and few companies made them smaller after 2002. (Young and Nestle 2021, read in full; measured on a sample of products.)" },
    { t: "A bigger serving means more eaten", w: "Across 58 experiments with 6,603 people, larger served portions led to more eating. The effect is moderate. (Hollands and colleagues 2015, Cochrane review. It includes studies by a researcher whose work we excluded, so its figure carries that caveat.)" },
    { t: "A smaller serving means less eaten", w: "In a second review of 14 studies, smaller served portions led to less eating. The effect is large, but the studies differ a lot, and a test for small-study bias was significant. (Robinson and colleagues 2022.)" },
    { t: "A two-week ward trial", w: "Twenty adults eating ultra-processed food for two weeks ate about 500 more calories a day than on unprocessed food, and gained weight. Two weeks, twenty people. (Hall and colleagues 2019.)" },
    { t: "Cooking moved out of the home", w: "Between 1965 and 2008 the share of US women who cooked on a given day fell from 92% to 68%. (Smith 2013.)" },
    { t: "Obesity rose far more in the US than in France", w: "Modelled adult obesity (body mass index of 30 or more) in US women went from 13.9% in 1980 to 43.1% in 2024; in France from 11.3% to 11.9%. These are model estimates built from surveys (NCD-RisC, a global health-measurement collaboration)." },
  ],
  argued: {
    strong: { t: "The strong form: the economic system is to blame", w: "Food companies make money by selling more of what is cheap, sweet and easy to make, and a system built on growth rewards bigger packs and cheaper fats and sugars. Swinburn and colleagues call obesity \"a predictable outcome of market economies predicated on consumption-based growth\" (Lancet series; abstract only). Young and Nestle argue US companies \"have no incentive to reduce portion sizes\" (2021). Michael Moss and Raj Patel write in this vein; we did not read them for this card." },
    reply: { t: "The best reply, from economists", w: "Alston and Okrent, agricultural economists, conclude that US farm subsidies had \"negligible effects on the prices paid by consumers for food\", so a negligible influence on diets (2008 and later). Cutler, Glaeser and Shapiro argue the rise was driven by technology that cut the time needed to prepare and clean up food (2003; abstract only, the full paper was walled)." },
    survives: "The capitalism reading survives in one form: growth-seeking firms shape what is easy to buy. It is weakest where it names a deliberate plan to make everything big. Our sources show portion creep and sales logic; they do not show intent.",
  },
  rivals: [
    { t: "Cheaper calories, but not evenly", w: "Relative to all prices, US fats and oils got about 10% cheaper since 1980, sugar and sweets about 14% cheaper, and fruit and vegetables about 10% dearer. Carbonated drinks about 31% cheaper (US Bureau of Labor Statistics; our own computation). The USDA argues the index overstates fruit-and-vegetable rises because of quality changes. Per calorie, healthier foods cost more. In Seattle the lowest-energy-density foods rose in price while the highest fell (abstract only)." },
    { t: "Less time to cook and move", w: "Less cooking (above), and about half of US private-sector jobs needed at least moderate activity in the early 1960s, under one in five now." },
    { t: "Eating out got relatively dearer", w: "Food away from home rose about 17% against all prices since 1980. So price alone does not explain the shift to restaurant food. How often people eat out was not measured here." },
    { t: "Supply overstates intake", w: "Per-person food waste rose about 50% from 1974, so food supply figures overstate how much people eat." },
    { t: "Food structure", w: "The ward trial suggests the processed diet made people eat faster and more. It is short and shows a short-term effect only." },
  ],
  unmeasured: [
    "India's portion sizes over time: no usable national series was found. Indian households spend a larger share on beverages and processed food than a decade ago, but spending share is not quantity.",
    "Festival food: whether festival meals are richer than before, or simply available every day, has no feast-provision data in our search.",
    "What a bigger portion costs a company at the margin: not in any source we read.",
    "Long-run marketing effects: the advertising studies measure short lab exposures, not a lifetime of adverts (abstract only).",
    "The full Cutler argument: not read in full.",
  ],
  limits: "Mostly US evidence; several numbers come from abstracts only; the Wansink studies are excluded; the card tests the claim, it does not settle it. Reading time: about five minutes.",
};
