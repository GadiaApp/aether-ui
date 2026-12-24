import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import subsetFont from "subset-font";
import { format } from "./format.mjs";

/**
 * Prepares the fonts and the icons, so that nothing is loaded from another site. Only the
 * icons listed in design-system/icons.json are kept: a whole weight of Phosphor weighs 150 kB.
 */

const library = new URL("../projects/aether-ui/", import.meta.url).pathname;
const fonts = join(library, "styles/fonts");
const folderOf = (name) =>
  new URL(`../node_modules/${name}/`, import.meta.url).pathname;
mkdirSync(fonts, { recursive: true });

const WEIGHTS = {
  regular: "Phosphor",
  bold: "Phosphor-Bold",
  fill: "Phosphor-Fill",
  duotone: "Phosphor-Duotone",
};
const names = JSON.parse(
  readFileSync(new URL("../design-system/icons.json", import.meta.url), "utf8"),
);
const phosphor = folderOf("@phosphor-icons/web");

/** Rules of an icon: one glyph, or two for the duotone weight */
function rulesOf(source, prefix, name) {
  const escaped = `\\.${prefix}\\.ph-${name}:(?:before|after) \\{[^}]*\\}`;
  const rules = source.match(new RegExp(escaped, "g"));
  if (!rules) throw new Error(`Phosphor has no "${name}" in ${prefix}`);
  return rules.map((rule) =>
    rule.replaceAll(":before", "::before").replaceAll(":after", "::after"),
  );
}

let css =
  '/**\n * Generated from design-system/icons.json by "bun run assets": do not edit it.\n */\n';
for (const [weight, family] of Object.entries(WEIGHTS)) {
  const folder = join(phosphor, "src", weight);
  const source = readFileSync(join(folder, "style.css"), "utf8");
  const prefix = weight === "regular" ? "ph" : `ph-${weight}`;
  const rules = names.flatMap((name) => rulesOf(source, prefix, name));
  const glyphs = rules.flatMap((rule) =>
    [...rule.matchAll(/"\\([0-9a-f]+)"/g)].map(([, code]) =>
      String.fromCodePoint(parseInt(code, 16)),
    ),
  );
  const file = `phosphor-${weight}.woff2`;
  writeFileSync(
    join(fonts, file),
    await subsetFont(
      readFileSync(join(folder, `${family}.ttf`)),
      glyphs.join(""),
      { targetFormat: "woff2" },
    ),
  );
  css += `
@font-face { font-family: '${family}'; src: url('./fonts/${file}') format('woff2'); font-display: block; }
.${prefix} { font-family: '${family}' !important; font-style: normal; font-weight: normal; font-variant: normal; text-transform: none; line-height: 1; letter-spacing: 0; -webkit-font-smoothing: antialiased; }
${rules.join("\n")}`;
}
writeFileSync(
  join(library, "styles/icons.css"),
  await format("icons.css", css),
);
writeFileSync(
  join(library, "src/lib/core/icon-name.ts"),
  await format(
    "icon-name.ts",
    `/**
 * Icons of the design system. Generated from design-system/icons.json by "bun run assets": do
 * not edit it.
 */
export type IconName = ${names.map((name) => `'${name}'`).join(" | ")};`,
  ),
);
copyFileSync(join(phosphor, "LICENSE"), join(fonts, "LICENSE-phosphor.txt"));

for (const name of ["inter", "plus-jakarta-sans"]) {
  const folder = folderOf(`@fontsource-variable/${name}`);
  copyFileSync(join(folder, "LICENSE"), join(fonts, `LICENSE-${name}.txt`));
  for (const subset of ["latin", "latin-ext"]) {
    const file = `${name}-${subset}-wght-normal.woff2`;
    copyFileSync(join(folder, "files", file), join(fonts, file));
  }
}
