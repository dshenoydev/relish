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
import { initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider, getToken as getAppCheckToken } from "firebase/app-check";
import { FIREBASE_CONFIG, CONSENT_VERSION, APPCHECK } from "./config.js";

export const STATE_KEYS = ["articles", "plate", "games", "you", "sim", "settings", "guide"]; // must match firestore.rules

let app, auth, db, appCheck = null;
export function fb() {
  if (!app) {
    app = getApps()[0] || initializeApp(FIREBASE_CONFIG);
    auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  }
  return { app, auth, get db() { return firestore(); } };
}
// Firestore is created on first use, after the bot check, so a signed-out visitor to /account never starts either.
function firestore() {
  if (!db) { ensureAppCheck(); db = getFirestore(fb().app); }
  return db;
}

// ---------- bot check: Firebase App Check (docs/accounts-bot-check.md) ----------
// Off unless VITE_APPCHECK_SITE_KEY is set. Started only when someone signs in or a signed-in device saves, never for
// signed-out readers: initializing the provider is what downloads Google's reCAPTCHA script. Firestore (lite included)
// attaches the token to every request by itself; our /api calls add it with appCheckHeaders().
export function ensureAppCheck() {
  if (appCheck || !APPCHECK.siteKey || typeof window === "undefined") return appCheck;
  if (APPCHECK.debug && location.hostname === "localhost") self.FIREBASE_APPCHECK_DEBUG_TOKEN = true; // local testing only
  const provider = APPCHECK.provider === "v3" ? new ReCaptchaV3Provider(APPCHECK.siteKey) : new ReCaptchaEnterpriseProvider(APPCHECK.siteKey);
  appCheck = initializeAppCheck(fb().app, { provider, isTokenAutoRefreshEnabled: true });
  return appCheck;
}
/** { "X-Firebase-AppCheck": token } for our own /api routes, or {} when the bot check is off or failed. */
export async function appCheckHeaders() {
  const ac = ensureAppCheck();
  if (!ac) return {};
  try { const { token } = await getAppCheckToken(ac, false); return token ? { "X-Firebase-AppCheck": token } : {}; }
  catch { return {}; }
}

export const onUser = (cb) => onAuthStateChanged(fb().auth, cb);
export const currentUser = () => fb().auth.currentUser;

// ---------- sign in ----------
const google = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" }); return p; };
// Popup first (works on desktop and on iOS Safari when opened straight from a tap). If the browser refuses popups,
// fall back to a full-page redirect; getRedirectResult() on /account finishes it.
const POPUP_FALLBACK = new Set(["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/web-storage-unsupported"]);
export async function signInGoogle() {
  ensureAppCheck(); // no await: the popup must open straight from the tap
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
const profileRef = (uid) => doc(firestore(), "users", uid);
const stateRef = (uid, key) => doc(firestore(), "users", uid, "state", key);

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
  return runTransaction(firestore(), async (tx) => {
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
    account: {
      uid, email: user.email || null, signInMethod: providerOf(user),
      // what Firebase Authentication itself keeps from Google
      name: user.displayName || null, photoURL: user.photoURL || null,
      providers: (user.providerData || []).map((p) => ({ provider: p.providerId, id: p.uid, email: p.email || null, name: p.displayName || null })),
      createdAt: user.metadata?.creationTime || null, lastSignIn: user.metadata?.lastSignInTime || null,
    },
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

// ---------- delete, with proof ----------
// Order matters: the rules need the person signed in to delete their documents, so the sign-in goes last.
/** Delete every Firestore document. Returns the paths that are still there when read back ([] = proven gone). */
export async function deleteData(uid) {
  await deleteDoc(profileRef(uid)); // first: the rules allow deleting saved documents only once the profile is gone
  for (const key of STATE_KEYS) await deleteDoc(stateRef(uid, key));
  return leftoverData(uid);
}
export async function leftoverData(uid) {
  const left = [];
  for (const key of STATE_KEYS) if ((await getDoc(stateRef(uid, key))).exists()) left.push(`state/${key}`);
  if ((await getDoc(profileRef(uid))).exists()) left.push("profile");
  return left;
}
/** Delete the sign-in, then prove it: asking Google's servers about the account must now fail with "no such user". */
// Only "no such user" proves it. A disabled account still exists; an expired pass means "sign in again", not "gone".
const GONE = new Set(["auth/user-not-found"]);
export async function deleteAuthUser(user) {
  try { await deleteUser(user); }
  catch (e) { if (GONE.has(e?.code)) return true; throw e; } // already gone (a retry after a lost answer)
  try { await user.reload(); return false; }
  catch (e) { return GONE.has(e?.code); }
}
