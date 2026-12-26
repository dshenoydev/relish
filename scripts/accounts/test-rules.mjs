#!/usr/bin/env node
// Tests firebase/firestore.rules against the Firestore emulator (needs Java 11+). Nothing touches a real project.
//   node scripts/accounts/test-rules.mjs
// If FIRESTORE_EMULATOR_HOST is set (e.g. under `npx firebase-tools emulators:exec --config firebase/firebase.json`),
// that emulator is used. Otherwise this starts the emulator jar itself from the firebase-tools cache
// (~/.cache/firebase/emulators/cloud-firestore-emulator-v*.jar, or FIRESTORE_EMULATOR_JAR) and stops it at the end.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, serverTimestamp, Timestamp } from "firebase/firestore";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rules = fs.readFileSync(path.join(root, "firebase/firestore.rules"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let proc = null, host = "127.0.0.1", port = 8085;
if (process.env.FIRESTORE_EMULATOR_HOST) {
  [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(":"); port = Number(port);
} else {
  let jar = process.env.FIRESTORE_EMULATOR_JAR;
  if (!jar) {
    const dir = path.join(os.homedir(), ".cache/firebase/emulators");
    const found = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^cloud-firestore-emulator-v.*\.jar$/.test(f)).sort() : [];
    if (found.length) jar = path.join(dir, found[found.length - 1]);
  }
  if (!jar || !fs.existsSync(jar)) {
    console.error("No Firestore emulator. Set FIRESTORE_EMULATOR_JAR, or run under `npx firebase-tools emulators:exec`.");
    process.exit(2);
  }
  port = 8085 + Math.floor(Math.random() * 400);
  proc = spawn("java", ["-jar", jar, `--host=${host}`, `--port=${port}`], { stdio: "ignore" });
  let up = false;
  for (let i = 0; i < 120 && !up; i++) { await sleep(500); try { up = (await fetch(`http://${host}:${port}/`)).ok; } catch { /* starting */ } }
  if (!up) { console.error("emulator did not start"); proc.kill(); process.exit(1); }
}

const env = await initializeTestEnvironment({ projectId: "demo-relish-rules", firestore: { rules, host, port } });
const verified = (uid) => env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true }).firestore();
const unverified = (uid) => env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: false }).firestore();
const anon = () => env.unauthenticatedContext().firestore();
const profile = (extra = {}) => ({ ageOk: true, consentAt: serverTimestamp(), consentVersion: "v1-2026-11", createdAt: serverTimestamp(), updatedAt: serverTimestamp(), world: "real", ...extra });
const FIELD = { articles: "read", plate: "plan", games: "stickers", you: "character", sim: "sim", settings: "world", guide: "points" };
const KEYS = Object.keys(FIELD);
const state = (extra = {}, key = "plate") => ({ data: { [FIELD[key]]: { s: "{}", t: 1 } }, updatedAt: serverTimestamp(), v: 1, ...extra });
const big = (n) => "x".repeat(n);

let pass = 0, fail = 0;
async function t(name, fn) {
  try { await fn(); pass++; console.log("ok   ", name); }
  catch (e) { fail++; console.log("FAIL ", name, "-", e?.message?.split("\n")[0]); }
}

