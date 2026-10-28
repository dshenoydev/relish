# Protein quality: the numbers behind the explainer

## 1. Amino acids per 100 g protein (USDA FDC SR Legacy API, fetched 2026-10-28) [S41]

| FDC ID | Food | Protein g/100 g | Leucine % of protein | Lysine % | Met+Cys % |
|---|---|---|---|---|---|
| 174284 | Lentils, pink/red, raw (masoor) | 23.91 | 7.6 | 7.3 | 2.25 |
| 172420 | Lentils, raw | 24.63 | 7.3 | 7.0 | 2.16 |
| 174256 | Mung beans, raw | 23.86 | 7.7 | 7.0 | 2.08 |
| 173756 | Chickpeas, raw | 20.47 | 7.2 | 6.7 | 2.68 |
| 174270 | Soybeans, raw | 36.49 | 9.1 | 7.4 | 3.29 |
| 172475 | Tofu, firm, calcium sulfate | 17.27 | 8.1 | 5.1 | 1.55 |
| 168877 | Rice, white, long-grain, raw | 7.13 | 8.3 | 3.6 | 4.40 |
| 173904 | Oats, dry | 13.15 | 7.5 | 4.8 | 5.03 |
| 172430 | Peanuts, raw | 25.8 | 6.5 | 3.6 | 2.51 |
| 170567 | Almonds | 21.15 | 7.0 | 2.7 | 1.76 |
| 171287 | Egg, whole, raw | 12.56 | 8.6 | 7.3 | 5.19 |
| 173424 | Egg, hard-boiled | 12.58 | 8.5 | 7.2 | 5.44 |
| 171265 | Milk, whole | 3.15 | 9.5 | 8.4 | 3.24 |
| 172182 | Cottage cheese 2% | 10.45 | 10.0 | 8.4 | 3.01 |
| 171077 | Chicken breast, raw | 22.5 | 8.3 | 9.6 | 3.65 |
| 173709 | Tuna, light, canned in water | 19.44 | 7.8 | 8.8 | 3.86 |

Whey: FDC 173177 and 173180 carry no amino-acid rows. For whey leucine use Gorissen 2018 (isolates, UPLC-MS/MS):
whey 11.0%, milk 9.0%, egg 7.0% [S21]. The two methods differ: FDC puts egg at 8.5-8.6%, while the isolate
analysis puts it at 7.0%. Cite the source next to each number and do not mix them in one comparison.

FAO adult (older child/adolescent/adult) scoring pattern, mg/g protein [S24]: Leu 61, Lys 48, SAA 23, Thr 25, Trp 6.6.

Reading the table:
- **Pulses are limited by the sulphur amino acids (Met+Cys).** Masoor has 22.5 mg/g against a pattern of 23, and
  mung has 20.8. They are rich in lysine (70-73 mg/g against 48). This agrees with S43 ("lentil is low in sulphur
  amino acids").
- **Cereals are limited by lysine.** Rice has 36 mg/g against 48, oats 48, peanuts 36, almonds 27. This agrees with
  S43 and S24 (the wheat-mix example is lysine-limited).
- **"Dal lacks leucine" is mostly a myth on a per-gram-of-protein basis.** Masoor is 7.6% leucine against 8.5-8.6%
  for egg (FDC basis), and both clear the 6.1% pattern. Whey is higher at 11.0% (S21). The real gaps for dal are
  (a) digestibility, about 63-75% for legumes against about 89% for egg (S26, S28), and (b) grams of protein per
  serving, because cooked dal is mostly water.

## 2. Per-serving leucine, same basis (our arithmetic)

- 1 katori cooked lentils, 150 g: 150 x 9.02/100 = 13.5 g protein (FDC 172421). Leucine is about 13.5 x 7.3% = 0.99 g.
  This **assumes** the raw-lentil leucine share holds after cooking. That is reasonable because cooking moves water, not
  amino-acid ratios, but it is not measured.
- 2 eggs, 100 g raw: 12.56 g protein, 1.086 g leucine (FDC 171287, measured).
- Takeaway for copy: a big katori of dal and two eggs carry about the same leucine. The egg's protein is more
  digestible (89% against about 65-75%).

## 3. Dal + rice: illustrative score (Relish estimate, NOT a measured DIAAS)

Inputs: masoor dal raw (FDC 174284) and white rice raw (FDC 168877). The ratio is by dry weight.

| Mix (dry g) | Protein g | Lys mg/g | SAA mg/g | Leu mg/g | Chemical score (no digestibility) |
|---|---|---|---|---|---|
| Dal 100 | 23.9 | 72.8 | 22.5 | 75.7 | 0.98 (SAA) |
| Rice 100 | 7.1 | 36.2 | 44.0 | 82.6 | 0.75 (Lys) |
| Dal 30 + rice 60 (1:2) | 11.5 | 59.1 | 30.6 | 78.3 | 1.23 (Lys) |
| Dal 40 + rice 50 | 13.1 | 62.8 | 28.4 | 77.5 | 1.23 |
| Dal 20 + rice 80 | 10.5 | 52.9 | 34.2 | 79.4 | 1.10 |

Adding digestibility (assumptions, stated): legume lysine 65% (S26 text), legume SAA 70% (S26 mean IAA range
63-75%), rice 78.5% (S27, children, the only human rice value read).
- Dal alone: SAA 22.5 x 0.70 / 23 = **about 0.68**.
- Rice alone: Lys 36.2 x 0.785 / 48 = **about 0.59**.
- Dal 30 g + rice 60 g: digestible Lys (0.522 x 0.65 + 0.155 x 0.785) / 11.45 g = 40.3 mg/g, giving 0.84. Digestible SAA
  (0.162 x 0.70 + 0.188 x 0.785) / 11.45 = 22.8 mg/g, giving 0.99. Result **about 84**, lysine-limited. That sits in the
  FAO "good" band (75-99) [S24].
- Sanity check against independent sources: an in vitro lentil + rice mix scored 0.98 against lentil 0.48 (S43,
  isolates). FAO's wheat + pea + milk mix scored 82 (S24). Both point the same way: the combination is far better than
  either alone.

Copy rule: say "our rough estimate puts dal-chawal in the 'good' range" and never "DIAAS of dal-chawal is 84".

## 4. Measured DIAAS values we can cite (and their limits)

| Food | Value | Pattern | Source | Caveat |
|---|---|---|---|---|
| Whole milk powder | 143 | older child/adult | S24 (FAO worked example) | Pig-derived digestibility |
| Wheat + pea + milk powder mix | 82 (Lys) | older child/adult | S24 | Worked example |
| Egg protein, casein | average >100 | 0.5-3 y | S25 | Ingredient datasets |
| Soy protein, whey protein | average 75 or more | 0.5-3 y | S25 | Whey products 78-88 in several datasets |
| Pea protein, rice protein | <75 | 0.5-3 y | S25 | Isolates |
| Mung bean (infants) | about 50 | infant | S29 | Infants, not adults |
| Indian toddler complementary diet | 80, rising to 100 with egg or milk | child | S27 | Modelled |
| Paneer | UNRESOLVED | — | — | No source read |
| Cooked dal (adult, measured) | UNRESOLVED | — | — | Only digestibility measured (S26) |
