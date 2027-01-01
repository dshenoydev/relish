// Each track's first real step, for the preview on its /certified card (ask C051). Nothing is written here: the step is
// the first step of the track's first route in routes.js, the same one the checklist marks "Start here" for a new reader.
// Tested by scripts/certified/test-firststep.mjs.
import { routeById } from "./routes.js";

export function firstStep(track) {
  const route = routeById(track.routes[0]), step = route.steps[0];
  return { route, step, to: `/certified/${route.id}#ct-step-${step.id}`, time: step.real || `${step.min} minutes` };
}
