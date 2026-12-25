// Builds the demo into ./site: the page, its script, its made-up people, the comparison tables and the licence texts.
// Run after the library is built (pnpm run build).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { people } from "@johnmorrisdotca/nanori";
import { build } from "esbuild";
import { createReader } from "../dist/build.js";
import { facts, inLanguage, tables } from "./data.mjs";

rmSync("site", { recursive: true, force: true });
mkdirSync("site");
for (const file of ["index.html", "demo.css"]) cpSync(`demo/${file}`, `site/${file}`);
writeFileSync(
  "site/tables.json",
  JSON.stringify(Object.fromEntries(["en", "ja"].map((l) => [l, tables.map((t) => ({ id: t.id, ...inLanguage(t, l) }))]))),
);
const reader = await createReader();
const listed = people({ count: 500, seed: "dokokana", today: "2026-12-25" }).map(({ name }) => {
  const read = reader.entry(name.kanji).reading;
  return { text: name.kanji, reading: name.hiragana, auto: typeof read === "string" ? read : read.map((x) => x[0]).join(" ") };
});
writeFileSync("site/people.json", JSON.stringify({ people: listed, facts }));
const licence = (path) => readFileSync(path, "utf8").trim();
writeFileSync(
  "site/licences.txt",
  `${[licence("LICENSE"), `Kazoku UI\n\n${licence("node_modules/@johnmorrisdotca/kazoku-ui/LICENSE")}`, `Nanori\n\n${licence("node_modules/@johnmorrisdotca/nanori/NOTICE.md")}`, `Ludishtein\n\n${licence("node_modules/@johnmorrisdotca/ludishtein/LICENSE")}`].join(`\n\n${"-".repeat(72)}\n\n`)}\n`,
);
writeFileSync("site/.nojekyll", "");
await build({
  entryPoints: [{ in: "demo/demo.ts", out: "demo" }],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  charset: "utf8",
  define: { "process.env.NODE_ENV": '"production"' },
  outdir: "site",
  logLevel: "warning",
});
