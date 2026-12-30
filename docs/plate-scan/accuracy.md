# Photo food recognition and portion accuracy (read 30 Dec 2026)

Read tags: PART = open full text, the cited results passages/tables read (by section search, not cover to cover); ABSTRACT; SUMMARY = search-tool digest only. No source was read FULL.
Metrics: MAPE = mean of |estimate - truth| / truth. MAE% = mean absolute error / mean true value (NOT the same as MAPE). MARE = mean absolute relative error. top-1 = first guess correct. F1 = balance of found vs falsely reported items. mAP = mean average precision for detection/multi-label (1 = perfect).

## (a) Recognition and detection
| Result | n, data, setting | Source, read |
|---|---|---|
| top-1 86.72%, top-5 97.58% (ConvNeXt-S) | Khana, about 131K web images, 80 Indian dish labels; single-label classification; test n UNRESOLVED | https://arxiv.org/abs/2509.06006 PART |
| mAP 91.8% (YOLOv4 detection) | IndianFood10, 10 classes only; about 7% multi-dish images | https://arxiv.org/abs/2205.04841 PART |
| Thali: accuracy and weight error UNRESOLVED (PDF returned 404) | 796 plates/7,900 images/50 dishes; weight set 267 plates/1,394 images/41 dishes | https://cdn.iiit.ac.in/cdn/cvit.iiit.ac.in/images/ConferencePapers/2025/ICVGIP_Food_Scanner.pdf SUMMARY |
| IndianFoodNet30: numbers UNRESOLVED; digest says thali images were only judged qualitatively | 30 classes | https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2026.1753764/xml SUMMARY |
| top-1 78.66% held-out, 61.3% on wearable-camera images (domain shift) | Lebanese dishes, 174-item taxonomy | https://pmc.ncbi.nlm.nih.gov/articles/PMC13880815/ PART |
| top-1 58.7%, top-5 78.8% (fine classes); coarse top-1 79.3% | goFOOD, real-life Swiss photos (587 items collected), 301 fine classes | https://pmc.ncbi.nlm.nih.gov/articles/PMC10490087/ PART |
| top-1 57.1%, top-3 71.8% (fine) | goFOOD, MADiMa, 80 meals/234 items | https://pmc.ncbi.nlm.nih.gov/articles/PMC7436102/ PART |
| Food101 top-1 79%; multi-label mAP 0.5 (0.8 Food101 classes, 0.2 others) | Im2Calories 2015 | https://research.google.com/pubs/archive/44321.pdf PART |
| VLM (ChatGPT-4) item ID: precision 93.0%, recall 84.6%, F1 88.6% | 547 foods, 114 standardised photos, Irish meals, lenient matching | https://pmc.ncbi.nlm.nih.gov/articles/PMC11858203/ PART |
| Older recipe models on real food photos: mean F1 0.23 (ingredients) | SNAPMe (3,311 photos; truth = self-reported records, not weighed) | https://pmc.ncbi.nlm.nih.gov/articles/PMC10708545/ PART |

## (b) Portion from images
| Condition | Result | n, data | Source, read |
|---|---|---|---|
| RGB only, fixed overhead rig (scale constant, so easier than a phone) | mass MAE 40.4 g = MAE% 18.8; calories MAE% 26.1 | Nutrition5k, 10% test split of 5,066 dishes (exact n UNRESOLVED) | https://arxiv.org/abs/2103.03375 PART |
| RGB + depth as 4th channel | mass 40.7 g, 18.9% (no mass gain); calories 18.8% | same | same |
| RGB + depth-derived volume | mass 29.4 g, 13.7%; calories 16.5% | same | same. Note: its Table 4 gives image-only as 38.1 g / 29.5%, which disagrees with Table 3 and the text (18.7%) |
| Portion GIVEN (true mass), model supplies per-gram content | calories MAE% 9.5 | same | same |
| One image + checkerboard + 3D food model | volume MAPE 14.0%, energy 17.7% | SimpleFood45, 12 food types, lab | https://arxiv.org/abs/2404.12257 PART |
| Plate diameter as the only scale, 3D mesh | volume MAPE 33.9% (state), 53.7% (before-after difference) | MetaFood 2026 challenge | https://arxiv.org/abs/2606.02021 PART |
| TWO views + card (not one photo) | volume MARE 19% (earlier GoCARB 22.6%) | 234 items, MADiMa | https://pmc.ncbi.nlm.nih.gov/articles/PMC7436102/ PART |
| No reference, single-view regressor, regional dishes | mass MAE 36.3 g (percent error UNRESOLVED); about 108 g on wearable images whose "truth" was visual estimates | 687 test images | PMC13880815 PART |
| Review of AI methods | average relative error: volume 0.09-33%, calories 0.10-38.3%; lower for single foods; no pooling possible | 52 papers, 2010-2023 | https://pmc.ncbi.nlm.nih.gov/articles/PMC10836267/ PART |

