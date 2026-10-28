// Little hand-drawn icons that sit over each step's words ("icons over paragraphs"). Pure decoration.
const I = (d, extra) => (
  <svg viewBox="0 0 32 32" className="st-ico">
    <path d={d} />
    {extra}
  </svg>
);
const G = {
  plate: I("M16 4 a12 12 0 1 0 0.01 0 Z M16 9 a7 7 0 1 0 0.01 0 Z"),
  clock: I("M16 4 a12 12 0 1 0 0.01 0 Z M16 9 V16 L21 19"),
  moon: I("M20 5 a11 11 0 1 0 7 17 a9 9 0 1 1 -7 -17 Z"),
  seed: I("M6 20 C6 10 16 4 26 6 C28 16 20 26 10 26 C8 24 6 22 6 20 Z M10 22 L20 12"),
  spark: I("M16 3 L19 13 L29 16 L19 19 L16 29 L13 19 L3 16 L13 13 Z"),
  bowl: I("M4 14 H28 C28 22 22 27 16 27 C10 27 4 22 4 14 Z M10 10 C10 7 13 7 13 4 M18 10 C18 7 21 7 21 4"),
  sun: I("M16 10 a6 6 0 1 0 0.01 0 Z M16 2 V6 M16 26 V30 M2 16 H6 M26 16 H30 M6 6 L9 9 M23 23 L26 26 M26 6 L23 9 M6 26 L9 23"),
  card: I("M7 4 H25 V28 H7 Z M11 10 H21 M11 15 H21 M11 20 H17"),
  jar: I("M9 6 H23 V9 C26 11 26 13 26 16 V25 C26 28 24 29 16 29 C8 29 6 28 6 25 V16 C6 13 6 11 9 9 Z"),
  basket: I("M3 13 H29 L26 27 H6 Z M8 13 C8 5 24 5 24 13 M11 17 V24 M16 17 V24 M21 17 V24"),
  phone: I("M10 3 H22 C23 3 24 4 24 5 V27 C24 28 23 29 22 29 H10 C9 29 8 28 8 27 V5 C8 4 9 3 10 3 Z M14 25 H18"),
  heart: I("M16 27 C6 20 3 14 6 9 C9 5 14 6 16 10 C18 6 23 5 26 9 C29 14 26 20 16 27 Z"),
  leaf: I("M5 27 C5 14 14 5 27 5 C27 18 18 27 5 27 Z M5 27 L18 14"),
  dot: I("M16 10 a6 6 0 1 0 0.01 0 Z M16 3 a13 13 0 1 0 0.01 0 Z"),
};
export const ICONS = {
  cover: [G.leaf, G.heart, G.dot],
  hunger: [G.plate, G.heart, G.clock, G.moon, G.bowl, G.leaf],
  gaps: [G.seed, G.dot, G.leaf, G.sun, G.seed],
  pairing: [G.heart, G.spark, G.clock, G.spark, G.heart],
  meals: [G.bowl, G.bowl, G.plate, G.sun, G.leaf, G.bowl],
  timing: [G.clock, G.plate, G.clock, G.moon, G.bowl, G.sun],
  myths: [G.card, G.card, G.dot],
  treats: [G.heart, G.jar, G.jar, G.heart, G.leaf, G.heart],
  shop: [G.basket, G.card, G.phone, G.jar, G.basket],
  coach: [G.phone, G.spark, G.leaf, G.dot, G.phone],
  finale: [G.leaf, G.basket, G.heart],
};
