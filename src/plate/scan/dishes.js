// What Scan can name (docs/plate-scan.md). Each row: id, the words the picture model is asked about, the food in the
// Relish tables whose numbers it uses, and how its amount is measured.
//   piece: counted. g = one piece's weight in grams (USDA's or our recipe's; the reader taps the count).
//   spread: judged by how much of the plate it covers. depth = how deep it usually sits, in cm. density = g per ml,
//     taken from the food table when it has one. The depths are OUR ASSUMPTIONS: the reader corrects. Rice, lettuce and
//     broccoli were lowered on 2026-12-30 after a test on weighed plates (docs/plate-scan/results.md).
// No nutrient value is typed here; all come from the food tables by key.
export const DISHES = [
  // id, shown name, picture words, food key, shape
  ["rice", "White rice", ["plain white rice"], "rice", { depth: 1.4 }],
  ["brown-rice", "Brown rice", ["brown rice"], "brown-rice", { depth: 1.4 }],
  ["biryani", "Chicken biryani", ["chicken biryani"], "fndds:27243100", { depth: 2.5 }],
  ["veg-biryani", "Vegetable biryani or pulao", ["vegetable pulao", "vegetable biryani"], "fndds:58160000", { depth: 2.5 }],
  ["khichdi", "Khichdi", ["khichdi, rice and lentil porridge"], "rel:khichdi-moong", { depth: 2 }],
  ["curd-rice", "Curd rice", ["curd rice"], "rel:curd-rice", { depth: 2.2 }],
  ["roti", "Roti or chapati", ["roti flatbread", "chapati"], "fndds:51300175", { piece: 40, max: 8 }],
  ["paratha", "Paratha", ["paratha, pan fried layered flatbread"], "fndds:51300185", { piece: 70, max: 6 }],
  ["thepla", "Thepla", ["thepla, spiced green flatbread"], "rel:thepla", { piece: 40, max: 8 }],
  ["naan", "Naan", ["naan bread"], "fndds:51108100", { piece: 90, max: 4 }],
  ["puri", "Puri", ["puri, puffed fried bread"], "fndds:51300180", { piece: 36, max: 8 }],
  ["bhatura", "Bhatura", ["bhatura, large puffed fried bread"], "rel:bhatura", { piece: 88, max: 4 }],
  ["idli", "Idli", ["idli, white steamed rice cake"], "fndds:55702000", { piece: 38, max: 10 }],
  ["dosa", "Dosa", ["plain dosa, thin crisp crepe"], "fndds:55702100", { piece: 80, max: 4 }],
  ["vada", "Medu vada", ["medu vada, fried lentil doughnut"], "fndds:58175000", { piece: 30, max: 8 }],
  ["samosa", "Samosa", ["samosa"], "fndds:58124500", { piece: 100, max: 6 }],
  ["pakora", "Pakora", ["pakora, fried vegetable fritters"], "fndds:75440400", { piece: 12, max: 20 }],
  ["papad", "Papad", ["papad, thin crisp wafer"], "fndds:41311000", { piece: 9, max: 6 }],
  ["dhokla", "Dhokla", ["dhokla, yellow steamed cake squares"], "rel:dhokla", { piece: 40, max: 10 }],
  ["upma", "Upma", ["upma, semolina porridge"], "fndds:58174000", { depth: 2 }],
  ["dal", "Dal", ["yellow dal, lentil soup"], "fndds:41305050", { depth: 2.8 }],
  ["sambar", "Sambar", ["sambar, vegetable lentil stew"], "fndds:41311020", { depth: 2.8 }],
  ["rajma", "Rajma (kidney beans)", ["rajma, red kidney bean curry"], "kidney-beans", { depth: 2.2, plain: true }],
  ["chole", "Chickpeas (chole)", ["chole, chickpea curry"], "chickpeas", { depth: 2.2, plain: true }],
  ["palak-paneer", "Palak paneer", ["palak paneer, green spinach curry with cheese cubes"], "fndds:72125310", { depth: 2.5 }],
  ["paneer", "Paneer", ["paneer cheese cubes"], "fndds:14110050", { depth: 2 }],
  ["paneer-tikka", "Paneer tikka", ["paneer tikka, grilled cheese skewers"], "rel:paneer-tikka", { depth: 2.5 }],
  ["veg-curry", "Vegetable curry or sabzi", ["mixed vegetable sabzi", "vegetable curry"], "fndds:75440600", { depth: 1.8 }],
  ["bhindi", "Okra (bhindi)", ["bhindi masala, fried okra"], "okra", { depth: 1.5, plain: true }],
  ["gobi", "Cauliflower", ["cauliflower sabzi, gobi"], "cauliflower", { depth: 2.2, plain: true }],
  ["aloo", "Potato sabzi", ["aloo sabzi, spiced potato cubes"], "potato", { depth: 2, plain: true }],
  ["baingan", "Eggplant", ["eggplant curry, baingan bharta"], "fndds:75217020", { depth: 1.8 }],
  ["spinach", "Cooked greens (saag)", ["saag, cooked leafy greens"], "spinach-cooked", { depth: 1.8, plain: true }],
  ["beans", "Green beans", ["green beans stir fry"], "green-beans", { depth: 1.5, plain: true }],
  ["chicken-curry", "Chicken curry", ["chicken curry"], "fndds:27146150", { depth: 2.5 }],
  ["fish-curry", "Fish curry", ["fish curry"], "fndds:27150320", { depth: 2.5 }],
  ["egg", "Boiled egg", ["boiled egg"], "boiled-egg", { piece: 50, max: 6 }],
  ["curd", "Curd or yogurt", ["bowl of plain curd yogurt"], "fndds:11411100", { depth: 2.8 }],
  ["chutney", "Sweet chutney", ["sweet mango chutney", "tamarind chutney"], "fndds:63409020", { depth: 1.2 }],   // the tables have only the sweet one
  ["cucumber", "Cucumber salad", ["sliced cucumber salad"], "cucumber", { depth: 1.2 }],
  ["tomato", "Tomato", ["sliced raw tomato"], "tomato", { depth: 1.2 }],
  ["onion", "Onion", ["sliced raw onion rings"], "onion", { depth: 1 }],
  ["carrot", "Carrot", ["raw carrot sticks"], "carrot", { depth: 1.5 }],
  ["lettuce", "Leafy salad", ["green leaf salad"], "lettuce", { depth: 0.8 }],
  ["gulab-jamun", "Gulab jamun", ["gulab jamun, brown syrup balls"], "rel:gulab-jamun", { piece: 50, max: 6 }],
  ["pav-bhaji", "Pav bhaji", ["pav bhaji"], "rel:pav-bhaji", { depth: 2.5 }],
  ["vada-pav", "Vada pav", ["vada pav, potato fritter in a bun"], "rel:vada-pav", { piece: 164, max: 3 }],
  // everyday plates outside South Asia, so a mixed or western plate is not forced into an Indian name
  ["pasta", "Pasta", ["pasta"], "pasta", { depth: 2.5 }],
  ["noodles", "Noodles", ["noodles"], "noodles", { depth: 2.5 }],
  ["bread", "Bread", ["slice of bread"], "wholewheat-bread", { piece: 32, max: 6 }],
  ["chicken", "Chicken", ["grilled chicken breast"], "chicken-breast", { depth: 2 }],
  ["salmon", "Fish fillet", ["cooked fish fillet"], "salmon", { depth: 2 }],
  ["tofu", "Tofu", ["tofu cubes"], "tofu", { depth: 2 }],
  ["broccoli", "Broccoli", ["broccoli florets"], "broccoli", { depth: 1 }],
  ["peas", "Peas", ["green peas"], "peas", { depth: 1.5 }],
  ["fries", "Fries", ["french fries"], "fries", { depth: 2.5 }],
  ["pizza", "Pizza", ["pizza slice"], "pizza", { piece: 107, max: 8 }],
  ["banana", "Banana", ["banana"], "banana", { piece: 118, max: 4 }],
  ["apple", "Apple", ["apple"], "apple", { piece: 182, max: 4 }],
  ["orange", "Orange", ["orange fruit"], "orange", { piece: 131, max: 4 }],
  ["mango", "Mango", ["sliced ripe mango"], "mango", { depth: 2.5 }],
  ["grapes", "Grapes", ["grapes"], "grapes", { depth: 2.5 }],
  ["avocado", "Avocado", ["avocado slices"], "avocado", { depth: 2 }],
].map(([id, name, words, k, shape]) => ({ id, name, words, k, ...shape }));

// Things that are not food, so a region of bare plate or table can be called that instead of the nearest dish.
export const NOT_FOOD = ["an empty plate", "a wooden table surface", "a metal spoon", "a person's hand", "a glass of water", "a bare white ceramic plate with no food", "a shiny steel plate with no food", "a tablecloth"];

export const byId = new Map(DISHES.map((d) => [d.id, d]));
