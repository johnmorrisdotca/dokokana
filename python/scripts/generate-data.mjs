// Run after pnpm build. Use the same exports as scripts/port-cases.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { HEPBURN, KANA, PENDING, SPELLINGS, UNFINISHED, VARIANTS } from "../../dist/rules.js";

const rules = { kana: KANA, variants: VARIANTS, spellings: SPELLINGS, unfinished: UNFINISHED, pending: PENDING, hepburn: HEPBURN };
const cases = JSON.parse(readFileSync(new URL("../../test/cases.json", import.meta.url), "utf8"));
if (JSON.stringify(rules) !== JSON.stringify(cases.rules)) {
  throw new Error("The rules in test/cases.json differ from the built matcher");
}
writeFileSync(new URL("../src/dokokana/data/rules.json", import.meta.url), `${JSON.stringify(rules, null, 2)}\n`);
// The source archive carries the shared cases so its tests can run on their own.
writeFileSync(new URL("../tests/cases.json", import.meta.url), `${JSON.stringify(cases)}\n`);
