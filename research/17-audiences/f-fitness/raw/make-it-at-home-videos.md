# Make-it-at-home: video verification log (2026-10-28)

Method. We fetched the chef's own recipe page with curl and pulled the YouTube ID embedded in it. We then confirmed each
ID with YouTube oEmbed (`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json`). The
oEmbed reply returns a title and channel only when the video exists. No ID below was typed from memory.

| Snack | Page fetched | Video ID | oEmbed title (channel) | Fit |
|---|---|---|---|---|
| Energy balls / protein ladoo | hebbarskitchen.com/energy-balls-recipe-protein-balls-recipe/ | TfKHXc5-kqs | "healthy energy protein balls no sugar, no ghee/oil ..." (Hebbars Kitchen) | Direct. Its title says "weight loss recipe"; do not echo that framing. |
| Paneer tikka (no oven) | chefkunalkapur.com/recipe/paneer-tikka/ | ordrthopTvk | "Paneer Tikka Sashlik No Oven ..." (Kunal Kapur) | Direct |
| Paneer tikka (tawa) | hebbarskitchen.com/easy-achari-paneer-tikka-recipe-tawa/ | bicycxKliPs | "achari paneer tikka recipe \| easy achari paneer tikka on tawa" (Hebbars Kitchen) | Direct |
| Sprouts chaat | hebbarskitchen.com/sprout-salad-recipe-moong-bean-sprout/ | bFaroURuPV8 | "sprout salad recipe - weight loss recipe ..." (Hebbars Kitchen) | Close (a salad, not a chaat). Drop the "weight loss" framing. |
| Kala chana chaat | hebbarskitchen.com/black-chana-chaat-recipe-kala-chana/ | rCWCQsKkv1Q | "black chana chaat recipe ..." (Hebbars Kitchen) | Direct |
| Smoothie | hebbarskitchen.com/banana-smoothie-weight-loss-recipes/ | wBI-PfvA2T8 | "banana smoothie recipe \| dates & chocolate smoothie ..." (Hebbars Kitchen) | Base for the bowl. Drop the "weight loss" framing. |
| Smoothie | chefkunalkapur.com/recipe/3-healthy-smoothies/ | NhSO_SvPAmM | "Healthy Smoothie Recipes \| How to make Oat Milk ..." (Kunal Kapur) | Base |
| Kulfi | chefkunalkapur.com/recipe/malai-kulfi/ | o-RKtgZ0AUA | "Malai Kulfi ..." (Kunal Kapur) | Classic. The Relish version cuts the sugar. |
| Kulfi | hebbarskitchen.com/chocolate-kulfi-recipe/ | g3_G4n_7XWg | "chocolate kulfi recipe in 30 mins ..." (Hebbars Kitchen) | Variant |
| Samosa (classic) | chefkunalkapur.com/recipe/samosa/ | M5pVQGcwBXo | "Samosa Recipe \| Punjabi Samosa Banane ka Tareeka ..." (Kunal Kapur) | Fried classic. The Relish change is to bake or air-fry and add peas and paneer. |
| Samosa (party) | hebbarskitchen.com/cocktail-samosa-recipe-party-samosa/ | pPVl0qnu5xw | "cocktail samosa recipe \| party samosa ..." (Hebbars Kitchen) | Fried classic |
| Pakora | chefkunalkapur.com/recipe/aloo-pyaz-pakora/ | EFefA3Jzh-4 | "... Aloo Pyaaz Ke Pakore ... Kunal Kapur" (Kunal Kapur) | Fried classic. The Relish change is a besan-forward batter and the tawa or air fryer. |
| Iced mocha / cold coffee | chefkunalkapur.com/recipe/cold-coffee/ | hRJWI4dOWeA | "Cafe Style Cold Coffee \| Starbucks Wali Cold Coffee \| Mocha ..." (Kunal Kapur) | Direct. The title names a brand; never put brand names in our copy. |
| Burger | chefkunalkapur.com/recipe/paneer-burger/ | IaLZB6RF7Ok | "Spicy Paneer Burger Recipe at home ..." (Kunal Kapur) | Direct |
| Burger patty (veg) | page "energy-bar-recipe..." on hebbarskitchen.com (embedded a different video) | NHZ5ig-soK4 | "beetroot cutlet recipe \| beetroot tikki recipe ..." (Hebbars Kitchen) | Usable as a veg patty. NOT an energy-bar video. |
| Pizza | chefkunalkapur.com/recipe/chapati-pizza/ | LHBgM-Zu4uo | "Roti Pizza on Tawa \| Tawa Pizza Recipe ..." (Kunal Kapur) | Direct |
| Chips swap | chefkunalkapur.com/recipe/gur-makhana/ | sbyPYvyEx_w | "Gur & Cheese Makhana ..." (Kunal Kapur) | Direct (roasted makhana) |
| Protein bar (chikki bar) | — | UNRESOLVED | — | No verified video |
| Boba | — | UNRESOLVED | — | No verified video |

Pages with no embedded video: ranveerbrar.com/recipes/paneer-tikka/ and ranveerbrar.com/recipes/baked-chinese-patti-samosa/.
