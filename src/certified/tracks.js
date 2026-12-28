// The four tracks on /certified. Same rule as routes.js: `q` = [source key, exact words on that page], checked by
// scripts/certified/check-tracks.mjs. People appear only with what their own page says about their work; no photos.
// Crash-course cards reuse the claims already checked for the plate (src/plate/build/groups.json), by id.

export const TRACKS = [
  {
    id: "dietitian", name: "Dietitian", line: "Treat illness with food, in hospitals, clinics or your own practice.",
    degree: "Needs a degree. In the US, a graduate degree.",
    scene: "ward", routes: ["us-dietitian", "us-trained-abroad", "uk-dietitian", "uk-trained-abroad", "in-dietitian", "au-dietitian", "ie-dietitian"],
    fun: "You like working out what is wrong for one particular person, and you can stay with hard science for years.",
    hard: "Long training, supervised placements, and an exam that does not let you go back.",
    people: ["sharp", "nestle"],
    facts: [
      { t: "US exam: 125 to 145 multiple-choice questions in 3 hours.", q: [["cdr-examfaq", "minimum of one hundred and twenty-five (125) questions"], ["cdr-examfaq", "questions possible is one hundred and forty-five (145)"], ["cdr-examfaq", "Candidates will have three (3) hours to complete the examination"]] },
      { t: "US minimum degree for the exam is now a graduate degree.", q: [["cdr-grad", "the minimum degree requirement for eligibility to take the registration examination for dietitians changed from a bachelor's degree to a graduate degree"]] },
    ],
    exam: "Multiple choice. It adapts as you answer, and you cannot skip or change an answer.",
    exam_q: [["cdr-examfaq", "the candidate cannot review or change previous examination responses"]],
    videos: ["51sk_U41xbI", "OODlyoIgAvk"], lessons: ["k-calcium", "k-vitc", "k-carotene"],
  },
  {
    id: "nutritionist", name: "Nutritionist and specialist", line: "Nutrition science for public health, research, teaching or one-to-one work.",
    degree: "Needs a degree: a bachelor's for some UK routes, a graduate degree for the US specialist.",
    scene: "lab", routes: ["uk-nutritionist", "us-nutrition-specialist"],
    fun: "You want to know how we know what we know: trials, cohorts, and where they disagree.",
    hard: "Titles differ by country, and some carry no legal protection. Check what yours allows before you pay.",
    people: ["gardner", "ogden"],
    facts: [],
    exam: "The US specialist body publishes a handbook with its exam rules. We found no sample question on the pages we read.",
    exam_q: [],
    videos: ["s06XzaKqELk", "6EDBlowVST0"], lessons: ["o-prediab", "k-phytate", "o-t2d"],
  },
  {
    id: "foodservice", name: "Food service and technician", line: "Run safe, nourishing meals in hospitals, care homes and schools.",
    degree: "No master's. Several ways in, some without any degree.",
    scene: "kitchen", routes: ["us-dietary-manager", "us-dietetic-technician"],
    fun: "You like kitchens, teams and getting a real plate to a real person on time.",
    hard: "It is management as much as nutrition: staff, budgets, food safety and regulations.",
    people: ["cdm"],
    facts: [
      { t: "Dietary manager exam: 160 multiple-choice items, three hours.", q: [["cdm-faq", "There are 160 multiple-choice question/answer items on three-hour (180-minute) the computer-based exam."]] },
      { t: "About 75% of dietary manager candidates pass on the first attempt.", q: [["cdm-faq", "On average, about 75% of candidates pass the exam on their first attempt."]] },
      { t: "Dietetic technician: an associate degree with a technician programme, or a bachelor's with a dietetics coursework programme.", q: [["cdr-ndtrelig", "Option 1 - Associate Degree"], ["cdr-ndtrelig", "Option 2 - Bachelor's Degree & DPD"]] },
    ],
    exam: "The dietary manager exam describes work situations and asks what you would decide.",
    exam_q: [["cdm-faq", "They are based on professional situations in which a dietary manager would need to make a decision or solve a problem."]],
    videos: ["s06XzaKqELk"], lessons: ["k-juice", "k-broccoli", "k-vitc"],
  },
  {
    id: "coach", name: "Nutrition coach", line: "Help people change everyday eating habits, within clear limits.",
    degree: "No degree needed for the two courses listed here.",
    scene: "park", routes: ["us-coaching-certificate"],
    fun: "You like conversations, habits and small wins more than lab values.",
    hard: "A certificate is not a licence. It does not let you treat medical conditions.",
    people: ["aragon", "diwekar"],
    facts: [
      { t: "NASM says most learners finish in 4 to 6 weeks.", q: [["nasm", "Most learners complete the program in 4–6 weeks"]] },
      { t: "Precision Nutrition: at its suggested pace of a chapter a week, a little over four and a half months.", q: [["pn", "you’d earn your PN Nutrition Certification in a little over four and a half months"]] },
    ],
    exam: "NASM's is online and open-book: 100 multiple-choice questions, 90 minutes, 70% to pass.",
    exam_q: [["nasm", "The CNC exam is online and open-book. It has 100 multiple-choice questions, a 90-minute limit, and a 70% passing score"]],
    videos: ["6EDBlowVST0"], lessons: ["k-vitc", "o-healthy", "k-almond"],
  },
];
export const trackById = (id) => TRACKS.find((t) => t.id === id);

