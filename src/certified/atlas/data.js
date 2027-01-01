// Data for /certified/compare. Empty until nutrition-cert's sourced files are added here.
// Each number is { v, src, year } where src is a key in sources.js (a page that was read), and v is the value as the
// page gives it. A missing entry shows "Not published"; nothing is estimated here.
// Search interest is a separate, labelled proxy and never goes in POPULARITY.

// Keep this true: holder counts live in counts.js (official bodies only); "Lets you:" on each card comes from routes.js.
export const DATA_STATUS = "Holder counts are shown only where the official body publishes one; the rest say \"No official count published\". Counts over time, new holders each year, exam candidates and the activity-by-activity table are not filled in yet. Nothing is estimated.";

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
