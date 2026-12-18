import { readFile } from "node:fs/promises";
import { basename, extname, resolve } from "node:path";
import type { InitialDocument } from "../shared/document";

export function getFileArguments(argv: string[], defaultApp: boolean, cwd: string): string[] {
  return argv
    .slice(defaultApp ? 2 : 1)
    .filter((argument) => !argument.startsWith("-") && extname(argument).toLowerCase() === ".json")
    .map((argument) => resolve(cwd, argument));
}

export async function readDocument(path: string): Promise<InitialDocument> {
  const filename = basename(path);
  try {
    return { filename, source: await readFile(path, "utf8") };
  } catch (cause) {
    return { filename, error: cause instanceof Error ? cause.message : "Could not read the file." };
  }
}
