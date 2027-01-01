# Independent check: preview/index.html (read-only review)

Scope: D:\scratch\relish-depth\preview\index.html, 8 hash routes, 390 px and 1280 px. No file under preview\ was edited. Screenshots were written to D:\scratch\relish-depth\shots-check\. One Edge (puppeteer-core) browser was used, run through heavy.py, and closed. Raw facts are in D:\scratch\tmp\claude\s\333339493401\scratchpad\preview-check-results.json. The checker script is D:\scratch\tmp\claude\s\333339493401\scratchpad\preview-check.mjs.

## Method and limits

- Measured for all 16 route/width pairs: horizontal scroll, off-screen elements, stray "undefined"/"NaN" text, uncaught page or console errors, and every gloss button (button.gl).
- Looked at the screenshots: all 8 at 390 px, and 3 at 1280 px (ring-that-does-not-fit, rings-and-proteins, magnesium-in-chlorophyll). The other five 1280 px shots (landing, six-carbon-ring, ring-strain, orange-pigment, absolute-binding-free-energy) were measured but not viewed. The images were downscaled for viewing, so small-print detail is not fully judged.
- Screenshots are full-page captures. Fixed or sticky bars can appear at a fixed height in these captures, so some overlap I saw may be a capture artifact. I did not take viewport-only screenshots at scroll positions to confirm.
- Figures inside closed "Go deeper" accordions have zero size in the DOM until opened. I confirmed their captions and credits in the DOM but did not open those accordions visually.
- I did not fetch RCSB, PubMed or any other source. The PDB IDs, PMC numbers and chemistry in the gloss text were checked against general knowledge, not against the live records.

## Per-route results

| Route | 390 px | 1280 px |
|---|---|---|
| landing (no hash) | Layout PASS. No horizontal scroll. Note: a white bar crosses the area between card 1 and card 2 and seems to cover the "2 · Ring strain" heading. Likely a fixed-bar capture artifact, not verified. | Measured PASS (no horizontal scroll, no errors). Shot not viewed. |
| #/six-carbon-ring | PASS on measures. Note: the same white bar crosses the text under the structure figure. Possible artifact, not verified. | Measured PASS. Shot not viewed. |
| #/ring-strain | PASS on measures. Note: the same white bar crosses the card just below the figure. Possible artifact, not verified. | Measured PASS. Shot not viewed. |
| #/rings-and-proteins | PASS on measures. Note: the figure caption "Caffeine (CFF) lying flat against phenylalanine 168..." is partly hidden behind the white bar at the figure's base. Possible artifact, not verified. Gloss finds "A2A" (see gloss section). | PASS. Figure, captions and data rows render. Gloss finds "A2A". |
| #/orange-pigment | PASS on measures. Note: the white bar crosses the area under the figure. Possible artifact, not verified. | Measured PASS. Shot not viewed. |
| #/magnesium-in-chlorophyll | PASS. Gloss button click test works (see click tests). Note: this page has 48 gloss buttons, including "II" and "III". Context not checked. | PASS. Readable, no overflow. |
| #/ring-that-does-not-fit | PASS on measures. Note: the white bar crosses the figure caption "Benzene (BNZ) in the buried L99A hole..." and the text under it. Possible artifact, not verified. | PASS. Figure and caption are clear. |
| #/absolute-binding-free-energy | PASS on measures. Note: the white bar crosses the "Why it matters" text. Possible artifact, not verified. | Measured PASS. Shot not viewed. |

Measured on every route, at both widths: scrollWidth equals clientWidth (no sideways scroll). No stray "undefined", "NaN" or "[object" text. No page or console errors. One element, an "ASIDE" (probably the off-canvas detail sheet), sits at right=1744 px, which is outside the 1280 px viewport. It is hidden off-canvas and causes no scroll, so I am not counting it as a defect.

## Click tests (390 px)

- #/ring-strain, "Why it is so": PASS. Opens and shows readable text: "A carbon with four single bonds wants them 109.5 degrees apart..." Screenshot: D:\scratch\relish-depth\shots-check\click-ring-strain-390-dropdown.png
- #/magnesium-in-chlorophyll, "GLU" gloss button: PASS. The sheet opens with "WHAT THIS LABEL MEANS / GLU / Glutamate (glutamic acid), three-letter code GLU: an amino acid whose side chain ends in a carboxylate group that carries a negative charge at body pH." Screenshot: D:\scratch\relish-depth\shots-check\click-magnesium-390-gloss.png

