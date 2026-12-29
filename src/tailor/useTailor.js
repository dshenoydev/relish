// React side of tailoring: the saved situation, shared across the page, and the picker for one article.
// The saved value lives on this device only (profile.js). Changing it fires one event so every open block updates.
import { useCallback, useEffect, useState } from "react";
import { readProfile, writeProfile } from "./profile.js";
import { pickVariant } from "./pick.js";
import { getVariantBlock } from "./variants/index.js";

export const TAILOR_EVENT = "relish-tailor-change";

function store() {
  try { return window.localStorage; } catch { return undefined; }
}

/** The reader's situation id, or null for "not sure". Updates live when it changes. */
export function useSituation() {
  const [sit, setSit] = useState(() => readProfile(store()).situation);
  useEffect(() => {
    const sync = () => setSit(readProfile(store()).situation);
    window.addEventListener(TAILOR_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(TAILOR_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return sit;
}

/** Save the reader's situation on this device (null = not sure), and tell every open block. */
export function setSituation(situationId) {
  setProfileField("situation", situationId);
}

/** Set one survey answer ("situation", "cooks" or "equipment") on this device, keeping the others. */
export function setProfileField(key, value) {
  const current = readProfile(store());
  writeProfile(store(), { ...current, [key]: value });
  window.dispatchEvent(new Event(TAILOR_EVENT));
}

/** The whole saved profile (each answer null when not sure). Updates live. */
export function useProfile() {
  const [p, setP] = useState(() => readProfile(store()));
  useEffect(() => {
    const sync = () => setP(readProfile(store()));
    window.addEventListener(TAILOR_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(TAILOR_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return p;
}

/** For one article: returns pick(path, defaultText) -> { text, default, reason, situation }. */
export function useTailorPick(slug) {
  const sit = useSituation();
  return useCallback((path, def) => {
    const block = getVariantBlock(slug, path);
    if (!block) return { text: def, default: def, reason: null, situation: null };
    const r = pickVariant(block, sit);
    return { text: r.text, default: block.default, reason: r.reason, situation: r.situation };
  }, [slug, sit]);
}
