// The Short Version: all story copy, as plain data (no React).
// Voice: Diya, "advice from your older sister, the one who reads".
// Rules: every factual line paraphrases an entry in src/atlas/data/*.json and carries that
// file's ref {title, url} word for word. Checked by scripts/story/check-copy.mjs.

// ---- sources, copied verbatim from the refs of the named data file ----
const S = {
  // hunger.json
  adamEpel: { title: "Stress, eating and the reward system", url: "https://pubmed.ncbi.nlm.nih.gov/17543357/" },
  spiegel: { title: "Sleep curtailment in healthy young men is associated with decreased leptin levels, elevated ghrelin levels, and increased hunger and appetite", url: "https://pubmed.ncbi.nlm.nih.gov/15583226/" },
  cummings: { title: "A preprandial rise in plasma ghrelin levels suggests a role in meal initiation in humans", url: "https://pubmed.ncbi.nlm.nih.gov/11473029/" },
  levitsky2005: { title: "Imprecise control of energy intake: absence of a reduction in food intake following overfeeding in young adults", url: "https://pubmed.ncbi.nlm.nih.gov/15885242/" },
  polivy1996: { title: "Psychological consequences of food restriction", url: "https://pubmed.ncbi.nlm.nih.gov/8655907/" },
  // geo-g.json
  stevens2022: { title: "Micronutrient deficiencies among preschool-aged children and women of reproductive age worldwide: a pooled analysis of individual-level data from population-representative surveys", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10918648/" },
  cnns2019geo: { title: "Comprehensive National Nutrition Survey (CNNS) National Report 2016–2018 (Tables 6.6, 7.6, 7.9, 7.12)", url: "https://nhm.gov.in/WriteReadData/l892s/1405796031571201348.pdf" },
  // nutrients-*.json (each nutrient entry's own refs)
  odsFe: { title: "Iron — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/" },
  odsB12: { title: "Vitamin B12 — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/" },
  odsVitD: { title: "Vitamin D — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/" },
  odsCa: { title: "Calcium — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/" },
  odsFolate: { title: "Folate — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/Folate-HealthProfessional/" },
  lpiZn: { title: "Zinc", url: "https://lpi.oregonstate.edu/mic/minerals/zinc" },
  odsMg: { title: "Magnesium — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/" },
  odsK: { title: "Potassium — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/Potassium-HealthProfessional/" },
  lpiFiber: { title: "Fiber", url: "https://lpi.oregonstate.edu/mic/other-nutrients/fiber" },
  lpiVitA: { title: "Vitamin A — Micronutrient Information Center", url: "https://lpi.oregonstate.edu/mic/vitamins/vitamin-A" },
  odsVitC: { title: "Vitamin C — Health Professional Fact Sheet", url: "https://ods.od.nih.gov/factsheets/VitaminC-HealthProfessional/" },
  odsO3: { title: "Omega-3 Fatty Acids: Fact Sheet for Health Professionals", url: "https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/" },
  ifctMinerals: { title: "Indian Food Composition Tables 2017, Table 5: Minerals and Trace Elements", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf" },
  ifctVitamins: { title: "Indian Food Composition Tables 2017", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf" },
  ifctFibre: { title: "Indian Food Composition Tables 2017, Table 1: Proximate Principles and Dietary Fibre", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf" },
  ifctFa: { title: "Indian Food Composition Tables 2017, Table 7: Fatty Acid Profile", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf" },
  // table.json
  icmrDgiTable: { title: "Dietary Guidelines for Indians 2024", url: "https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf" },
  // triage.json
  brown2004: { title: "Carotenoid bioavailability is higher from salads ingested with full-fat than with fat-reduced salad dressings as measured with electrochemical detection", url: "https://pubmed.ncbi.nlm.nih.gov/15277161/" },
  // myths.json
  icmrDgiMyths: { title: "Dietary Guidelines for Indians, 2024", url: "https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf" },
  melina2016: { title: "Position of the Academy of Nutrition and Dietetics: vegetarian diets", url: "https://pubmed.ncbi.nlm.nih.gov/27886704/" },
  reynolds2016: { title: "Advice to walk after meals is more effective for lowering postprandial glycaemia in type 2 diabetes mellitus than advice that does not specify timing: a randomised crossover study", url: "https://pubmed.ncbi.nlm.nih.gov/27747394/" },
  niddkUlcer: { title: "Eating, diet, and nutrition for peptic ulcers (stomach or duodenal ulcers)", url: "https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/eating-diet-nutrition" },
  mantantzisMyths: { title: "Sugar rush or sugar crash? A meta-analysis of carbohydrate effects on mood", url: "https://pubmed.ncbi.nlm.nih.gov/30951762/" },
  nccihTurmeric: { title: "Turmeric", url: "https://www.nccih.nih.gov/health/turmeric" },
  lpiIronMyths: { title: "Iron", url: "https://lpi.oregonstate.edu/mic/minerals/iron" },
  // timing.json
  ohkawara: { title: "Effects of increased meal frequency on fat oxidation and perceived hunger", url: "https://pubmed.ncbi.nlm.nih.gov/23404961/" },
  abell: { title: "Consensus recommendations for gastric emptying scintigraphy: a joint report of the American Neurogastroenterology and Motility Society and the Society of Nuclear Medicine", url: "https://pubmed.ncbi.nlm.nih.gov/18028513/" },
  morris2015: { title: "Endogenous circadian system and circadian misalignment impact glucose tolerance via separate mechanisms in humans", url: "https://pubmed.ncbi.nlm.nih.gov/25870289/" },
  shukla: { title: "Food order has a significant impact on postprandial glucose and insulin levels", url: "https://pubmed.ncbi.nlm.nih.gov/26106234/" },
  wolever: { title: "Second-meal effect: low-glycemic-index foods eaten at dinner improve subsequent breakfast glycemic response", url: "https://pubmed.ncbi.nlm.nih.gov/2844076/" },
  sievert: { title: "Effect of breakfast on weight and energy intake: systematic review and meta-analysis of randomised controlled trials", url: "https://pubmed.ncbi.nlm.nih.gov/30700403/" },
  garaulet: { title: "Interplay of dinner timing and MTNR1B type 2 diabetes risk variant on glucose tolerance and insulin secretion: a randomized crossover trial", url: "https://pubmed.ncbi.nlm.nih.gov/35015083/" },
  // minimum.json
  faoMddw: { title: "Minimum Dietary Diversity for Women (MDD-W)", url: "https://www.fao.org/nutrition/assessment/tools/minimum-dietary-diversity-women/en/" },
  mamerowMin: { title: "Dietary protein distribution positively influences 24-h muscle protein synthesis in healthy adults", url: "https://pubmed.ncbi.nlm.nih.gov/24477298/" },
  // treats.json
  mantantzisTreats: { title: "Sugar rush or sugar crash? A meta-analysis of carbohydrate effects on mood", url: "https://pubmed.ncbi.nlm.nih.gov/30951762/" },
  wagner2014: { title: "The myth of comfort food", url: "https://pubmed.ncbi.nlm.nih.gov/25133833/" },
  kuijer2014: { title: "Chocolate cake. Guilt or celebration? Associations with healthy eating attitudes, perceived behavioural control, intentions and weight-loss", url: "https://pubmed.ncbi.nlm.nih.gov/24275670/" },
  larimer: { title: "Relapse prevention: an overview of Marlatt's cognitive-behavioral model", url: "https://pubmed.ncbi.nlm.nih.gov/10890810/" },
  wildschut: { title: "Nostalgia: content, triggers, functions", url: "https://pubmed.ncbi.nlm.nih.gov/17059314/" },
  urbszat: { title: "Eat, drink, and be merry, for tomorrow we diet: effects of anticipated deprivation on food intake in restrained and unrestrained eaters", url: "https://pubmed.ncbi.nlm.nih.gov/12003461/" },
  lally: { title: "How are habits formed: Modelling habit formation in the real world", url: "https://doi.org/10.1002/ejsp.674" },
  morton2018: { title: "A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults", url: "https://pubmed.ncbi.nlm.nih.gov/28698222/" },
  // groceries.json
  crStoreBrands: { title: "How Store-Brand Groceries Can Help You Save", url: "https://www.consumerreports.org/money/store-private-label-brands/how-store-brand-groceries-can-help-you-save-a4379816935/" },
  bronnenberg: { title: "Do Pharmacists Buy Bayer? Informed Shoppers and the Brand Premium (NBER w20295; QJE 2015)", url: "https://www.nber.org/papers/w20295" },
  ersFv: { title: "Fruit and Vegetable Prices (2023 data)", url: "https://www.ers.usda.gov/data-products/fruit-and-vegetable-prices" },
  ersEconomize: { title: "How Low-Income Households Economize on Groceries", url: "https://www.ers.usda.gov/amber-waves/2006/april/how-low-income-households-economize-on-groceries" },
  chintala: { title: "Browsing the Aisles or Browsing the App? How Online Grocery Shopping is Changing What We Buy", url: "https://ideas.repec.org/a/inm/ormksc/v43y2024i3p506-522.html" },
};

// ---- chapters ----
export const CHAPTERS = [
  {
    id: "cover", n: 0,
    title: "Eat like you mean it",
    scene: "cover",
    art: ["story-cover"],
    steps: [
      { text: "Hi. I read the nutrition studies so you don't have to. You're welcome.", cue: "hello" },
      { text: "Short version: real food, a little planning, and zero guilt trips.", cue: "promise" },
      { text: "Every fact here comes with its source. Tap the little dot and nerd out.", cue: "dot" },
    ],
    nerdOut: [["start", "Start here in the full atlas"]],
    checkpoint: { type: "intro", label: "Scroll, I'll keep it short", hint: "Keep scrolling. Things will slide in. That's the fun part." },
  },

  {
    id: "hunger", n: 1,
    title: "Full is not fed",
    hand: { word: "बस", latin: "bas", gloss: "enough" },
    scene: "hunger",
    art: ["story-hunger"],
    steps: [
      { text: "Your stomach is a drama queen. It yells. Let's learn what it's actually saying.", cue: "stomach" },
      {
        text: "Real hunger builds slowly, and any food will do. Appetite wants one specific thing, right now.",
        cue: "hunger-vs-appetite",
        fact: { claim: "Physical hunger builds over hours and any food satisfies it; appetite arrives fast and wants a specific food.", src: S.adamEpel, file: "hunger.json" },
      },
      {
        text: "Hunger runs on a clock too: ghrelin nearly doubles just before your usual mealtimes.",
        cue: "ghrelin-clock",
        fact: { claim: "Ghrelin rises nearly twofold just before habitual meals and falls within an hour after eating.", src: S.cummings, file: "hunger.json" },
      },
      {
        text: "Two short nights left young men about a quarter hungrier. Sleep is a food group now. Kidding. Mostly.",
        cue: "sleep",
        fact: { claim: "After two nights of short sleep, hunger rose about a quarter, with ghrelin up and leptin down, in 12 young men.", src: S.spiegel, file: "hunger.json" },
      },
      {
        text: "And full isn't fed: 74% of non-pregnant South Asian women aged 15 to 49 are short on iron, zinc or folate.",
        cue: "hidden-hunger",
        fact: { claim: "74% of non-pregnant women aged 15 to 49 in south Asia are deficient in at least one of iron, zinc or folate.", src: S.stevens2022, file: "geo-g.json" },
      },
      { text: "So: eat when you're hungry, stop at comfortable, and feed the small stuff too. Bas.", cue: "landing" },
    ],
    nerdOut: [["appetite", "Hunger, fullness and fasting"], ["hunger", "Hidden hunger"]],
    checkpoint: {
      type: "quiz",
      items: [
        {
          q: "Plain dal-chawal sounds great right now. Who's talking?",
          options: ["Hunger", "Appetite", "Boredom"],
          answer: 0,
          why: "If a plain meal would satisfy you, that's hunger. Appetite holds out for one particular thing.",
          src: S.adamEpel, file: "hunger.json",
        },
        {
          q: "You ate gloriously at a wedding. What's the move tomorrow?",
          options: ["Skip breakfast to make up for it", "Usual meals, eaten when you're hungry", "A punishment day"],
          answer: 1,
          why: "Intake drifts back to normal by itself. Going back to usual portions beats paying anything back.",
          src: S.levitsky2005, file: "hunger.json",
        },
      ],
    },
  },

  {
    id: "gaps", n: 2,
    title: "What you're probably short on",
    hand: { word: "थोड़ा", latin: "thoda", gloss: "a little" },
    scene: "gaps",
    art: ["story-gaps"],
    steps: [
      { text: "Plot twist: you can eat three full meals and still run low on the tiny stuff.", cue: "plot-twist" },
      {
        text: "In the national survey, 30.9% of Indian kids aged 10 to 19 were low on vitamin B12.",
        cue: "b12",
        fact: { claim: "CNNS 2016–18 found vitamin B12 deficiency in 30.9% of Indian adolescents aged 10 to 19.", src: S.cnns2019geo, file: "geo-g.json" },
      },
      {
        text: "Vegetarian? Your iron need runs about 1.8 times higher, because plant iron absorbs less well.",
        cue: "iron",
        fact: { claim: "Vegetarians need about 1.8 times more iron because nonheme iron is less available.", src: S.odsFe, file: "nutrients-minerals.json" },
      },
      {
        text: "Vitamin D is the sneaky one. Few foods carry it naturally, and your skin makes it in sunlight.",
        cue: "vitamin-d",
        fact: { claim: "Few foods contain vitamin D naturally; skin makes it when UVB strikes it.", src: S.odsVitD, file: "nutrients-vitamins.json" },
      },
      { text: "Three taps and I'll show your likely three. A planner's estimate, not a diagnosis. Thoda patience.", cue: "landing" },
    ],
    nerdOut: [["india", "The India lens"], ["regions", "Fill the gap where you live"]],
    checkpoint: {
      type: "plan3",
      intro: "Tell me three things. I'll show the three nutrients a plan like yours most often runs short on, and what to eat about it.",
      prompts: { sex: "You are", pattern: "You eat", goal: "You're after" },
      result: "Your likely three. Not a blood test, just the planner doing maths on everyday meals.",
      clinicianLine: "Worried about a real deficiency? A clinician with your bloodwork beats any scroll story.",
      nutrients: {
        iron: {
          why: "Carries oxygen in your blood. Vegetarians need about 1.8 times more, since plant iron absorbs less.",
          foods: ["Whole chana", "Ragi", "Amaranth leaves"],
          src: S.odsFe, foodsSrc: S.ifctMinerals, file: "nutrients-minerals.json",
        },
        vitaminB12: {
          why: "Keeps red cells and nerves working. Natural sources are animal foods only, so vegetarians run shorter.",
          foods: ["Milk", "Curd", "Eggs"],
          none: "No everyday plant food carries reliable B12, so this one is worth a chat with your doctor.",
          src: S.odsB12, foodsSrc: S.odsB12, file: "nutrients-vitamins.json",
        },
        vitaminD: {
          why: "Tells your gut to absorb calcium. Your skin makes it in sunlight; few foods carry much.",
          foods: ["Hilsa (ilish)", "Sardine", "Eggs", "Mushrooms left in the sun"],
          src: S.odsVitD, foodsSrc: S.ifctVitamins, file: "nutrients-vitamins.json",
        },
        calcium: {
          why: "Builds bone and tells every muscle to move. Run short and your body borrows it back from bone.",
          foods: ["Ragi", "Curry leaves", "Amaranth leaves"],
          src: S.odsCa, foodsSrc: S.ifctMinerals, file: "nutrients-minerals.json",
        },
        folate: {
          why: "Builds DNA, so fast-dividing cells and a growing embryo need it most.",
          foods: ["Rajma", "Whole chana", "Palak"],
          src: S.odsFolate, foodsSrc: S.ifctVitamins, file: "nutrients-vitamins.json",
        },
        zinc: {
          why: "Shapes thousands of proteins for growth, immunity and healing. Phytate in grains and pulses blocks some.",
          foods: ["Sesame (til) seeds", "Whole chana", "Whole urad"],
          src: S.lpiZn, foodsSrc: S.ifctMinerals, file: "nutrients-minerals.json",
        },
        magnesium: {
          why: "Helps more than 300 enzymes, and your cells' energy molecule, ATP, mostly travels bound to it.",
          foods: ["Amaranth leaves", "Whole urad", "Ragi"],
          src: S.odsMg, foodsSrc: S.ifctMinerals, file: "nutrients-minerals.json",
        },
        potassium: {
          why: "Sodium's quiet counterweight. Higher intakes go with lower blood pressure and fewer strokes.",
          foods: ["Rajma", "Whole urad", "Whole chana"],
          src: S.odsK, foodsSrc: S.ifctMinerals, file: "nutrients-minerals.json",
        },
        fiber: {
          why: "Your gut bacteria's main meal. Big fibre eaters show lower death and heart disease rates in cohort studies.",
          foods: ["Whole chana", "Whole moong", "Guava"],
          src: S.lpiFiber, foodsSrc: S.ifctFibre, file: "nutrients-bioactives.json",
        },
        vitaminA: {
          why: "Lets your eyes catch light, and helps skin, gut and immune cells grow up properly.",
          foods: ["Moringa (drumstick) leaves", "Methi leaves", "Carrot"],
          src: S.lpiVitA, foodsSrc: S.ifctVitamins, file: "nutrients-vitamins.json",
        },
        vitaminC: {
          why: "Keeps collagen strong and helps you absorb plant iron. Your body can't make a drop.",
          foods: ["Amla", "Guava", "Lemon juice"],
          src: S.odsVitC, foodsSrc: S.ifctVitamins, file: "nutrients-vitamins.json",
        },
        omega3: {
          why: "ALA is the omega-3 your body truly can't make, and your liver turns only a trickle into DHA.",
          foods: ["Alsi (flaxseed)", "Walnut", "Mustard oil"],
          src: S.odsO3, foodsSrc: S.ifctFa, file: "nutrients-fats-aminos.json",
        },
      },
    },
  },

  {
    id: "pairing", n: 3,
    title: "Foods have chemistry",
    hand: { word: "जोड़ी", latin: "jodi", gloss: "a matched pair" },
    scene: "pairing",
    art: ["story-pairing"],
    steps: [
      { text: "Foods have chemistry. The dating kind. Some pairs glow up together, some ghost each other.", cue: "meet-cute" },
      {
        text: "Plant iron plus vitamin C in the same meal absorbs better. Lemon on your dal? Hell yes.",
        cue: "lemon-dal",
        fact: { claim: "Vitamin C in the same meal improves non-heme iron absorption.", src: S.odsVitC, file: "nutrients-vitamins.json" },
      },
      {
        text: "Chai with your chana cuts the plant iron you absorb. Love the chai, just move it an hour away.",
        cue: "chai-gap",
        fact: { claim: "Tea polyphenols bind non-haem iron; ICMR-NIN advises a one-hour gap before and after meals.", src: S.icmrDgiTable, file: "table.json" },
      },
      {
        text: "Carotenoids need a little fat. That tadka is doing more than flavour.",
        cue: "tadka",
        fact: { claim: "Carotenoids from a salad were barely absorbed with fat-free dressing and absorbed better with oil.", src: S.brown2004, file: "triage.json" },
      },
      { text: "Your turn. Match or clash? Swipe them into place below. Jodi or no jodi.", cue: "landing" },
    ],
    nerdOut: [["table", "Chai with dinner? Tea, coffee and iron"], ["chemistry", "The chemistry"]],
    checkpoint: {
      type: "pairs",
      intro: "Match or clash? Drag each pair where it belongs.",
      success: "Matchmaker energy. You just made three meals absorb better.",
      pairs: [
        {
          a: "Palak dal", b: "A squeeze of lemon", verdict: "match",
          why: "Vitamin C in the same meal helps you absorb the plant iron in dal and greens.",
          src: S.odsVitC, file: "nutrients-vitamins.json",
        },
        {
          a: "Chana masala", b: "Chai with the meal", verdict: "clash",
          why: "Tea binds plant iron. Have your chai an hour before or after instead.",
          src: S.icmrDgiTable, file: "table.json",
        },
        {
          a: "Carrot or methi sabzi", b: "A little oil in the tadka", verdict: "match",
          why: "Carotenoids from a salad barely absorbed with zero oil, and absorption rose as oil was added.",
          src: S.brown2004, file: "triage.json",
        },
        {
          a: "Dal", b: "Rice or roti", verdict: "match",
          why: "Cereals with pulses cover all the essential amino acids, says ICMR-NIN.",
          src: S.icmrDgiMyths, file: "myths.json",
        },
        {
          a: "Grain-and-pulse-only meals", b: "Zinc", verdict: "clash",
          why: "Phytate in grains and pulses blocks zinc, so vegetarian needs may be up to 50% higher. Keep the dal, add variety.",
          src: S.lpiZn, file: "nutrients-minerals.json",
        },
      ],
    },
  },

  {
    id: "meals", n: 4,
    title: "Three meals, everything covered",
    hand: { word: "रोज़", latin: "roz", gloss: "every day" },
    scene: "meals",
    art: ["story-meals"],
    steps: [
      { text: "Confession: I'd happily eat the same three meals forever. Turns out that can actually work.", cue: "confession" },
      {
        text: "The same three meals daily can be healthy, if they're built to cover what you need.",
        cue: "same-three",
        fact: { claim: "Three meals designed to cover needs can hit nutrient targets deliberately; variety is mostly a proxy for adequacy.", src: S.faoMddw, file: "minimum.json" },
      },
      {
        text: "Build each one around a protein, a whole grain, a vegetable, and a fruit or seed.",
        cue: "plate-shape",
        fact: { claim: "Spreading food groups across the three meals is what makes a short menu cover many nutrients.", src: S.faoMddw, file: "minimum.json" },
      },
      {
        text: "Give breakfast real protein. In a small trial, about 30 g at each meal built more muscle protein than a dinner-heavy day.",
        cue: "protein-breakfast",
        fact: { claim: "Adults eating about 30 g protein at each of three meals made 25% more muscle protein over 24 hours than with a dinner-heavy split.", src: S.mamerowMin, file: "minimum.json" },
      },
      {
        text: "Each week, swap one vegetable, one pulse and one fruit. Palak to methi, rajma to chole.",
        cue: "rotate",
        fact: { claim: "Changing one vegetable, one pulse and one fruit each week widens variety without new recipes.", src: S.faoMddw, file: "minimum.json" },
      },
      { text: "Your three are below. A default, not a rule. Roz, or whenever you like.", cue: "landing" },
    ],
    nerdOut: [["minimum", "The bare-minimum three"], ["plan", "Build your plan"]],
    checkpoint: {
      type: "meals-export",
      intro: "Here are three meals that cover the day. Take them wherever you plan your week.",
      sub: "Pick your eater. The meals come straight from the atlas planner, every number computed, none typed by hand.",
      formats: {
        notion: "Copy for Notion",
        markdown: "Download .md",
        csv: "Download CSV",
        ics: "Add prep days to my calendar",
        print: "Print it for the fridge",
      },
      success: "Saved. Future you, standing at the fridge, says thanks.",
    },
  },

  {
    id: "timing", n: 5,
    title: "Your body owns a clock",
    hand: { word: "समय", latin: "samay", gloss: "time" },
    scene: "timing",
    art: ["story-timing"],
    steps: [
      { text: "Your body runs on a clock. Not your phone. An internal one, and it's a little bossy.", cue: "clock" },
      {
        text: "More meals don't speed up your metabolism. Same food as three meals or six, same energy burned. Six just left people hungrier.",
        cue: "frequency",
        fact: { claim: "With matched food, three and six meals burn the same energy and fat; six meals left people hungrier.", src: S.ohkawara, file: "timing.json" },
      },
      {
        text: "Four to six hours between meals suits most people. A normal stomach clears most of a light meal in four.",
        cue: "gap",
        fact: { claim: "A normal stomach has passed on over 90% of a light test meal within four hours.", src: S.abell, file: "timing.json" },
      },
      {
        text: "Your glucose handling is weaker at night, partly because of the body clock itself.",
        cue: "evening",
        fact: { claim: "Evening glucose tolerance is worse, partly because of the circadian system itself.", src: S.morris2015, file: "timing.json" },
      },
      {
        text: "A dal dinner even smooths tomorrow's breakfast glucose. Dinner, working the night shift.",
        cue: "second-meal",
        fact: { claim: "A low-glycaemic-index dinner, such as whole pulses, produced a gentler glucose rise after the next breakfast.", src: S.wolever, file: "timing.json" },
      },
      {
        text: "Timing matters, but less than what you eat. Change one habit at a time and keep it two weeks.",
        cue: "landing",
        fact: { claim: "Change one timing habit at a time and keep it for two weeks before judging.", src: S.garaulet, file: "timing.json" },
      },
    ],
    nerdOut: [["timing", "When to eat"]],
    checkpoint: {
      type: "quiz",
      items: [
        {
          q: "Six small meals burn more energy than three.",
          options: ["True", "False"],
          answer: 1,
          why: "Matched for food, three and six meals burned the same. Six left people hungrier.",
          src: S.ohkawara, file: "timing.json",
        },
        {
          q: "Eating your sabzi and dal before the rice can soften the glucose spike.",
          options: ["True", "False"],
          answer: 0,
          why: "In a small trial in type 2 diabetes, vegetables and protein first, starchy part second, made for a gentler rise.",
          src: S.shukla, file: "timing.json",
        },
        {
          q: "Breakfast is compulsory.",
          options: ["True", "False"],
          answer: 1,
          why: "Not hungry in the morning? The trials say breakfast is optional.",
          src: S.sievert, file: "timing.json",
        },
      ],
    },
  },

  {
    id: "myths", n: 6,
    title: "Myths, roasted",
    hand: { word: "बकवास", latin: "bakwaas", gloss: "nonsense" },
    scene: "myths",
    art: ["story-myths"],
    steps: [
      { text: "Myths, roasted. Gently, because most of them came from someone who loved you.", cue: "roast" },
      { text: "Swipe right for true, left for false, up for 'kind of'. Yes, nutrition has a 'kind of'.", cue: "how-to" },
      { text: "My rule: one study is gossip. A pile of good studies is news.", cue: "rule" },
    ],
    nerdOut: [["myths", "Mythbusters"]],
    checkpoint: {
      type: "swipe",
      intro: "Six myths. Your thumbs decide.",
      success: "Six for six or not, you now know more than the family group chat.",
      items: [
        {
          claim: "Walk a hundred steps after dinner.",
          verdict: true, dataVerdict: "mostly-true",
          truth: "In type 2 diabetes, a 10-minute walk after each meal lowered after-meal blood sugar more than one daily walk.",
          src: S.reynolds2016, file: "myths.json",
        },
        {
          claim: "Vegetarians can't get enough protein.",
          verdict: false, dataVerdict: "busted",
          truth: "Well-planned vegetarian diets are adequate at every life stage. Dal-rice and rajma-roti complement each other.",
          src: S.melina2016, file: "myths.json",
        },
        {
          claim: "Spinach is an iron superhero.",
          verdict: "kind of", dataVerdict: "partly-true",
          truth: "It does carry iron, but plant iron absorbs less well. Eat it with lemon, amla or tomato.",
          src: S.lpiIronMyths, file: "myths.json",
        },
        {
          claim: "Spicy food gives you ulcers.",
          verdict: false, dataVerdict: "busted",
          truth: "Most ulcers come from H. pylori infection or regular painkillers. Spice can still worsen heartburn for some people.",
          src: S.niddkUlcer, file: "myths.json",
        },
        {
          claim: "Sugar gives you an energy lift.",
          verdict: false, dataVerdict: "busted",
          truth: "Across 31 studies, carbs didn't lift mood, and people felt more tired within the first hour.",
          src: S.mantantzisMyths, file: "myths.json",
        },
        {
          claim: "Haldi doodh cures a cold.",
          verdict: "kind of", dataVerdict: "unsettled",
          truth: "Unproven. No trial has tested it, and curcumin absorbs poorly, so a cure is unlikely. The warm comfort is real.",
          src: S.nccihTurmeric, file: "myths.json",
        },
      ],
    },
  },

  {
    id: "treats", n: 7,
    title: "Dessert isn't a moral event",
    hand: { word: "मीठा", latin: "meetha", gloss: "something sweet" },
    scene: "treats",
    art: ["story-treats"],
    steps: [
      { text: "Dessert is not a moral event. It's dessert. Let's talk about it like grown-ups.", cue: "not-moral" },
      {
        text: "Sugar doesn't lift your mood. Across 31 trials, people felt more tired within an hour.",
        cue: "sugar-mood",
        fact: { claim: "Across 31 trials sugar did not lift mood at any point, and people felt more tired within an hour.", src: S.mantantzisTreats, file: "treats.json" },
      },
      {
        text: "Comfort food helped people feel better, but no better than another food. Or nothing at all.",
        cue: "comfort",
        fact: { claim: "People felt better after comfort food, but no better than after another food or nothing.", src: S.wagner2014, file: "treats.json" },
      },
      {
        text: "In one study, guilt, not cake, went with worse outcomes. Read that twice.",
        cue: "guilt",
        fact: { claim: "Associating chocolate cake with guilt, rather than celebration, went with worse outcomes.", src: S.kuijer2014, file: "treats.json" },
      },
      {
        text: "Had a pastry you didn't plan? A lapse is not a relapse. Make the next meal a normal one.",
        cue: "lapse",
        fact: { claim: "All-or-nothing thinking turns a lapse into a relapse; the next meal is a fresh, ordinary choice.", src: S.larimer, file: "treats.json" },
      },
      { text: "Pick a thought you've had. I'll hand you a better one. Meetha stays on the menu.", cue: "landing" },
    ],
    nerdOut: [["treats", "Treats and thinking traps"]],
    checkpoint: {
      type: "reframe",
      intro: "Which of these has lived in your head? Tap one.",
      saveLabel: "Save this reframe",
      success: "Saved to your basket. Read it next time the thought shows up.",
      items: [
        {
          thought: "I haven't had this in so long.",
          reframe: "It's been a while, and that's fine. Have it on purpose, sitting down, and let the memory be part of it.",
          tryThis: "Buy one, sit, and eat it slowly with no phone. Tomorrow, rate how glad you are, 1 to 10.",
          src: S.wildschut, file: "treats.json",
        },
        {
          thought: "I've already blown it today.",
          reframe: "A pastry is one meal, not a verdict. The next meal is a fresh choice. A lapse is not a relapse.",
          tryThis: "Next time a plan slips, make the very next meal a normal one: not a punishment, not a free-for-all.",
          src: S.larimer, file: "treats.json",
        },
        {
          thought: "I'll start Monday.",
          reframe: "There's no Monday to start. There's the next meal. Pick one small change you can begin today and keep.",
          tryThis: "Add fruit after lunch, starting tomorrow. Keep it two weeks. Rate your energy daily, not your weight.",
          src: S.urbszat, file: "treats.json",
        },
        {
          thought: "I need something sweet after dinner.",
          reframe: "That craving is a habit doing what it was trained to do. Give it a sweet close you're glad of: fruit, a date, cardamom tea.",
          tryThis: "Put fruit on the table before dinner starts. On nights you forget, wait ten minutes, then decide.",
          src: S.lally, file: "treats.json",
        },
      ],
    },
  },

  {
    id: "shop", n: 8,
    title: "Shop like a main character",
    hand: { word: "थैला", latin: "thaila", gloss: "shopping bag" },
    scene: "shop",
    art: ["story-shop"],
    steps: [
      { text: "Main character energy: a list, a plan, and no side quests down the snack aisle.", cue: "entrance" },
      {
        text: "Store brands usually cost 25 to 30% less. For simple staples, the brand premium seems to buy very little.",
        cue: "store-brand",
        fact: { claim: "Store brands usually cost 25-30% less; for simple staples the brand premium buys little.", src: S.crStoreBrands, file: "groceries.json" },
      },
      {
        text: "Ordering online? In one big study, delivery baskets held 13% fewer fresh vegetables. Add yours on purpose.",
        cue: "online",
        fact: { claim: "Online grocery baskets carried 13% fewer fresh vegetables.", src: S.chintala, file: "groceries.json" },
      },
      {
        text: "Buy bulk only in forms that keep: frozen, dried, canned. Waste eats the discount.",
        cue: "bulk",
        fact: { claim: "Waste erases the unit-price advantage of large packs; buy bulk in forms that keep.", src: S.ersEconomize, file: "groceries.json" },
      },
      { text: "Your list is below. Thaila ready? Send it to your notes, a cart, or the fridge door.", cue: "landing" },
    ],
    nerdOut: [["groceries", "Where to buy, and who you feed"], ["cost", "Cost, and eating away from home"]],
    checkpoint: {
      type: "shop-export",
      intro: "Your list, built from your plan's next cook (or a week of the three meals). Three rules ride along.",
      rules: [
        {
          rule: "Buy store brand for single-ingredient staples: rice, oats, beans, flour, oil.",
          why: "Chefs, the most informed shoppers, buy more store brand for staples than other people do.",
          src: S.bronnenberg, file: "groceries.json",
        },
        {
          rule: "Compare the unit price, not the pack price, for dal, rice and spices.",
          why: "Pack sizes differ so much that sticker prices mislead.",
          src: S.ersFv, file: "groceries.json",
        },
        {
          rule: "Buy bulk only if it keeps: frozen, dried, canned or freezable.",
          why: "Waste erases the unit-price advantage of large packs.",
          src: S.ersEconomize, file: "groceries.json",
        },
      ],
      success: "List sent. Go get your groceries, main character.",
    },
  },

  {
    id: "coach", n: 9,
    title: "Hire a coach for $0",
    hand: { word: "शाबाश", latin: "shabaash", gloss: "well done" },
    scene: "coach",
    art: ["story-coach"],
    steps: [
      { text: "Hire a coach for $0. Fine, an AI coach. Still more organised than your group chat.", cue: "hire" },
      {
        text: "Muscle is built by lifting plus about 1.6 g protein per kg a day. One dessert doesn't undo a session.",
        cue: "strength",
        fact: { claim: "Muscle is built by lifting and about 1.6 g protein per kg a day; a dessert does not undo a session.", src: S.morton2018, file: "treats.json" },
      },
      {
        text: "Walking counts. A 10-minute walk after meals beat one daily walk for after-meal blood sugar in type 2 diabetes.",
        cue: "walk",
        fact: { claim: "In type 2 diabetes, a 10-minute walk after each meal lowered after-meal blood sugar more than one daily walk.", src: S.reynolds2016, file: "myths.json" },
      },
      { text: "A good coach asks before telling, checks in weekly, and sends you to a clinician when it should.", cue: "good-coach" },
      { text: "Copy the prompt below into whichever chatbot you like. It asks you questions first. Shabaash.", cue: "landing" },
    ],
    nerdOut: [["plan", "Build your plan"], ["minimum", "The bare-minimum three"]],
    checkpoint: {
      type: "coach",
      intro: "Your coach prompt, with your plan baked in. One tap to open it in the chatbot of your choice.",
      promptIntro: [
        "You are my personal food and movement coach. Be warm, direct and a little funny, like an older sister who reads the research.",
        "Before you give me any advice, ask me 5 to 8 questions about my routine, my kitchen, what I like to eat, how I like to move, and what I want. Wait for my answers.",
        "Rules for everything you suggest:",
        "- Whole foods only. Do not recommend supplements, powders or pills.",
        "- No calorie targets, no tracking calories, no weighing myself, no food logs with numbers.",
        "- Movement basics only, matched to what I say I enjoy: some strength training and regular walking, including a short walk after meals.",
        "- Build on the foods I already cook. If I eat South Asian food, use dal, roti, rice, curd, chana, sabzi, eggs or fish as I eat them.",
        "- If I mention pain, an injury, pregnancy, a medical condition or medication, stop and tell me to check with a clinician before changing anything.",
        "- If I slip, remind me that a lapse is not a relapse, and make the next meal an ordinary one.",
        "- Never describe food as good or bad, and never comment on my body.",
        "- Check in with me once a week: ask what worked, what was hard, and suggest one small change for the next week.",
        "Here is my plan from Relish so far:",
      ].join("\n"),
      targets: { chatgpt: "Open in ChatGPT", claude: "Open in Claude", gemini: "Open in Gemini", copy: "Just copy it" },
      privacyLine: "Your age, weight and height never go in a link. Add them yourself after you paste, if you want to.",
      success: "Copied. Paste it in, answer its questions, and you've got a coach.",
    },
  },

  {
    id: "finale", n: 10,
    title: "Your garden, grown",
    hand: { word: "चलो", latin: "chalo", gloss: "let's go" },
    scene: "finale",
    art: ["story-finale"],
    steps: [
      { text: "Look at you. A whole garden, grown in one scroll.", cue: "garden" },
      { text: "Everything you saved is in the basket. Take it, use it, share it with your people.", cue: "basket" },
      { text: "That's the short version. Want the long one? Chalo.", cue: "landing" },
    ],
    nerdOut: [["start", "The full atlas"], ["method", "Method and sources"]],
    checkpoint: {
      type: "finale",
      basketTitle: "Your basket",
      basketIntro: "Everything you made along the way, ready to take with you.",
      basketEmpty: "Your basket's empty. Scroll back up and grab a plan, a list or a coach. I'll wait.",
      atlasLine: "Want the deep end? The full atlas has every nutrient, every food and every source.",
      atlasCta: "Open the full atlas",
      chatLine: "Got a question I didn't answer? Ask Relish. It cites its sources and never judges your midnight snack.",
      chatCta: "Ask Relish",
      signoff: "Now go eat like you mean it.",
    },
  },
];

// ---- microcopy ----
export const UI = {
  buttons: {
    start: "Start scrolling",
    next: "Next",
    check: "Check my answer",
    tryAgain: "Try again",
    reveal: "Show me",
    copy: "Copy",
    copied: "Copied",
    download: "Download",
    share: "Share",
    save: "Save to basket",
    saved: "Saved",
    openBasket: "Open my basket",
    close: "Close",
    nerdOut: "Nerd out",
    source: "Source",
    skip: "Skip this one",
    backToTop: "Back to the top",
  },
  checkpoint: {
    quizIntro: "Quick check. No grades, just vibes and facts.",
    quizRight: "Correct. Unbothered and informed.",
    quizWrong: "Close. Here's the real story.",
    quizDone: "Done. A sprout just went into your garden.",
    planIntro: "Three taps. That's it.",
    planDone: "A flower for your garden. Your plan is in the basket.",
    pairsIntro: "Match or clash?",
    pairsDone: "Every pair placed. You're officially the family matchmaker.",
    swipeIntro: "Swipe to judge.",
    swipeDone: "Myths handled. Your garden says thanks.",
    reframeIntro: "Pick the thought that sounds like you.",
    reframeDone: "Reframe saved. That's a fruit for the garden.",
    exportDone: "Exported. That one grew fruit.",
  },
  garden: {
    tooltip: "Your garden. Every checkpoint plants something. Tap to open your basket.",
    sprout: "Sprout: you passed a quick check.",
    flower: "Flower: you made a plan.",
    fruit: "Fruit: you took something real with you.",
    emptyTooltip: "Nothing planted yet. Finish a checkpoint and watch.",
  },
  basket: {
    title: "Your basket",
    empty: "Your basket's empty. Scroll back up and grab a plan, a list or a coach. I'll wait.",
    clear: "Empty the basket",
    clearConfirm: "Empty everything? Your garden stays.",
  },
  export: {
    notion: "Copied. Paste it into a Notion page and it turns into a checklist.",
    markdown: "Downloaded. Open it in any notes app; the headings and boxes come along.",
    csv: "Downloaded. Open it in Sheets or Excel.",
    ics: "Downloaded. Open the file and your prep days land in your calendar.",
    print: "Your printer's turn. Fridge door, here it comes.",
    notes: "Copied. Paste it into your notes app as a checklist.",
    reminders: "Copied. Paste it into Reminders and each line becomes a to-do.",
    keep: "Copied. Paste it into a Google Keep list.",
    alexa: "Copied. Open the Alexa app's shopping list and paste, or read it out item by item.",
    amazon: "Copied. Open Amazon Fresh and search each line, or paste them into your list.",
    instacart: "Opening Instacart with your list. Check the store and quantities before checkout.",
    txt: "Downloaded as plain text. Works everywhere.",
    share: "Choose where to send it.",
    fallback: "Copied. Open the app and paste it in.",
    coach: "Copied. Paste it into the chat and send.",
  },
  reducedMotion: "Motion is off because your device asked for less. Everything still works; it just sits still.",
  sourceNote: "Every fact links to the study or fact sheet it came from.",
  footer: {
    disclaimer: "This explains; it doesn't prescribe. If you are pregnant, managing a condition, or taking medication, talk to a clinician who can see your bloodwork before changing what you take.",
    credits: "Words by Relish. Every fact paraphrases the Relish Nutrient Atlas and links to its source. Illustrations made with Google Gemini and Flow from our own briefs; they decorate and claim nothing.",
    atlas: "The full atlas",
  },
};
