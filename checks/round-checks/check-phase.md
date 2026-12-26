# Second-reader check: phase card and tooltips (2026-12-26)

Checker: check-phase (second reader). Did not write these files. Read FORMAT.md, CHECK-BRIEF.md, CARD-STANDARD.md.

Verdict for molecules/phase.json: **pass with fixes**. Tooltips: **10 spot-checked, 3 fixed**.

## Most serious first

1. **Wrong source pointer (fixed).** depth.numbers[2] (1000 Hz) pointed at sources[1], the phase article. Its quote ("For frequencies below 1000 Hz...") is in the sound-localization copy. Re-pointed to sources[4]. Before the fix, the quote check failed for this number.
2. **Unsourced example presented as fact (fixed).** The "where" layer headphone account had no saved copy, and its refs pointed at the phase article, which does not discuss headphones. Now labelled "Example (simplified, no saved source yet)", with refs []. The sentence "The same arithmetic runs in any room..." remains unsourced (open).
3. **Quote not exact (fixed).** The "what" layer said "Wikipedia's wording is ... covered up to a given moment". The saved copy says "up to t". Reworded so it is no longer presented as a quotation.
4. **Condition added by us (fixed).** The 180-degree number said "sinusoidal signals of the same frequency"; the saved passage says "For sinusoidal signals" only. Restated.
5. **Tooltips overstated (fixed).** voltage: the source limits the definition to a static electric field; derivative: the source says "when it exists"; antimatter: the source says "In theory" for equal mass. Each reworded to 20 words or fewer (voltage 20, derivative 19, antimatter 19).

## Checks passed

- phase.json: all 6 quotes (sources) and both number quotes (360, 180) are found in their saved copies by script (whitespace-normalised). The 1000 Hz quote is found after the ref fix.
- Values, units and conditions: 360 degrees, 180 degrees, 1000 Hz match the passages. The 360 and 180 values are a 2-pi and pi-radian restatement of the same passage.
- Markers: every [[id|words]] resolves (interference, now also on "destructive interference").
- Layer paragraphs: all at most 55 words (maximum 55 in if-different; limit 60).
- No em dashes or en dashes in phase.json or tooltips.json.
- Body example: the ear example is labelled as the body example. Its direction (a sound from the left reaches the left ear first) is the mirror of the cited right-side statement and is correct. The phase-delay reading below about 1000 Hz matches "mainly ITDs are evaluated (phase delays)".
- Media: molecules/media/phase/relish-drawing.svg exists; it is a house drawing (no third-party image).
- python tools/resolve.py: 158 cards, 0 errors, 31 terms with no card. The one earlier error ("not yet checked by a second reader") cleared when depth.check was set.

Tooltips spot-check (10 of 31, random seed 26):
spectral-line (pass), voltage (fixed), derivative (fixed), real-number (pass), vector-space (pass),
imaginary-number (pass), quantum-harmonic-oscillator (pass), pendulum (pass), antimatter (fixed), classical-mechanics (pass).
All 31 tooltips are 20 words or fewer; all source files exist.

## Open (not settled here)

- wave, frequency, amplitude, crest, trough are used unmarked in the phase body text. They are in depth.needs, have no card, and "wave" and "frequency" have tooltips only.
- "The same arithmetic runs in any room with two speakers" is unsourced.
- The playground-swing analogy is unsourced (it sits in the elsewhere field as an analogy).
- "The bands of interference are simply..." holds for two equal-amplitude sources; the saved copy does not say "simply".
- The headphone account is a simplification; no product or active-noise-cancellation source is saved.
- Tooltips not sampled (21 of 31) are unchecked.
