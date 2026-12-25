import { describe, expect, it } from "vitest";
import { fold } from "../src/index.js";

describe("fold", () => {
  it.each([
    ["たなか", "タナカ", "tanaka", "ＴＡＮＡＫＡ", "ﾀﾅｶ"],
    ["とうきょう", "tōkyō", "toukyou", "tohkyoh", "tokyo"],
    ["しみず", "shimizu", "simizu"],
    ["つつみ", "tsutsumi", "tutumi"],
    ["じゅんいち", "jun'ichi", "junnichi", "zyunniti"],
    ["ほんま", "honma", "homma"],
    ["まっちゃん", "matchan", "mattyan"],
    ["髙橋", "高橋"],
  ])("gives one form to %s and its other spellings", (first, ...others) => {
    for (const other of others) expect(fold(other), other).toBe(fold(first));
  });

  it("keeps the voicing of kana", () => expect(fold("だ")).not.toBe(fold("た")));
});
