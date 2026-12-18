export type InitialDocument =
  { filename: string; source: string; error?: never } | { filename: string; error: string; source?: never };