// Public professionals, in their professional capacity, from their own pages.
export const PEOPLE = {
  nestle: { name: "Marion Nestle", as: "Researcher and book author", page: "p-nestle",
    say: ["Holds a PhD in molecular biology and a master's in public health nutrition.", "Studies how the food industry shapes what people eat.", "Has written prize-winning books, including Food Politics and Soda Politics."],
    q: [["p-nestle", "She earned a Ph.D. in molecular biology and an M.P.H. in public health nutrition from the University of California, Berkeley"], ["p-nestle", "with an emphasis on the role of food industry influence"], ["p-nestle", "She is the author of six prize-winning books"]] },
  sharp: { name: "Abbey Sharp", as: "Registered dietitian and media creator", page: "p-sharp",
    say: ["A registered dietitian who works through a blog, video, a podcast and books.", "Also co-founded a supplement brand. Relish does not recommend supplements, so weigh that yourself."],
    q: [["p-sharp", "Abbey Sharp is a registered dietitian (RD), entrepreneur, author, and media personality"], ["p-sharp", "supplement brand"]] },
  gardner: { name: "Christopher Gardner", as: "PhD researcher, Stanford", page: "p-gardner",
    say: ["Has a PhD in nutrition science.", "Runs randomized controlled trials of foods and eating patterns."],
    q: [["p-gardner", "PhD, Univ Cal Berkeley, Nutrition Science (1993)"], ["p-gardner", "using randomized controlled trials"]],
    paper: "diet-timing" },
  ogden: { name: "Jane Ogden", as: "Health psychologist who studies eating", page: "p-ogden",
    say: ["A professor of health psychology who has studied eating behaviour and weight for over 30 years.", "Teaches psychology to nutrition and dietetics students."],
    q: [["p-ogden", "Professor of Health Psychology"], ["p-ogden", "eating behaviour and weight management for over 30 years"], ["p-ogden", "nutrition, dietetics"]] },
  cdm: { name: "Certified dietary managers", as: "In their own words, published by their certifying board", page: "cdm-stories",
    say: [], quotes: true,
    q: [["cdm-stories", "My favorite part about being a CDM, CFPP is the tool box of skills and knowledge I have at my fingertips so that I may help my team give our patients the best care."], ["cdm-stories", "I’m able to help patients return home to their families by using my knowledge and skills to meet their nutritional needs."], ["cdm-stories", "As a CDM, CFPP, it is my job to ensure that each resident has a unique and fun experience three times out of the day."]] },
  aragon: { name: "Alan Aragon", as: "Nutrition educator in fitness", page: "p-aragon",
    say: ["Describes himself as a nutrition researcher and educator with over 30 years in the field.", "The page we read lists publications and clients, and no degree."],
    q: [["p-aragon", "Alan Aragon is a nutrition researcher and educator with over 30 years of success in the field."]], paper: "anabolic-window" },
  diwekar: { name: "Rujuta Diwekar", as: "Nutritionist and author, India", page: "p-diwekar",
    say: ["Studied sports science and nutrition as a postgraduate in Mumbai.", "Writes books around eating local, seasonal and traditional food."],
    q: [["p-diwekar", "Sports science and Nutrition"], ["p-diwekar", "eat local, seasonal, and traditional"]] },
};

// Videos: YouTube's own player, loaded only when you press play. Titles checked on 2026-12-14; we have not watched them.
export const VIDEOS = {
  "51sk_U41xbI": ["What a Registered Dietitian Can Do for You", "Eat Right"],
  "OODlyoIgAvk": ["The Diverse Expertise of Dietitians", "EatRightProTV"],
  "s06XzaKqELk": ["The Digestive System: CrashCourse Biology #28", "CrashCourse"],
  "6EDBlowVST0": ["Enzyme Examples, Cofactors/Coenzymes, Inhibitors, and Feedback Inhibition", "Amoeba Sisters"],
};

