// Data for /certified/compare. Empty until nutrition-cert's sourced files are added here.
// Each number is { v, src, year } where src is a key in sources.js (a page that was read), and v is the value as the
// page gives it. A missing entry shows "Not published"; nothing is estimated here.
// Search interest is a separate, labelled proxy and never goes in POPULARITY.

export const DATA_STATUS = "Holder counts, popularity and the what-it-enables matrix are not published yet. Each one shows \u201CNot published\u201D until a sourced figure is added here. Nothing is estimated.";

export const ACTIVITIES = [
  ["counsel", "Individual nutrition counselling"],
  ["mnt", "Medical nutrition therapy"],
  ["billing", "Insurance billing"],
  ["hospital", "Hospital work"],
  ["tube", "Tube and IV feeding"],
  ["labs", "Ordering labs"],
  ["title", "Protected title"],
  ["private", "Private practice"],
  ["sport", "Sport"],
  ["food", "Food service"],
  ["public", "Public health"],
  ["research", "Research"],
  ["teaching", "Teaching"],
];

// route id -> metric -> { v, src, year }
export const POPULARITY = {};
export const POPULARITY_METRICS = [
  ["holders", "Holders"],
  ["newPerYear", "New holders each year"],
  ["candidates", "Exam candidates"],
  ["passRate", "Exam pass rate"],
  ["perHead", "Holders per 100,000 people"],
];

// route id -> activity id -> { v: "yes" | "no" | "unclear", src }
export const MATRIX = {};
