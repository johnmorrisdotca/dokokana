// Every table of figures in the README, the guides and the demo, from compare/figures-*.json, in English and Japanese.
import { readFileSync } from "node:fs";
import { ways } from "../compare/queries.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(`../compare/figures-${name}.json`, import.meta.url), "utf8"));
const quality = read("quality");
const speed = read("speed");
const size = read("size");

// [id in the figures, name in English, name in Japanese]
const ALL = [
  ["dokokana", "Dokokana"],
  ["fuse", "Fuse.js"],
  ["fuse-set", "Fuse.js, set up", "Fuse.js（推奨設定）"],
  ["ufuzzy", "uFuzzy"],
  ["ufuzzy-set", "uFuzzy, set up", "uFuzzy（推奨設定）"],
  ["minisearch", "MiniSearch"],
  ["minisearch-set", "MiniSearch, set up", "MiniSearch（推奨設定）"],
  ["includes", "plain includes", "単純なincludes"],
  ["wanakana", "WanaKana + filter", "WanaKana＋絞り込み"],
  ["match-sorter", "match-sorter"],
  ["jsmigemo", "jsmigemo"],
  ["kanasearch", "kanasearch"],
];
const TOOLS = ALL.map(([id]) => id);
const NAMES = ALL.map(([, en]) => en);
const NAMES_JA = ALL.map(([, en, ja = en]) => ja);
const TOOL_HEADS = NAMES.map((en, i) => ({ en, ja: NAMES_JA[i] }));
const word = (en, ja) => ({ en, ja });
const milliseconds = (n) => (n < 0.005 ? "<0.01" : n.toFixed(n < 1 ? 2 : 1));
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

const compared = [
  {
    id: "five",
    note: word(
      `Right person in the first five, %. ${quality.listed.toLocaleString("en")} people known for something other than sport, ${quality.searched} searched for. Every tool has the same names and readings, with both name orders.`,
      `探している人が上位5件に入った割合（％）。スポーツ以外で知られる人物${quality.listed.toLocaleString("en")}人の一覧で、${quality.searched.toLocaleString("en")}人を検索。どのツールにも同じ名前と読み方を、「姓・名」と「名・姓」の両方の順で渡しています。`,
    ),
    heads: heads(way, TOOL_HEADS),
    rows: [
      ...find("five"),
      row("The other order, when the list is given one order", "逆の順（一覧に片方の順だけを渡した場合）", TOOLS.map((t) => percent(quality.oneOrder[t].five))),
      row("Still listed at each key, English spelling typed", "英語表記を入力する間ずっと結果に残る", TOOLS.map((t) => percent(quality.kept[t]))),
      row("Still listed at each key, kana typed", "かなを入力する間ずっと結果に残る", TOOLS.map((t) => percent(quality.keptKana[t]))),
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
      "Readings looked up automatically (without JMnedict), right person in the first five, %. Every reading here was made by Dokokana's preparing step: the other tools are given its most usual reading of each part, and a site that uses them would have to make readings itself.",
      "読み方を自動で調べた場合（JMnedictなし）に、探している人が上位5件に入った割合（％）。この表の読み方はすべてDokokanaの準備の処理で作ったものです。ほかのツールには、姓と名それぞれの最も多い読み方を渡しています。ほかのツールだけを使うサイトは、読み方を自分で用意する必要があります。",
    ),
    heads: heads(way, TOOL_HEADS),
    rows: [
      ...Object.entries(ways).map(([id, [en, ja]]) => row(en, ja, TOOLS.map((t) => percent(quality.built[t][id].five)))),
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
    // A tool set up another way is the same code.
    rows: TOOLS.filter((t) => t !== "includes" && !t.endsWith("-set")).map((t) =>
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
          const words = `${milliseconds(s.median)} / ${milliseconds(s.p95)}`;
          return { value: s.median, words: word(words, words) };
        }),
      ),
    ),
  },
];

