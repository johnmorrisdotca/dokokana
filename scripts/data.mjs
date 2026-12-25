// Every table of figures in the README, the guides and the demo, from compare/figures-*.json, in English and Japanese.
import { readFileSync } from "node:fs";
import { ways } from "../compare/queries.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(`../compare/figures-${name}.json`, import.meta.url), "utf8"));
const quality = read("quality");
const speed = read("speed");
const size = read("size");

const TOOLS = ["dokokana", "includes", "wanakana", "match-sorter", "jsmigemo", "kanasearch"];
const NAMES = ["Dokokana", "plain includes", "WanaKana + filter", "match-sorter", "jsmigemo", "kanasearch"];
const NAMES_JA = ["Dokokana", "単純なincludes", "WanaKana＋絞り込み", "match-sorter", "jsmigemo", "kanasearch"];
const TOOL_HEADS = NAMES.map((en, i) => ({ en, ja: NAMES_JA[i] }));
const word = (en, ja) => ({ en, ja });
const percent = (n) => ({ value: n, words: word(`${Math.round(n)}`, `${Math.round(n)}`) });
const number = (n, unit) => ({ value: n, words: word(`${n}${unit}`, `${n}${unit}`) });
const none = { value: null, words: word("not run", "未測定") };
const kb = (bytes) => number(Math.round(bytes / 100) / 10, " kB");
const row = (en, ja, cells) => ({ cells: [{ value: en, words: word(en, ja) }, ...cells], ours: false });
const heads = (first, rest) => word([first.en, ...rest.map((h) => h.en ?? h)], [first.ja, ...rest.map((h) => h.ja ?? h)]);
const way = word("Way of typing", "入力の仕方");
const tool = word("Tool", "ツール");

const find = (place) =>
  Object.entries(ways).map(([id, [en, ja]]) => row(en, ja, TOOLS.map((t) => percent(quality.given[t][id][place]))));

const reading = (key, en, ja) => {
  const r = quality.people.readings[key];
  return row(en, ja, [number(r.names, ""), percent(r.found), percent(r.sure), percent(r.sureFound)]);
};

