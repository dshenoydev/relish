# Second-reader check, final-cards slice 1 (2026-12-26)
Checker: check-final-slice-1 (second reader). Cards: the six ids in checks/round-checks/final-check-1.txt.
Mechanical: every quote matched exactly in its sources-cache copy (script, whitespace-normalised); the 3 numbers
(bit: 2 values, 8 bits per byte; complex-number: 2 real dimensions) matched value, unit and conditions; paragraphs
all 60 words or fewer; no em dashes; short/why/how/elsewhere within limits; picture and drawing labels match alt text.

- bit | pass with fixes | marked voltage and byte in prose; general-knowledge note on phone storage (why, notKnown) | open: phone-storage claim not in cited text; byte and voltage need cards
- interference | pass with fixes | marked amplitude, phase, wave, coherence, frequency, double-slit; dropped unused superposition from terms | open: oil-film colour example is standard optics, not in cited text (flagged); six terms need cards
- complex-number | pass with fixes | whisk example was wrong (a whisk tip does not trace a vertical circle); replaced with clock second hand face-on; marked phase, imaginary, real numbers, interference | open: quarter-turn-by-i and phase-interference points are general knowledge (labelled)
- hamiltonian | pass with fixes | reworded the unclear "Although this is not the technical definition" sentence (quote kept exact); added Hamilton source to what-layer refs; marked kinetic and potential energy, eigenvalues, derivative, momentum, operator, pendulum; dropped unused laplacian | open: p-squared over 2m and the Schrodinger-in-time gloss are general physics (labelled)
- partial-differential-equation | pass with fixes | marked derivative, function, diffusion, ordinary differential equation; dropped unused laplacian | open: steak / heat-equation example is general physics (flagged); diffusion, function, derivative need cards
- dirac-equation | pass with fixes | skim said "became a base" of the Standard Model; source says "vital in the building of", reworded; labelled slow-speed limit and everyday-chemistry line as general knowledge; marked spin, antimatter, fine structure, spectral lines, standard model, special relativity, quarks | open: "common mistake" framing is not sourced; Pauli spin wave function named, no card
Resolve: `python tools/resolve.py` ends "157 cards, 7 errors, 27 terms with no card". The 7 errors are "not yet checked" on cards outside this slice (absolute-zero, bloch-sphere, chemical-bond, energy, kinetic-energy, potential-energy, zero-point-energy). None on this slice.