## (c) General vision-language models (one photo)
| Result | n, setting | Source, read |
|---|---|---|
| Weight MAPE 36.3% (ChatGPT-4o), 37.3% (Claude 3.5 Sonnet); energy 35.8% both; Gemini 1.5 Pro much worse; all under-estimate more as portions grow | 52 photos, weighed, 24.3 cm plate + cutlery visible (sizes not told to the model) | https://pmc.ncbi.nlm.nih.gov/articles/PMC12513282/ PART |
| Weight absolute % difference 27.8 +/- 18.5 (range 0.2-100); medium meals 580 g read as 426 g, large 798 g as 530 g | ChatGPT-4, 114 photos | PMC11858203 PART |
| Whole-meal portion MAPE, plain prompt: Gemini 2.5 Pro 25.8%, GPT-4o 33.4%, GPT-4.1 40.6%, Claude 3.7 42.8% | ACETADA controlled feeding, 806 before-meal photos | https://arxiv.org/abs/2507.07048 PART |
| Newest models, energy, before photo only, against energy EATEN: MAE% 21.9-30.1. Two photos, grams eaten: error 18.6-37.9% of mean weight, all under-estimating 12-37% | 802 meals, same trial; preprint | https://arxiv.org/abs/2610.26538 PART |
| With vs without a reference object: mass error mean 17.4% vs 26.7% (GPT-4o), 16.7% vs 24.1% (Gemini 2.5 Flash) | 30 + 30 images, different image sets, thin method detail | https://arxiv.org/abs/2601.04491 PART |
| Portion MAE 54.6 g (GPT-4V) vs 43.6 g (human eye) | 10 eating episodes; very small | https://arxiv.org/abs/2312.08592 PART |

## Baseline: people by eye
| Result | n, setting | Source, read |
|---|---|---|
| Mass error 53% (non-nutritionists), 41% (nutritionists) | 16 + 4 people, 10 photos of simple plates | Nutrition5k PART |
| MAPE 79.4% unaided, 44.8% with picture atlas (their AI: 67.8%) | 128 people, 59 foods/drinks, photos | https://pubmed.ncbi.nlm.nih.gov/42269935/ ABSTRACT |
| Carbohydrate MAE: dietitians 14.9 g, GoCARB 14.8 g | 54 meals | https://pmc.ncbi.nlm.nih.gov/articles/PMC6024682/ PART |
| Median kcal error: dietitians 180, goFOOD 75 (everyday meals); 56 vs 76 (fast food: people better) | 2 dietitians | PMC7436102 PART |
| With portion pictures after eating: only 31% of estimates within 10% of truth, 50% within 25% (text descriptions: 13%, 35%) | 40 adults, one lunch | https://pmc.ncbi.nlm.nih.gov/articles/PMC9291996/ PART |

Image-based diet records overall: energy under-reported by 179 kcal pooled (448 kcal vs doubly labelled water, an isotope measure of energy spent); 13 studies, 606 people. https://pubmed.ncbi.nlm.nih.gov/32839035/ ABSTRACT.
All "by eye" figures above are from photos or memory. Accuracy of a person tapping with the real plate in front of them: UNRESOLVED.

## What this means for design
- Show ranges and make correction the main path. Portion is the weak step: with true mass, calorie error was 9.5%; with estimated mass it was 26% (Nutrition5k).
- Dish name and grams are separate confidences. Offer the top 3 to 5 names (fine-class top-1 can be under 60% on real photos; 86.7% on clean single Indian dishes is an upper figure).
- Multi-item thali on a phone: no verified per-item detection or gram error for a full Indian thali. UNRESOLVED; measure it on our own photos (weigh each katori).
- A plate-size picker is worth having, but evidence for its gain is thin (one small cross-set comparison). A diameter gives area, not food height; dal depth in a katori stays invisible. A katori-size picker is a reasonable extra (our inference).
- Expect under-estimation of large helpings, so the upper bound should be wider than the lower.
- Oil, ghee, sugar and hidden layers cannot be seen; grams being right would not make fat right. LLM study: macro MAPE 42-73% while weight was about 36%.
- The on-device model in option A is not covered by any number here; the VLM figures belong to server models. Do not advertise them for A.

## Recommended error range: portion mass, one phone photo + plate size + user tap
**Plan on a typical per-item error of about +/-35% (plausible 25-50%). On screen show roughly -30% to +45% around the estimate (for 150 g: about 105-220 g), with "tap to fix". Call it an estimate, not a confidence interval.**
Rests on: whole-meal weight MAPE 26-43% for VLMs (ACETADA, 806 photos) and 28-37% (two smaller weighed studies) with cutlery/plate or trial tray; lower figures (14-19%) need a fixed rig, checkerboard with 3D models, or depth; by eye from photos is 40-80%.
Limits: (1) these are mostly whole-meal errors; per item in a mixed thali is likely worse; (2) none tested plate-size picker + tap, so the benefit of the tap is UNRESOLVED; (3) an average error of 35% is not a 90% band: single items can be off by 2x; (4) the asymmetry is a design choice from the reported under-estimation, not a fitted quantile; (5) none is validated on Indian home meals. Replace this with our own weighed-plate test (suggest at least 30 plates, per item, report median and 90th percentile).

Not used or not reached: ACM thali page and medRxiv full text blocked (403/520); no Brian Wansink paper used.
