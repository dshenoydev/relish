// Resume syncing on any page when this device has a signed-in Relish account. Call once from the app shell:
//   import { bootAccounts } from "./account/boot.js";  bootAccounts();
// It costs nothing otherwise: with VITE_ACCOUNTS off the whole body is dead code, and without the "signed in" marker
// the Firebase SDK is never requested. The SDK chunk loads only on /account or for a signed-in reader.
import { ACCOUNTS_ON, MARK, lsGet } from "./config.js";

let started = false;
export function bootAccounts() {
  // inline env check: the build folds it, so with accounts off the import() below is dropped from the bundle
  if (import.meta.env.VITE_ACCOUNTS !== "1") return;
  if (!ACCOUNTS_ON || started || typeof window === "undefined") return;
  if (lsGet(MARK) !== "1") return;
  started = true;
  const go = () => import("./sync.js").then((m) => m.resume()).catch(() => { /* offline or blocked: local still works */ });
  // after first paint, so the page itself is never slowed down
  if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
}
