# Game C: spot the modification site

**What this game is.** A post-translational modification (PTM) is a small chemical tag that a cell's enzymes add to a protein after the protein has been built from its gene. The tag changes what the protein does: a phosphate (PO4, one phosphorus with four oxygens) adds two negative charges (general chemistry, not sourced here), so a neighbouring positive residue is pulled in (general chemistry, not sourced here); an acetyl group (a CH3-C=O cap) removes a positive charge from a lysine (general chemistry, not sourced here); a sugar chain changes how the protein folds and sticks to other molecules (general chemistry, not sourced here). In each round you see a short stretch of a human nutrient protein, about 25 amino acids long, with one residue marked by its position number. You guess which tag sits there. The reveal then shows what the curated record says.

**Where the data comes from.** Every round comes from UniProt (the Universal Protein Resource, a curated protein database run by a consortium; licence CC BY 4.0, Creative Commons Attribution, which requires credit: "UniProt Consortium, CC BY 4.0"). The file is `data.json` beside this README. It was built from `analysis/ptm.json`, which was itself pulled from UniProt's REST interface (its web-address API) on 2026-12-29 and filtered by `analysis/ptm.py`.

## What is in the set

57 human proteins from the six nutrient groups (calcium, iron, zinc, selenium, vitamin C, vitamin K), as listed in `analysis/ptm.json`; 44 of them carry at least one round. A "round" is one experimental site (one protein, one position, one residue) read as one modification type. The 231 rounds cover 228 distinct sites: K265 of P02452, K177 of P08123 and T205 of P00740 each have two rounds, one per type UniProt names at that residue, so the same position is asked twice. Counts below are distinct sites (same protein, same position, same type), not record lines.

| Type | Residue it sits on | Distinct experimental sites | Rounds |
|---|---|---|---|
| phosphorylation | S, T, Y (serine, threonine, tyrosine) | 72 | 72 |
| gamma-carboxylation | E (glutamate) | 54 | 54 |
| glycosylation | N, T, S (mostly N) | 52 | 52 |
| acetylation | K, A, M, S, T, G | 31 | 31 |
| hydroxylation | P, D, K, N | 21 | 21 |
| acylation | K | 1 | 1 (see the note below) |

Rule: a type becomes rounds only if it has at least 3 distinct experimental sites. Five of the six types pass. Acylation has one site (K64 of calreticulin, P27797). Its round was filed under hydroxylation until 2026-12-29, when UniProt's name for the site was read as an acyl group (see the wrong-answer table). The round is kept as acylation, but it is below the 3-site threshold, and this README says so rather than hiding it.

### Not enough sites to make a round

These entries are in `data.json` under `thin_types`, each with its status `not-found` and the search that was run.

- **ubiquitination**: 1 distinct site (K39 of transferrin receptor, TFRC). Not enough sites in UniProt to make a round.
- **nitrosylation**: 1 distinct site (C94 of haemoglobin beta, HBB). Not enough sites in UniProt to make a round.
- **oxidation**: 2 distinct sites (both allysine, a lysine turned into an aldehyde, in collagen chains). Not enough sites in UniProt to make a round.
- **methylation**: the record count is 3, but only 2 distinct sites (K116 of calmodulin appears twice with two names, trimethyl and monomethyl; K558 of albumin). Not enough sites in UniProt to make a round.

### Not rounds: predicted and by similarity

These are kept in two separate lists in `data.json` (`not_rounds`). They are never game rounds, and each entry is marked `not-found`.

- **By similarity** (214 entries): UniProt transfers the site from another species' experimental record. The site is real in that species; in the human protein it is inferred.
- **Predicted** (39 entries): UniProt lists the site with no experimental evidence at all, usually from an automatic method.

## The reveal after each guess

Each round shows, after the guess:

