// Dish names that articles write out, mapped to the recipe in src/recipes/bank/<id>.json.
// Rule: a phrase is linked only when it names that dish. Generic words (a "dal", a "tofu", a "moong") are NOT linked:
// the bank has one recipe per dish, and an article's "moong dal" is not "Gujarati moong dal khichdi".
// Matching is case-insensitive, whole words only, longest phrase first (so "egg bhurji" wins over "bhurji").
// Checked against every article body by scripts/recipes/check-aliases.mjs (counts per phrase are printed there).
export const RECIPE_ALIASES = [
  ["af-jollof-suya-plantain-e53", ["jollof", "jollof rice"]],
  ["af-misir-wot-gomen-m52", ["misir wot", "misir"]],
  ["cn-mapo-tofu-mushroom-m15", ["mapo tofu"]],
  ["cn-congee-chicken-egg-b11", ["congee"]],
  ["cn-big-plate-chicken-m16", ["big plate chicken", "xinjiang big plate chicken"]],
  ["cn-lions-head-meatballs-e18", ["lion's head meatballs", "lion’s head meatballs", "lion's head", "lion’s head"]],
  ["cn-savoury-soymilk-sweetpotato-m14", ["savoury soy milk", "shanghai soy milk"]],
  ["in-jain-moong-chilla-lauki-m25", ["jain moong chilla", "moong dal chilla"]],
  ["cn-tea-eggs-b13", ["tea eggs", "tea egg"]],
  ["cn-tomato-egg-tofu-rice-b12", ["tomato and egg stir-fry"]],
  ["cn-steamed-sea-bass-choy-sum-e17", ["steamed sea bass"]],
  ["in-adai-drumstick-greens-b32", ["adai"]],
  ["in-anda-bhurji-b13", ["egg bhurji", "anda bhurji"]],
  ["in-anda-bhurji-roti-b23", ["masala anda bhurji"]],
  ["in-besan-chilla-b12", ["besan chilla"]],
  ["in-peanut-moong-poha-b22", ["kanda poha", "poha"]],
  ["in-chole-roti-m14", ["chole"]],
  ["in-rajma-masala-b11", ["rajma masala", "rajma chawal"]],
  ["in-dal-bati-kachumber-e28", ["dal bati"]],
  ["in-khaman-dhokla-m26", ["khaman dhokla", "dhokla"]],
  ["in-kosambari-b33", ["kosambari"]],
  ["in-pesarattu-b31", ["pesarattu"]],
  ["in-puttu-kadala-curry-m34", ["puttu"]],
  ["in-gujarati-moong-khichdi-b21", ["moong dal khichdi"]],
  ["in-bajra-khichdi-kadhi-e18", ["bajra khichdi"]],
  ["in-rogan-josh-haak-e17", ["rogan josh"]],
  ["in-chana-madra-m15", ["chana madra"]],
  ["in-chettinad-pepper-chicken-m35", ["chettinad pepper chicken"]],
  ["in-goan-fish-curry-rice-e27", ["goan fish curry"]],
  ["in-kerala-karimeen-curry-e37", ["karimeen"]],
  ["in-masor-tenga-m44", ["masor tenga"]],
  ["in-odia-dalma-rice-m43", ["dalma"]],
  ["in-bisi-bele-bath-m36", ["bisi bele bath"]],
  ["in-chingri-malaikari-greens-e46", ["chingri malaikari"]],
  ["in-andhra-egg-pulusu-pappu-e38", ["egg pulusu"]],
  ["in-bhuna-khichuri-egg-b41", ["bhuna khichuri", "khichuri"]],
  ["in-dhuska-ghugni-chutney-e45", ["dhuska", "ghugni"]],
  ["in-gatte-ki-sabzi-roti-m24", ["gatte ki sabzi"]],
  ["in-sattu-style-paratha-curd-b42", ["sattu paratha"]],
  ["in-moong-chana-chaat-m16", ["moong chana chaat"]],
  ["kr-doenjang-jjigae-b11", ["doenjang jjigae"]],
  ["kr-dubu-buchim-b13", ["dubu-buchim", "dubu buchim"]],
  ["kr-gyeran-jjim-b12", ["gyeran-jjim", "gyeran jjim"]],
  ["kr-kongnamul-gukbap-m14", ["kongnamul-gukbap", "kongnamul gukbap"]],
  ["kr-sanchae-bibimbap-e17", ["sanchae bibimbap", "bibimbap"]],
  ["kr-dakgalbi-m16", ["dak-galbi", "dak galbi", "dakgalbi"]],
  ["kr-dongnae-pajeon-e18", ["pajeon"]],
  ["kr-godeungeo-muu-jorim-m15", ["godeungeo-muu-jorim", "godeungeo"]],
  ["me-shakshuka-chickpea-b51", ["shakshuka"]],
  ["la-ceviche-camote-choclo-e56", ["ceviche"]],
  ["mx-carne-asada-sonora-m16", ["carne asada"]],
  ["mx-frijoles-de-olla-con-queso-b12", ["frijoles de olla"]],
  ["mx-huachinango-veracruzana-e17", ["huachinango a la veracruzana", "huachinango"]],
  ["mx-huevos-a-la-mexicana-b11", ["huevos a la mexicana"]],
  ["mx-huevos-motulenos-m15", ["huevos motuleños", "huevos motulenos"]],
  ["mx-mole-poblano-pollo-e18", ["mole poblano"]],
  ["mx-tacos-de-pescado-baja-m14", ["tacos de pescado", "baja fish tacos", "fish tacos"]],
  ["mx-tostadas-de-frijol-aguacate-b13", ["black bean and avocado tostadas"]],
  ["jp-oyakodon-ohitashi-b55", ["oyakodon"]],
  ["th-pad-kra-pao-tofu-m54", ["pad kra pao", "kra pao"]],
];

// one alternation, longest phrase first, whole words only (letters with diacritics count as letters)
const PHRASES = RECIPE_ALIASES.flatMap(([id, names]) => names.map((n) => ({ id, n })))
  .sort((a, b) => b.n.length - a.n.length);
const ESC = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const RECIPE_SOURCE = `(?<![\\p{L}\\p{N}])(${PHRASES.map((p) => ESC(p.n)).join("|")})(?![\\p{L}\\p{N}])`;
export const RECIPE_FLAGS = "giu";
export const RECIPE_BY_PHRASE = new Map(PHRASES.map((p) => [p.n.toLowerCase(), p.id]));
