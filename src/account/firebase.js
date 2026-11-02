// The only file that imports the Firebase SDK. It is reached only through dynamic import() (from AccountPage.jsx and
// sync.js, both lazy), so Firebase never enters the main or article bundles. Firestore "lite" (REST, no realtime
// listeners) keeps the chunk small: we only need get/set/delete and a transaction.
// Data model and access rules: firebase/firestore.rules (the contract).
import { initializeApp, getApps } from "firebase/app";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink,
  onAuthStateChanged, signOut as fbSignOut, deleteUser, reauthenticateWithPopup,
} from "firebase/auth";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, runTransaction, serverTimestamp,
} from "firebase/firestore/lite";
import { FIREBASE_CONFIG, CONSENT_VERSION } from "./config.js";

export const STATE_KEYS = ["articles", "plate", "games", "you", "sim", "settings"]; // must match firestore.rules

let app, auth, db;
export function fb() {
  if (!app) {
    app = getApps()[0] || initializeApp(FIREBASE_CONFIG);
    auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
    db = getFirestore(app);
  }
  return { app, auth, db };
}

export const onUser = (cb) => onAuthStateChanged(fb().auth, cb);
export const currentUser = () => fb().auth.currentUser;

// ---------- sign in ----------
const google = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); return p; };
// Popup first (works on desktop and on iOS Safari when opened straight from a tap). If the browser refuses popups,
// fall back to a full-page redirect; getRedirectResult() on /account finishes it.
const POPUP_FALLBACK = new Set(["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/web-storage-unsupported"]);
export async function signInGoogle() {
  try {
    return await signInWithPopup(fb().auth, google());
  } catch (e) {
    if (POPUP_FALLBACK.has(e?.code)) { await signInWithRedirect(fb().auth, google()); return null; }
    throw e;
  }
}
export const finishRedirect = () => getRedirectResult(fb().auth);

// The link comes back to /account. Firebase adds its own one-time code to it; the email is never put in the URL.
const linkSettings = () => ({ url: `${location.origin}/account`, handleCodeInApp: true });
export const sendLink = (email) => sendSignInLinkToEmail(fb().auth, email, linkSettings());
export const isLink = (href) => isSignInWithEmailLink(fb().auth, href);
export const finishLink = (email, href) => signInWithEmailLink(fb().auth, email, href);

export const signOut = () => fbSignOut(fb().auth);

/** "google.com" | "password" (email link) | null */
export function providerOf(user) {
  const ids = (user?.providerData || []).map((p) => p.providerId);
  return ids.includes("google.com") ? "google.com" : ids.length ? "password" : null;
}
/** Re-auth before deleting. Google: a popup. Email link: the page sends a fresh link; opening it signs in again,
 *  which counts as a recent sign-in. */
export const reauthGoogle = (user) => reauthenticateWithPopup(user, google());

// ---------- profile: users/{uid} ----------
const profileRef = (uid) => doc(fb().db, "users", uid);
const stateRef = (uid, key) => doc(fb().db, "users", uid, "state", key);

export async function getProfile(uid) {
  const s = await getDoc(profileRef(uid));
  return s.exists() ? s.data() : null;
}
/** Create the profile once the person ticked 13+ and the consent line (the rules refuse it otherwise). */
export function createProfile(uid, { world }) {
  const t = serverTimestamp();
  const data = { ageOk: true, consentAt: t, consentVersion: CONSENT_VERSION, createdAt: t, updatedAt: t };
  if (world === "real" || world === "cozy") data.world = world;
  return setDoc(profileRef(uid), data);
}
/** Re-consent after the wording changed. */
export const renewConsent = (uid) =>
  updateDoc(profileRef(uid), { consentAt: serverTimestamp(), consentVersion: CONSENT_VERSION, updatedAt: serverTimestamp() });

// ---------- state: users/{uid}/state/{key} = { data, updatedAt, v } ----------
export async function readState(uid, key) {
  const s = await getDoc(stateRef(uid, key));
  return s.exists() ? s.data() : null;
}
/** Read-merge-write in one transaction so two devices never drop each other's newer entries.
 *  merge(cloudData | {}) returns the new data map, or null to skip the write. */
export function mergeState(uid, key, merge) {
  return runTransaction(fb().db, async (tx) => {
    const ref = stateRef(uid, key);
    const cur = await tx.get(ref);
    const next = merge(cur.exists() ? (cur.data().data || {}) : {});
    if (!next) return false;
    tx.set(ref, { data: next, updatedAt: serverTimestamp(), v: 1 });
    return true;
  });
}

// ---------- export / delete ----------
const plain = (v) => {
  if (v && typeof v.toDate === "function") return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(plain);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
  return v;
};
/** Every document Relish keeps for this person, as plain JSON (entries' values decoded from their stored strings). */
export async function exportAll(user) {
  const uid = user.uid;
  const out = {
    exportedAt: new Date().toISOString(),
    account: { uid, email: user.email || null, signInMethod: providerOf(user), createdAt: user.metadata?.creationTime || null },
    profile: plain(await getProfile(uid)),
    state: {},
  };
  for (const key of STATE_KEYS) {
    const s = await readState(uid, key);
    if (!s) continue;
    const entries = {};
    for (const [k, e] of Object.entries(s.data || {})) {
      let value = e?.s;
      try { value = JSON.parse(e.s); } catch { /* keep the raw string */ }
      entries[k] = { value, changedAt: e?.t ? new Date(e.t).toISOString() : null };
    }
    out.state[key] = { updatedAt: plain(s.updatedAt), entries };
  }
  return out;
}

/** Firestore first (the rules need the person signed in to delete), then the sign-in itself. */
export async function deleteData(uid) {
  for (const key of STATE_KEYS) await deleteDoc(stateRef(uid, key));
  await deleteDoc(profileRef(uid));
}
export const deleteAuthUser = (user) => deleteUser(user);
