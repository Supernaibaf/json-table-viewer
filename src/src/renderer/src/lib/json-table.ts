export type JsonCell = string | number | boolean | null | [] | Record<string, never>;

export type JsonRow = Record<string, JsonCell>;

export interface JsonColumn {
  id: string;
  label: string;
}

export interface JsonTableData {
  columns: JsonColumn[];
  rows: JsonRow[];
}

function pathLabel(path: string[]): string {
  if (path.length === 0) return "(value)";

  return path
    .map((segment, index) =>
      /^[A-Za-z_$][\w$]*$/.test(segment) ? `${index === 0 ? "" : "."}${segment}` : `[${JSON.stringify(segment)}]`,
    )
    .join("");
}

export function normalizeJson(value: unknown): JsonTableData {
  if (Array.isArray(value) && value.length === 0) {
    return { columns: [], rows: [] };
  }
  const columns = new Map<string, JsonColumn>();

  function leaf(path: string[], cell: JsonCell): JsonRow[] {
    const id = JSON.stringify(path);
    if (!columns.has(id)) columns.set(id, { id, label: pathLabel(path) });
    return [{ [id]: cell }];
  }

  function expand(current: unknown, path: string[]): JsonRow[] {
    if (Array.isArray(current)) {
      if (current.length === 0) {
        return leaf(path, []);
      }
      return current.flatMap((element: unknown) => expand(element, path));
    }

    if (current !== null && typeof current === "object") {
      const entries = Object.entries(current);
      if (entries.length === 0) return leaf(path, {});

      let rows: JsonRow[] = [{}];
      for (const [key, child] of entries) {
        const childRows = expand(child, [...path, key]);
        rows = rows.flatMap((row) => childRows.map((childRow) => ({ ...row, ...childRow })));
      }
      return rows;
    }

    if (
      current === null ||
      typeof current === "string" ||
      typeof current === "number" ||
      typeof current === "boolean"
    ) {
      return leaf(path, current);
    }

    throw new Error("The document contains a value that is not valid JSON.");
  }

  const rows = expand(value, []);
  return { columns: [...columns.values()], rows };
}

export function formatCell(value: JsonCell | undefined): string {
  if (value === undefined) return "";
  if (value === null) return "null";
  if (Array.isArray(value)) return "[]";
  if (typeof value === "object") return "{}";
  if (value === "") return '""';
  return String(value);
}

function cellRank(value: JsonCell | undefined): number {
  if (value === null) return 0;
  if (typeof value === "boolean") return 1;
  if (typeof value === "number") return 2;
  if (typeof value === "string") return 3;
  if (Array.isArray(value)) return 4;
  if (value === undefined) return 6;
  return 5;
}

export function compareCells(left: JsonCell | undefined, right: JsonCell | undefined): number {
  const rankDifference = cellRank(left) - cellRank(right);
  if (rankDifference !== 0) return rankDifference;
  if (typeof left === "number" && typeof right === "number") {
    return left === right ? 0 : left < right ? -1 : 1;
  }

  const leftText = formatCell(left).toLowerCase();
  const rightText = formatCell(right).toLowerCase();
  return leftText === rightText ? 0 : leftText < rightText ? -1 : 1;
}
