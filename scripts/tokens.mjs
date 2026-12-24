import { readFileSync, writeFileSync } from "node:fs";
import { declareColors, tokens } from "./colors.mjs";
import { format } from "./format.mjs";

/**
 * Writes styles/tokens.css from the design system. Paper is always light. With --check, only says whether the
 * file is up to date.
 */

const target = new URL(
  "../projects/aether-ui/styles/tokens.css",
  import.meta.url,
);

/** Families without a theme: spacing, radius, shadow… */
const sizes = Object.entries(tokens)
  .filter(
    ([family, { tokens: list }]) => family !== "color" && Array.isArray(list),
  )
  .flatMap(([, { tokens: list }]) =>
    list.map(({ name, value }) => `--${name}: ${value};`),
  );
const fonts = Object.entries(tokens.type.families).map(
  ([name, stack]) =>
    `--font-${name}: ${stack.replace(/(['"])(Inter|Plus Jakarta Sans)\1/, "'$2 Variable'")};`,
);

const css = await format(
  "tokens.css",
  `/**
 * Generated from design-system/tokens.json by "bun run tokens": do not edit it.
 */

:root, [data-theme='light'] { color-scheme: light; ${declareColors("light").join("\n")} }

@media screen {
  [data-theme='dark'] { color-scheme: dark; ${declareColors("dark").join("\n")} }
}

@media screen and (prefers-color-scheme: dark) {
  :root:where(:not([data-theme])) { color-scheme: dark; ${declareColors("dark").join("\n")} }
}

:root, [data-density='comfortable'] { ${[...sizes, ...fonts].join("\n")} }
`,
);

if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== css) {
    console.error('styles/tokens.css is out of date: run "bun run tokens"');
    process.exit(1);
  }
} else {
  writeFileSync(target, css);
}