// Our own practice questions. None comes from a real exam. [question, choices, index of the answer, why, claim id or null]
export const QUIZ = { // [question, choices, right, why, claim, hint: a nudge that adds no new fact]
  dietitian: [
    ["A vegetarian eats dal and spinach daily and wants more iron from them. Which addition at the same meal is best supported?", ["A cup of tea", "A food rich in vitamin C", "An extra glass of milk"], 1, "Vitamin C helps the gut take up the iron in plant foods.", "k-vitc", "Think about what else in the meal changes how much iron the gut takes up."],
    ["Someone asks which greens to count on for calcium. What matters besides how much calcium is on the label?", ["How much of it the gut can absorb", "The colour of the leaf", "Whether it is eaten in the morning"], 0, "Some plant compounds hold calcium, so two foods with the same amount can give you different amounts.", "k-calcium", "The label counts what is in the food, not what reaches you."],
  ],
  nutritionist: [
    ["A study finds that people who eat vegetables first have lower blood sugar. They chose their own order. What can you say?", ["Vegetables first lowers blood sugar", "The two go together; the study cannot show which causes which", "The result is wrong"], 1, "When people choose, other habits travel with the choice. Assigning the order by chance is what separates cause from company.", null, "Who decided the order: the people, or the researchers?"],
    ["A trial served one test meal to a small group in two orders. What is the fairest summary?", ["It proves a lifelong benefit", "It shows a short-term effect in the people and meal tested", "It shows nothing"], 1, "One meal measures one afternoon. It does not measure years.", "o-prediab", "Look at how many meals and how many people were measured."],
  ],
  foodservice: [
    ["A resident on your ward says the vegetables are grey and soft and leaves them. You want to keep more of their nutrients and their appeal. What do you try first?", ["Boil them longer", "Change the cooking method and time, then ask the resident", "Remove vegetables from the plate"], 1, "Cooking method changes what survives, and food that is not eaten feeds nobody.", "k-broccoli", "Two things matter: what survives cooking, and whether it gets eaten."],
    ["The menu swaps whole fruit for juice to save preparation time. What is lost?", ["Nothing", "Much of the fibre", "All of the sugar"], 1, "Juicing leaves most of the fibre behind.", "k-juice", "Ask what is left behind in the pulp."],
  ],
  coach: [
    ["A client says they have diabetes and asks you for an eating plan to treat it. What do you do?", ["Write the plan", "Say it is outside a coach's scope and point them to a registered dietitian or their doctor", "Suggest a supplement"], 1, "A coaching certificate does not let you treat medical conditions.", null, "Think about what a coach is, and is not, trained to do."],
    ["A client wants to eat more iron from plants. Which small habit is best supported?", ["Add something rich in vitamin C to the meal", "Drink tea with the meal", "Skip the meal and take a pill"], 0, "Vitamin C helps the gut take up plant iron.", "k-vitc", "It is something added to the same meal."],
  ],
};

// Why the page is built this way. Each line rests on a paper read in full.
export const METHOD = [
  { t: "Quiz yourself early. Pulling an answer from memory is a study method, not only a test.", from: "Review of distributed and retrieval practice in health professions education, 2024", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11078833/",
    q: [["PMC11078833", "Distributed practice and retrieval practice are effective at improving academic grades in health professions education."]] },
  { t: "Plan around the obstacle. Picture the goal, name what will get in the way, decide what you will do then. The effect is real but modest.", from: "Meta-analysis of mental contrasting with implementation intentions, 2021", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892/",
    q: [["PMC8149892", "Results showed that MCII to be effective for goal attainment with a small to medium effect size"], ["PMC8149892", "because of some publication bias, the actual effect sizes may be smaller"]] },
  { t: "People first. A role model helps most when their success looks reachable, so each person here comes with how they got there.", from: "Review of role models in science and engineering education, 2021 (not tested on nutrition)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8636406/",
    q: [["PMC8636406", "self-efficacy should benefit to the extent that they perceive the role model"]] },
];

// One paper each where we could read the whole thing. Counts: PubMed Central articles citing it (NCBI, 2026-12-17).
export const PAPERS = {
  "diet-timing": { t: "DIETFITS: healthy low-fat against healthy low-carbohydrate diet, 2018", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5839290/", cited: 340,
    found: "Over 12 months the two diets did not differ significantly, and the gene and insulin patterns it tested did not predict who did better on which.",
    well: "609 adults, placed in a group by chance, followed for a full year, and it reported that its own prediction did not hold.",
    q: [["PMC5839290", "609 adults"], ["PMC5839290", "there was no significant difference in weight change between a healthy low-fat diet vs a healthy low-carbohydrate diet"]] },
  "anabolic-window": { t: "Nutrient timing revisited: is there a post-exercise anabolic window?, 2013", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3577439/", cited: 55,
    found: "The evidence for a short window after training in which you must eat is far from definitive.",
    well: "It put a popular claim next to the studies behind it and said plainly where they ran out. It is a narrative review, with Brad Schoenfeld.",
    q: [["PMC3577439", "is far from definitive"]] },
};
