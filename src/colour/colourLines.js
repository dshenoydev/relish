// "Why this colour" lines for food drop-downs (Ask B088).
// Each line is copied word for word from the site's own data file named in `source`.
// scripts/colour/check-colour-lines.mjs proves every line still appears verbatim in that file.
// A food with no entry here gets no line (no invented chemistry).
export const COLOUR_LINES = {
  apple: {
    line: "Red comes from anthocyanins, water-soluble pigments of the polyphenol family, which cells store in the vacuole.",
    source: "src/foods/life/apple/anatomy.json",
  },
  orange: {
    line: "The coloured outer peel is the layer you zest, and its colour comes from carotenoid pigments.",
    source: "src/foods/life/orange/anatomy.json",
  },
};

// Foods on the site whose colour is a named pigment (the set the check counts).
export const COLOUR_FOODS = ["apple", "orange"];
