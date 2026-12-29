import assert from "node:assert";
import { actionFor } from "../../src/articles/actions/forSituation.js";

const base = { kind: "cook", items: ["rajma"], recipe: "rajma-chawal" };
assert.deepEqual(actionFor(base, null, null), { act: base, own: true });
assert.deepEqual(actionFor(base, {}, "home_kitchen"), { act: base, own: true });
assert.deepEqual(actionFor(base, {}, "dining_hall"), { act: { kind: "do" }, own: false });
assert.deepEqual(actionFor(base, {}, "someone_else"), { act: { kind: "do" }, own: false });
const given = { kind: "shop", items: ["curd"] };
assert.deepEqual(actionFor(base, { actions: { dining_hall: given } }, "dining_hall"), { act: given, own: false });
assert.deepEqual(actionFor(null, {}, "dining_hall"), { act: null, own: false });
console.log("actions by situation: ok");
