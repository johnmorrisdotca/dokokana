# Dokokana どこかな

[Demo / デモ](https://johnmorrisdotca.github.io/dokokana/) · [Documentation / ドキュメント](https://johnmorrisdotca.github.io/dokokana/docs/)

Find a Japanese name in your own list however it is typed: `tanaka`, `たなか`, `タナカ`, `田中` and the mistake `tanka` all find 田中, while the person is still typing. A matcher of <!--f:size.matcher-->3.8 kB<!--/f--> (gzipped), a build step that looks readings up, and a React combobox. Dokokana means "I wonder where it is".

手元の一覧から、どう入力しても日本人の名前を見つけます。`tanaka`、`たなか`、`タナカ`、`田中`、打ち間違いの `tanka` のどれでも、入力の途中でも田中さんが見つかります。照合する部分は<!--f:size.matcher-->3.8 kB<!--/f-->（gzip圧縮後）です。ほかに、ビルド時に読み方を調べる機能と、Reactのコンボボックスがあります。「どこかな」は、探しものをするときの言葉です。

## How right the automatic readings are / 自動で調べる読み方の正しさ

A name in kanji can be read in more than one way. Looked up automatically, the right reading was among those indexed for <!--f:auto.people-->68%<!--/f--> of 3,000 particular people in the public names dictionary JMnedict and <!--f:auto.athletes-->78%<!--/f--> of athletes. With JMnedict added as a second dictionary: <!--f:auto.people.dictionary-->82%<!--/f--> and <!--f:auto.athletes.dictionary-->87%<!--/f-->. The names the reader calls sure (one reading for each part) were right at least <!--f:auto.sure-->94%<!--/f--> of the time. **Use your own readings where you have them: they always come first**, and a correction by hand comes before everything. Without the right reading, a name is still found by its kanji.

漢字の名前は、読み方が一つとは限りません。自動で調べた場合、登録された読み方の中に正しいものがあった割合は、公開されている人名辞書JMnedictに載っている人物3,000人では<!--f:auto.people-->68%<!--/f-->、スポーツ選手では<!--f:auto.athletes-->78%<!--/f-->でした。JMnedictを2つ目の辞書として加えると、<!--f:auto.people.dictionary-->82%<!--/f-->と<!--f:auto.athletes.dictionary-->87%<!--/f-->です。姓と名の読み方が一つずつに決まり「確実」とされた名前は、少なくとも<!--f:auto.sure-->94%<!--/f-->が正しい読み方でした。**読み方のデータがあれば、それを使ってください。常に最優先になります。** 手で直した読み方は、それよりも優先されます。正しい読み方がなくても、漢字で入力すれば見つかります。

![The demo: tanka typed, Dokokana lists the Tanakas and plain includes finds nobody](docs/images/desk-light.png)

## Install / インストール

```sh
npm install @johnmorrisdotca/dokokana
```

For the build step also install `@johnmorrisdotca/nanori` and `@johnmorrisdotca/kirimoji`. The page needs neither.

ビルド時に読み方を自動で調べるには、`@johnmorrisdotca/nanori` と `@johnmorrisdotca/kirimoji` もインストールします。ページ側にはどちらも要りません。

## Quick start / すぐに試す

```js
import { createSearch } from "@johnmorrisdotca/dokokana";

const search = createSearch([
  { text: "田中 雅美", reading: "たなか まさみ" },
  { text: "佐藤 翼", reading: "さとう つばさ" },
]);

search("tanka");   // [{ item: { text: "田中 雅美", … }, index: 0, match: "typo", ranges: [] }]
search("satoh");   // 佐藤 翼
search("masami tanaka"); // 田中 雅美, either name order / 姓名どちらの順でも
```

## React

```tsx
import { DokokanaCombobox } from "@johnmorrisdotca/dokokana/react";

<DokokanaCombobox items={players} entry={entry} label="Player" onSelect={pick} />
```

It follows the WAI-ARIA combobox pattern, works with the keyboard and a screen reader, leaves Enter to the input method while Japanese is being typed, speaks English or Japanese, and sets no style on your page.

WAI-ARIAのコンボボックスのパターンに沿っていて、キーボードと読み上げソフトで使えます。日本語の変換中のEnterキーは確定に使われ、候補は選ばれません。部品が使う言葉は英語と日本語に対応しています。ページの見た目は変えません。

## Readings / 読み方

```js
import { createReader } from "@johnmorrisdotca/dokokana/build";

const reader = await createReader({ corrections: { "羽生結弦": "はにゅう ゆづる" } });
const { entries, unsure } = reader.entries(names); // unsure: check these by hand / 手で確認する名前
```

## With a script tag, a bundler, TypeScript / scriptタグ、バンドラー、TypeScript

The package is ES modules with types. Vite, webpack and esbuild bundle it with no setting. In a plain page, map the one dependency and import from a CDN:

型定義付きのESモジュールです。Vite、webpack、esbuildでは、設定なしでバンドルできます。ビルドしないページでは、1つだけある依存パッケージの場所をimport mapで指定して、CDNから読み込みます。

```html
<script type="importmap">
  { "imports": { "@johnmorrisdotca/ludishtein/small": "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/ludishtein@1.1/dist/small.js" } }
</script>
<script type="module">
  import { createSearch } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/dokokana@0.1.0/dist/index.js";
</script>
```

```ts
import { createSearch, type Entry } from "@johnmorrisdotca/dokokana";

const search = createSearch(players, { entry: (player): Entry => ({ text: player.name, reading: player.kana }) });
```

Tested examples are in [examples/](examples).

動作を確認している使用例は [examples/](examples) にあります。

## How it compares / 比較

Each tool is used as its documentation says, with the same names and readings. The list is not the one the spelling rules were written on. [Every table, with where others do better](docs/guides/comparison.md).

どのツールもドキュメントどおりに使い、同じ名前と読み方を渡しています。テストに使った一覧は、表記の規則を作るときに使った一覧とは別のものです。[ほかのツールのほうが良い項目も含めた、すべての表](docs/guides/ja/comparison.md)。

<!-- bench:five -->

Right person in the first five, %. 1,000 athletes, 250 searched for. Every tool has the same names and readings, with both name orders.

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 100 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 98 | 0 | 76 | 96 | 78 | 0 |
| The other order (masami tanaka) | 98 | 0 | 74 | 96 | 72 | 0 |
| Hepburn with ou and uu | 100 | 0 | 100 | 100 | 97 | 0 |
| Kunrei (si, tu, hu) | 100 | 0 | 96 | 74 | 96 | 0 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 0 | 71 | 74 | 70 | 0 |
| Half-typed: family name and 2 letters (tanaka ma) | 98 | 0 | 88 | 96 | 91 | 0 |
| Half-typed during Japanese input (たなかm) | 99 | 0 | 88 | 0 | 100 | 0 |
| One typing mistake, full name | 94 | 0 | 4 | 22 | 6 | 0 |
| One typing mistake, family name only (many share it) | 72 | 0 | 1 | 22 | 1 | 0 |
| The other order, when the list is given one order | 98 | 0 | 0 | 0 | 0 | 0 |
| Still listed at each key while typing | 99 | 0 | 94 | 98 | 94 | 13 |

<!-- /bench:five -->

<!-- bench:five:ja -->

探している人が上位5件に入った割合（％）。選手1,000人の一覧で、250人を検索。どのツールにも同じ名前と読み方を、「姓・名」と「名・姓」の両方の順で渡しています。

| 入力の仕方 | Dokokana | 単純なincludes | WanaKana＋絞り込み | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 漢字の氏名（田中雅美） | 100 | 100 | 100 | 100 | 100 | 100 |
| 漢字の最初の2文字（田中） | 100 | 100 | 100 | 100 | 100 | 100 |
| ひらがな（たなかまさみ） | 100 | 100 | 100 | 100 | 100 | 100 |
| カタカナ（タナカマサミ） | 100 | 0 | 100 | 0 | 0 | 0 |
| 公表されている英語表記（tanaka masami） | 98 | 0 | 76 | 96 | 78 | 0 |
| 名と姓が逆の順（masami tanaka） | 98 | 0 | 74 | 96 | 72 | 0 |
| ヘボン式（ou、uu） | 100 | 0 | 100 | 100 | 97 | 0 |
| 訓令式（si、tu、hu） | 100 | 0 | 96 | 74 | 96 | 0 |
| 表記の混在（si/shi、oh/ou/o、nn） | 100 | 0 | 71 | 74 | 70 | 0 |
| 入力途中：姓と、名の最初の2文字（tanaka ma） | 98 | 0 | 88 | 96 | 91 | 0 |
| 日本語入力の途中（たなかm） | 99 | 0 | 88 | 0 | 100 | 0 |
| 氏名の打ち間違い1か所 | 94 | 0 | 4 | 22 | 6 | 0 |
| 姓だけを入力、打ち間違い1か所（同じ姓が多い） | 72 | 0 | 1 | 22 | 1 | 0 |
| 逆の順（一覧に片方の順だけを渡した場合） | 98 | 0 | 0 | 0 | 0 | 0 |
| 入力中ずっと結果に残る | 99 | 0 | 94 | 98 | 94 | 13 |

<!-- /bench:five:ja -->

## Guides / ガイド

| English | 日本語 |
| --- | --- |
| [Overview](docs/guides/overview.md) | [概要](docs/guides/ja/overview.md) |
| [Getting started](docs/guides/getting-started.md) | [はじめに](docs/guides/ja/getting-started.md) |
| [Readings](docs/guides/readings.md) | [読み方](docs/guides/ja/readings.md) |
| [The React combobox](docs/guides/react.md) | [Reactのコンボボックス](docs/guides/ja/react.md) |
| [How it works](docs/guides/how-it-works.md) | [仕組み](docs/guides/ja/how-it-works.md) |
| [Comparison](docs/guides/comparison.md) | [比較](docs/guides/ja/comparison.md) |
| [Limits](docs/guides/notes-and-limits.md) | [制限](docs/guides/ja/notes-and-limits.md) |
| [Troubleshooting](docs/guides/troubleshooting.md) | [困ったときは](docs/guides/ja/troubleshooting.md) |
| [Upgrading](docs/guides/upgrading.md) | [アップグレード](docs/guides/ja/upgrading.md) |

## Licence and credits / ライセンスとクレジット

MIT. The build step uses Nanori (names from Wikidata, CC0) and Kirimoji. JMnedict is not part of this package; a site that adds it must credit it (see [Readings](docs/guides/readings.md)).

MITライセンスです。ビルド用の機能は、Nanori（Wikidataの名前、CC0）とKirimojiを使います。JMnedictはこのパッケージに含まれません。追加して使うサイトは、出典の表示が必要です（[読み方](docs/guides/ja/readings.md)をご覧ください）。
