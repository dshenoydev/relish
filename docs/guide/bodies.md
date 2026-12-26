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

| Cumin | Cumin is the dried seed of a herb in the parsley family. | https://en.wikipedia.org/wiki/Cumin, read 26 Dec 2026: "Cumin is the dried seed of the herb Cuminum cyminum, a member of the parsley family." Regional claim (north and coriander) dropped: not stated on the page. |
| Black mustard seed | Black mustard seeds are a common spice, and Indian cooks use them in curry, where they are called rai. | https://en.wikipedia.org/wiki/Black_mustard (redirects to Rhamphospermum nigrum), read 26 Dec 2026: "It is cultivated for its dark-brown-to-black seeds, which are commonly used as a spice." and "The seeds are commonly used in Indian cuisine, for example in curry, where it is known as rai." Regional claim (south and east, curry leaf) dropped: not stated. |
| Dried red chilli | Chilli peppers are the fruits of Capsicum plants, and drying lets them be kept through the winter. | https://en.wikipedia.org/wiki/Chili_pepper, read 26 Dec 2026: "Chili peppers are the shiny, brightly coloured fruits of species of Capsicum." and "Drying enables chilies grown in temperate regions to be used in winter." |
| Clove | Cloves are the flower buds of a tree, dried before use. | https://en.wikipedia.org/wiki/Clove, read 26 Dec 2026: "Cloves are the aromatic flower buds of a tree in the family Myrtaceae, Syzygium aromaticum." and "The unopened flower buds are harvested and dried to produce the spice." The page does not mention India, so the line says nothing about India. |
| Vanilla pod | Vanilla is the seed pod of an orchid, and the plant needs pollinating to set a pod. | https://en.wikipedia.org/wiki/Vanilla, read 26 Dec 2026: "Vanilla is a spice derived from orchids of the genus Vanilla, primarily obtained from the seed pods" and "Vanilla is not autogamous, so pollination is required to produce the pods." The curing steps were read only as a model summary, so they are not in the line. |
| Black peppercorn | Black pepper is the unripe green fruit of the pepper plant, cooked briefly in hot water before it dries. | https://en.wikipedia.org/wiki/Black_pepper, read 26 Dec 2026: "Black pepper is produced from the still-green, unripe drupe of the pepper plant." and "The drupes are cooked briefly in hot water, both to clean them and to prepare them for drying." |

Not yet written (no source read yet, so no line): Cardamom, Star anise, Turmeric, Laddoo, Jalebi, Mochi, Samosa, Popcorn, Pretzel. The new spices are being drawn (see the table above for their sources). Smoked paprika is not sourced yet and is not in this round.

## Smoked paprika (America, not yet a body)
Source read: Pimentón de la Vera PDO specification (UK Government copy, `Pimenton_de_la_Vera_DOP_20.pdf`, read in full text). It says the product is ground from peppers "dried with holm oak and/or oak wood", and that the drying is "smoke-drying", taking "10 to 15 days", the fruit going "from 80% moisture content to less than 15%". No body is added yet; the sprite work is paused by the sprite session's ownership of models.
