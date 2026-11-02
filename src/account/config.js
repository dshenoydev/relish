// Relish accounts: the on/off flag and the PUBLIC Firebase web config (docs/accounts.md). These values identify
// Diya's Firebase project to the browser; they are not secrets (access is enforced by firebase/firestore.rules).
// They come only from build-time env vars (Cloudflare Pages -> Settings -> Variables, or a local .env.local):
//   VITE_ACCOUNTS=1  VITE_FIREBASE_API_KEY  VITE_FIREBASE_AUTH_DOMAIN  VITE_FIREBASE_PROJECT_ID  VITE_FIREBASE_APP_ID
// With VITE_ACCOUNTS unset, nothing in src/account loads Firebase and /account says accounts are coming soon.
// This file must stay tiny and import nothing: boot.js and the page read it before deciding to load the SDK.
const env = import.meta.env;

export const FIREBASE_CONFIG = {
  apiKey: env.VITE_FIREBASE_API_KEY || "",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "",
  appId: env.VITE_FIREBASE_APP_ID || "",
};

export const ACCOUNTS_ON = env.VITE_ACCOUNTS === "1"
  && !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.authDomain && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);

/** Bump when the consent wording on /account changes (stored on the profile as consentVersion). */
export const CONSENT_VERSION = "v1-2026-11";

// localStorage keys owned by the account feature. None holds personal data: the marker is "1", the pending sign-in
// keeps the email only until the link is opened on this device (never in a URL).
export const MARK = "relish-account";              // "1" while signed in on this device: lets boot.js resume sync
export const PENDING = "relish-account-pending";   // { email, ageOk, consent, at } while an email link is out
export const BODY_OK = "relish-account-body";      // "1" = the person also chose to save plate body numbers
export const META = "relish-sync-meta";            // { <localStorage key>: last local change, ms }

export const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
export const lsDel = (k) => { try { localStorage.removeItem(k); } catch { /* private mode */ } };
