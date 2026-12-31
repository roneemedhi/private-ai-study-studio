import assert from "node:assert";
import { clampNumber, safePercent, sanitizeSession, clampText } from "../src/logic.js";
assert.equal(clampNumber(-50), 0); assert.equal(clampNumber(2000000), 1000000);
assert.equal(clampNumber(NaN), 0); assert.equal(clampNumber(Infinity), 0);
assert.equal(safePercent(0,0), 0); assert.equal(safePercent(5,0), 0);
assert.equal(safePercent(-50,100), 0); assert.equal(safePercent(2000000,10), 100);
assert.equal(safePercent(NaN,NaN), 0); assert.equal(safePercent(1,3), 33);
assert.deepEqual(sanitizeSession({id:7,score:2000000,total:10,results:"x"}),
  {id:"session",startedAt:0,results:[],score:10,total:10});
assert.equal(clampText("x".repeat(2000000)).length, 1000000);
assert.equal(clampText(42), "");
console.log("private-ai-study-studio edge tests passed");
