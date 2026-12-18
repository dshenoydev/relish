// Get certified: the tickable checklist for each route (docs/cert-atlas-plan.md).
// Rule: nothing goes in here that was not read on the official page. `q` holds [source key, exact sentence] pairs;
// scripts/certified/check-certified.mjs fails when a number in a step is in none of its quotes, unless the step lists
// it in `ours` (our own count, estimate or arithmetic). min = minutes for one sitting; real = how long the whole step
// takes when it is longer than a sitting; ask = self-check [question, if yes, if no]; note = a box kept on the device.
// To re-check: read each page in sources.js again, change what moved, then update CHECKED there.
import us from "./routes-us.js";
import ukIn from "./routes-uk-in.js";
import world from "./routes-world.js";
export { SOURCES, CHECKED, readOn } from "./sources.js";

export const COUNTRIES = [["us", "United States"], ["uk", "United Kingdom"], ["in", "India"], ["au", "Australia"], ["ie", "Ireland"], ["sg", "Singapore"], ["ae", "Dubai"]];
export const ROUTES = [...us, ...ukIn, ...world];
export const routeById = (id) => ROUTES.find((r) => r.id === id);
