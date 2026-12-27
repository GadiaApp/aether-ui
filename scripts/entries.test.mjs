import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";

/**
 * The base is loaded by every page: it never brings what only some of them use.
 */

const PACKAGE = "@gadia/aether-ui";
const ENTRIES = ["attendance", "displays", "school", "timetable"];
const library = new URL("../projects/aether-ui/", import.meta.url).pathname;
const styles = join(library, "styles");

const sourcesOf = (folder) =>
  readdirSync(folder, { recursive: true })
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".spec.ts"))
    .map((file) => join(folder, file));

const importsOf = (file) =>
  [
    ...readFileSync(file, "utf8").matchAll(
      /(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+)["']/g,
    ),
  ].map(([, path]) => path);

/** Text of a sheet, with the sheets that it imports */
const sheet = (name) =>
  readFileSync(join(styles, name), "utf8").replace(
    /@import "\.\/([^"]+)"[^;]*;/g,
    (_, imported) => sheet(imported),
  );

/** Classes of the components: "ae-screen" for ".ae-screen__inner" and ".ae-screen--portrait" */
const componentsOf = (css) =>
  new Set(
    [...css.matchAll(/\.(ae-[a-z0-9]+(?:-[a-z0-9]+)*)/g)].map(
      ([, name]) => name,
    ),
  );

test("the base imports no other entry", () => {
  for (const file of sourcesOf(join(library, "src")))
    for (const path of importsOf(file)) {
      const place = relative(library, file);
      assert.ok(!path.startsWith(PACKAGE), `${place} imports ${path}`);
      if (path.startsWith("."))
        assert.match(
          relative(library, join(dirname(file), path)),
          /^src\//,
          `${place} imports ${path}`,
        );
    }
});

for (const entry of ENTRIES)
  test(`${entry} only imports the base, by the name of the package`, () => {
    const folder = join(library, entry);
    assert.ok(existsSync(join(folder, "ng-package.json")), "is an entry");
    for (const file of sourcesOf(folder))
      for (const path of importsOf(file)) {
        const place = relative(library, file);
        assert.ok(
          !path.startsWith(`${PACKAGE}/`),
          `${place} imports another entry, ${path}`,
        );
        if (path.startsWith("."))
          assert.ok(
            !relative(folder, join(dirname(file), path)).startsWith(".."),
            `${place} imports ${path}`,
          );
      }
  });

test("the sheet of the base has no screen, timetable, roll call or grade", () => {
  const base = componentsOf(sheet("aether.css"));
  for (const name of [
    "ae-screen",
    "ae-door",
    "ae-timetable",
    "ae-course",
    "ae-rollcall",
    "ae-attend",
    "ae-grade",
    "ae-homework",
  ])
    assert.ok(!base.has(name), `.${name} is in aether.css`);
});

for (const entry of ENTRIES)
  test(`${entry}.css can be loaded alone, after the base`, () => {
    const path = join(styles, `${entry}.css`);
    assert.ok(existsSync(path), "has its sheet");
    const css = readFileSync(path, "utf8").replace(/\/\*.*?\*\//gs, "");
    assert.doesNotMatch(css, /@import|url\(/, "needs no other file");
    assert.match(
      css.trim(),
      /^@layer theme, base, components, utilities;\s*@layer components \{.*\}$/s,
      "is whole in the layer of the components",
    );
    const { exports } = JSON.parse(
      readFileSync(join(library, "package.json"), "utf8"),
    );
    assert.equal(
      exports[`./${entry}.css`]?.default,
      `./styles/${entry}.css`,
      "is exported",
    );
  });