## Gloss accuracy

| Entry | Verdict | Note |
|---|---|---|
| RCSB | Right | The expansion and the description of the Protein Data Bank are correct. PDB codes are four characters, and 181L is a real entry. |
| ITC | Right | The method description is correct. The heat measured gives binding strength, though it also gives enthalpy and stoichiometry; the gloss is fine for plain words. |
| GLU | Right | Carboxylate side chain, negative at body pH. |
| GLN | Right | Neutral amide. |
| VAL | Right | Small, branched, nonpolar. |
| T4L | Right | Enzyme from bacteriophage T4, common test protein. |
| III | Right | Fe(III) has given up three electrons. |
| II | Right as a definition, risky in use | The definition is right for metal names. The gloss fires on any standalone "II" token, so a non-metal use such as "Phase II" would get the oxidation-state text. Context on the magnesium page was not checked. |
| PMC numbers | Right | PubMed Central article ID. |
| PDB residue labels (`^A\d{2,4}$`) | Imprecise | The text says the number is "the residue's position in that file". The number is the author's residue numbering, which can skip numbers. It is not always a file position. |
| Mutation labels (`^[A-Z]\d+[A-Z]$`) | Wrong for "A2A" | The rule glosses "A2A" on #/rings-and-proteins as "amino acid A at position 2 swapped for A". A2A is the adenosine A2A receptor. This is a false positive. The rule also matches any token of that shape, so the gloss should be limited or a dictionary entry added. Real mutations (L99A, M102Q) are glossed correctly. |
| Atom names (`^O[ED]\d$`) | Incomplete | Correct for OE1/OE2 (glutamate, glutamine). "D for aspartate" leaves out asparagine, which also uses OD1/OD2. |

## Dropped-content check

- #/ring-that-does-not-fit: PASS. "Why it is so" (457 characters of text) and "Same idea elsewhere" (189 characters) are both in the DOM inside closed details elements, including the text "Merski and Shoichet describe such cavities as 'typically buried from solvent'". The L99A figure (PDB 181L) is visible, with caption "Benzene (BNZ) in the buried L99A hole of T4 lysozyme, cut-out from PDB 181L", credit "Protein Data Bank entry 181L, as deposited", and CC0 licence text. The second figure (PDB 1LI2, in the "if-different" accordion) is in the DOM with caption and credit but closed, so it has zero size until opened.
- #/rings-and-proteins: PASS. "Why it is so" (435 characters) and "Same idea elsewhere" (151 characters) are in the closed details. The caffeine/A2A figure (PDB 5MZP) is visible, with caption, credit and CC0 text. The benzene/T4 lysozyme figure (PDB 181L, "1.8 Å measured") is in the "proteins" accordion with caption and credit, closed.

## Screenshots

All under D:\scratch\relish-depth\shots-check\:
- landing-390.png, landing-1280.png
- six-carbon-ring-390.png, six-carbon-ring-1280.png
- ring-strain-390.png, ring-strain-1280.png
- rings-and-proteins-390.png, rings-and-proteins-1280.png
- orange-pigment-390.png, orange-pigment-1280.png
- magnesium-in-chlorophyll-390.png, magnesium-in-chlorophyll-1280.png
- ring-that-does-not-fit-390.png, ring-that-does-not-fit-1280.png
- absolute-binding-free-energy-390.png, absolute-binding-free-energy-1280.png
- click-ring-strain-390-dropdown.png, click-magnesium-390-gloss.png

## Not checked

- Visual check of five 1280 px shots (landing, six-carbon-ring, ring-strain, orange-pigment, absolute-binding-free-energy).
- Whether the white bar is a real fixed overlay. Needs viewport-only screenshots at scroll positions.
- Figures inside closed accordions, opened and viewed.
- Context of "II" in the magnesium text.
- Contrast and font-size rules (this was not in the brief; the contrast diagnostic script was not run).
- Live source records (RCSB, PubMed) for any figure or gloss claim.
- Any hover or keyboard behaviour.
