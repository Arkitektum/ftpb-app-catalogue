# @arkitektum/ftpb-app-catalogue

![CI](https://github.com/Arkitektum/ftpb-app-catalogue/actions/workflows/ci.yml/badge.svg) ![npm version](https://img.shields.io/npm/v/@arkitektum/ftpb-app-catalogue.svg)

The Altinn Studio apps the FtPB tooling knows about, the data type each app's form data lives under, and the subform apps each one carries. It is the shared list for the repositories that need it, so they agree about which apps there are.

An app's own applicationmetadata is authoritative. This list is for knowing which apps to look at before any of them has been asked, and for guessing a data type before an app has been probed.

It is published in both ESM and CommonJS builds, with TypeScript declarations.

## Related repositories

Eight repositories work together. Two families of published packages, each with the applications that use them, and an editor extension:

```text
A ──▶ B   A depends on the published package B
A ┄┄▶ B   A calls B over HTTP while running
A ··▶ B   A reads B's files on disk while running

  altinn-studio-custom-components-docs ───────────────────────────┐
         │                                                        │
         ▼                                                        ▼
  altinn-studio-custom-components ─────────────────▶ altinn-studio-custom-components-utils
     ▲          ┆
     │          ┆ Statistics page
     │          ▼
  Altinn apps   altinn-studio-custom-components-api ──┬──▶ ftpb-app-catalogue    ◀──┬── altinn-studio-api-tools
     ▲                                                └──▶ ftpb-testmotor-client ◀──┘
     ·
     · texts, and the components package the app has installed
     ·
  altinn-studio-custom-components-editor-extensions
```

| Repository                                          | Published as                                              | Depends on                                                                 | Used by                                                                                                |
| --------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `altinn-studio-custom-components-utils`             | `@arkitektum/altinn-studio-custom-components-utils`       |                                                                            | `altinn-studio-custom-components` (bundled into its `main.js`), `altinn-studio-custom-components-docs` |
| `altinn-studio-custom-components`                   | `@arkitektum/altinn-studio-custom-components`             | `altinn-studio-custom-components-utils`, `@arkitektum/client-logger`       | Altinn apps (copied into `App/wwwroot`), `altinn-studio-custom-components-docs`                        |
| `altinn-studio-custom-components-docs`              | Not published, deployed to GitHub Pages                   | `altinn-studio-custom-components`, `altinn-studio-custom-components-utils` |                                                                                                        |
| `altinn-studio-custom-components-api`               | Not published, runs locally                               | `ftpb-app-catalogue`, `ftpb-testmotor-client`                              | The Statistics page in `altinn-studio-custom-components`, over HTTP                                    |
| `altinn-studio-api-tools`                           | Not published, runs locally                               | `ftpb-app-catalogue`, `ftpb-testmotor-client`                              |                                                                                                        |
| `altinn-studio-custom-components-editor-extensions` | Not published, editor extensions attached to each release |                                                                            | Developers editing Altinn app layouts in VS Code, Visual Studio and Rider                              |
| `ftpb-app-catalogue`                                | `@arkitektum/ftpb-app-catalogue`                          |                                                                            | `altinn-studio-custom-components-api`, `altinn-studio-api-tools`                                       |
| `ftpb-testmotor-client`                             | `@arkitektum/ftpb-testmotor-client`                       |                                                                            | `altinn-studio-custom-components-api`, `altinn-studio-api-tools`                                       |

While running, `altinn-studio-custom-components-api` reads the Altinn apps' files from Altinn Studio and the components package's versions and files from npm, and `altinn-studio-api-tools` posts test data into Altinn apps running in LocalTest. Both read example data from the FtPB testmotor through `ftpb-testmotor-client`. `altinn-studio-custom-components-editor-extensions` reads an app's texts, and the resource files of the components package the app has installed, from the app's clone.

Every dependency is installed from the registry, so a change that spans repositories is released in dependency order: `altinn-studio-custom-components-utils` before `altinn-studio-custom-components`, both before `altinn-studio-custom-components-docs`, and `ftpb-app-catalogue` or `ftpb-testmotor-client` before the two applications. Each consumer then takes the new version with `yarn up <package>`.

### How the applications use it

- **`altinn-studio-custom-components-api`** maps it onto the `appOwner`/`appName` field names that repository uses. It finds each app's layout pages in the app itself, through its layout sets.
- **`altinn-studio-api-tools`** narrows it to the fields its `GET /catalogue` endpoint serves, so a field added here does not change that response by itself.

To add an app, add it here, publish, and bump the dependency in both.

Example data for the apps listed here is read with [`@arkitektum/ftpb-testmotor-client`](https://github.com/Arkitektum/ftpb-testmotor-client).

## Installation

```bash
npm install @arkitektum/ftpb-app-catalogue
```

```bash
yarn add @arkitektum/ftpb-app-catalogue
```

## Usage

```js
import { appCatalogue, findApp, subformApps } from "@arkitektum/ftpb-app-catalogue";

for (const entry of appCatalogue) {
    console.log(`${entry.org}/${entry.app} holds its form data under ${entry.dataType}`);
}

const disp = findApp("dibk", "disp-v1");
const subforms = subformApps();
```

Consumers that spell the fields differently map the list when they read it.

```js
const apps = appCatalogue.map((entry) => ({
    appOwner: entry.org,
    appName: entry.app,
    dataType: entry.dataType
}));
```

## API

| Export                                       | Kind     | Purpose                                                                           |
| -------------------------------------------- | -------- | --------------------------------------------------------------------------------- |
| `appCatalogue`                               | constant | Every app, ordered by organisation and name.                                      |
| `findApp(org, app, catalogue?)`              | function | One app, or undefined when the catalogue does not name it. Both parts must match. |
| `subformApps(catalogue?)`                    | function | Each declared subform app once, in the order first declared.                      |
| `appsDeclaringSubform(dataType, catalogue?)` | function | Every app declaring a subform with that data type, which may be none.             |
| `CatalogueApp`, `CatalogueSubform`           | types    | The shapes described under Data, for TypeScript callers.                          |

Each function takes an optional catalogue as its last argument, defaulting to the whole list, so tests can pass a small catalogue of their own.

## Data

Each `CatalogueApp` has:

- `org` and `app`: the app's organisation and name, as Altinn Studio spells them.
- `dataType`: the data type the app's main form data lives under.
- `subForms`: the subform apps the app carries, each as `{ org, app, dataType }`. Empty when it has none. A subform app is listed only under the apps that carry it, never as an app in its own right.

## Development

```bash
yarn install
yarn lint
yarn typecheck
yarn test
yarn build
yarn format        # prettier --write
yarn format:check  # prettier --check
```

`yarn test` runs Node's built-in test runner against the TypeScript sources. It checks the rules the list has to follow: every app named once and kept in order by organisation and name, every subform filed under the same data type wherever it is declared, no app listed both in its own right and as a subform, and every layout file named after the file it points at.

Node 24 or later is required.

## Licence

[MIT](./LICENSE)
