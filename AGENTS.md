# Agent instructions

Before completing work, ensure the tests, build, linter, and formatter checks pass.
From `src/`, run:

```sh
npm test
npm run build
npm run lint
npm run format:check
```

Fix any issues introduced by your changes. Report any checks that cannot pass
or cannot be run.

When writing tests, wrap each top-level test suite in a `describe` block named
after the method or function under test.
