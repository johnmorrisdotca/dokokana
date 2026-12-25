// What each adds to a page, minified and gzipped.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { createReader } from "../dist/build.js";
import { athletes } from "./lists.mjs";

const gz = (bytes) => gzipSync(bytes, { level: 9 }).length;
const entries = {
  dokokana: ["export { createSearch } from './dist/index.js'", ".."],
  fuse: ["export { default } from 'fuse.js'", "."],
  ufuzzy: ["export { default } from '@leeoniya/ufuzzy'", "."],
  minisearch: ["export { default } from 'minisearch'", "."],
  wanakana: ["export { toHiragana, toRomaji } from 'wanakana'", "."],
  "match-sorter": ["export { matchSorter } from 'match-sorter'", "."],
  jsmigemo: ["export { Migemo, CompactDictionary } from 'jsmigemo'", "."],
  kanasearch: ["export { search } from 'kanasearch'", "."],
};
const out = { page: {}, readings: {} };
for (const [name, [contents, folder]] of Object.entries(entries)) {
  const made = await build({ stdin: { contents, resolveDir: new URL(`${folder}/`, import.meta.url).pathname }, bundle: true, minify: true, format: "esm", write: false, logLevel: "silent" });
  out.page[name] = gz(made.outputFiles[0].contents);
}
out.page["jsmigemo dictionary"] = gz(readFileSync(new URL("./node_modules/jsmigemo/migemo-compact-dict", import.meta.url)));
const reader = await createReader();
const list = athletes();
for (const [label, rows] of Object.entries({
  alone: list.map((a) => [a.text]),
  site: list.map((a) => [a.text, a.kana]),
  built: list.map((a) => [a.text, reader.entry(a.text).reading]),
}))
  out.readings[label] = gz(Buffer.from(JSON.stringify(rows)));
writeFileSync(new URL("./figures-size.json", import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log(out);
