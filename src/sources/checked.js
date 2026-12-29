// Card percentages that a reader has checked against the source itself, keyed "<sentence>|<figure>" (checked.json).
import CHECKED from "./checked.json";

export const bare = (s) => s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, "$1");
export const checked = (sentence, fig) => CHECKED[`${bare(sentence)}|${fig}`];
