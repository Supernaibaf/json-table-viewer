import assert from "node:assert/strict";
import test, { describe } from "node:test";
import { compareCells, formatCell, normalizeJson } from "./json-table.ts";

function displayedRows(value: unknown) {
  const { columns, rows } = normalizeJson(value);
  return rows.map((row) => Object.fromEntries(columns.map(({ id, label }) => [label, formatCell(row[id])])));
}

describe("normalizeJson and formatCell", () => {
  test("flattens objects and discovers columns across heterogeneous records", () => {
    assert.deepEqual(
      displayedRows([
        { id: 1, address: { city: "Paris", location: { country: "France" } } },
        { id: 2, active: false },
      ]),
      [
        {
          id: "1",
          "address.city": "Paris",
          "address.location.country": "France",
          active: "",
        },
        {
          id: "2",
          "address.city": "",
          "address.location.country": "",
          active: "false",
        },
      ],
    );
  });

  test("expands arrays of objects and nested arrays while retaining parent values", () => {
    assert.deepEqual(
      displayedRows({
        id: 7,
        orders: [
          { product: "book", quantities: [1, 2] },
          { product: "pen", quantities: [[3], [4, 5]] },
        ],
      }),
      [1, 2, 3, 4, 5].map((quantity) => ({
        id: "7",
        "orders.product": quantity <= 2 ? "book" : "pen",
        "orders.quantities": String(quantity),
      })),
    );
  });

  test("sibling arrays produce Cartesian combinations rather than zipped rows", () => {
    assert.deepEqual(displayedRows({ id: 1, tags: ["a", "b"], scores: [10, 20] }), [
      { id: "1", tags: "a", scores: "10" },
      { id: "1", tags: "a", scores: "20" },
      { id: "1", tags: "b", scores: "10" },
      { id: "1", tags: "b", scores: "20" },
    ]);
  });

  test("handles root primitives, mixed root arrays, and synthetic column collisions", () => {
    assert.deepEqual(displayedRows(null), [{ "(value)": "null" }]);
    assert.deepEqual(displayedRows([[1, 2], { value: 3, "(value)": 4 }]), [
      { "(value)": "1", value: "", '["(value)"]': "" },
      { "(value)": "2", value: "", '["(value)"]': "" },
      { "(value)": "", value: "3", '["(value)"]': "4" },
    ]);
  });

  test("empty containers retain records except for an empty root array", () => {
    assert.deepEqual(normalizeJson([]), { columns: [], rows: [] });
    assert.deepEqual(displayedRows({ id: 1, tags: [], settings: {} }), [{ id: "1", tags: "[]", settings: "{}" }]);
    assert.deepEqual(displayedRows({}), [{ "(value)": "{}" }]);
    assert.deepEqual(displayedRows([[]]), [{ "(value)": "[]" }]);
  });

  test("literal dotted, empty, escaped and prototype keys do not collide", () => {
    const value: unknown = JSON.parse(
      '{"a.b":1,"a":{"b":2},"":3,"a\\\\b":4,"__proto__":{"polluted":true},"constructor":5,"[\\"a.b\\"]":6}',
    );
    const { columns, rows } = normalizeJson(value);
    assert.equal(new Set(columns.map(({ id }) => id)).size, 7);
    assert.equal(new Set(columns.map(({ label }) => label)).size, 7);
    assert.deepEqual(displayedRows(value), [
      {
        '["a.b"]': "1",
        "a.b": "2",
        '[""]': "3",
        '["a\\\\b"]': "4",
        "__proto__.polluted": "true",
        constructor: "5",
        '["[\\"a.b\\"]"]': "6",
      },
    ]);
    assert.equal(Object.getPrototypeOf(rows[0]), Object.prototype);
    assert.equal(Object.hasOwn(Object.prototype, "polluted"), false);
  });

  test("preserves null, false, zero and empty strings separately from missing values", () => {
    assert.deepEqual(displayedRows([{ value: null }, {}, { value: false }, { value: 0 }, { value: "" }]), [
      { value: "null", "(value)": "" },
      { value: "", "(value)": "{}" },
      { value: "false", "(value)": "" },
      { value: "0", "(value)": "" },
      { value: '""', "(value)": "" },
    ]);
  });

  test("reports unsupported values instead of silently dropping them", () => {
    assert.throws(() => normalizeJson({ invalid: undefined }), /not valid JSON/);
  });
});

describe("compareCells", () => {
  test("sorts numeric cells numerically and mixed types deterministically", () => {
    assert.deepEqual([10, 2, -1, 0].sort(compareCells), [-1, 0, 2, 10]);
    assert.deepEqual(["z", 10, null, false, "A", 2, true].sort(compareCells), [null, false, true, 2, 10, "A", "z"]);
    assert.equal(compareCells("A", "a"), 0);
    assert.equal(compareCells(undefined, null) > 0, true);
  });
});