- **Enzyme**, only if UniProt names it ("by ..."); otherwise "not stated in the UniProt record".
- **Evidence codes**. An evidence code says how a claim was made. ECO (Evidence and Conclusion Ontology, the list of evidence-type names UniProt uses) codes used here, with the names exactly as the ontology file gives them:
  - ECO:0000269 = experimental evidence used in manual assertion (a curator read the paper).
  - ECO:0007744 = combinatorial computational and experimental evidence used in manual assertion.
  - ECO:0000255 = match to sequence model evidence used in manual assertion. **Correction:** an earlier version of this README glossed ECO:0000255 as "an automatic prediction, found only on predicted entries". That gloss was wrong. ECO:0000255 is a manual assertion. The automatic variant is ECO:0000256, which this game does not use. ECO:0000255 appears on 61 rounds, all of them experimental sites (for example the gamma-carboxylation sites of UniProt entry P00734).
  
  The names come from the ECO ontology file on GitHub; see "Licence" below.
- **Detection method**, when the paper's text names one (mass spectrometry, the weighing of peptide fragments by mass-to-charge ratio, general chemistry, not sourced here; protein sequencing, general chemistry, not sourced here; X-ray crystallography, general chemistry, not sourced here; nuclear magnetic resonance, general chemistry, not sourced here; mutating the residue). If none is named, the reveal says so.
- **Number of studies, targeted vs large-scale**. "Targeted" means a paper that studied this site; "large-scale" means a screen of many sites at once. A site found only in large-scale screens is a weaker claim than one a targeted paper set out to test.
  - **The large-scale rule (as the build uses it).** `analysis/ptm.py` counts a PubMed paper as large-scale when its UniProt reference text contains the words LARGE SCALE ANALYSIS. The script also has a second check, for the ECO:0007744 code on that paper's evidence line. In this set every paper with an ECO:0007744 line also carries the LARGE SCALE ANALYSIS text, so the reference text is the working rule. The ECO code is not the rule, and it is not a UniProt flag for large-scale studies; the ECO name above is the only meaning it has.
- **Ambiguous rounds.** Sometimes UniProt gives one residue two or more alternate names, for example one lysine listed both as 5-hydroxylysine and as an O-linked sugar. Such a round is marked `ambiguous: true`. The reveal lists every UniProt name at that residue, and every game type among them is accepted as correct (the `accept` list in `data.json`). The alternates that are not game types (for example succinylation or glycation) are shown in the reveal but are not accepted as answers. Ten rounds are marked: `P02452-265` (two rounds), `P08123-177` (two rounds), `P00740-205` (two rounds), `P0DP23-022`, `P00441-123`, `P69905-017`, `P68871-145`.
- **Status**: `established` for every round (each has an experimental record). The other two labels are defined below.
- **UniProt link**: `https://www.uniprot.org/uniprotkb/<accession>/entry`.

### The three status labels (kept apart everywhere)

- **established**: an experimental record exists in UniProt for this site.
- **not-found**: we searched and found no experimental record; the search is written next to it. Predicted and by-similarity entries carry this label.
- **open**: an actively unknown question, with who is working on it. No item in this unit carries `open`; open questions belong to the live-debates cards, not to the site list.

## Numbering

Positions count the first methionine (M), as UniProt does. For calmodulin (accession P0DP23, gene CALM1) most papers number from the mature protein, which is one less; the calmodulin rounds say so in their `note`.

## Common wrong answers, residue by residue

Counts and the UniProt names quoted here come from `analysis/ptm.json` (distinct sites), which was pulled from UniProt. Each name is a UniProt record name; the site and accession are given. Any chemistry sentence that is not a UniProt name is labelled **general chemistry, not sourced here**: it is textbook background that this unit has not checked against a cited passage.

