import { dictionaryReadings } from "@johnmorrisdotca/nanori/jmnedict";
import { beforeAll, describe, expect, it } from "vitest";
import { createReader, type Reader } from "../src/build.js";
import { createSearch } from "../src/index.js";

let reader: Reader;
beforeAll(async () => {
  reader = await createReader({ corrections: { 羽生結弦: "はにゅう ゆづる" } });
});

describe("createReader", () => {
  it("puts a correction first, then the site's reading, then the dictionaries", () => {
    expect(reader.entry("羽生 結弦")).toMatchObject({ reading: "はにゅう ゆづる", source: "correction", sure: true });
    expect(reader.entry({ text: "羽生結弦", reading: "はぶ ゆづる" })).toMatchObject({ source: "correction" });
    expect(reader.entry({ text: "田中雅美", reading: "たなか まさみ" })).toMatchObject({ source: "site", sure: true });
    expect(reader.entry("田中雅美").source).toBe("nanori");
  });

  it("takes kana and Latin names as they are", () => {
    expect(reader.entry("たなか まさみ")).toMatchObject({ source: "kana", sure: true });
    expect(reader.entry("John Smith")).toMatchObject({ source: "none", sure: true });
  });

  it("lists the names a person should look at", () => {
    const { entries, unsure } = reader.entries(["田中雅美", "山口蛍", "佐藤 翼"]);
    expect(entries).toHaveLength(3);
    expect(unsure.length).toBeGreaterThan(0);
    expect(createSearch(entries)("yamaguchi hotaru")[0]?.index).toBe(1);
  });

  it("takes a second dictionary that the site brings", async () => {
    const more = await createReader({ dictionary: dictionaryReadings });
    expect(createSearch([more.entry("遠藤保仁")])("endo yasuhito")).toHaveLength(1);
  });
});
