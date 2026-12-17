# JSON Table Viewer

A desktop hello-world app built with Electron, React, TypeScript, Vite, and
shadcn/ui with Base UI. It includes a simple counter button.
JSON file loading and table display are not implemented yet.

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

To add another shadcn/ui component, run `npx shadcn@latest add <component>`
from this directory. Components are generated under `src/renderer/src/components`.

## Packaging

Run `npm run package` from this directory to build and package the app for
your current operating system and CPU architecture. The output is placed in
`dist/`; on macOS, open the `.app` inside the generated directory. Packaging
again replaces the previous output for the same platform and architecture.

The packaged app is unsigned, so your operating system may warn when opening it.
