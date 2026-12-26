// Demo backend for previews (VITE_ACCOUNTS_DEMO=1): the same interface as firebase.js + sync.js, all in this page's
// memory. No Firebase code is loaded, nothing is sent, nothing is stored (not even in localStorage). The page shows a
// "Test, not connected" label whenever this is in use.
// Try a failing delete: add ?demo-fail=active, ?demo-fail=docs or ?demo-fail=signin to the address; "Try again" succeeds.
import { SPECS } from "./specs.js";
import { lsGet } from "./config.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const failOnce = new Set((typeof location !== "undefined" ? new URLSearchParams(location.search).get("demo-fail") || "" : "").split(",").filter(Boolean));
const failNow = (part) => (failOnce.has(part) ? (failOnce.delete(part), true) : false);

let user = null, profile = null, active = { user: { state: {} }, tokens: [], crews_owned: [], crew_memberships: [], crew_counts: [], calendar: null };
const subs = new Set();
const emit = () => subs.forEach((f) => f(user));
const demoUser = () => ({
  uid: "demo-reader", email: "reader@example.com",
  metadata: { lastSignInTime: new Date().toUTCString(), creationTime: new Date().toUTCString() },
  providerData: [{ providerId: "google.com" }],
});

export const fbm = {
  fb() {},
  isLink: () => false,
  finishRedirect: async () => null,
  onUser(cb) { subs.add(cb); setTimeout(() => cb(user), 0); return () => subs.delete(cb); },
  async signInGoogle() { await wait(400); user = demoUser(); emit(); return { user }; },
  async sendLink() { throw Object.assign(new Error("demo"), { code: "auth/operation-not-allowed" }); },
  async finishLink() { throw Object.assign(new Error("demo"), { code: "auth/operation-not-allowed" }); },
  async signOut() { user = null; emit(); },
  providerOf: () => "google.com",
  async reauthGoogle() { await wait(300); },
  async getProfile() { return profile; },
  async createProfile() { profile = { ageOk: true, consentVersion: "demo", createdAt: new Date().toISOString() }; },
  async exportAll(u) { return { exportedAt: new Date().toISOString(), demo: "Test build: nothing was ever stored.", account: { uid: u.uid, email: u.email }, profile, state: {} }; },
  async deleteData() { await wait(500); if (failNow("docs")) return ["state/plate"]; profile = null; return []; },
  async deleteAuthUser() { await wait(500); if (failNow("signin")) return false; user = null; return true; },
  async activeMe(method) {
    await wait(400);
    if (method === "DELETE") { if (failNow("active")) return { offline: true }; active = { user: null, tokens: [], crews_owned: [], crew_memberships: [], crew_counts: [], calendar: null }; return { data: { ok: true } }; }
    return { data: active };
  },
};

let status = { state: "off", at: 0, error: "" };
const ssubs = new Set();
const setStatus = (p) => { status = { ...status, ...p }; ssubs.forEach((f) => f(status)); };
export const sync = {
  subscribe(f) { ssubs.add(f); return () => ssubs.delete(f); },
  getStatus: () => status,
  async start() { setStatus({ state: "syncing" }); await wait(500); setStatus({ state: "synced", at: Date.now() }); },
  stop() { setStatus({ state: "off", at: 0, error: "" }); },
  async halt() { setStatus({ state: "off", at: 0, error: "" }); },
  async syncNow() { await this.start(); },
  savedList: () => SPECS.filter((s) => s.what && lsGet(s.key) != null).map((s) => ({ key: s.key, what: s.what })),
};
