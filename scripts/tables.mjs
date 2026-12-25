// Fills the tables in the README and the guides, between <!-- bench:NAME --> and <!-- /bench:NAME -->. A block called
// NAME:ja is in Japanese; every block in docs/guides/ja is. One figure in running text stands between <!--f:KEY--> and
// <!--/f-->.
//
//   node scripts/tables.mjs            fill them all
//   node scripts/tables.mjs --check    change nothing, and fail when one is not what the figures give
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { facts, inLanguage, tables } from "./data.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

export function markdown(id, language) {
  const table = tables.find((one) => one.id === id);
  if (!table) throw new Error(`There is no table called ${id}`);
  const { note, heads, rows } = inLanguage(table, language);
  const line = (cells) => `| ${cells.join(" | ")} |`;
  const block = (keep) =>
    [
      line(keep.map((i) => heads[i])),
      line(keep.map((i) => (i === 0 || Number.isNaN(Number.parseFloat(rows[0]?.cells[i]?.words)) ? "---" : "---:"))),
      ...rows.map(({ cells, ours }) => line(keep.map((i) => (ours && i === 0 ? `**${cells[i].words}**` : cells[i].words)))),
    ].join("\n");
  // A table with a column for every tool is printed in two parts, the other fuzzy matchers first.
  const all = heads.map((_, i) => i);
  const parts = all.length > 8 ? [all.slice(0, 8), [0, 1, ...all.slice(8)]] : [all];
  return [note, ...parts.map(block)].join("\n\n");
}

export const fill = (page, language) =>
  page
    .replace(/<!-- bench:([\w-]+)(:ja)? -->[\s\S]*?<!-- \/bench:\1\2 -->/g, (_all, id, japanese = "") => {
      const table = markdown(id, japanese ? "ja" : language);
      return `<!-- bench:${id}${japanese} -->\n\n${table}\n\n<!-- /bench:${id}${japanese} -->`;
    })
    .replace(/<!--f:([^>]+?)-->[\s\S]*?<!--\/f-->/g, (_all, key) => {
      if (!(key in facts)) throw new Error(`There is no figure called ${key}`);
      return `<!--f:${key}-->${facts[key]}<!--/f-->`;
    });

export const pages = () => [
  ["README.md", "en"],
  ...[
    ["docs/guides", "en"],
    ["docs/guides/ja", "ja"],
  ].flatMap(([folder, language]) =>
    readdirSync(ROOT + folder)
      .filter((file) => file.endsWith(".md"))
      .map((file) => [`${folder}/${file}`, language]),
  ),
];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  const old = [];
  for (const [page, language] of pages()) {
    const before = readFileSync(ROOT + page, "utf8");
    const filled = fill(before, language);
    if (filled === before) continue;
    old.push(page);
    if (!check) writeFileSync(ROOT + page, filled);
  }
  if (check && old.length) {
    console.error(`Not what the figures give: ${old.join(", ")}. Run node scripts/tables.mjs`);
    process.exitCode = 1;
  } else console.log(old.length ? `Filled ${old.join(", ")}` : "Every table is what the figures give");
}
