# Card depth schema: carousel cards and depth layers

Version 1, 2026-12-19, written by the `relish-refcards` worker. Reference cards: `src/refcards/iron.json` and
`src/refcards/vitamin-b12.json`. Checker: `python -P scripts/refcards/check.py <card.json> <cache dir>`.
Amit's words that this implements: `C:\Temp\claude-mailbox\relay\relish-card-carousels-and-depth-1219.md`.

## What a reference card is

One JSON file per term, `src/refcards/<id>.json`. It adds three things behind taps and changes nothing a reader
sees first:

1. **The base line**: the plain definition the site already shows, word for word, with some of its phrases made
   tappable.
2. **A carousel**: three to eight slides about the term that rotate on their own.
3. **Depth layers**: what opens, downward and inside the card, when a phrase or a slide is tapped. A layer's own
   phrases are tappable again, with no depth limit. The ladder a reader can always climb down is
   **phrase -> pathway -> the experiments and their caveats**.

The same file is drawn in three places by `src/refcards/RefCard.jsx`: the pop-up card at the word, the nutrient
page (tap the name), and a page of its own at `/deep/<id>`.

## The file

```json
{
  "schema": 1,
  "id": "vitamin-b12",
  "term": "Vitamin B12",
  "updated": "2026-12-19",
  "attach": { "glossary": ["vitamin-b12", "s-cobalamin"], "nutrient": "vitamin-b12" },
  "base": {
    "text": "A vitamin that [[keeps blood|blood]] and [[nerve cells healthy|nerves]] and [[helps make DNA|dna]].",
    "from": "src/content/glossary.json#vitamin-b12.short"
  },
  "carousel": [ /* Slide, 3 to 8 */ ],
  "layers": { "dna": { /* Layer */ } },
  "sources": { "s1": { /* Source */ } },
  "check": { "by": "name of a checker that did not write the card", "date": "2026-12-19", "found": 0, "fixed": 0 }
}
```

- `attach.glossary`: glossary entry ids (`src/content/glossary.json`, `src/glossary/science.json`) whose pop-up
  shows this card. `attach.nutrient`: the `/nutrients/<id>` page that shows it. Either may be missing.
- `base.text` with the `[[...|...]]` marks removed must equal the text at `base.from` exactly. The checker compares
  them. Never reword the base line to make a phrase tappable: pick phrases that are already there.

## Tappable phrases: one mark, everywhere

