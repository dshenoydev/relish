// Node tests for the situation reorder of finale doors. Run: node --test scripts/articles/test-finale-order.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { favourSituation } from "../../src/articles/finaleOrder.js";

const map = { a: ["dining_hall"], c: ["dining_hall"], d: [] };
const of = (slug) => new Set(map[slug] || []);
const read = (slug) => ({ kind: "read", slug, to: `/articles/${slug}` });
const other = (kind) => ({ kind, to: `/${kind}` });

test("no situation or nothing matches: order unchanged", () => {
  const doors = [read("a"), other("plate"), read("d")];
  assert.equal(favourSituation(doors, null, of), doors);
  assert.equal(favourSituation(doors, "home_kitchen", of), doors);
});

test("a matching read door moves to the front when the kind rules still hold, and no door is hidden", () => {
  const doors = [other("plate"), read("d"), other("words"), read("c"), other("anatomy")];
  const r = favourSituation(doors, "dining_hall", of, "");
  assert.equal(r.length, doors.length);
  assert.equal(r[0].slug, "c");
  assert.deepEqual([...r].map((d) => d.slug ?? d.kind).sort(), [...doors].map((d) => d.slug ?? d.kind).sort());
});

test("data that already has two doors of one kind side by side is left alone", () => {
  const doors = [other("plate"), read("d"), read("c")];
  assert.equal(favourSituation(doors, "dining_hall", of, ""), doors);
});

test("a move that would start with the last first kind is refused", () => {
  const doors = [other("plate"), read("a"), read("d")];
  assert.equal(favourSituation(doors, "dining_hall", of, "read"), doors);
});

test("a reorder that puts two doors of one kind side by side is refused", () => {
  const doors = [read("d"), other("plate"), read("a")];
  assert.equal(favourSituation(doors, "dining_hall", of, ""), doors);
});

test("words and non-read doors never move on the situation alone", () => {
  const doors = [other("words"), read("a")];
  const r = favourSituation(doors, "dining_hall", of, "");
  assert.equal(r[0].kind, "read");
  assert.equal(r.length, 2);
});
