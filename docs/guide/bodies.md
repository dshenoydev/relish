# Guide bodies: sources and lines

Each body the reader can pick has one short English line about itself (`src/guide/body-lines.json`). Hindi lines are written by relish-hindi. A line is only written from a source that was opened and read; if a claim cannot be sourced, it is dropped, not guessed.

## Region starts (`src/guide/look.js`)

- Region sets only the starting body. It comes from the browser's time zone (no location request, no address lookup), and it is stored on the device.
- India (`Asia/Kolkata`, `Asia/Calcutta`) starts on Cardamom. America (a list of US time zones) starts on Cinnamon. Anywhere else starts on Cardamom.
- A body the reader picked always wins, and a costume change alone does not count as a pick.
- The reader can switch region in the editor's "From your kitchen" row.

## Lines and sources

| Body | Line | Source (opened and read) |
|---|---|---|
| Cinnamon | Cinnamon is the inner bark of a tree, rolled into quills as it dries. | https://en.wikipedia.org/wiki/Cinnamon, read 26 Dec 2026: "Cinnamon is a spice obtained from the inner bark of several tree species from the genus Cinnamomum" and "metre-long cinnamon strips that curl into rolls ("quills") on drying." |

Not yet written (no source read yet, so no line): Cardamom, Star anise, Turmeric, Laddoo, Jalebi, Mochi, Samosa, Popcorn, Pretzel. The new spices (black mustard seed, cumin, dried red chilli, clove for India; vanilla pod, black peppercorn, smoked paprika or chilli pepper for America) are not drawn yet.