// Fuse.js and MiniSearch with every automatic reading Dokokana uses, beside the runs with the likeliest one only.
const EVERY = ["fuse", "fuse-set", "minisearch", "minisearch-set"];
const EVERY_WORDS = EVERY.map((t) => word(`${NAMES[TOOLS.indexOf(t)]}, all readings`, `${NAMES_JA[TOOLS.indexOf(t)]}、すべての読み方`));
const NONSENSE = [
  ["random syllables", "でたらめな音節"],
  ["random letters", "でたらめな英字"],
  ["random kana", "でたらめなかな"],
];
const rounded = (n) => number(Math.round(n * 10) / 10, "");
compared.splice(compared.findIndex((t) => t.id === "built") + 1, 0, {
  id: "built-all",
  note: word(
    "The same automatic readings, with Fuse.js and MiniSearch also given every reading Dokokana uses (up to three for each part, in every pairing and both name orders, as an array of strings). First five, %; nonsense is the share that showed anything.",
    "同じ自動の読み方で、Fuse.jsとMiniSearchにもDokokanaが使うすべての読み方を渡した場合です（姓と名それぞれ最大3つの全組み合わせを、両方の順で、文字列の配列として渡します）。上位5件の割合（％）。でたらめな入力は、何か表示された割合です。",
  ),
  heads: heads(way, [word("Dokokana", "Dokokana"), ...EVERY_WORDS]),
  rows: [
    ...Object.entries(ways).map(([id, [en, ja]]) => row(en, ja, [percent(quality.built.dokokana[id].five), ...EVERY.map((t) => percent(quality.builtAll[t][id].five))])),
    ...NONSENSE.map(([en, ja]) => row(`Nonsense shown: ${en}`, `でたらめな入力で表示：${ja}`, [rounded(quality.nonsenseBuilt.dokokana[en]), ...EVERY.map((t) => rounded(quality.nonsenseBuiltAll[t][en]))])),
  ],
});

const PREPARED = ["fuse-without", "fuse-with", "minisearch-without", "minisearch-with"];
const prepared = (id, readings, note) => ({
  id,
  note,
  heads: heads(word("Way of typing", "入力の仕方"), [
    word("Fuse.js alone", "Fuse.js単体"),
    word("Fuse.js, prepared names", "Fuse.js＋準備した名前"),
    word("MiniSearch alone", "MiniSearch単体"),
    word("MiniSearch, prepared names", "MiniSearch＋準備した名前"),
  ]),
  rows: [
    ...Object.entries(ways).map(([way, [en, ja]]) => row(en, ja, PREPARED.map((t) => percent(quality.prepared[`${readings}-${t}`][way].five)))),
    ...[
      ["random syllables", "でたらめな音節"],
      ["random letters", "でたらめな英字"],
      ["random kana", "でたらめなかな"],
    ].map(([en, ja]) => row(`Nonsense shown: ${en}`, `でたらめな入力で表示：${ja}`, PREPARED.map((t) => number(Math.round(quality.prepared[`${readings}-${t}`].nonsense[en] * 10) / 10, "")))),
  ],
});

const SIZES = ["1000", "10000", "100000"];
const SIZE_WORDS = [word("1,000 names", "1,000件"), word("10,000 names", "1万件"), word("100,000 names", "10万件")];
const WHERE = {
  five: word("first five, %", "上位5件（％）"),
  first: word("first place, %", "1番目（％）"),
  built: word("automatic readings, first five, %", "自動の読み方、上位5件（％）"),
  nonsense: word("nonsense shown, %", "でたらめな入力で表示（％）"),
};

