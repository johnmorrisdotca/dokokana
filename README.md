# Dokokana どこかな

[Demo / デモ](https://johnmorrisdotca.github.io/dokokana/) · [Documentation / ドキュメント](https://johnmorrisdotca.github.io/dokokana/docs/)

Find a Japanese name in your own list however it is typed: `tanaka`, `たなか`, `タナカ`, `田中` and the mistake `tanka` all find 田中, while the person is still typing. A matcher of <!--f:size.matcher-->4.8 kB<!--/f--> (gzipped), a build step that looks readings up, and a React combobox. Dokokana means "I wonder where it is".

手元の一覧から、どう入力しても日本人の名前を見つけます。`tanaka`、`たなか`、`タナカ`、`田中`、打ち間違いの `tanka` のどれでも、入力の途中でも田中さんが見つかります。照合する部分は<!--f:size.matcher-->4.8 kB<!--/f-->（gzip圧縮後）です。ほかに、ビルド時に読み方を調べる機能と、Reactのコンボボックスがあります。「どこかな」は、探しものをするときの言葉です。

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

The package is ES modules with types and no dependencies. Vite, webpack and esbuild bundle it with no setting. A plain page imports it from a CDN:

型定義付きのESモジュールで、依存パッケージはありません。Vite、webpack、esbuildでは、設定なしでバンドルできます。ビルドしないページでは、CDNから読み込みます。

```html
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

Each tool is given the same names and readings, as it starts and as its documentation advises. The list is not the one the spelling rules were written on. First, **every figure where another tool does better**; then how often the right person is found, and the speed. [All the tables](docs/guides/comparison.md).

どのツールにも同じ名前と読み方を渡し、初期設定と、ドキュメントが勧める設定の両方で調べています。テストに使った一覧は、表記の規則を作るときに使った一覧とは別のものです。まず**ほかのツールのほうが良い数値をすべて**示し、次に探している人が見つかる割合と速さを示します。[すべての表](docs/guides/ja/comparison.md)。

**In the automatic readings figures, the readings given to the other tools were made by Dokokana's own preparing step**; a site using them alone would have to make readings itself.

自動の読み方の数値では、ほかのツールに渡した読み方も、Dokokanaの準備の処理で作ったものです。ほかのツールだけを使うサイトは、読み方を自分で用意する必要があります。

<!-- bench:lost -->

Every figure here where another tool does better than Dokokana.

| What | Dokokana | Best other | Tool |
| --- | ---: | ---: | --- |
| Published English spelling (tanaka masami): first five, % | 98 | 100 | Fuse.js, set up, MiniSearch, set up |
| The other order (masami tanaka): first five, % | 98 | 100 | Fuse.js, set up, MiniSearch, set up |
| Half-typed during Japanese input (たなかm): first five, % | 99 | 100 | jsmigemo |
| One typing mistake, full name: first five, % | 97 | 98 | Fuse.js |
| The other order, when the list is given one order: first five, % | 98 | 100 | Fuse.js, set up, MiniSearch, set up |
| Still listed at each key, English spelling typed: first five, % | 99 | 100 | Fuse.js, Fuse.js, set up |
| Kanji, the first two characters (田中): first place, % | 98 | 100 | Fuse.js, Fuse.js, set up, uFuzzy, set up, MiniSearch, set up, plain includes, WanaKana + filter, match-sorter, jsmigemo, kanasearch |
| The other order (masami tanaka): first place, % | 97 | 98 | Fuse.js, set up, MiniSearch, set up |
| Half-typed during Japanese input (たなかm): first place, % | 88 | 89 | jsmigemo |
| random kana: nonsense shown, % | 1 | 0 | Fuse.js, set up, uFuzzy, uFuzzy, set up, MiniSearch, MiniSearch, set up, plain includes, WanaKana + filter, match-sorter, jsmigemo, kanasearch |
| Athletes: Hiragana (たなかまさみ): automatic readings, first five, % | 83 | 92 | Fuse.js |
| Athletes: Published English spelling (tanaka masami): automatic readings, first five, % | 82 | 93 | MiniSearch, set up |
| Athletes: One typing mistake, full name: automatic readings, first five, % | 80 | 88 | Fuse.js, MiniSearch, set up |
| JMnedict people: Hiragana (たなかまさみ): automatic readings, first five, % | 74 | 87 | Fuse.js |
| JMnedict people: Published English spelling (tanaka masami): automatic readings, first five, % | 74 | 90 | MiniSearch, set up |
| JMnedict people: One typing mistake, full name: automatic readings, first five, % | 70 | 86 | MiniSearch, set up |
| Added to a page, kB | 4.8 | 0 | plain includes |
| Milliseconds, the middle key, 1,000 names | 0.07 | <0.01 | MiniSearch <0.01, plain includes 0.05 |
| Milliseconds, the middle key, 10,000 names | 0.63 | <0.01 | MiniSearch <0.01, MiniSearch, set up 0.35, plain includes 0.55 |
| Milliseconds, the middle key, 100,000 names | 5.7 | <0.01 | MiniSearch <0.01, MiniSearch, set up 2.3, plain includes 5.4 |
| Milliseconds, the 95th of 100 keys, 1,000 names | 1.2 | 0.01 | MiniSearch 0.01, plain includes 0.07, WanaKana + filter 0.22, uFuzzy 0.37, MiniSearch, set up 0.40 |
| Milliseconds, the 95th of 100 keys, 10,000 names | 11.7 | 0.04 | MiniSearch 0.04, plain includes 0.73, WanaKana + filter 2.1, uFuzzy 2.3, MiniSearch, set up 4.0 |
| Milliseconds, the 95th of 100 keys, 100,000 names | 100.0 | 0.45 | MiniSearch 0.45, plain includes 7.1, WanaKana + filter 17.3, uFuzzy 20.4, uFuzzy, set up 36.0, jsmigemo 36.7, MiniSearch, set up 52.4 |

<!-- /bench:lost -->

<!-- bench:lost:ja -->

このページの数値のうち、ほかのツールがDokokanaより良いものすべて。

| 項目 | Dokokana | ほかで最も良い値 | ツール |
| --- | ---: | ---: | --- |
| 公表されている英語表記（tanaka masami）：上位5件（％） | 98 | 100 | Fuse.js（推奨設定）、MiniSearch（推奨設定） |
| 名と姓が逆の順（masami tanaka）：上位5件（％） | 98 | 100 | Fuse.js（推奨設定）、MiniSearch（推奨設定） |
| 日本語入力の途中（たなかm）：上位5件（％） | 99 | 100 | jsmigemo |
| 氏名の打ち間違い1か所：上位5件（％） | 97 | 98 | Fuse.js |
| 逆の順（一覧に片方の順だけを渡した場合）：上位5件（％） | 98 | 100 | Fuse.js（推奨設定）、MiniSearch（推奨設定） |
| 英語表記を入力する間ずっと結果に残る：上位5件（％） | 99 | 100 | Fuse.js、Fuse.js（推奨設定） |
| 漢字の最初の2文字（田中）：1番目（％） | 98 | 100 | Fuse.js、Fuse.js（推奨設定）、uFuzzy（推奨設定）、MiniSearch（推奨設定）、単純なincludes、WanaKana＋絞り込み、match-sorter、jsmigemo、kanasearch |
| 名と姓が逆の順（masami tanaka）：1番目（％） | 97 | 98 | Fuse.js（推奨設定）、MiniSearch（推奨設定） |
| 日本語入力の途中（たなかm）：1番目（％） | 88 | 89 | jsmigemo |
| でたらめなかな：でたらめな入力で表示（％） | 1 | 0 | Fuse.js（推奨設定）、uFuzzy、uFuzzy（推奨設定）、MiniSearch、MiniSearch（推奨設定）、単純なincludes、WanaKana＋絞り込み、match-sorter、jsmigemo、kanasearch |
| 選手：ひらがな（たなかまさみ）：自動の読み方、上位5件（％） | 83 | 92 | Fuse.js |
| 選手：公表されている英語表記（tanaka masami）：自動の読み方、上位5件（％） | 82 | 93 | MiniSearch（推奨設定） |
| 選手：氏名の打ち間違い1か所：自動の読み方、上位5件（％） | 80 | 88 | Fuse.js、MiniSearch（推奨設定） |
| JMnedictの人物：ひらがな（たなかまさみ）：自動の読み方、上位5件（％） | 74 | 87 | Fuse.js |
| JMnedictの人物：公表されている英語表記（tanaka masami）：自動の読み方、上位5件（％） | 74 | 90 | MiniSearch（推奨設定） |
| JMnedictの人物：氏名の打ち間違い1か所：自動の読み方、上位5件（％） | 70 | 86 | MiniSearch（推奨設定） |
| ページに追加されるサイズ（kB） | 4.8 | 0 | 単純なincludes |
| 時間（ミリ秒）、中央値、1,000件 | 0.07 | <0.01 | MiniSearch <0.01、単純なincludes 0.05 |
| 時間（ミリ秒）、中央値、1万件 | 0.63 | <0.01 | MiniSearch <0.01、MiniSearch（推奨設定） 0.35、単純なincludes 0.55 |
| 時間（ミリ秒）、中央値、10万件 | 5.7 | <0.01 | MiniSearch <0.01、MiniSearch（推奨設定） 2.3、単純なincludes 5.4 |
| 時間（ミリ秒）、100回中95番目、1,000件 | 1.2 | 0.01 | MiniSearch 0.01、単純なincludes 0.07、WanaKana＋絞り込み 0.22、uFuzzy 0.37、MiniSearch（推奨設定） 0.40 |
| 時間（ミリ秒）、100回中95番目、1万件 | 11.7 | 0.04 | MiniSearch 0.04、単純なincludes 0.73、WanaKana＋絞り込み 2.1、uFuzzy 2.3、MiniSearch（推奨設定） 4.0 |
| 時間（ミリ秒）、100回中95番目、10万件 | 100.0 | 0.45 | MiniSearch 0.45、単純なincludes 7.1、WanaKana＋絞り込み 17.3、uFuzzy 20.4、uFuzzy（推奨設定） 36.0、jsmigemo 36.7、MiniSearch（推奨設定） 52.4 |

<!-- /bench:lost:ja -->

<!-- bench:five -->

Right person in the first five, %. 1,000 athletes, 250 searched for. Every tool has the same names and readings, with both name orders.

| Way of typing | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 0 | 100 | 0 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 0 | 0 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 98 | 99 | 100 | 81 | 96 | 96 | 100 |
| The other order (masami tanaka) | 98 | 99 | 100 | 81 | 96 | 96 | 100 |
| Hepburn with ou and uu | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Kunrei (si, tu, hu) | 100 | 100 | 99 | 42 | 78 | 84 | 98 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 99 | 100 | 56 | 78 | 89 | 98 |
| Half-typed: family name and 2 letters (tanaka ma) | 98 | 98 | 96 | 94 | 90 | 83 | 98 |
| Half-typed during Japanese input (たなかm) | 99 | 94 | 86 | 2 | 44 | 0 | 93 |
| One typing mistake, full name | 97 | 98 | 96 | 10 | 84 | 73 | 97 |
| One typing mistake, family name only (many share it) | 79 | 72 | 65 | 0 | 78 | 0 | 67 |
| The other order, when the list is given one order | 98 | 46 | 100 | 0 | 96 | 96 | 100 |
| Still listed at each key, English spelling typed | 99 | 100 | 100 | 95 | 98 | 56 | 99 |
| Still listed at each key, kana typed | 100 | 100 | 100 | 0 | 100 | 35 | 100 |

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
| One typing mistake, full name | 97 | 0 | 4 | 22 | 6 | 0 |
| One typing mistake, family name only (many share it) | 79 | 0 | 1 | 22 | 1 | 0 |
| The other order, when the list is given one order | 98 | 0 | 0 | 0 | 0 | 0 |
| Still listed at each key, English spelling typed | 99 | 0 | 94 | 98 | 94 | 13 |
| Still listed at each key, kana typed | 100 | 100 | 100 | 100 | 100 | 100 |

<!-- /bench:five -->

<!-- bench:five:ja -->

探している人が上位5件に入った割合（％）。選手1,000人の一覧で、250人を検索。どのツールにも同じ名前と読み方を、「姓・名」と「名・姓」の両方の順で渡しています。

| 入力の仕方 | Dokokana | Fuse.js | Fuse.js（推奨設定） | uFuzzy | uFuzzy（推奨設定） | MiniSearch | MiniSearch（推奨設定） |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 漢字の氏名（田中雅美） | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| 漢字の最初の2文字（田中） | 100 | 100 | 100 | 0 | 100 | 0 | 100 |
| ひらがな（たなかまさみ） | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| カタカナ（タナカマサミ） | 100 | 0 | 0 | 0 | 0 | 0 | 0 |
| 公表されている英語表記（tanaka masami） | 98 | 99 | 100 | 81 | 96 | 96 | 100 |
| 名と姓が逆の順（masami tanaka） | 98 | 99 | 100 | 81 | 96 | 96 | 100 |
| ヘボン式（ou、uu） | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| 訓令式（si、tu、hu） | 100 | 100 | 99 | 42 | 78 | 84 | 98 |
| 表記の混在（si/shi、oh/ou/o、nn） | 100 | 99 | 100 | 56 | 78 | 89 | 98 |
| 入力途中：姓と、名の最初の2文字（tanaka ma） | 98 | 98 | 96 | 94 | 90 | 83 | 98 |
| 日本語入力の途中（たなかm） | 99 | 94 | 86 | 2 | 44 | 0 | 93 |
| 氏名の打ち間違い1か所 | 97 | 98 | 96 | 10 | 84 | 73 | 97 |
| 姓だけを入力、打ち間違い1か所（同じ姓が多い） | 79 | 72 | 65 | 0 | 78 | 0 | 67 |
| 逆の順（一覧に片方の順だけを渡した場合） | 98 | 46 | 100 | 0 | 96 | 96 | 100 |
| 英語表記を入力する間ずっと結果に残る | 99 | 100 | 100 | 95 | 98 | 56 | 99 |
| かなを入力する間ずっと結果に残る | 100 | 100 | 100 | 0 | 100 | 35 | 100 |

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
| 氏名の打ち間違い1か所 | 97 | 0 | 4 | 22 | 6 | 0 |
| 姓だけを入力、打ち間違い1か所（同じ姓が多い） | 79 | 0 | 1 | 22 | 1 | 0 |
| 逆の順（一覧に片方の順だけを渡した場合） | 98 | 0 | 0 | 0 | 0 | 0 |
| 英語表記を入力する間ずっと結果に残る | 99 | 0 | 94 | 98 | 94 | 13 |
| かなを入力する間ずっと結果に残る | 100 | 100 | 100 | 100 | 100 | 100 |

<!-- /bench:five:ja -->

<!-- bench:speed -->

Milliseconds for each key: the middle one, and the 95th of 100.

| Tool | 1,000 names | 10,000 names | 100,000 names |
| --- | ---: | ---: | ---: |
| Dokokana | 0.07 / 1.2 | 0.63 / 11.7 | 5.7 / 100.0 |
| Fuse.js | 13.5 / 41.7 | 124.7 / 290.6 | 595.9 / 664.2 |
| Fuse.js, set up | 9.2 / 22.7 | 88.3 / 183.3 | 532.7 / 872.5 |
| uFuzzy | 0.17 / 0.37 | 1.5 / 2.3 | 13.1 / 20.4 |
| uFuzzy, set up | 0.43 / 12.9 | 2.2 / 16.1 | 18.0 / 36.0 |
| MiniSearch | <0.01 / 0.01 | <0.01 / 0.04 | <0.01 / 0.45 |
| MiniSearch, set up | 0.09 / 0.40 | 0.35 / 4.0 | 2.3 / 52.4 |
| plain includes | 0.05 / 0.07 | 0.55 / 0.73 | 5.4 / 7.1 |
| WanaKana + filter | 0.15 / 0.22 | 1.5 / 2.1 | 13.2 / 17.3 |
| match-sorter | 5.3 / 8.3 | 55.1 / 80.4 | 501.0 / 654.2 |
| jsmigemo | 0.41 / 10.6 | 1.8 / 13.6 | 11.3 / 36.7 |
| kanasearch | 0.38 / 1.5 | not run | not run |

<!-- /bench:speed -->

<!-- bench:speed:ja -->

1文字入力するごとにかかる時間（ミリ秒）。中央値と、速いほうから数えて100回中95番目の値。

| ツール | 1,000件 | 1万件 | 10万件 |
| --- | ---: | ---: | ---: |
| Dokokana | 0.07 / 1.2 | 0.63 / 11.7 | 5.7 / 100.0 |
| Fuse.js | 13.5 / 41.7 | 124.7 / 290.6 | 595.9 / 664.2 |
| Fuse.js（推奨設定） | 9.2 / 22.7 | 88.3 / 183.3 | 532.7 / 872.5 |
| uFuzzy | 0.17 / 0.37 | 1.5 / 2.3 | 13.1 / 20.4 |
| uFuzzy（推奨設定） | 0.43 / 12.9 | 2.2 / 16.1 | 18.0 / 36.0 |
| MiniSearch | <0.01 / 0.01 | <0.01 / 0.04 | <0.01 / 0.45 |
| MiniSearch（推奨設定） | 0.09 / 0.40 | 0.35 / 4.0 | 2.3 / 52.4 |
| 単純なincludes | 0.05 / 0.07 | 0.55 / 0.73 | 5.4 / 7.1 |
| WanaKana＋絞り込み | 0.15 / 0.22 | 1.5 / 2.1 | 13.2 / 17.3 |
| match-sorter | 5.3 / 8.3 | 55.1 / 80.4 | 501.0 / 654.2 |
| jsmigemo | 0.41 / 10.6 | 1.8 / 13.6 | 11.3 / 36.7 |
| kanasearch | 0.38 / 1.5 | 未測定 | 未測定 |

<!-- /bench:speed:ja -->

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
