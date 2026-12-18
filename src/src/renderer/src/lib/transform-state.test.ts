import assert from "node:assert/strict";
import test, { describe } from "node:test";
import { createTransformState, identityTransform, updateTransform } from "./transform-state.ts";

const originalData = { columns: [], rows: [] };
const transformedData = { columns: [{ id: "x", label: "x" }], rows: [{ x: 1 }] };

describe("updateTransform", () => {
  test("applies only the matching run and preserves newer edits", () => {
    let state = createTransformState("[]", originalData);
    state = updateTransform(state, { type: "edit", code: "first" });
    state = updateTransform(state, { type: "start", id: 1, code: state.draft });
    state = updateTransform(state, { type: "edit", code: "later" });
    assert.equal(updateTransform(state, { type: "success", id: 2, result: "1", data: transformedData }), state);
    state = updateTransform(state, { type: "success", id: 1, result: "1", data: transformedData });
    assert.equal(state.appliedCode, "first");
    assert.equal(state.draft, "later");
    assert.equal(state.result, "1");
    assert.equal(state.data, transformedData);
    assert.equal(state.tableVersion, 1);
  });

  test("failure retains the last result and reset invalidates pending work", () => {
    let state = createTransformState("[]", originalData);
    state = updateTransform(state, { type: "start", id: 1, code: "successful" });
    state = updateTransform(state, { type: "success", id: 1, result: "1", data: transformedData });
    state = updateTransform(state, { type: "start", id: 2, code: "broken" });
    state = updateTransform(state, { type: "failure", id: 2, error: "broken" });
    assert.equal(state.result, "1");
    assert.equal(state.data, transformedData);
    assert.equal(state.error, "broken");
    state = updateTransform(state, { type: "start", id: 3, code: "pending" });
    state = updateTransform(state, { type: "reset" });
    assert.equal(state.draft, identityTransform);
    assert.equal(state.result, "[]");
    assert.equal(state.data, originalData);
    assert.equal(state.tableVersion, 2);
    assert.equal(updateTransform(state, { type: "success", id: 3, result: "2", data: transformedData }), state);
  });

  test("cancellation prevents a late result from replacing the document", () => {
    let state = createTransformState("[]", originalData);
    state = updateTransform(state, { type: "start", id: 1, code: "pending" });
    state = updateTransform(state, { type: "cancel" });
    assert.equal(state.error, "Transformation cancelled.");
    assert.equal(updateTransform(state, { type: "success", id: 1, result: "1", data: transformedData }), state);
  });
});
