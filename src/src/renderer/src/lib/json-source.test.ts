import assert from "node:assert/strict";
import test, { describe } from "node:test";
import { highlightJson } from "./json-source.ts";

describe("highlightJson", () => {
  test("highlights JSON properties and scalar values without changing their text", () => {
    const source = '{"name":"Hello","count":-1.25e+2,"enabled":true,"other":false,"empty":null}';
    const { tokens } = highlightJson(source);
    assert.equal(tokens.map(({ text }) => text).join(""), source);
    assert.deepEqual(
      tokens.filter(({ type }) => type === "property").map(({ text }) => text),
      ['"name"', '"count"', '"enabled"', '"other"', '"empty"'],
    );
    assert.deepEqual(
      tokens.filter(({ type }) => type === "string").map(({ text }) => text),
      ['"Hello"'],
    );
    assert.deepEqual(
      tokens.filter(({ type }) => type === "number").map(({ text }) => text),
      ["-1.25e+2"],
    );
    assert.deepEqual(
      tokens.filter(({ type }) => type === "boolean" || type === "null").map(({ text }) => text),
      ["true", "false", "null"],
    );
  });

  test("preserves indentation, blank lines, CRLF and trailing newlines for numbered source", () => {
    const source = '{\r\n\t"name": "Example",\r\n\r\n\t"value": 0\r\n}\r\n';
    const { tokens, lineCount } = highlightJson(source);
    assert.equal(tokens.map(({ text }) => text).join(""), source);
    assert.equal(lineCount, 6);
    assert.equal(highlightJson("{\r\r}").lineCount, 3);
  });

  test("keeps escaped quotes, unicode escapes and HTML-like strings as text", () => {
    const source = String.raw`{"quote":"a\"b","unicode":"\u0041","markup":"</code><script>alert(1)</script> &"}`;
    const { tokens } = highlightJson(source);
    assert.equal(tokens.map(({ text }) => text).join(""), source);
    assert.deepEqual(
      tokens.filter(({ type }) => type === "string").map(({ text }) => text),
      [String.raw`"a\"b"`, String.raw`"\u0041"`, '"</code><script>alert(1)</script> &"'],
    );
  });
});
