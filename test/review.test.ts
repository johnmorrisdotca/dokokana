import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tables } from "../scripts/data.mjs";
import { createSearch } from "../src/index.js";

const texts = (search: ReturnType<typeof createSearch>, query: string) => search(query).map((f) => (typeof f.item === "string" ? f.item : f.item.text));

describe("kana with a small kana still to come", () => {
  it.each([
    ["くりはら しゅうじ", "くりはら しろう", "くりはらし"],
    ["よしだ じゅんこ", "よしだ じろう", "よしだじ"],
    ["ふじた りゅういち", "ふじた りえ", "ふじたり"],
    ["なかの きょうこ", "なかの きみ", "ナカノキ"],
  ])("keeps %s at %s's side", (small, plain, query) => {
    const search = createSearch([small, plain]);
    expect(texts(search, query).sort()).toEqual([small, plain].sort());
    expect(search(query, { typos: false }).map((f) => f.match)).toEqual(["start", "start"]);
  });
});

describe("stray spaces and punctuation", () => {
  it("keeps both name orders with a space before or after", () => {
    expect(createSearch([{ text: " 田中 雅美", reading: " たなか まさみ" }])("まさみたなか")[0]?.match).toBe("whole");
    expect(createSearch([{ text: "田中 雅美 ", latin: "Masami Tanaka " }])("tanaka masami")[0]?.match).toBe("whole");
  });
  it("reads a comma and a middle dot as between two names", () => {
    expect(createSearch([{ text: "田中 雅美", latin: "Tanaka, Masami" }])("tanaka masami")[0]?.match).toBe("whole");
    expect(createSearch([{ text: "x", latin: "Masami Tanaka" }])("tanaka, masami")[0]?.match).toBe("whole");
    expect(createSearch(["ジョン・スミス"])("すみすじょん")[0]?.match).toBe("whole");
  });
  it("finds nothing for the mark that separates the prepared forms", () => {
    expect(createSearch(["田中 雅美"])("|")).toEqual([]);
  });
});

describe("old and variant kanji", () => {
  it.each([
    ["𠮷田 沙保里", "吉田"],
    ["栁田 國男", "柳田 国男"],
    ["桒田 惠", "桑田 恵"],
    ["瀧 榮子", "滝 栄子"],
  ])("finds %s by %s", (written, typed) => {
    expect(texts(createSearch([written]), typed)).toEqual([written]);
  });
  it("marks a kanji outside the basic plane", () => {
    expect(createSearch(["𠮷田"])("吉田")[0]?.ranges).toEqual([[0, 3]]);
  });
});

describe("ranges", () => {
  it("marks half-width and combining dakuten", () => {
    expect(createSearch(["ｶﾞﾝﾀﾞ"])("がんだ")[0]?.ranges).toEqual([[0, 5]]);
    expect(createSearch(["か\u3099んた\u3099"])("がんだ")[0]?.ranges).toEqual([[0, 5]]);
  });
});

describe("spellings that fold together", () => {
  it("puts the spelling that was typed first", () => {
    const search = createSearch(["かんな", "かな"]);
    expect(texts(search, "かな")).toEqual(["かな", "かんな"]);
    expect(texts(search, "kanna")).toEqual(["かんな", "かな"]);
  });
  it("reads l as r", () => {
    expect(createSearch([{ text: "九里 亜蓮", reading: "くり あれん" }])("kuri allen")[0]?.match).toBe("whole");
  });
});

describe("a typing mistake that breaks a spelling rule", () => {
  it.each([
    ["いとう ふみこ", "ito umiko"],
    ["どい あんな", "dio anna"],
    ["くすはら ちあき", "kusuhara chziaki"],
    ["ふじた あきら", "fjita akira"],
    ["めしあい はじめ", "meshiai hjaime"],
  ])("still finds %s from %s", (reading, query) => {
    expect(createSearch([{ text: "x", reading }])(query)[0]?.match).toBe("typo");
  });
  it("finds a half-typed name with a missed letter", () => {
    const search = createSearch(["たなか まさみ"]);
    for (const q of ["tnaka", "tnakama", "tanakmas", "tnakamasami"]) expect(texts(search, q), q).toHaveLength(1);
  });
});

describe("a limit", () => {
  it("builds no more results than it returns", () => {
    const names = Array.from({ length: 500 }, (_, i) => `たなか ${i}`);
    let reads = 0;
    const counted = new Proxy(names, {
      get(target, key, receiver) {
        if (typeof key === "string" && /^\d+$/.test(key)) reads++;
        return Reflect.get(target, key, receiver);
      },
    });
    const search = createSearch(counted);
    reads = 0;
    expect(search("tana", { limit: 3 })).toHaveLength(3);
    expect(reads).toBe(3);
  });
});

describe("the comparison", () => {
  it("has the fuzzy matchers in it", () => {
    for (const table of tables.filter((t) => ["five", "first", "nonsense"].includes(t.id)))
      for (const name of ["Fuse.js", "uFuzzy", "MiniSearch"])
        expect(table.heads.en.join("|"), `${table.id} ${name}`).toContain(name);
  });
});

describe("the React build", () => {
  it('says "use client" before anything else', () => {
    expect(readFileSync(new URL("../src/react.ts", import.meta.url), "utf8")).toMatch(/^"use client";\n/);
  });
});
