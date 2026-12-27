# Aether

The design system of [Gadia](https://github.com/GadiaApp), as Angular components.

- `projects/aether-ui`: the library, `@gadia/aether-ui`. See its [README](projects/aether-ui/README.md) to use it.
- `projects/aether-ui/{attendance,displays,school,timetable}`: the other entries, loaded only by the pages that use them. They import the base by the name of the package; the base never imports them.
- `projects/showcase`: every component on eleven pages, in both themes and both densities.
- `design-system`: the values of the design system, the corrections made to them and why, and the list of icons.

## What belongs here

Aether is the UI library of Gadia: it holds the components that can be used again.

- A component that could serve two pages is made here, even when only one page needs it today.
- It receives its data and says what the person did. It never calls the API and knows no rule of the school: the application checks, and gives the text of a problem.
- What stays in the application: pages, calls to the API, and the texts that depend on its data.
- Before making a component in the application, look in the showcase, then here.

## Work on it

[Bun](https://bun.sh) and the Node version of `.nvmrc` are needed.

| Command | What it does |
| --- | --- |
| `bun install` | Installs the dependencies |
| `bun start` | Opens the showcase on <http://localhost:4200> |
| `bun run test` | Tests the components |
| `bun run test:showcase` | Checks every page with axe, in both themes and densities, and the layout |
| `bun run test:tokens` | Checks the contrasts, and that the generated styles are up to date |
| `bun run test:entries` | Checks that the base brings no other entry, neither its code nor its styles |
| `bun run lint`, `bun run format` | Checks and formats the code |

`styles/tokens.css` is generated: change a value in `design-system/`, then run `bun run tokens`. To add an icon of [Phosphor](https://phosphoricons.com), add its name to `design-system/icons.json`, then run `bun run assets`.

## Release

Change the version in `projects/aether-ui/package.json`, merge, then push the tag `v<version>`. The workflow attaches the package to a GitHub release. Nothing is published on npm.

## Licence

[AGPL-3.0](LICENCE). Inter and Plus Jakarta Sans are under the SIL Open Font License, Phosphor under the MIT licence: their texts are next to the fonts.
