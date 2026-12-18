import assert from "node:assert/strict";
import test, { describe } from "node:test";
import { getTransformShortcut } from "./transform-shortcuts.ts";

const event = {
  key: "Enter",
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  isComposing: false,
  repeat: false,
};

describe("getTransformShortcut", () => {
  test("supports Control and Command shortcuts for Run and Reset", () => {
    for (const modifier of ["ctrlKey", "metaKey"]) {
      assert.equal(getTransformShortcut({ ...event, [modifier]: true }), "run");
      assert.equal(getTransformShortcut({ ...event, [modifier]: true, shiftKey: true }), "reset");
    }
  });

  test("leaves ordinary editing, composition, and held keys alone", () => {
    assert.equal(getTransformShortcut(event), null);
    for (const override of [{ key: "a" }, { altKey: true }, { isComposing: true }, { repeat: true }]) {
      assert.equal(getTransformShortcut({ ...event, ctrlKey: true, ...override }), null);
    }
  });
});
