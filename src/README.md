# `src`

The package source. [`index.ts`](index.ts) is the only entry point, built by tsup into `dist/` as ESM and CommonJS with type declarations. What it exports and how to use it is in the [root README](../README.md).

## Contents

| Path              | What it holds                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `appCatalogue.ts` | The list itself: every tracked app with its `org`, `app`, `dataType` and `subForms` (add an app here) |
| `queries.ts`      | `findApp`, `subformApps` and `appsDeclaringSubform`, each taking an optional catalogue for tests      |
| `types.ts`        | The `CatalogueApp` and `CatalogueSubform` types                                                       |
| `index.ts`        | Re-exports the list, the queries and the types                                                        |

Tests run with `yarn test` (Node's test runner on `*.test.ts`). `appCatalogue.test.ts` checks the rules the list has to follow, and `relatedRepositories.test.ts` checks this repository's row in the related repositories table in the root README against `package.json`.
