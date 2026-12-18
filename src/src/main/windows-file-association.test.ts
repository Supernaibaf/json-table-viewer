import assert from "node:assert/strict";
import test, { describe } from "node:test";
import { getAssociationCommands } from "./windows-file-association.ts";

describe("getAssociationCommands", () => {
  test("quotes paths and file arguments and registers only per-user Open With keys", () => {
    const executable = "C:\\Apps with spaces\\JSON Table Viewer.exe";
    const commands = getAssociationCommands(executable);
    for (const args of commands) {
      assert.equal(args[0], "add");
      assert.ok(args[1].startsWith("HKCU\\Software\\Classes\\"));
      assert.ok(!args[1].includes("UserChoice"));
      if (args[1].endsWith("\\command")) {
        assert.equal(args[args.indexOf("/d") + 1], `"${executable}" "%1"`);
      }
    }
    assert.ok(
      commands.some(
        (args) =>
          args[1].endsWith("\\Applications\\JSON Table Viewer.exe\\SupportedTypes") &&
          args[args.indexOf("/v") + 1] === ".json",
      ),
    );
    const extension = commands.filter((args) => args[1].startsWith("HKCU\\Software\\Classes\\.json"));
    assert.equal(extension.length, 1);
    assert.equal(extension[0][1], "HKCU\\Software\\Classes\\.json\\OpenWithProgids");
    assert.equal(extension[0][extension[0].indexOf("/v") + 1], "JSONTableViewer.Document");
  });
});
