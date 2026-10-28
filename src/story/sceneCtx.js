import { createContext } from "react";
/** { active, count } of the scrolly a scene sits in, so SceneFrame can swap art in on the opening and landing steps. */
export const SceneCtx = createContext({ active: 0, count: 0 });
