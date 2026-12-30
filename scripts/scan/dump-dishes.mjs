// Scan's dish list as JSON, for scripts/scan/eval_modal.py.
import { DISHES, NOT_FOOD } from "../../src/plate/scan/dishes.js";
console.log(JSON.stringify({ dishes: DISHES.map(({ id, words }) => ({ id, words })), notFood: NOT_FOOD }));
