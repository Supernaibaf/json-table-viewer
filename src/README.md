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
- **Source**: The read-only original file text, an editable JavaScript transform,
  and the read-only result used by the table. Both JSON panes have line numbers
  and syntax highlighting; their gutters remain visible while scrolling
  horizontally and are excluded from text selection. Table sorting and filtering
  do not change the source or result.

The tabs stay above the active view. Table and Source fill the remaining window
space and scroll internally, keeping the page and pagination controls in place.
Table headers stay visible while scrolling through rows.

Opening another file resets the transform and table controls and selects the Table tab.
Unreadable or malformed JSON produces an error without replacing the current
document. File contents are read locally; they are not uploaded.

### Opening files from Finder or Explorer

In the packaged app, use **Open With > JSON Table Viewer** on a `.json` file
in Finder or Windows Explorer. Each externally opened file gets its own window,
including when the app is already running. Windows keep their documents,
transforms, and table controls independent. **File > New Window** (**Cmd+N** on
macOS, **Ctrl+N** on Windows/Linux) opens an empty window. The in-app **Open JSON
file** button continues to replace the document in its current window.

On macOS, move the packaged `.app` to Applications and launch it once so Finder
can discover it. On Windows, keep the packaged folder in a permanent location
and launch its `.exe` once to register the current user's Open With entry;
administrator privileges are not required. You can also use Explorer's
**Open with > Choose another app** to browse to the executable. Registration
does not change your default JSON app. If you move the Windows app, launch it
again to update the registered path. After deleting it, any registered entry
may remain until removed from `HKEY_CURRENT_USER\Software\Classes`.

You can also pass one or more `.json` paths to the packaged executable on the command line.

Use the theme icons in the header to choose Light or Dark, or select System
(the default) to follow the operating system's appearance. Your choice is
saved between launches.

### Transforming JSON

The Source tab starts with an identity function in a JavaScript editor with
syntax highlighting and line numbers. Edit it and click **Run
transform** to apply it; edits are not run automatically. The synchronous
function receives a fresh copy of the complete original JSON and must return
a JSON value. For example, to display an `items` array:

```js
function transform(source) {
  return source.items;
}
```

Objects, arrays, and primitive JSON values are supported. Values such as
`undefined`, functions, promises, non-finite numbers, circular references,
and class instances are rejected rather than silently converted. The original
file and its displayed text are never modified, even if the function mutates
its input.

Run and Reset icon buttons sit beside the JavaScript editor title. The Result
title has a status icon for applied results, unrun edits, running transforms,
or failures; hover over or focus an icon for its styled tooltip. Errors appear directly
above the resulting JSON.

With focus in the Source workspace, press **Cmd+Enter** (macOS) or **Ctrl+Enter**
to run the transform. Add **Shift** to reset it, including cancelling a running
transform. The button tooltips show macOS key icons on Mac and Ctrl/Shift/Enter
labels on Windows and Linux.

The Result pane and Table show the last successfully applied result. Syntax,
runtime, invalid-result, and timeout errors leave that result in place. Unrun
edits are indicated separately. **Reset transform** cancels a running transform
and restores the original result and identity function. Applying or resetting a
result resets table sorting, filters, and pagination. The editor and result are
kept in memory only and are reset when another file opens or the app closes.

Transforms run in a separate disposable Electron renderer without Node.js or
the app's renderer bridge. Network requests are restricted by its content
security policy and session, and execution times out after five seconds. This
reduces accidental interference but is **not a secure sandbox for untrusted
code**: only run scripts you trust. The timeout does not limit memory use or
the time needed to expand and display a large result.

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

Run `npm test` for file opening and association, JSON normalization, value-sorting, source-highlighting,
and transformation tests, using Node's built-in test runner.

To add another shadcn/ui component, run `npx shadcn@latest add <component>`
from this directory. Components are generated under `src/renderer/src/components`.

## Packaging

Run `npm run package` from this directory to build and package the app for
your current operating system and CPU architecture. The output is placed in
`dist/`; on macOS, open the `.app` inside the generated directory. Packaging
again replaces the previous output for the same platform and architecture.

The packaged app is unsigned, so your operating system may warn when opening it.
