import { describe, expect, it } from "vitest";
import { createSearch } from "../src/index.js";

const names = [
  { text: "田中 雅美", reading: "たなか まさみ" },
  { text: "棚橋弘至", reading: "たなはし ひろし" },
  { text: "John Smith" },
];
const search = createSearch(names);
const texts = (query: string) => search(query).map((found) => found.item.text);

describe("createSearch", () => {
  it("finds a name however it is typed, and while it is typed", () => {
    for (const q of ["tanaka", "たなか", "タナカ", "田中", "tanka", "tanak", "たなk", "masami tanaka", "tanakamasami"])
      expect(texts(q)[0], q).toBe("田中 雅美");
  });

  it("finds a list of plain strings", () => {
    expect(createSearch(["さくら", "もも"])("sakura")[0]?.index).toBe(0);
  });

  it("reads items with entry", () => {
    const players = [{ name: "田中 雅美", kana: "たなか まさみ" }];
    const found = createSearch(players, { entry: (p) => ({ text: p.name, reading: p.kana }) })("masami");
    expect(found[0]?.item).toBe(players[0]);
  });

  it("marks what was typed where it stands in the written name", () => {
    expect(search("田中")[0]?.ranges).toEqual([[0, 2]]);
    expect(search("smi")[0]?.ranges).toEqual([[5, 8]]);
    expect(search("smith john")[0]?.ranges).toEqual([
      [0, 4],
      [5, 10],
    ]);
    expect(search("tanaka")[0]?.ranges).toEqual([]);
  });

  it("looks for typing mistakes only when nothing else matches", () => {
    expect(search("tanka")[0]?.match).toBe("typo");
    expect(search("tanka", { typos: false })).toEqual([]);
    expect(search("tana").every((found) => found.match !== "typo")).toBe(true);
  });

  it("returns no more than asked, and nothing for nothing", () => {
    expect(search("tana", { limit: 1 })).toHaveLength(1);
    expect(search("  ")).toEqual([]);
    expect(search("zzzzzz")).toEqual([]);
  });
});
