// The reader's optional situation, saved on this device only. Nothing here is sent anywhere.
// Pure parts are exported for node tests; storage is wrapped so it never throws
// (private browsing or a blocked store means: no profile, default text).

import { SITUATION_IDS } from "./situations.js";

export const PROFILE_KEY = "relish-tailor-v1";

/** Clean a stored or typed value: only known situation ids, or null (not sure). */
export function cleanProfile(raw) {
  const situation = raw && SITUATION_IDS.includes(raw.situation) ? raw.situation : null;
  return { situation };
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