| Residue | Its real type in our set (UniProt name) | Common wrong answer | Plain-words reason |
|---|---|---|---|
| **S** serine | phosphorylation 51 ("Phosphoserine"); glycosylation 4 ("O-linked (Glc...) serine" and similar); acetylation 3 ("N-acetylserine", at position 2 of P20472, P02792 and P00918) | glycosylation, acetylation | UniProt names the acetyl sites "N-acetylserine" (P20472, P02792, P00918). The "N" means the nitrogen at the start of the chain, not the serine's side-chain -OH (general chemistry, not sourced here). UniProt names the sugar sites "O-linked (Glc...) serine" (P08709, P00740). The sugar is joined through an oxygen (general chemistry, not sourced here). Why a phosphate and a sugar differ in size and charge: general chemistry, not sourced here. |
| **T** threonine | phosphorylation 16 ("Phosphothreonine"); glycosylation 8 ("O-linked (GalNAc...) threonine"); acetylation 1 ("N-acetylthreonine", P02794 position 2) | glycosylation | Threonine, like serine, has an -OH on its side chain (general chemistry, not sourced here). The count is sourced: in this set sugars sit on T more often than on S (8 distinct sites against 4), so a glycosylation guess on T is the more likely one. |
| **Y** tyrosine | phosphorylation 5 ("Phosphotyrosine"). Also recorded, but not game types: nitration 2 ("3'-nitrotyrosine", P16615 Y294 and Y295, targeted study) and sulfation 1 ("Sulfotyrosine", P00740 Y201) | glycosylation, acetylation | Tyrosine's -OH sits on a benzene ring, which makes it a phenol (general chemistry, not sourced here). In a round, a tyrosine is always phosphorylation: the nitro and sulfo sites stay in `analysis/ptm.json` and are not made into rounds because they are not game types. |
| **K** lysine | acetylation 17 ("N6-acetyllysine"); acylation 1 ("N6-(2-hydroxyisobutyryl)lysine", P27797 K64); glycation 31 ("N-linked (Glc) (glycation) lysine", not a game type); glycosylation 2 and hydroxylation 2 ("O-linked (Gal...) hydroxylysine; alternate" and "5-hydroxylysine; alternate", both at P02452 K265 and P08123 K177, see ambiguous rounds); methylation 2 ("N6-methyllysine", "N6,N6,N6-trimethyllysine"; P0DP23 K116 and P02768 K558); oxidation 2 ("Allysine", P02452 K170 and P08123 K84); sumoylation 4 distinct sites ("Glycyl lysine isopeptide (Lys-Gly) (interchain with G-Cter in SUMO)"); ubiquitination 1 (the same kind of name, "...in ubiquitin", P02786 K39); other 1 ("N6-succinyllysine", P00441 K123, alternate) | ubiquitination (for acetyl); acetylation (for ubiquitin, methyl or glycation) | The side chain of lysine ends in an amine, which is positive at neutral pH (general chemistry, not sourced here). "N6" in UniProt's names ("N6-acetyllysine", P27797) is that amine's position on the side chain (general chemistry, not sourced here). Acetyl caps the amine and removes its positive charge; methyl adds CH3 and keeps the charge (general chemistry). UniProt names the ubiquitin site "Glycyl lysine isopeptide (Lys-Gly) (interchain with G-Cter in ubiquitin)" (P02786, Q16665). The bond joins the lysine's amine to the end glycine of a whole small protein (general chemistry, not sourced here). Glycation is a sugar joined to the amine without an enzyme (general chemistry, not sourced here; not a game type). |
| **N** asparagine | glycosylation 37 ("N-linked (GlcNAc...) asparagine"); hydroxylation 1 ("(3S)-3-hydroxyasparagine", Q16665 N803) | phosphorylation | UniProt names the site "N-linked (GlcNAc...) asparagine" (P00740, P02452, P02786, P27797). The sugar is joined to the asparagine's nitrogen, its amide nitrogen (general chemistry, not sourced here). Phosphate needs a free -OH to bond to, and an asparagine side chain has no -OH to start with (general chemistry, not sourced here). |
| **E** glutamate | gamma-carboxylation 54 ("4-carboxyglutamate"; one "partial" entry at P02818 position 68) | hydroxylation (the acid cousin D) | UniProt names the tag "4-carboxyglutamate" (P00734, P00740, P02818). A second carboxyl group (COOH) is added to the side chain, so the residue has two acid groups (general chemistry, not sourced here). Why two acid groups grip calcium: general chemistry, not sourced here. Only this tag is recorded on E in the set. |
| **D** aspartate | hydroxylation 4 ("(3R)-3-hydroxyaspartate") | gamma-carboxylation | UniProt names the tag "(3R)-3-hydroxyaspartate" (P00740). An -OH is added to the side-chain carbon (general chemistry, not sourced here). Aspartate is the shorter acid cousin of glutamate (one fewer carbon in the side chain; general chemistry, not sourced here). The E tag is the wrong one for D in this set. |
| **P** proline | hydroxylation 14 ("4-hydroxyproline") | glycosylation, phosphorylation | UniProt names the tag "4-hydroxyproline" (P02452, Q16665). An -OH sits on a carbon of the ring (general chemistry, not sourced here). Proline's nitrogen is part of the ring, so it is a secondary amine (bonded to two carbons, and still able to carry a tag; general chemistry, not sourced here). No phosphorylation or glycosylation is recorded on P in the set. |
| **A** alanine, **M** methionine, **G** glycine | acetylation: A 5 ("N-acetylalanine"), M 4 ("N-acetylmethionine"), G 1 ("N-acetylglycine"). All sit at chain position 1 or 2. | phosphorylation | UniProt names these "N-acetylalanine" (P00441, P0DP23), "N-acetylmethionine" (P02794) and "N-acetylglycine" (P20020, Q14872). The acetyl is on the nitrogen of the first residue (general chemistry, not sourced here). Alanine, methionine and glycine have no side-chain -OH (general chemistry, not sourced here), so phosphate has nothing to bond to. |
| **C** cysteine | nitrosylation 1 ("S-nitrosocysteine", P68871 C94) | oxidation | UniProt names the tag "S-nitrosocysteine" (P68871, Q16665). A nitric oxide group (NO) is bonded to the sulfur (general chemistry, not sourced here). Oxygen bonded to the same sulfur would be an oxidation (general chemistry, not sourced here). Oxidation is not recorded on C in this set; its only oxidation is allysine on lysine. |
| **R** arginine | glycosylation 1 ("(Microbial infection) N-beta-linked (GlcNAc) arginine", Q16665 R18) | methylation | Arginine's guanidinium group is positively charged (general chemistry, not sourced here). Methylation is recorded only on lysine in this set (`types.methylation` in `analysis/ptm.json`), so a methylation answer on R is wrong for this data. |

