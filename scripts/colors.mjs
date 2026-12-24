import { readFileSync } from "node:fs";

/**
 * Colours of the design system, with the corrections that make every pair readable.
 */

const read = (name) =>
  JSON.parse(
    readFileSync(
      new URL(`../design-system/${name}.json`, import.meta.url),
      "utf8",
    ),
  );

export const tokens = read("tokens");
export const themes = ["light", "dark"];

/** Solid colours that carry a label: each one gets an "on-…" colour, white or near black */
const SOLID = [
  "danger",
  "mastery-1",
  "mastery-2",
  "mastery-3",
  "mastery-4",
  "present",
  "absence",
  "late",
  "excluded",
  "now-indicator",
  "course-exam",
];
const WHITE = "neutral-0";
const BLACK = "neutral-950";

const values = new Map(
  tokens.color.tokens.map(({ name, value }) => [name, value]),
);
for (const [name, { value }] of Object.entries(read("corrections")))
  values.set(name, value);

const inTheme = (value, theme) =>
  typeof value === "string" ? value : (value[theme] ?? value[themes[0]]);

/** Follows the aliases, down to the colour itself */
export function resolve(name, theme) {
  const value = values.get(name);
  if (value === undefined) throw new Error(`Unknown colour: ${name}`);
  const own = inTheme(value, theme);
  return own.startsWith("{") ? resolve(own.slice(1, -1), theme) : own;
}

function luminance(hex) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Contrast of two colours, as defined by WCAG */
export function contrast(first, second, theme) {
  const [dark, light] = [first, second]
    .map((name) => luminance(resolve(name, theme)))
    .sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

for (const name of SOLID) {
  const readable = (theme) =>
    contrast(WHITE, `color-${name}`, theme) >= 4.5
      ? `{${WHITE}}`
      : `{${BLACK}}`;
  values.set(`on-${name}`, {
    light: readable("light"),
    dark: readable("dark"),
  });
}

/** Every colour of a theme, as CSS declarations */
export function declareColors(theme) {
  return [...values].map(([name, value]) => {
    const own = inTheme(value, theme);
    return `--${name}: ${own.startsWith("{") ? `var(--${own.slice(1, -1)})` : own};`;
  });
}
