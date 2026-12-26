// Writes test/cases.json: the rules as data and the answers every version of the matcher must give. Run after the
// library is built, and read the difference before committing it.
import { writeFileSync } from "node:fs";
import { createSearch, fold } from "../dist/index.js";
import { queryForms, typed } from "../dist/fold.js";
import { HEPBURN, KANA, PENDING, SPELLINGS, UNFINISHED, VARIANTS } from "../dist/rules.js";

const forms = [
  "tanaka", "TANAKA", "Ｔａｎａｋａ", "たなか", "タナカ", "ﾀﾅｶ", "田中", "髙橋 﨑", "Tōkyō", "toukyou", "tohkyoh",
  "とうきょう", "satō", "satou", "satoh", "shimizu", "simizu", "しみず", "tsutsumi", "tutumi", "chiba", "tiba",
  "fujita", "huzita", "jun'ichi", "じゅんいち", "junnichi", "homma", "honma", "ほんま", "hattori", "はっとり", "matchan",
  "まっちゃん", "ohashi", "oohashi", "おおはし", "yuuki", "yuki", "ゆうき", "ryouta", "ryota", "りょうた", "shin'ya", "ジェーン", "𠮷田", "栁田 惠", "Tanaka, Masami",
  "ジョン・スミス", "ｶﾞﾝﾀﾞ", "Allen", "a|b",
];
const queries = [
  "tana", "tanak", "sh", "ch", "ts", "j", "f", "hom", "たなk", "さとうy", "matc", "", "くりはらし", "よしだじ", "ふじたり", "ナカノキ",
  "まっち", "し", "shi", "|",
];
const typedForms = ["しみず", "じゅんいち", "ちあき", "ふみこ", "ジョン", "shimizu", "Tōkyō", "kanna", "かんな"];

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
  { text: " 吉野 花子 ", reading: " よしの はなこ " },
  { text: "𠮷田 沙保里", reading: "よしだ さおり" },
  { text: "Jane Doe", latin: "Doe, Jane" },
  { text: "ジョン・スミス" },
  { text: "栗原 修二", reading: "くりはら しゅうじ" },
  { text: "栗原 史朗", reading: "くりはら しろう" },
  { text: "かんな" },
  { text: "かな" },
  { text: "伊藤 文子", reading: "いとう ふみこ" },
  { text: "楠原 千秋", reading: "くすはら ちあき" },
  { text: "九里 亜蓮", reading: "くり あれん" },
  { text: "今岡 真訪", reading: "いまおか まほう" },
  { text: "乡bc" },
  { text: "乡bcd" },
  { text: "ab乡d" },
  { text: "qrstuvwxyzefghijklmnopqrstuvwxz" },
];
const asked = [
  "tanaka", "たなか", "タナカ", "田中", "tanka", "tanak", "masami tanaka", "tanaka masami", "たなかm", "tasuku", "satoh",
  "高橋", "takahasi", "simizu sho", "shimizu shou", "honma junnichi", "homma", "ono", "oono", "smith john", "yamada tarou",
  "yamdaa", "takahahsi naoko", "tnakama", "tanakmas", "はなこよしの", "hanako yoshino", "吉田", "jane doe", "doe, jane",
  "すみすじょん", "imaoka makoto", "いまおかまこと", "くりはらし", "かな", "kanna", "kuri allen", "ito umiko", "kusuhara chziaki", "|", "nozo", "az", "zzzzzz", "ばばば", "",
  "abcd", "乡bc", "abed", "qrstuvwxyzefghijklmnopqrstuvwxyzqwertyqwertyqwerty",
];
const search = createSearch(names);

writeFileSync(
  new URL("../test/cases.json", import.meta.url),
  `${JSON.stringify(
    {
      version: 1,
      rules: { kana: KANA, variants: VARIANTS, spellings: SPELLINGS, unfinished: UNFINISHED, pending: PENDING, hepburn: HEPBURN },
      fold: forms.map((input) => ({ input, form: fold(input) })),
      queryForms: queries.map((input) => ({ input, forms: queryForms(input) })),
      typed: typedForms.map((input) => ({ input, form: typed(input) })),
      list: names,
      search: asked.map((query) => ({ query, found: search(query).map((f) => [f.index, f.match]) })),
    },
    null,
    1,
  )}\n`,
);
