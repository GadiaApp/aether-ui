import assert from "node:assert/strict";
import { test } from "node:test";
import { contrast, themes } from "./colors.mjs";

/** Text and the surface it is written on */
const TEXTS = [
  ...["content", "content-muted", "content-subtle"].flatMap((text) =>
    [
      "surface",
      "surface-sunken",
      "surface-raised",
      "surface-hover",
      "surface-overlay",
    ].map((surface) => [`color-${text}`, `color-${surface}`]),
  ),
  ...["content", "content-muted", "content-subtle"].map((text) => [
    `color-${text}`,
    "color-surface-selected",
  ]),
  ...[
    "surface",
    "surface-sunken",
    "surface-raised",
    "surface-hover",
    "accent-subtle",
  ].map((surface) => ["color-accent-content", `color-${surface}`]),
  ["color-content-muted", "color-accent-subtle"],
  ...["absence-subtle", "late-subtle", "info-subtle"].map((surface) => [
    "color-content-muted",
    `color-${surface}`,
  ]),
  ["color-content", "color-surface-pressed"],
  ...["accent", "accent-hover", "accent-pressed"].map((surface) => [
    "color-content-on-accent",
    `color-${surface}`,
  ]),
  ["button-danger-label", "button-danger-surface"],
  ["button-danger-label", "button-danger-surface-hover"],
  ["tooltip-label", "tooltip-surface"],
  ...["success", "warning", "danger", "info"].flatMap((tone) => [
    [`color-${tone}-content`, `color-${tone}-subtle`],
    [`color-${tone}-content`, "color-surface"],
    ["color-content", `color-${tone}-subtle`],
    ["color-content-muted", `color-${tone}-subtle`],
  ]),
  ...["homework-due", "grade-missing", "meal"].map((name) => [
    `color-${name}`,
    "color-surface",
  ]),
  ...[
    "mastery-1",
    "mastery-2",
    "mastery-3",
    "mastery-4",
    "danger",
    "present",
    "absence",
    "late",
    "excluded",
    "now-indicator",
    "course-exam",
  ].map((name) => [`on-${name}`, `color-${name}`]),
  ...Array.from(
    { length: 14 },
    (_, index) => `color-subject-${index + 1}`,
  ).flatMap((subject) => [
    [subject, "color-surface"],
    ["color-content", `${subject}-surface`],
    ["color-content-muted", `${subject}-surface`],
  ]),
];

/** Edges and marks that say where a control is, or in which state */
const EDGES = [
  ...[
    "field-border",
    "choice-border",
    "switch-track-surface",
    "color-accent",
  ].map((edge) => [edge, "color-surface"]),
  ["color-focus-ring", "color-surface"],
  ["color-focus-ring", "color-surface-sunken"],
  ...["success", "warning", "danger", "info"].map((tone) => [
    `color-${tone}-content`,
    `color-${tone}-subtle`,
  ]),
];

/** A line is there to be seen: it never has the colour of the surface it is drawn on */
const LINES = [
  ["color-border", "color-surface"],
  ["color-border", "color-surface-raised"],
  ["color-border", "color-surface-overlay"],
  ["card-border", "card-surface"],
  ["table-row-border", "color-surface"],
  ["color-border-strong", "color-surface-raised"],
];

for (const theme of themes) {
  for (const [pairs, least] of [
    [TEXTS, 4.5],
    [EDGES, 3],
    [LINES, 1.2],
  ]) {
    for (const [front, back] of pairs) {
      test(`${theme}: ${front} on ${back} reaches ${least}:1`, () => {
        const ratio = contrast(front, back, theme);
        assert.ok(ratio >= least, `${ratio.toFixed(2)}:1`);
      });
    }
  }
}
