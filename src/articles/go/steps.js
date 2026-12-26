// The typed plan steps, held once they have loaded (data/steps.json), for code that needs to look across an
// article's three steps without importing the tools.
let STEPS = null;
export const setSteps = (s) => { STEPS = s; };
export const stepsOf = (slug) => STEPS?.[slug] || [];
export async function loadSteps() {
  if (!STEPS) STEPS = (await import("./data/steps.json")).default.steps;
  return STEPS;
}
