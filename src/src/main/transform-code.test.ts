import assert from "node:assert/strict";
import test, { describe } from "node:test";
import { executeTransform } from "./transform-code.ts";

describe("executeTransform", () => {
  test("transforms a fresh parsed input and returns formatted JSON", () => {
    const source = '{"items":[1,2]}';
    const code = "function transform(source) { source.items.push(3); return source.items; }";
    assert.equal(executeTransform(source, code), "[\n  1,\n  2,\n  3\n]");
    assert.equal(executeTransform(source, "function transform(source) { return source.items; }"), "[\n  1,\n  2\n]");
  });

  test("accepts every JSON root type", () => {
    for (const value of ["null", "true", "3", '"text"', "[]", "{}"]) {
      assert.deepEqual(
        JSON.parse(executeTransform(value, "function transform(source) { return source; }")),
        JSON.parse(value),
      );
    }
  });

  test("reports syntax errors, exceptions, and missing transforms", () => {
    assert.throws(() => executeTransform("null", "function transform("), SyntaxError);
    assert.throws(() => executeTransform("null", 'function transform() { throw new Error("broken"); }'), /broken/);
    assert.throws(() => executeTransform("null", ""), /function named transform/);
  });

  test("rejects values JSON serialization would drop or change", () => {
    for (const expression of [
      "undefined",
      "NaN",
      "Infinity",
      "1n",
      "Promise.resolve(1)",
      "new Date()",
      "({ a: undefined })",
      "[, 1]",
      "Object.assign([1], { extra: 2 })",
      "({ get value() { return 1; } })",
      "Object.assign({}, { [Symbol('x')]: 1 })",
      "(() => { const x = {}; x.self = x; return x; })()",
    ]) {
      assert.throws(() => executeTransform("null", `function transform() { return ${expression}; }`));
    }
  });
});
