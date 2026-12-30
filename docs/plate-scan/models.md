# Relish Scan: open models and test photos (checked 30 Dec 2026, metadata only, no weights downloaded)

Words used: **ONNX** (Open Neural Network Exchange) = the model file format browsers run. **WebGPU** = browser access to the phone's graphics chip; **WASM** (WebAssembly) = slower processor fallback. **Quantised** = weights stored in fewer bits (fp16 = 16-bit, int8 = 8-bit, q4f16 = 4-bit weights, 16-bit arithmetic): smaller, maybe less accurate. **Zero-shot** = the model compares the photo with any text labels we write, with no training. **Segmentation** = outlining each food. **Depth** = estimating distance per pixel. **CC BY / SA / NC** = Creative Commons: credit / share-alike / non-commercial.

Sizes are MB from the Hugging Face (HF) repo file list. Read method: `SUMMARY` = page read through a model digest; `PART` = raw file or interface read directly. Legal points are my reading, not legal advice.

## Default (recommended)
- **SigLIP2 base patch16-224, image half only** (Apache-2.0, not gated). Run our label list through the text half ONCE, offline, and ship the resulting number vectors (about 200 labels x 768 numbers = 0.6 MB). The phone never downloads the text half.
- Download: **WebGPU 54.6 MB** (`vision_model_q4f16.onnx`) or 186 MB (fp16); **WASM 94.6 MB** (`vision_model_int8.onnx`). Plus the runtime library (size not measured).
- **Not measured:** speed or memory on any phone, and accuracy on dal / sabzi / thali for any model here. Test q4f16 and int8 against fp16 before shipping. The full text model is 1,129 MB (fp32): compute the vectors on a rented/free GPU (graphics processor), not this box.
- Why: clear licence, any dish name can be added. A fixed classifier only knows its own classes and gives one label per image, so a thali needs cropping first.
- Add only if tests justify it: **SlimSAM-77** tap-to-outline (13.8 MB quantised). Leave depth out of version 1 (portion comes from plate size + user confirm).
- Smaller alternative to test: **TinyCLIP 8M** image half, 9.0 MB (MIT).

