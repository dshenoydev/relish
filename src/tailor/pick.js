// Pick the text a reader should see for one tailored block. Pure (node tests import it).
// A block looks like: { "default": "...", "variants": { "dining_hall": "...", ... } }
// Rules: no profile, "not sure", or a situation with no variant => the default text.
// The result also says WHY, so the page can show a "because you said ..." chip
// and a one-tap way to see the other versions.

import { SITUATIONS } from "./situations.js";

export function pickVariant(block, situationId) {
  if (block == null) block = { default: "", variants: {} };
  if (typeof block === "string") block = { default: block, variants: {} };
  const variants = block.variants || {};
  const known = Boolean(situationId) && SITUATIONS[situationId] !== undefined;
  const chosen = variants[situationId];
  const hasVariant = known && typeof chosen === "string" && chosen.trim() !== "";
  if (!hasVariant) {
    return { text: block.default ?? "", situation: null, reason: null, others: otherIds(variants, null) };
  }
  return {
    text: chosen,
    situation: situationId,
    reason: `because you said ${SITUATIONS[situationId]?.label || situationId}`,
    others: otherIds(variants, situationId),
  };
}

// Every other version a reader can switch to: the default plus each other variant.
function otherIds(variants, current) {
  const ids = ["default", ...Object.keys(variants)];
  return ids.filter((id) => id !== (current || "default"));
}