export const tables = [
  {
    id: "five",
    note: word(
      `Right person in the first five, %. ${quality.athletes.toLocaleString("en")} athletes, ${quality.searched} searched for. Every tool has the same names and readings, with both name orders.`,
      `探している人が上位5件に入った割合（％）。選手${quality.athletes.toLocaleString("en")}人の一覧で、${quality.searched}人を検索。どのツールにも同じ名前と読み方を、「姓・名」と「名・姓」の両方の順で渡しています。`,
    ),
    heads: heads(way, TOOL_HEADS),
    rows: [
      ...find("five"),
      row("The other order, when the list is given one order", "逆の順（一覧に片方の順だけを渡した場合）", TOOLS.map((t) => percent(quality.oneOrder[t].five))),
      row("Still listed at each key while typing", "入力中ずっと結果に残る", TOOLS.map((t) => percent(quality.kept[t]))),
    ],
  },
  {
    id: "first",
    note: word("The same, with the right person first, %.", "同じ条件で、探している人が1番目に出た割合（％）。"),
    heads: heads(way, TOOL_HEADS),
    rows: find("first"),
  },
  {
    id: "nonsense",
    note: word("Nonsense queries that still show something, %. 200 of each kind.", "でたらめな入力で何かが表示された割合（％）。各200件。"),
    heads: heads(word("Kind", "種類"), TOOL_HEADS),
    rows: [
      ["random syllables", "でたらめな音節", "random syllables"],
      ["random letters", "でたらめな英字", "random letters"],
      ["random kana", "でたらめなかな", "random kana"],
    ].map(([en, ja, key]) => row(en, ja, TOOLS.map((t) => number(Math.round(quality.nonsense[t][key] * 10) / 10, "")))),
  },
  {
    id: "built",
    note: word(
      "Readings looked up automatically (without JMnedict), right person in the first five, %. The other tools are given the most usual reading of each part.",
      "読み方を自動で調べた場合（JMnedictなし）に、探している人が上位5件に入った割合（％）。ほかのツールには、姓と名それぞれの最も多い読み方を渡しています。",
    ),
    heads: heads(way, TOOL_HEADS),
    rows: [
      ...["hiragana", "english", "typo"].map((id) =>
        row(`Athletes: ${ways[id][0]}`, `選手：${ways[id][1]}`, TOOLS.map((t) => percent(quality.built[t][id].five))),
      ),
      ...["hiragana", "english", "typo"].map((id) =>
        row(`JMnedict people: ${ways[id][0]}`, `JMnedictの人物：${ways[id][1]}`, TOOLS.map((t) => percent(quality.people.found[`nanori-${t}`][id].five))),
      ),
    ],
  },
  {
    id: "readings",
    note: word(
      "How often the right reading is among those indexed. “Sure” names are those with one reading for each part; the rest are listed for a person to check.",
      "登録した読み方の中に正しいものがある割合。「確実」は姓と名の読み方が一つずつに決まった名前で、それ以外は人が確認する一覧に入ります。",
    ),
    heads: heads(word("Test list and dictionaries", "テストの一覧と辞書"), [
      word("Names", "件数"),
      word("Right reading, %", "正しい読み方あり（％）"),
      word("Marked sure, %", "確実とされた割合（％）"),
      word("Right among the sure, %", "「確実」のうち正しい割合（％）"),
    ]),
    rows: [
      reading("nanori-people", "JMnedict people, Nanori", "JMnedictの人物、Nanori"),
      reading("nanori-athletes", "Athletes, Nanori", "選手、Nanori"),
      reading("dictionary-people", "JMnedict people, Nanori and JMnedict", "JMnedictの人物、NanoriとJMnedict"),
      reading("dictionary-athletes", "Athletes, Nanori and JMnedict", "選手、NanoriとJMnedict"),
    ],
  },
  {
    id: "size",
    note: word("Added to a page, minified and gzipped.", "ページに追加されるサイズ（ミニファイしてgzip圧縮後）。"),
    heads: heads(tool, [word("Code", "コード"), word("Dictionary", "辞書")]),
    rows: TOOLS.filter((t) => t !== "includes").map((t) =>
      row(NAMES[TOOLS.indexOf(t)], NAMES_JA[TOOLS.indexOf(t)], [kb(size.page[t]), t === "jsmigemo" ? kb(size.page["jsmigemo dictionary"]) : number(0, "")]),
    ),
  },
  {
    id: "speed",
    note: word("Milliseconds for each key: the middle one, and the 95th of 100.", "1文字入力するごとにかかる時間（ミリ秒）。中央値と、速いほうから数えて100回中95番目の値。"),
    heads: heads(tool, [word("1,000 names", "1,000件"), word("10,000 names", "1万件"), word("100,000 names", "10万件")]),
    rows: TOOLS.map((t, i) =>
      row(
        NAMES[i],
        NAMES_JA[i],
        ["1000", "10000", "100000"].map((n) => {
          const s = speed[n][t];
          if (!s) return none;
          const words = `${s.median.toFixed(s.median < 1 ? 2 : 1)} / ${s.p95.toFixed(s.p95 < 1 ? 2 : 1)}`;
          return { value: s.median, words: word(words, words) };
        }),
      ),
    ),
  },
];

export const inLanguage = (table, language) => ({
  note: table.note[language],
  heads: table.heads[language],
  rows: table.rows.map(({ cells, ours }) => ({ ours, cells: cells.map((c) => ({ value: c.value, words: c.words[language] })) })),
});

const readings = quality.people.readings;
export const facts = {
  "auto.people": `${Math.round(readings["nanori-people"].found)}%`,
  "auto.athletes": `${Math.round(readings["nanori-athletes"].found)}%`,
  "auto.people.dictionary": `${Math.round(readings["dictionary-people"].found)}%`,
  "auto.athletes.dictionary": `${Math.round(readings["dictionary-athletes"].found)}%`,
  "auto.sure": `${Math.round(Math.min(readings["nanori-people"].sureFound, readings["nanori-athletes"].sureFound))}%`,
  "size.matcher": `${(size.page.dokokana / 1000).toFixed(1)} kB`,
  "typo.five": `${Math.round(quality.given.dokokana.typo.five)}`,
  "prepare.100000": `${(speed["100000"].dokokana.setup / 1000).toFixed(1)}`,
};