## Checks made before saving

- **Windows, all 231 rounds (checked 2026-12-29).** Each window equals the UniProt sequence slice in `data/downloads/ptm/<accession>.json` (the cached UniProt REST record); the residue at the shown position equals the sequence residue; and each window is 25 residues centred on the site, cut short only where the site is within 12 residues of a protein's end. The check passes for every round. **Note:** the repo has no script that writes `data.json`; this check was run by hand (a scratch script, not in the repo) after the 2026-12-29 fixes. Treat it as a one-off check, not a build step, until a build script exists.
- **Retype and ambiguity (2026-12-29).** Round `ptm-P27797-064-hydr` is now `answer_type: acylation`; the round id still says `hydr` for continuity. `analysis/ptm.py` now sorts the name "2-hydroxyisobutyryl" (which contains "hydroxy") as an acylation, so it is no longer counted as a hydroxylation.
- No PhosphoSitePlus string, link or data appears in `data.json` (see "Licence").

## Licence and what was not used

- **UniProt**: CC BY 4.0. Shown with credit. Records filtered and regrouped by us.
- **ECO ontology** (evidence code names): read from `eco.obo` in the GitHub evidenceontology repository (data-version 2026-12-15). Its licence is CC0 1.0 (public domain; no attribution required). The row is in `DATA.md` under the heading ECO.
- **PhosphoSitePlus**: not opened, downloaded or shown. Its user agreement (recorded in `DATA.md`) bars showing its data.
- **dbPTM, GlyGen, GlyConnect**: not used here (see `DATA.md`).
- **Gene Ontology**: holds no per-residue sites, so it is not used in this game.

## Files

- `data.json`: the rounds (`rounds`), the type summary (`types`), the thin-type entries (`thin_types`), and the predicted and by-similarity lists (`not_rounds`). Ambiguous rounds carry `ambiguous`, `accept`, `ambiguous_note` and `reveal.alternates`.
- This README.