## Zero-shot image-text models
| Model (page) | Licence as stated | ONNX MB (image half) | Note |
|---|---|---|---|
| [SigLIP2 B/16](https://huggingface.co/onnx-community/siglip2-base-patch16-224-ONNX) | `apache-2.0` | fp32 371.8; fp16 186; int8 94.6; q4f16 54.6 | Default. Training data licence not stated in the card fields I read. |
| [SigLIP B/16](https://huggingface.co/Xenova/siglip-base-patch16-224) | none on ONNX repo (base `google/siglip-base-patch16-224`; check it) | int8 94.1; q4f16 54.6 | Older. |
| [CLIP B/32](https://huggingface.co/Xenova/clip-vit-base-patch32) | repo tag `mit` | int8 88.6; q4f16 53.3 | OpenAI [model card](https://github.com/openai/CLIP/blob/main/model-card.md): "**Any** deployed use case of the model - whether commercial or not - is currently out of scope." Avoid. |
| [TinyCLIP 8M](https://huggingface.co/onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX) | `mit` | both halves: int8 24.3; image only 9.0 in a [third-party repo](https://huggingface.co/rub-1/TinyCLIP-ViT-8M-16-image-encoder-ONNX) (few downloads; better export our own) | Trained with YFCC15M (Flickr photos, mixed CC licences; from the model name, data terms not checked). |
| [TinyCLIP 39M](https://huggingface.co/onnx-community/TinyCLIP-ViT-39M-16-Text-19M-YFCC15M-ONNX) | base tagged MIT; ONNX repo has no tag | both halves: int8 84.7 | |
| [MobileCLIP S0](https://huggingface.co/Xenova/mobileclip_s0) / [S2](https://huggingface.co/Xenova/mobileclip_s2) / MobileCLIP2 | `other` / `apple-amlr` | S0 int8 11.8; S2 int8 36.7 | **Do not use.** [Apple's model licence](https://github.com/apple/ml-mobileclip/blob/main/LICENSE_MODELS) (SUMMARY) is "exclusively for Research Purposes", which excludes "product development or use in any commercial product or service". Some mirrors tag Apache; that does not override Apple. |

All listed repos: not gated.

## Food classifiers
**Food-101 training images** ([ETH licence text](https://huggingface.co/datasets/ethz/food101), PART): images are "not property of" ETH Zurich; "Any use beyond scientific fair use must be negociated with the respective picture owners according to the Foodspotting terms of use". A model tagged Apache does not clear that. South Asian coverage is tiny (samosa, chicken curry).

| Model | Licence | ONNX MB | Coverage / note |
|---|---|---|---|
| [Swin Food-101 ONNX](https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX) | `apache-2.0` | int8 93.3; q4f16 52.7 | Food-101 caveat. |
| [nateraw/food](https://huggingface.co/nateraw/food) (ViT) | `apache-2.0` | none (343.6 PyTorch) | Food-101 caveat. |
| [nitishbheema/vit-indian-food-46](https://huggingface.co/nitishbheema/vit-indian-food-46) | `cc-by-4.0` | int8 86.9 | **Best Indian fit**: dal, chapati/roti, white rice, dosa, idli, chole, rajma, paneer curries. Author reports top-1 93.37% on n=2,442 (own split, unverified). Trained on SohlHealth (CC BY 4.0) + a CC0-tagged set that was scraped from Google Images. Card still says weights are not uploaded, though the file is listed. No "sabzi" or "thali" class. Very low use; compare as a second opinion. |
| [dima806 Indian 80](https://huggingface.co/dima806/indian_food_image_detection) | `apache-2.0` | none (343.5) | Sweets-heavy; no idli, dosa or plain rice. Card: 75% validation accuracy. Data licence not stated (Kaggle notebook). |
| [Indian-Western-34](https://huggingface.co/prithivMLmods/Indian-Western-Food-34) | `apache-2.0` | none (371.7) | 34 classes; no plain rice or dal tadka. |

## Segmentation (outlining)
| Model | Licence | ONNX MB (encoder + decoder, quantised) |
|---|---|---|
| [SlimSAM-77](https://huggingface.co/Xenova/slimsam-77-uniform) | `apache-2.0` | 8.9 + 4.9 = 13.8 |
| [EdgeTAM](https://huggingface.co/onnx-community/EdgeTAM-ONNX) | `apache-2.0` | 4.9 + 8.7 = 13.6 (int8; newer, test browser support) |
| [MobileSAM](https://github.com/ChaoningZhang/MobileSAM) | Apache-2.0 (GitHub); [Acly ONNX mirror](https://huggingface.co/Acly/MobileSAM) tags `mit` | 28.2 + 16.5 (fp32) |
| [EfficientSAM-Ti](https://huggingface.co/yunyangx/EfficientSAM) | `apache-2.0` | 24.8 + 16.6 (fp32) |

These outline shapes; they do not name food.

**[FoodSeg103](https://xiongweiwu.github.io/foodseg103.html)** (7,118 images, 103 ingredient classes): [code repo](https://github.com/LARC-CMU-SMU/FoodSeg103-Benchmark-v1) and HF mirror say Apache 2.0, but images are sampled from Recipe1M, whose image terms I could not confirm. Treat as research-only until checked. It labels ingredients, not Indian dishes. Ready model: [yolov8-foodseg103](https://huggingface.co/magnusdtd/yolov8-foodseg103), 14.7 MB, tagged `apache-2.0`, but YOLOv8 (Ultralytics) is normally AGPL-3.0 (copyleft that also reaches web services): **do not use**.

## Depth (one photo)
| Model | Licence | MB |
|---|---|---|
| [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) | `apache-2.0` | q4f16 19.1; int8 27.3; fp16 49.6 |
| [V2 Base](https://huggingface.co/depth-anything/Depth-Anything-V2-Base) and larger | `cc-by-nc-4.0`: excluded | |
| [V2 Metric Hypersim Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Metric-Hypersim-Small) | `apache-2.0` | no ONNX (99.2 PyTorch); indoor-room training, not plates |

The default Small model gives **relative** depth (nearer/farther), not centimetres, so grams still need a known object such as plate diameter.

## Real plate photos for testing
| Set | Licence | Weighed? | Indian? | Use |
|---|---|---|---|---|
| [Nutrition5k](https://github.com/google-research-datasets/Nutrition5k) | **CC BY 4.0 verified** (SUMMARY of README: "Creative Commons V4.0") | yes, per ingredient + macros | no (California cafeterias) | **Portion-error test.** 5,006 plates; full archive 181.4 GB, so fetch a few overhead images. [HF mirror](https://huggingface.co/datasets/ai5labsOfficial/nutrition5k) `cc-by-4.0`. |
| [Wikimedia Commons Thali](https://commons.wikimedia.org/wiki/Category:Thali) (also Bengali thali, Dosa, Idli, Dal, Roti) | per file: CC0, CC BY, CC BY-SA | no | **yes** | **Indian recognition test.** Thali has 119 direct files; first 50 are: 39 BY-SA 4.0, 4 BY-SA 2.0, 4 BY 2.0, 2 BY 4.0, 1 CC0. Record author + licence per file; hand-pick real meals. |
| [SohlHealth Indian, 43 classes](https://huggingface.co/datasets/SohlHealth/enhanced-indian-food-classification) | `cc-by-4.0` | no | yes | 15,404 images; origin of photos not stated on the card. It trained nitishbheema: do not test that model on it. |
| [Indian Thali (ICVGIP 2025)](https://github.com/yasharora102/Indian_Thali_ICVGIP2025) | code MIT; **data licence not stated** | yes: 267 plates, 1,394 images, 41 dishes | **yes** | Best match, **not licensed yet**. Project page did not resolve from here. Asking the authors is outward contact: Amit's yes. |
| [NutritionVerse-Real](https://www.kaggle.com/datasets/nutritionverse/nutritionverse-real) | **CC BY-NC-SA 4.0** (Kaggle interface) | yes; 889 phone images | no | Non-commercial: skip unless Relish qualifies. |
| [Food Portion Benchmark](https://huggingface.co/datasets/issai/Food_Portion_Benchmark) | `cc-by-nc-4.0` | yes; 14,083 images | no (Central Asian) | Same NC limit. |
| SimpleFood45 | not read (site certificate expired) | yes | no | Not usable until read. |

**Gap:** I found no set that is Indian, weighed AND openly licensed (two web searches plus HF dataset search; not exhaustive: Zenodo, Mendeley Data and IEEE DataPort not searched). Cheapest fix: weigh 20-30 home plates ourselves and photograph them.

## Not done
No phone benchmark, no accuracy run, no tool-ledger entry (this task allowed one file). Commons licence counts are a 50-file sample per category.
