// The reader situations the site can tailor for. Pure data (node tests import it).
// Each one is optional. "not sure" means no situation: the default text is shown.
// Labels are plain words, shown in the "because you said ..." chip.

export const SITUATIONS = {
  dining_hall: {
    id: "dining_hall",
    label: "a campus dining hall",
    answer: "Campus dining hall or meal plan",
  },
  shared_kitchen: {
    id: "shared_kitchen",
    label: "a shared kitchen",
    answer: "A shared kitchen (housemates or family)",
  },
  own_kitchen: {
    id: "own_kitchen",
    label: "your own kitchen",
    answer: "My own kitchen, I cook for myself",
  },
  someone_else: {
    id: "someone_else",
    label: "someone else cooking for you",
    answer: "Someone else usually cooks for me",
  },
  home_kitchen: {
    id: "home_kitchen",
    label: "a home kitchen you cook in every day",
    answer: "A home kitchen you cook in every day",
  },
};

// The first survey question (Q1) maps its answers to a situation id, or null.
// Only the two situations that have variants on the site are offered on the survey for now.
export const SURVEY_SETTING = ["dining_hall", "home_kitchen"];

export const Q1_ANSWERS = {
  dining_hall: "dining_hall",
  home_kitchen: "home_kitchen",
  mix: null,
  prefer_not: null,
};

export const SITUATION_IDS = Object.keys(SITUATIONS);
