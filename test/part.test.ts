import { describe, expect, it } from "vitest";
import { createSearch } from "../src/index.js";

// 今岡 誠 is read まこと; here the list holds a wrong reading of the given name, as an automatic one can.
const search = createSearch([
  { text: "今岡真訪", reading: [["いまおか"], ["まほう"]] },
  { text: "田中雅美", reading: [["たなか"], ["まさみ"]] },
  { text: "今村真", reading: [["いまむら"], ["まこと"]] },
]);
const found = (query: string) => search(query).map((f) => [f.index, f.match]);

describe("one half of a name read wrongly", () => {
  it("still finds the person by the other half, typed without a space", () => {
    expect(found("いまおかまこと")[0]).toEqual([0, "part"]);
  });
  it("finds a short family name followed by a given name the list holds", () => {
    const names = createSearch([
      { text: "井出太郎", reading: [["いで"], ["ためお"]] },
      { text: "山田誠", reading: [["やまだ"], ["まこと"]] },
    ]);
    expect(names("いでまこと").map((f) => [f.index, f.match])).toContainEqual([0, "part"]);
    expect(names("いでくりそ")).toEqual([]);
  });
  it("does not look for a typing mistake in three kana", () => {
    expect(found("たなかまさに")).toEqual([[1, "typo"]]);
    expect(found("らなか")).toEqual([]);
  });
  it("finds by one word of several", () => {
    expect(found("imaoka makoto")[0]).toEqual([0, "part"]);
  });
  it("comes after a match of the whole name", () => {
    expect(found("tanaka masami")).toEqual([[1, "whole"]]);
    expect(found("imamura makoto")).toEqual([[2, "whole"]]);
  });
  it("does not answer a short half, or two letters", () => {
    expect(search("いまくりそ")).toEqual([]);
    expect(search("zzzz ma")).toEqual([]);
  });
});