try {
  const alice = verified("alice");
  // ---- profile ----
  await t("unverified email cannot create a profile", () => assertFails(setDoc(doc(unverified("alice"), "users/alice"), profile())));
  await t("profile without ageOk is refused", () => { const p = profile(); delete p.ageOk; return assertFails(setDoc(doc(alice, "users/alice"), p)); });
  await t("profile with ageOk=false is refused", () => assertFails(setDoc(doc(alice, "users/alice"), profile({ ageOk: false }))));
  await t("profile without consentAt is refused", () => { const p = profile(); delete p.consentAt; return assertFails(setDoc(doc(alice, "users/alice"), p)); });
  await t("back-dated consentAt is refused", () => assertFails(setDoc(doc(alice, "users/alice"), profile({ consentAt: Timestamp.fromMillis(0) }))));
  await t("unknown profile key is refused", () => assertFails(setDoc(doc(alice, "users/alice"), profile({ email: "alice@example.com" }))));
  await t("bad world value is refused", () => assertFails(setDoc(doc(alice, "users/alice"), profile({ world: "dark" }))));
  await t("another user cannot create alice's profile", () => assertFails(setDoc(doc(verified("bob"), "users/alice"), profile())));
  await t("state before a profile exists is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state())));
  await t("owner (verified, 13+, consent) creates a profile", () => assertSucceeds(setDoc(doc(alice, "users/alice"), profile())));
  await t("owner reads own profile", () => assertSucceeds(getDoc(doc(alice, "users/alice"))));
  await t("other user cannot read the profile", () => assertFails(getDoc(doc(verified("bob"), "users/alice"))));
  await t("signed-out visitor cannot read the profile", () => assertFails(getDoc(doc(anon(), "users/alice"))));
  await t("nobody can list users", () => assertFails(getDocs(collection(alice, "users"))));
  await t("a profile change within 3 s of the last is refused (rate cap)", () => assertFails(updateDoc(doc(alice, "users/alice"), { world: "cozy", updatedAt: serverTimestamp() })));
  await sleep(3200);
  await t("owner switches world", () => assertSucceeds(updateDoc(doc(alice, "users/alice"), { world: "cozy", updatedAt: serverTimestamp() })));
  await sleep(3200);
  await t("owner re-consents with server time", () => assertSucceeds(updateDoc(doc(alice, "users/alice"), { consentAt: serverTimestamp(), consentVersion: "v2", updatedAt: serverTimestamp() })));
  await sleep(3200); // so the refusals below are for the stated reason, not the rate cap
  await t("consent version cannot change without a fresh consent time", () => assertFails(updateDoc(doc(alice, "users/alice"), { consentVersion: "v9", updatedAt: serverTimestamp() })));
  await t("ageOk cannot be changed later", () => assertFails(updateDoc(doc(alice, "users/alice"), { ageOk: false, updatedAt: serverTimestamp() })));
  await t("createdAt cannot be changed", () => assertFails(updateDoc(doc(alice, "users/alice"), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() })));
  await t("back-dated re-consent is refused", () => assertFails(updateDoc(doc(alice, "users/alice"), { consentAt: Timestamp.fromMillis(0), updatedAt: serverTimestamp() })));
  await t("other user cannot update the profile", () => assertFails(updateDoc(doc(verified("bob"), "users/alice"), { world: "real", updatedAt: serverTimestamp() })));

  // ---- state ----
  for (const key of KEYS)
    await t(`owner writes state/${key}`, () => assertSucceeds(setDoc(doc(alice, `users/alice/state/${key}`), state({}, key))));
  await t("unknown state key is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/weights"), state())));
  await t("extra top-level state field is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/x1"), state({ weightKg: 60 }))));
  await t("missing v is refused", () => { const d = state(); delete d.v; return assertFails(setDoc(doc(verified("carol"), "users/carol/state/plate"), d)); });
  await t("state data must be a map", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ data: "x" }))));
  await t("state v must be an int", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ v: 1.5 }))));
  await t("client-chosen updatedAt is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ updatedAt: Timestamp.fromMillis(0) }))));
  // the rate cap: alice just wrote every doc, so an immediate second write is refused
  await t("a second write within 3 s is refused (rate cap)", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state())));
  await sleep(3200);
  await t("after 3 s the owner can write again", () => assertSucceeds(setDoc(doc(alice, "users/alice/state/plate"), state())));
  await sleep(3200);
  const bad = (name, data, key = "plate") => t(name, () => assertFails(setDoc(doc(alice, `users/alice/state/${key}`), { data, updatedAt: serverTimestamp(), v: 1 })));
  await bad("a field not listed for the document is refused", { plan: { s: "{}", t: 1 }, weightKg: { s: "60", t: 1 } });
  await bad("a field from another document is refused", { world: { s: "real", t: 1 } });
  await bad("an entry over 100,000 characters is refused", { plan: { s: big(100001), t: 1 } });
  await bad("an entry with extra keys is refused", { plan: { s: "{}", t: 1, note: "x" } });
  await bad("an entry without a time is refused", { plan: { s: "{}" } });
  await bad("an entry whose value is not a string is refused", { plan: { s: { weightKg: 60 }, t: 1 } });
  await bad("an entry with a negative time is refused", { plan: { s: "{}", t: -1 } });
  await bad("an entry with a fractional time is refused", { plan: { s: "{}", t: 1.5 } });
  await bad("an entry with a time far in the future is refused", { plan: { s: "{}", t: Date.now() + 3 * 86400000 } });
  await bad("an entry with time 1e308 is refused", { plan: { s: "{}", t: 1e308 } });
  await bad("more than the listed fields is refused", Object.fromEntries(Array.from({ length: 17 }, (_, i) => [`k${i}`, { s: "1", t: 1 }])), "settings");
  await t("an entry of exactly 100,000 characters is accepted", () => assertSucceeds(setDoc(doc(alice, "users/alice/state/plate"), { data: { plan: { s: big(100000), t: 1 } }, updatedAt: serverTimestamp(), v: 1 })));
  await sleep(3200);
  await t("a null value (removed on the device) is accepted", () => assertSucceeds(setDoc(doc(alice, "users/alice/state/plate"), { data: { plan: { s: null, t: 2 } }, updatedAt: serverTimestamp(), v: 1 })));
  await t("all twelve settings fields at once are accepted", () => assertSucceeds(setDoc(doc(alice, "users/alice/state/settings"), { data: Object.fromEntries(["world", "sound", "bodyOk", "plateMode", "plateEnergy", "plateView", "plate3d", "music", "still", "calm", "contrast", "shop"].map((f) => [f, { s: "1", t: 1 }])), updatedAt: serverTimestamp(), v: 1 })));
  await sleep(3200); // so the refusals below are for the stated reason, not the rate cap
  await t("unverified owner cannot write state", () => assertFails(setDoc(doc(unverified("alice"), "users/alice/state/sim"), state({}, "sim"))));
  await t("other user cannot read state", () => assertFails(getDoc(doc(verified("bob"), "users/alice/state/plate"))));
  await t("other user cannot write state", () => assertFails(setDoc(doc(verified("bob"), "users/alice/state/plate"), state())));
  await t("other user cannot delete state", () => assertFails(deleteDoc(doc(verified("bob"), "users/alice/state/plate"))));
  await t("owner cannot delete a saved document while the profile exists (no delete+create around the cap)", () => assertFails(deleteDoc(doc(alice, "users/alice/state/plate"))));
  await t("signed-out visitor cannot read state", () => assertFails(getDoc(doc(anon(), "users/alice/state/plate"))));
  await t("signed-out visitor cannot write state", () => assertFails(setDoc(doc(anon(), "users/alice/state/plate"), state())));
  await t("signed-out visitor cannot delete state", () => assertFails(deleteDoc(doc(anon(), "users/alice/state/plate"))));
  await t("owner lists own state (export)", () => assertSucceeds(getDocs(collection(alice, "users/alice/state"))));
  await t("other user cannot list alice's state", () => assertFails(getDocs(collection(verified("bob"), "users/alice/state"))));
  await t("nothing outside users/ is reachable", () => assertFails(setDoc(doc(alice, "public/x"), { a: 1 })));

  // ---- delete ----
  await t("signed-out visitor cannot delete the profile", () => assertFails(deleteDoc(doc(anon(), "users/alice"))));
  await t("other user cannot delete the profile", () => assertFails(deleteDoc(doc(verified("bob"), "users/alice"))));
  await t("owner deletes the profile first", () => assertSucceeds(deleteDoc(doc(alice, "users/alice"))));
  await t("other user still cannot delete state", () => assertFails(deleteDoc(doc(verified("bob"), "users/alice/state/plate"))));
  for (const key of KEYS)
    await t(`owner deletes state/${key}`, () => assertSucceeds(deleteDoc(doc(alice, `users/alice/state/${key}`))));
  await t("read-back after delete: every document is gone", async () => {
    for (const key of KEYS) if ((await getDoc(doc(alice, `users/alice/state/${key}`))).exists()) throw new Error(`state/${key} still there`);
    if ((await getDoc(doc(alice, "users/alice"))).exists()) throw new Error("profile still there");
  });
  await t("after delete, state cannot be written until a new profile (and consent) exists", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state())));
} finally {
  await env.cleanup();
  if (proc) proc.kill();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
