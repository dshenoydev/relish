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
const state = (extra = {}) => ({ data: { plan: { s: "{}", t: 1 } }, updatedAt: serverTimestamp(), v: 1, ...extra });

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
  await t("owner switches world", () => assertSucceeds(updateDoc(doc(alice, "users/alice"), { world: "cozy", updatedAt: serverTimestamp() })));
  await t("owner re-consents with server time", () => assertSucceeds(updateDoc(doc(alice, "users/alice"), { consentAt: serverTimestamp(), consentVersion: "v2", updatedAt: serverTimestamp() })));
  await t("ageOk cannot be changed later", () => assertFails(updateDoc(doc(alice, "users/alice"), { ageOk: false, updatedAt: serverTimestamp() })));
  await t("createdAt cannot be changed", () => assertFails(updateDoc(doc(alice, "users/alice"), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() })));
  await t("back-dated re-consent is refused", () => assertFails(updateDoc(doc(alice, "users/alice"), { consentAt: Timestamp.fromMillis(0), updatedAt: serverTimestamp() })));
  await t("other user cannot update the profile", () => assertFails(updateDoc(doc(verified("bob"), "users/alice"), { world: "real", updatedAt: serverTimestamp() })));

  // ---- state ----
  for (const key of ["articles", "plate", "games", "you", "sim", "settings"])
    await t(`owner writes state/${key}`, () => assertSucceeds(setDoc(doc(alice, `users/alice/state/${key}`), state())));
  await t("unknown state key is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/weights"), state())));
  await t("extra top-level state field is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ weightKg: 60 }))));
  await t("state data must be a map", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ data: "x" }))));
  await t("state v must be an int", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ v: 1.5 }))));
  await t("client-chosen updatedAt is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"), state({ updatedAt: Timestamp.fromMillis(0) }))));
  await t("more than 16 entries is refused", () => assertFails(setDoc(doc(alice, "users/alice/state/plate"),
    state({ data: Object.fromEntries(Array.from({ length: 17 }, (_, i) => [`k${i}`, { s: "1", t: 1 }])) }))));
  await t("unverified owner cannot write state", () => assertFails(setDoc(doc(unverified("alice"), "users/alice/state/plate"), state())));
  await t("other user cannot read state", () => assertFails(getDoc(doc(verified("bob"), "users/alice/state/plate"))));
  await t("other user cannot write state", () => assertFails(setDoc(doc(verified("bob"), "users/alice/state/plate"), state())));
  await t("other user cannot delete state", () => assertFails(deleteDoc(doc(verified("bob"), "users/alice/state/plate"))));
  await t("signed-out visitor cannot read state", () => assertFails(getDoc(doc(anon(), "users/alice/state/plate"))));
  await t("owner lists own state (export)", () => assertSucceeds(getDocs(collection(alice, "users/alice/state"))));
  await t("nothing outside users/ is reachable", () => assertFails(setDoc(doc(alice, "public/x"), { a: 1 })));

  // ---- delete ----
  for (const key of ["articles", "plate", "games", "you", "sim", "settings"])
    await t(`owner deletes state/${key}`, () => assertSucceeds(deleteDoc(doc(alice, `users/alice/state/${key}`))));
  await t("other user cannot delete the profile", () => assertFails(deleteDoc(doc(verified("bob"), "users/alice"))));
  await t("owner deletes the profile", () => assertSucceeds(deleteDoc(doc(alice, "users/alice"))));
} finally {
  await env.cleanup();
  if (proc) proc.kill();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
