// Writes test/cases.json: the rules as data and the answers every version of the matcher must give. Run after the
// library is built, and read the difference before committing it.
import { writeFileSync } from "node:fs";
import { createSearch, fold } from "../dist/index.js";
import { queryForms } from "../dist/fold.js";
import { KANA, SPELLINGS, UNFINISHED, VARIANTS } from "../dist/rules.js";

const forms = [
  "tanaka", "TANAKA", "Ｔａｎａｋａ", "たなか", "タナカ", "ﾀﾅｶ", "田中", "髙橋 﨑", "Tōkyō", "toukyou", "tohkyoh",
  "とうきょう", "satō", "satou", "satoh", "shimizu", "simizu", "しみず", "tsutsumi", "tutumi", "chiba", "tiba",
  "fujita", "huzita", "jun'ichi", "じゅんいち", "junnichi", "homma", "honma", "ほんま", "hattori", "はっとり", "matchan",
  "まっちゃん", "ohashi", "oohashi", "おおはし", "yuuki", "yuki", "ゆうき", "ryouta", "ryota", "りょうた", "shin'ya", "ジェーン",
];
const queries = ["tana", "tanak", "sh", "ch", "ts", "j", "f", "hom", "たなk", "さとうy", "matc", ""];

const names = [
  { text: "田中 雅美", reading: "たなか まさみ" },
  { text: "田中希実", reading: "たなか のぞみ" },
  { text: "佐藤 翼", reading: [["さとう"], ["つばさ", "たすく"]] },
  { text: "髙橋 尚子", reading: "たかはし なおこ" },
  { text: "清水 翔", reading: "しみず しょう" },
  { text: "本間 淳一", reading: "ほんま じゅんいち" },
  { text: "大野 智", reading: "おおの さとし" },
  { text: "John Smith" },
  { text: "山田 太郎", latin: "Taro Yamada" },
];
const asked = [
  "tanaka", "たなか", "タナカ", "田中", "tanka", "tanak", "masami tanaka", "tanaka masami", "たなかm", "tasuku", "satoh",
  "高橋", "takahasi", "simizu sho", "shimizu shou", "honma junnichi", "homma", "ono", "oono", "smith john", "yamada tarou",
  "yamdaa", "takahahsi naoko", "nozo", "az", "zzzzzz", "ばばば", "",
];
const search = createSearch(names);

writeFileSync(
  new URL("../test/cases.json", import.meta.url),
  `${JSON.stringify(
    {
      version: 1,
      rules: { kana: KANA, variants: VARIANTS, spellings: SPELLINGS, unfinished: UNFINISHED },
      fold: forms.map((input) => ({ input, form: fold(input) })),
      queryForms: queries.map((input) => ({ input, forms: queryForms(input) })),
      list: names,
      search: asked.map((query) => ({ query, found: search(query).map((f) => [f.index, f.match]) })),
    },
    null,
    1,
  )}\n`,
);
