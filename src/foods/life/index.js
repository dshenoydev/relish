// Food life cycle (/foods/:id below the cross-section). A food has these sections when it has a folder here:
// life/<id>/<section>.json. Nothing heavy is imported by this file: the page code, each JSON file, three.js and each
// GLB load only when needed. To add a food, add a folder (and its models under public/foods/life/<id>/).
import { lazy } from "react";

export const LIFE_FILES = import.meta.glob("./*/*.json");
export const hasLife = (id) => Object.keys(LIFE_FILES).some((k) => k.startsWith(`./${id}/`));
export const Life = lazy(() => import("./Life.jsx"));
