// Pongal: the Festivities page entry. Same field shape as the Diwali entry in ../events.js.
// Sources: Events & Festivals in India (Ministry of Tourism), Hindu American Foundation Pongal page,
// and the Government of India 2027 holiday list.
// Makar Sankranti and Lohri have their own pages; the Pongal page does not repeat them.

export const pongal = {
  name: "Pongal",
  alsoCalled: "Thai Pongal (Tamil Nadu)",
  where: "Tamil Nadu, Andhra Pradesh, Karnataka, Puducherry, Sri Lanka and the diaspora",
  oneLine: "Pongal is rice cooked with milk in a clay pot until it spills over, then offered to the Sun God first. The name means “spilling over”. Around it, old things are cleared on Bhogi and the cattle are honoured on Maatu Pongal.",
  dateNote: "Government of India 2027 holiday list: Friday 15 January 2027 (restricted holiday). Drik Panchang (New Delhi) also gives 15 January. Treat the date as plus or minus one day.",
  meanings: [
    {
      t: "Pongal, the pot that boils over",
      w: "Fresh rice is cooked with milk in a clay pot and left to boil until it spills. The food is offered to the Sun God, and the festival thanks the Sun, Mother Earth and the farm animals.",
      v: "Primarily in Tamil Nadu, Andhra Pradesh, Karnataka and Puducherry, and also in Sri Lanka and among the diaspora.",
      src: "Events & Festivals in India, Ministry of Tourism (institutional); Hindu American Foundation, Pongal page (within tradition)",
    },
    {
      t: "Bhogi, the clearing fire",
      w: "Old household items are burned, and a puja is performed on the harvested paddy. It clears the house before the new season.",
      v: "Sources disagree on which day Bhogi falls. Events & Festivals in India counts it as the first of a four-day festival, with the rice cooked on the second day; another Hindu American Foundation article places Bhogi the day before Makar Sankranti.",
      src: "Events & Festivals in India (institutional); Hindu American Foundation, harvest article (within tradition)",
    },
    {
      t: "Maatu Pongal, honouring the cattle",
      w: "On the third day the cows are washed and decorated. The day includes jallikattu, the bull-taming sport.",
      v: "Many Hindus abstain from beef. The sources do not tie the cattle custom to a rule of Pongal.",
      src: "Events & Festivals in India (institutional); Hindu American Foundation (within tradition)",
    },
  ],
  menu: {
    serves: 6,
    main: {
      dish: "Pongal: rice cooked with milk in a clay pot",
      lighter: "Not given on this page.",
      note: "The sources describe the pot and the milk. They do not give a full ingredient list, so the amounts on this page are not from a source.",
    },
    sides: {
      dish: "Not given on this page.",
      lighter: "Not given on this page.",
    },
    sweet: {
      dish: "A sweet dish of rice and lentils, as the sources describe the festival’s sweets",
      lighter: "Not given on this page.",
      note: "The Hindu American Foundation harvest article names the dish as sweetened rice boiled with lentils. Its recipe is not given here.",
    },
  },
  lighter: [
    {
      what: "Milk in the pot",
      traditional: "Rice cooked with milk until it boils over.",
      change: "No lighter version of the pot is given on this page.",
      evidence: "The sources describe the pot and do not give a lighter version.",
    },
  ],
  gaps: [
    "The full ingredient list for the pot, and the regional variants, are not given on this page.",
    "Why the pot spills is not explained on this page; the sources describe the custom, not the cooking.",
  ],
  shopping: [
    "Fresh rice and whole milk, or a plant milk if you prefer",
    "A clay pot, as the sources describe",
    "Jaggery for the sweets, if you make them",
    "Your own choice of vegetables for a side",
  ],
  timeline: [
    "On the day, at the auspicious time your family uses: cook the rice and milk in the clay pot. Stay with it, because the boil-over is the point.",
    "As it boils, the family shouts “Pongalo Pongal!”, as the Events & Festivals in India page describes.",
    "When it spills, offer it to the Sun God first. Then share it with the family.",
  ],
  veg: "The sources describe the pot of rice and milk. They do not say whether every family’s table is vegetarian. Many Hindus abstain from beef (Hindu American Foundation, within tradition).",
  hard: "Festival days can be hard. Eat a smaller plate first, and step away when you need to. Nothing here is a rule.",
  sources: [
    { n: "Events & Festivals in India, Ministry of Tourism, Pongal", k: "institutional", read: "read in full" },
    { n: "Hindu American Foundation, Pongal", k: "within tradition", read: "read in full" },
    { n: "Government of India, Holidays 2027 (DoPT circular, copy via Department of Posts)", k: "official", read: "read in full; weekday confirmed" },
  ],
};