Any text field (`base.text`, a slide's `line`, any `t`) may contain `[[visible words|layer-id]]`. The visible words
are drawn with a dotted underline and a small chevron; tapping opens layer `layer-id` directly under the paragraph
the phrase sits in. Glossary words in the same text still become ordinary term pop-ups; a phrase mark wins where
both apply.

A phrase that points at a layer already open above it does not nest a second copy: the page scrolls to the open one
and flashes it. So cycles are allowed in the data and cannot loop on screen.

## Para: a sentence or two with its proof

```json
{ "t": "Methionine synthase needs B12 to hand a methyl group from folate to [[homocysteine|homocysteine]].", "src": ["s3:1", "s3:4"] }
```

- `t`: at most about 60 words. Plain words first; a term of art is explained where it first appears or is a
  tappable phrase.
- `src`: references of the form `<source id>:<index into that source's quotes>`. Every factual sentence needs at
  least one. A Para that only explains what a word means may carry `"plain": true` and an empty `src`.

## Slide: one carousel card

```json
{
  "id": "haem",
  "slot": "bound",
  "title": "Iron, held in a ring",
  "line": { "t": "In your blood almost all working iron sits in the middle of a flat ring called [[haem|haem]].", "src": ["s2:0"] },
  "media": { "type": "viewer", "file": "/refcards/iron/HEM-ideal.sdf", "format": "sdf", "label": "Haem, with its iron in the centre", "credit": "wwPDB Chemical Component Dictionary, HEM", "licence": "CC0", "url": "https://www.rcsb.org/ligand/HEM" },
  "layer": "haem"
}
```

`slot` says which job the slide does. Use each slot at most once, in this order, and **leave a slot out when there
is nothing true to say** (never pad):

| slot | what it shows | iron example |
|---|---|---|
| `itself` | the thing itself: structure, charge states | the atom, Fe2+ and Fe3+ |
| `bound` | how it sits when it is at work | iron in the haem ring |
| `main-job` | its main job | haemoglobin carrying oxygen |
| `other-jobs` | the other jobs | cytochromes, iron-sulfur clusters, DNA building |
| `zeitgeist` | what people actually talk about | anaemia and what it does to a person |
| `short` | who ends up short, and why | periods, pregnancy, infancy, blood donors |
| `kitchen` | a kitchen hook | cooking in cast iron |
| `foods` | foods that carry it | to-scale bars |
| `word` | where the word comes from | ferrum |

`layer` is the layer the slide opens when tapped ("Go deeper"). A slide with no layer must carry `src` on its line.

### Media

| `type` | fields | notes |
|---|---|---|
| `viewer` | `file`, `format` (`sdf`, `cif`, `pdb`), `label`, `credit`, `licence`, `url` | drawn by the existing 3D viewer (`src/nutrients/deep/Viewer.jsx`); file under `public/refcards/<id>/` |
| `image` | `src`, `alt`, `w`, `h`, `credit`, `licence`, `page` | only where the licence allows reuse; `page` is the image's own page; credit is shown under it |
| `figure` | `name` | a drawing coded in `src/refcards/figures.jsx` (our own, from the cited facts) |
| `bars` | `unit`, `rows: [{ label, value, text }]`, `note`, `src` | to-scale bars; every row's number is in a quote |

A slide may have `"media": null`. Never use an image of a recognisable private person. A generated image is an
illustration and is labelled as one.

## Layer: what opens under a phrase

```json
{
  "id": "dna",
  "kind": "pathway",
  "title": "How B12 helps make DNA",
  "body": [ /* Para */ ],
  "steps": [ { "n": 1, "t": "…", "where": "cytosol", "src": ["s3:1"] } ],
  "experiments": [ /* Experiment, on kind "evidence" */ ],
  "examples": [ /* Example, on kind "short" */ ],
  "caveats": [ /* Para */ ],
  "media": null,
  "gaps": [ "What we looked for and did not find, in the words 'not found by <search>'" ]
}
```

| `kind` | must have | meaning |
|---|---|---|
| `explain` | `body` | plain explanation of a word or idea |
| `pathway` | `body` or `steps`, and a phrase pointing at an `evidence` layer | the chain of events, step by step |
| `evidence` | `experiments` (1+) | how we know: the experiments |
| `short` | `examples` (2+) | what happens without it, who ends up short and why |
| `kitchen` | `body`, and a phrase pointing at an `evidence` layer | a cooking or shopping fact |
| `foods` | `body` or `media` of type `bars` | where it is found |
| `word` | `body` | origin of the word |
| `puzzle` | `body` | something not yet explained; say what is known and what would settle it |

### Experiment

```json
{
  "who": "Herbert V, Zalusky R",
  "year": 1962,
  "system": "People with untreated B12 deficiency (n as stated in the source), serum folate forms measured",
  "did": "What was done, in one or two plain sentences.",
  "found": "What came out, with the number.",
  "caveats": [ { "t": "What this does not show, or why to be careful.", "src": ["s5:2"] } ],
  "src": ["s5:0", "s5:1"]
}
```

Every experiment has at least one caveat. A caveat the source itself states carries `src`; one that is our own
reading carries `"ours": true` and no `src`, and is worded as ours ("The paper did not test..."). `who` is the
authors as printed on the paper: no other detail about a person.

### Example (on a `short` layer)

```json
{ "who": "People who eat no animal foods", "why": "B12 is made only by microbes and reaches us through animal foods or fortified ones.", "what": "What happens, in plain words.", "src": ["s8:3"] }
```

Plain description, sourced. No advice about treatment or doses.

## Source

```json
{
  "title": "…", "authors": "Herbert V, Zalusky R", "year": 1962, "venue": "J Clin Invest",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC…/", "doi": "…", "pmid": "…", "pmcid": "PMC…",
  "licence": "CC BY 4.0", "read": "FULL", "file": "PMC1234567",
  "quotes": [ "A sentence copied exactly from the saved text.", "Another." ]
}
```

- `read` is `FULL` (the whole paper or page was read) or `DATABASE` (a database record was opened). A source read
  only as an abstract or as a model's summary is **not allowed in a card**: leave the claim out, or list it under
  the layer's `gaps`.
- `file`: the saved text is `<cache dir>/<file>.txt`. The checker finds every quote in it (case and punctuation
  ignored). A quote is the sentence that carries the claim, not a nearby one.
- A resolving identifier is not a checked citation: the independent checker reads each quote beside the sentence
  that cites it.

## Rules the checker enforces

1. `base.text` without marks equals the live definition.
2. Every `[[..|id]]` and every slide `layer` names an existing layer; every layer is reachable from the base line
   or a slide.
3. From the base line there is at least one chain phrase -> `pathway` (or `kitchen`) -> `evidence`.
4. Every `evidence` layer has an experiment, and every experiment a caveat.
5. There is a `short` layer with two or more examples.
6. Every Para, step, experiment and example has `src` (or `plain` / `ours` where allowed); every reference
   resolves; every quote is in the saved text; every source is `FULL` or `DATABASE`.
7. 3 to 8 slides, no slot twice, slots in table order.
8. Every `image` has `licence`, `credit` and `page`; every `viewer` file exists under `public/`.
9. `check.by` is filled in and is not the writer.

The checker prints the counts (layers, deepest chain, experiments, quotes, sources) so a card's depth is a number.

## How it behaves (so writers know what they are writing for)

- **Rotation.** The carousel moves to the next slide every 7 seconds. It stops while a finger, the mouse or the
  keyboard focus is on it, while it is off screen, once any layer is open, and for good when the reader presses
  Pause. It never rotates under reduced motion, "Keep things still" or the "I'm overstimulated" levels (they all
  answer the same reduced-motion question, `src/ui/still.js`); there the reader moves with the arrows or by swiping.
- **Phone first.** A slide is one title, one line of at most about 30 words and one picture. A layer opens under
  its paragraph with a coloured edge; nesting stops indenting after four levels so text never gets narrow.
- **The base card does not grow.** In the pop-up and on the nutrient page the reader first sees exactly what they
  saw before, plus dotted underlines on the tappable phrases and a small row of dots for the carousel.

## Converting another card

1. Copy `src/refcards/iron.json` (an element) or `vitamin-b12.json` (a vitamin) as the template.
2. Set `base.from` to the definition the site already shows and mark two to four of its phrases.
3. Fill the slots that have something true to say. Write each tappable phrase's layer, then that layer's pathway,
   then the evidence layer with its experiments and caveats. Add the `short` layer.
4. Save each source's full text as `<cache>/<file>.txt` and copy quotes from that file.
5. Run the checker until it prints 0 problems, then hand the card to a checker that did not write it.
