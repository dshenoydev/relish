// Pongal: the Festivities page entry. Same field shape as the Diwali entry in ../events.js.
// Sources: utsav.gov.in (Government of India cultural portal, saved page), Hindu American Foundation Pongal page (saved),
// the Government of India 2027 holiday list (saved copy), and one systematic review of lactose (abstract only).
// Makar Sankranti and Lohri have their own pages; the Pongal page does not repeat them.

export const pongal = {
  name: "Pongal",
  alsoCalled: "Thai Pongal (Tamil Nadu, Andhra Pradesh, Karnataka, Puducherry, Sri Lanka and the diaspora)",
  oneLine: "Pongal is rice cooked with milk in a clay pot until it spills over, then offered to the Sun God first. The name means “spilling over”. Around it, old things are cleared on Bhogi and the cattle are honoured on Maatu Pongal.",
  dateNote: "Government of India 2027 holiday list: Friday 15 January 2027 (restricted holiday). Drik Panchang (New Delhi) also gives 15 January. Treat the date as plus or minus one day.",
  meanings: [
    {
      t: "Pongal, the pot that boils over",
      w: "Fresh rice is cooked with milk in a clay pot and left to boil until it spills. The food is offered to the Sun God, and the festival thanks the Sun, Mother Earth and the farm animals.",
      v: "Primarily in Tamil Nadu, Andhra Pradesh, Karnataka and Puducherry, and also in Sri Lanka and among the diaspora.",
      src: "Government of India cultural portal, utsav.gov.in (institutional); Hindu American Foundation, Pongal page (within tradition)",
    },
    {
      t: "Bhogi, the clearing fire",
      w: "Old household items are burned, and a puja is performed on the harvested paddy. It clears the house before the new season.",
      v: "Sources disagree on which day Bhogi falls. utsav.gov.in counts it as the first of a four-day festival, with the rice cooked on the second day; another Hindu American Foundation article places Bhogi the day before Makar Sankranti.",
      src: "utsav.gov.in (institutional); Hindu American Foundation, harvest article (within tradition)",
    },
    {
      t: "Maatu Pongal, honouring the cattle",
      w: "On the third day the cows are washed and decorated. The day includes jallikattu, the bull-taming sport.",
      v: "Many Hindus abstain from beef. The cow’s standing is the context here; it is not a rule of Pongal itself.",
      src: "utsav.gov.in (institutional); Hindu American Foundation (within tradition)",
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
      note: "utsav.gov.in describes a sweet dish made of rice and lentils eaten at the festival; its name and recipe are not given.",
    },
  },
  lighter: [
    {
      what: "Milk in the pot",
      traditional: "Rice cooked with milk until it boils over.",
      change: "For adults with lactose malabsorption, most tolerate about 12 to 15 g of lactose in one sitting, roughly a cup of milk. Plant milk is an option if lactose is a problem.",
      evidence: "From the abstract of one systematic review of 36 randomised studies (Shaukat et al. 2010). The lactose in this pot was not measured.",
    },
  ],
  gaps: [
    "The full ingredient list for the pot, and the regional variants, are not given on this page.",
    "Why the pot spills is not explained on this page; the sources describe the custom, not the cooking.",
    "Tamil-language and other-language pages were not read. Every source on this page is in English.",
  ],
  shopping: [
    "Fresh rice and whole milk, or a plant milk if lactose is a problem",
    "A clay pot, as the sources describe",
    "Jaggery and sesame for the sweets, if you make them",
    "Your own choice of vegetables for a side",
  ],
  timeline: [
    "On the day, at the auspicious time your family uses: cook the rice and milk in the clay pot. Stay with it, because the boil-over is the point.",
    "As it boils, the family shouts “Pongalo Pongal!”, as utsav.gov.in describes.",
    "When it spills, offer it to the Sun God first. Then share it with the family.",
  ],
  veg: "The sources describe the pot of rice and milk as the festival’s main food. They do not say whether every family’s table is vegetarian. Many Hindus abstain from beef (Hindu American Foundation, within tradition).",
  hard: "Festival days can be hard. Eat a smaller plate first, and step away when you need to. Nothing here is a rule.",
  sources: [
    { n: "Government of India cultural portal, utsav.gov.in, Pongal", k: "institutional", read: "read in full, from the saved page" },
    { n: "Hindu American Foundation, Pongal", k: "within tradition", read: "read in full, from the saved page" },
    { n: "Government of India, Holidays 2027 (DoPT circular, copy via Department of Posts)", k: "official", read: "read in full from a scanned copy; weekday checked" },
    { n: "Shaukat et al. 2010, lactose management, systematic review", k: "systematic review", read: "abstract only" },
  ],
};