/** One line for every figure where another tool does better than Dokokana, worked out from the figures. */
function lost() {
  const lines = [];
  // `values` follow TOOLS; a tool that was not run is null. Figures are compared as they are printed.
  const judge = (en, ja, values, lower = false, names = NAMES, namesJa = NAMES_JA) => {
    const run = values.slice(1).filter((v) => v !== null);
    const best = lower ? Math.min(...run) : Math.max(...run);
    if (lower ? best >= values[0] : best <= values[0]) return;
    const who = values.map((_, i) => i).filter((i) => i && values[i] === best);
    lines.push(
      row(en, ja, [
        number(values[0], ""),
        number(best, ""),
        { value: who.length, words: word(who.map((i) => names[i]).join(", "), who.map((i) => namesJa[i]).join("、")) },
      ]),
    );
  };
  for (const table of compared.filter((t) => t.id in WHERE))
    for (const { cells } of table.rows) {
      const [label, ...rest] = cells;
      // A held-out row on automatic readings is judged against both set-ups of Fuse.js and MiniSearch.
      const id = table.id === "built" && Object.keys(ways).find((key) => ways[key][0] === label.words.en);
      const every = id ? EVERY.map((t) => Math.round(quality.builtAll[t][id].five)) : [];
      judge(
        `${label.words.en}: ${WHERE[table.id].en}`,
        `${label.words.ja}：${WHERE[table.id].ja}`,
        [...rest.map((c) => Number(c.words.en)), ...every],
        table.id === "nonsense",
        [...NAMES, ...EVERY_WORDS.map((w) => w.en)],
        [...NAMES_JA, ...EVERY_WORDS.map((w) => w.ja)],
      );
    }
  // Plain includes adds nothing to a page, and a tool set up another way is the same code.
  const added = TOOLS.map((t) => (t === "includes" ? 0 : Math.round(size.page[t.replace(/-set$/, "")] / 100) / 10));
  judge("Added to a page, kB", "ページに追加されるサイズ（kB）", added, true);
  // Speed names every tool that is faster, not only the fastest.
  for (const [at, place] of ["median", "p95"].entries())
    for (const [i, n] of SIZES.entries()) {
      const own = speed[n].dokokana[place];
      const faster = TOOLS.map((t, k) => [k, speed[n][t]?.[place]]).filter(([, v]) => v !== undefined && Number(v.toFixed(2)) < Number(own.toFixed(2)));
      if (!faster.length) continue;
      faster.sort((a, b) => a[1] - b[1]);
      const how = [word("the middle key", "中央値"), word("the 95th of 100 keys", "100回中95番目")][at];
      const all = (names, between) => faster.map(([k, v]) => `${names[k]} ${milliseconds(v)}`).join(between);
      lines.push(
        row(`Milliseconds, ${how.en}, ${SIZE_WORDS[i].en}`, `時間（ミリ秒）、${how.ja}、${SIZE_WORDS[i].ja}`, [
          number(milliseconds(own), ""),
          number(milliseconds(faster[0][1]), ""),
          { value: faster.length, words: word(all(NAMES, ", "), all(NAMES_JA, "、")) },
        ]),
      );
    }
  return {
    id: "lost",
    note: word(
      "Every figure here where another tool does better than Dokokana.",
      "このページの数値のうち、ほかのツールのほうがDokokanaより良いものをすべて挙げます。",
    ),
    heads: heads(word("What", "項目"), [word("Dokokana", "Dokokana"), word("Best other", "ほかで最も良い値"), word("Tool", "ツール")]),
    rows: lines,
  };
}

export const tables = [
  lost(),
  ...compared,
  prepared(
    "prepared-given",
    "given",
    word(
      "A site with kana readings: the tool alone is given the written name and the reading, and then every string Dokokana prepares from them. First five, %; nonsense is the share that showed anything.",
      "かなの読み方があるサイトの場合。まずツール単体に表記と読み方を渡し、次に、Dokokanaがそこから準備した文字列もすべて渡します。上位5件の割合（％）。でたらめな入力は、何か表示された割合です。",
    ),
  ),
  prepared(
    "prepared-built",
    "built",
    word(
      "A site with written names only: the tool alone is given the name, and then every string Dokokana prepares, readings included. First five, %; nonsense is the share that showed anything.",
      "表記しかないサイトの場合。まずツール単体に名前を渡し、次に、Dokokanaが読み方を調べて準備した文字列もすべて渡します。上位5件の割合（％）。でたらめな入力は、何か表示された割合です。",
    ),
  ),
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
  "typo.ms": `${Math.round(speed["100000"].dokokana.p95)}`,
  "typo.five": `${Math.round(quality.given.dokokana.typo.five)}`,
  "prepare.100000": `${(speed["100000"].dokokana.setup / 1000).toFixed(1)}`,
};
