import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test, { describe } from "node:test";
import { getFileArguments, readDocument } from "./document-files.ts";

describe("getFileArguments", () => {
  test("opens multiple packaged file arguments relative to the launching process", () => {
    const cwd = resolve("launch folder");
    assert.deepEqual(
      getFileArguments(["viewer", "first file.json", "--inspect=1234", "second.JSON", "notes.txt"], false, cwd),
      [join(cwd, "first file.json"), join(cwd, "second.JSON")],
    );
  });

  test("skips the development app entry and preserves absolute paths", () => {
    const path = resolve("document.json");
    assert.deepEqual(getFileArguments(["electron", "app.json", path], true, resolve("elsewhere")), [path]);
    assert.deepEqual(getFileArguments(["viewer"], false, process.cwd()), []);
  });
});

describe("readDocument", () => {
  test("returns original text and filename, leaving JSON validation to the renderer", async () => {
    const directory = await mkdtemp(join(tmpdir(), "json-table-viewer-"));
    try {
      const path = join(directory, "document with spaces.json");
      for (const source of ['{\n  "value": 1\n}\n', "invalid JSON"]) {
        await writeFile(path, source);
        assert.deepEqual(await readDocument(path), { filename: "document with spaces.json", source });
      }
    } finally {
      await rm(directory, { recursive: true });
    }
  });

  test("reports unreadable files as errors rather than empty documents", async () => {
    const directory = await mkdtemp(join(tmpdir(), "json-table-viewer-"));
    try {
      const result = await readDocument(join(directory, "missing.json"));
      assert.equal(result.filename, "missing.json");
      assert.match(result.error ?? "", /ENOENT/);
      assert.equal(result.source, undefined);
    } finally {
      await rm(directory, { recursive: true });
    }
  });
});
