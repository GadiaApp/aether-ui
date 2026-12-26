# Aether

The design system of [Gadia](https://github.com/GadiaApp), as Angular components.

- `projects/aether-ui`: the library, `@gadia/aether-ui`. See its [README](projects/aether-ui/README.md) to use it.
- `projects/showcase`: every component on seven pages, in both themes and both densities.
- `design-system`: the values of the design system, the corrections made to them and why, and the list of icons.

## Work on it

[Bun](https://bun.sh) and the Node version of `.nvmrc` are needed.

| Command | What it does |
| --- | --- |
| `bun install` | Installs the dependencies |
| `bun start` | Opens the showcase on <http://localhost:4200> |
| `bun run test` | Tests the components |
| `bun run test:showcase` | Checks every page with axe, in both themes and densities, and the layout |
| `bun run test:tokens` | Checks the contrasts, and that the generated styles are up to date |
| `bun run lint`, `bun run format` | Checks and formats the code |

`styles/tokens.css` is generated: change a value in `design-system/`, then run `bun run tokens`. To add an icon of [Phosphor](https://phosphoricons.com), add its name to `design-system/icons.json`, then run `bun run assets`.

## Release

Change the version in `projects/aether-ui/package.json`, merge, then push the tag `v<version>`. The workflow attaches the package to a GitHub release. Nothing is published on npm.

## Licence

[AGPL-3.0](LICENCE). Inter and Plus Jakarta Sans are under the SIL Open Font License, Phosphor under the MIT licence: their texts are next to the fonts.
