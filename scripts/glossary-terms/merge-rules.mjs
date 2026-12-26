// Hand-read merge decisions for build-store.mjs (read from conflicts.json, 24 Dec 2026).
// SAME: source id -> the id that already means it. DIFFERENT: "<normalised file>:<id>" -> new id (same id, other meaning).
// FORM_OWNER: lowercased spelling -> the id it opens when two cards claim it. AMBIGUOUS: bare spellings that open nothing.
// TERM: display names the source wrote in the wrong case.
export const SAME = {
  "microbiota": "microbiome",
  "non-alcoholic-fatty-liver-disease": "fatty-liver",
  "randomised-controlled-trial": "rct",
  "ci": "confidence-interval",
  "s-adenosylmethionine": "sam",
  "oh-hydroxyl": "hydroxyl-group",
  "mitochondria": "mitochondrion",
  "s-villi": "villus",
  "s-erythrocytes": "red-blood-cell",
  "skeletal-muscle-fibre": "muscle-fibre",
  "ketone-bodies": "ketones",
  "s-krebs-cycle": "citric-acid-cycle",
  "s-deiodinase": "dio",
  "ptgs": "cox",
  "t4": "thyroxine",
  "ara-fat": "arachidonic-acid",
  "heart-palpitations": "palpitations",
  "winter-depression": "seasonal-affective-disorder",
  "high-potassium": "hyperkalaemia",
  "hot-flush": "hot-flashes",
  "s-hypokalemia": "hypokalaemia",
  "s-hypomagnesemia": "magnesium-deficiency",
  "major-depressive-disorder": "depressive-disorder",
  "premature-baby": "premature-birth",
  "s-haemolysis": "hemolysis",
  "s-goitre": "goiter",
  "nephrolithiasis": "kidney-stones",
  "s-haemochromatosis": "hemochromatosis",
  "ulcer": "stomach-ulcer",
  "vein-feeding": "parenteral-nutrition",
  "s-peroxidation": "lipid-peroxidation",
  "angstrom-unit": "angstrom",
  "log-kow": "logp",
  "s-mitochondria": "mitochondrion",
  "erythrocyte": "red-blood-cell",
  "s-membrane": "cell-membrane"
};
export const DIFFERENT = {};
export const FORM_OWNER = {
  // the everyday meaning of a common word wins over the special card that also claimed it (02-everyday.json)
  "food": "food-word",
  "foods": "food-word",
  "human": "human-word",
  "humans": "human-word",
  "skin": "skin-word",
  "skins": "skin-word",
  "seed": "seed-word",
  "seeds": "seed-word",
  "race": "race-word",
  "races": "race-word",
  "work": "work-word",
  "works": "work-word",
  "gas": "gas-word",
  "stock": "stock-word",
  "law": "law-word",
  "laws": "law-word",
  "charity": "charity-word",
  "charities": "charity-word",
  "blood glucose": "blood-sugar",
  "haem iron": "haem-iron",
  "heme iron": "haem-iron",
  "snp": "snp",
  "snps": "snp",
  "single-nucleotide polymorphism": "snp",
  "blood thinner": "blood-thinners",
  "cyclooxygenase": "cox",
  "phylloquinone": "k1",
  "anaphylactic shock": "anaphylaxis",
  "doms": "delayed-onset-muscle-soreness",
  "bile acids": "bile-acid",
  "bile salts": "bile-salts",
  "er": "er-emergency-room",
  "pe": "phosphatidylethanolamine",
  "sam": "sam",
  "ms": "ms-multiple-sclerosis"
};
export const AMBIGUOUS = ["matrix", "ai", "pc"]; // mitochondrial or extracellular; artificial intelligence or adequate intake; phosphatidylcholine or not
export const TERM = { "oh-hydroxyl": "Hydroxyl group", ci: "CI", snp: "SNP", logp: "logP", "cryo-em": "Cryo-EM", "x-ray-crystallography": "X-ray crystallography", "acyl-coa": "Acyl-CoA", "s-adenosylmethionine": "S-adenosylmethionine", "ph-7-4": "pH 7.4", "ec-number": "EC number", "log-kow": "Log Kow" };
// NOT_ALIAS: id -> spellings another session listed as aliases that do not mean that card (stripped before forms are claimed).
export const NOT_ALIAS = {
  kimchi: ["sauerkraut", "lactic acid fermentation", "fermented vegetables"], // relish-cardwave; sauerkraut is a different food, the other two are wider than kimchi
  // "=x" strips only that exact spelling. Site "Gla" (vitamin K text) means gamma-carboxyglutamate; all-caps "GLA" stays.
  "gamma-linolenic-acid-gla": ["=gla", "=Gla"],
  acalypha: ["copperleaf"], // the site's copperleaf is dwarf copperleaf (sessile-joyweed)
  "thyroid-follicular-cell": ["follicular"], // bare "follicular" is used for thyroid, ovary and hair on the site
};
