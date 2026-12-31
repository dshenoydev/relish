// Every letter trick, in the order the lab lists them. Add a trick: write it in one of these files (or a new one,
// imported here) with { name, title, want, run }. No weapon-like objects: gentle play things only.
import named from "./named.js";
import play from "./play.js";
import toys from "./toys.js";

export const LIBRARY = [...named, ...play, ...toys];
