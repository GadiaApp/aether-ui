import { readFileSync } from "node:fs";
import { format as oxfmt } from "oxfmt";

/**
 * Formats a generated file with the settings of "bun run format", so that both agree
 */
export async function format(file, content) {
  const settings = readFileSync(
    new URL("../.oxfmtrc.json", import.meta.url),
    "utf8",
  );
  const { code, errors } = await oxfmt(file, content, {
    ...JSON.parse(settings),
    singleQuote: file.endsWith(".ts"),
  });
  if (errors.length > 0) throw new Error(`${file}: ${errors[0].message}`);
  return code;
}
