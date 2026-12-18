# JSON Table Viewer

A desktop JSON viewer built with Electron, React, TypeScript, Vite,
shadcn/ui with Base UI, and TanStack Table v8.

## Viewing JSON

Click **Open JSON file** to select a local file. Once it opens, switch between:

- **Table**: One column per property, with nested objects flattened into paths
  such as `address.city`. Click a column header to cycle through ascending,
  descending, and unsorted order. Use the search field to filter all columns,
  or click a column's filter icon to open its filter input. Active column filters
  have a highlighted icon and dot; **Clear filter** removes that column's filter. Filters
  combine, are case-insensitive, and match displayed text. **Reset table**
  clears sorting and filters. **Rows per page** offers 25 (the default), 50, or
  100 rows. Changing the page size returns to the first page.
- **Source**: The original file text, including its whitespace, displayed
  read-only with line numbers and JSON syntax highlighting. The line-number
  gutter stays visible during horizontal scrolling and is excluded from text
  selection. Table sorting and filtering do not change the source.

The tabs stay above the active view. Table and Source fill the remaining window
space and scroll internally, keeping the page and pagination controls in place.
Table headers stay visible while scrolling through rows.

Opening another file resets the table controls and selects the Table tab.
Unreadable or malformed JSON produces an error without replacing the current
document. File contents are read locally; they are not uploaded.

Use the theme icons in the header to choose Light or Dark, or select System
(the default) to follow the operating system's appearance. Your choice is
saved between launches.

### Flattening and array expansion

Array elements become separate rows, repeating the containing object's other
values. Arrays of objects flatten recursively, without array indexes in column
names. Sibling arrays produce every combination: for example,
`{"id":1,"tags":["a","b"],"scores":[10,20]}` produces four rows.
This can produce many rows when several arrays occur in one record.

Columns include properties found in any row. Missing values have blank cells;
`null`, `false`, `0`, and empty strings (`""`) remain visible. Nested empty arrays
and empty objects appear as `[]` and `{}` rather than removing their record.
An empty root array has no rows. Root primitives use a `(value)` column.

Ordinary nested keys use dot notation. Keys containing punctuation, spaces, or
empty names use JSON-quoted bracket notation, so a literal `a.b` key appears as
`["a.b"]`, distinct from a nested `a.b` path. Numeric values sort numerically;
mixed types sort in a consistent order (null, booleans, numbers, strings, empty
arrays, empty objects), with missing values last.

## Getting started

Install Node.js 24 or newer and npm. From this directory, run:

```sh
npm install
npm run dev
```

To type-check and build the app, run `npm run build`. To open the built app,
run `npm run preview`. Run `npm run typecheck` to type-check without building.

Run `npm run lint` to check the JavaScript, TypeScript, and React code with
ESLint's recommended rules. Run `npm run format` to format the project with
Prettier, or `npm run format:check` to check formatting without changing files.

Run `npm test` for the JSON normalization, value-sorting, and source-highlighting tests, using Node's
built-in test runner.

To add another shadcn/ui component, run `npx shadcn@latest add <component>`
from this directory. Components are generated under `src/renderer/src/components`.

## Packaging

Run `npm run package` from this directory to build and package the app for
your current operating system and CPU architecture. The output is placed in
`dist/`; on macOS, open the `.app` inside the generated directory. Packaging
again replaces the previous output for the same platform and architecture.

The packaged app is unsigned, so your operating system may warn when opening it.
