import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fold, queryForms, typed } from "../src/fold.js";
import { createSearch, type Entry } from "../src/index.js";
import { HEPBURN, KANA, PENDING, SPELLINGS, UNFINISHED, VARIANTS } from "../src/rules.js";

const cases = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url), "utf8")) as {
  rules: unknown;
  fold: { input: string; form: string }[];
  queryForms: { input: string; forms: string[] }[];
  typed: { input: string; form: string }[];
  list: Entry[];
  search: { query: string; found: [number, string][] }[];
};

describe("cases.json", () => {
  it("holds the rules the package runs on", () => {
    expect(cases.rules).toEqual({
      kana: KANA,
      variants: VARIANTS,
      spellings: SPELLINGS,
      unfinished: UNFINISHED,
      pending: PENDING,
      hepburn: HEPBURN,
    });
  });
  it("holds the forms the package gives", () => {
    for (const { input, form } of cases.fold) expect(fold(input), input).toBe(form);
    for (const { input, forms } of cases.queryForms) expect(queryForms(input), input).toEqual(forms);
    for (const { input, form } of cases.typed) expect(typed(input), input).toBe(form);
  });
  it("holds the results the package gives", () => {
    const search = createSearch(cases.list);
    for (const { query, found } of cases.search)
      expect(
        search(query).map((f) => [f.index, f.match]),
        query,
      ).toEqual(found);
  });
});
