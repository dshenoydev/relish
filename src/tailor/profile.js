// The reader's optional situation, saved on this device only. Nothing here is sent anywhere.
// Pure parts are exported for node tests; storage is wrapped so it never throws
// (private browsing or a blocked store means: no profile, default text).

import { SITUATION_IDS } from "./situations.js";

export const PROFILE_KEY = "relish-tailor-v1";

// The other two survey answers. Each is optional: null means "not sure, skip".
export const COOK_IDS = ["most_days", "few_a_week", "rarely", "never"];
export const EQUIPMENT_IDS = ["stove", "oven", "microwave", "kettle_only", "none"];

/** Clean a stored or typed value: only known ids, anything else is null (not sure). */
export function cleanProfile(raw) {
  const situation = raw && SITUATION_IDS.includes(raw.situation) ? raw.situation : null;
  const cooks = raw && COOK_IDS.includes(raw.cooks) ? raw.cooks : null;
  let equipment = raw && Array.isArray(raw.equipment)
    ? [...new Set(raw.equipment.filter((e) => EQUIPMENT_IDS.includes(e)))]
    : null;
  if (equipment && equipment.includes("none")) equipment = ["none"]; // "None of these" stands alone
  return { situation, cooks, equipment: equipment && equipment.length ? equipment : null };
}

export function readProfile(store) {
  try {
    const text = store?.getItem(PROFILE_KEY);
    return text ? cleanProfile(JSON.parse(text)) : cleanProfile(null);
  } catch {
    return cleanProfile(null);
  }
}

export function writeProfile(store, profile) {
  if (!store) return false;
  try {
    store.setItem(PROFILE_KEY, JSON.stringify(cleanProfile(profile)));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile(store) {
  try {
    store?.removeItem(PROFILE_KEY);
    return true;
  } catch {
    return false;
  }
}
