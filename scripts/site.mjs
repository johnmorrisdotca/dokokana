// Builds the demo into ./site: the page, its script, its made-up people, the comparison tables and the licence texts.
// Run after the library is built (pnpm run build).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { FAMILY_SCRIPT, familyFooter, familyHeader, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";
import { people } from "@johnmorrisdotca/nanori";
import { build } from "esbuild";
import { createReader } from "../dist/build.js";
import { facts, inLanguage, tables } from "./data.mjs";

rmSync("site", { recursive: true, force: true });
mkdirSync("site");
cpSync("demo/demo.css", "site/demo.css");
const id = "dokokana";
const { credits } = JSON.parse(readFileSync("docs/site.json", "utf8"));
const header = familyHeader({
  id,
  links: [
    { href: "docs/", say: "docs" },
    { href: "api.html", say: "api" },
  ],
}).replace("#the-name", "#dokokana-どこかな");
const footer = familyFooter({ id, credits: credits.en, creditsJa: credits.ja, creditsHref: credits.href });
const page = readFileSync("demo/index.html", "utf8")
  .replace("<!--family:header-->", () => header)
  .replace("<!--family:footer-->", () => footer)
  .replace("<!--family:script-->", () => `<script>${FAMILY_SCRIPT}</script>`);
writeFileSync("site/index.html", withFamilyTabs(page, {
    id,
    own: [{ id: "box", en: "The box", ja: "検索ボックス" }],
    docs: "docs/",
    api: "api.html",
  }));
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
  `${[licence("LICENSE"), `Kazoku UI\n\n${licence("node_modules/@johnmorrisdotca/kazoku-ui/LICENSE")}`, `Nanori\n\n${licence("node_modules/@johnmorrisdotca/nanori/NOTICE.md")}`].join(`\n\n${"-".repeat(72)}\n\n`)}\n`,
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
