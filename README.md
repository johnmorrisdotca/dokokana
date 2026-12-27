# Dokokana どこかな

[Demo / デモ](https://johnmorrisdotca.github.io/dokokana/) · [Documentation / ドキュメント](https://johnmorrisdotca.github.io/dokokana/docs/)

Find a Japanese name in your own list however it is typed: `tanaka`, `たなか`, `タナカ`, `田中` and the mistake `tanka` all find 田中, while the person is still typing. A matcher of <!--f:size.matcher-->4.7 kB<!--/f--> (gzipped), a build step that looks readings up, and a React combobox. Dokokana means "I wonder where it is".

手元の一覧から、どう入力しても日本人の名前を見つけます。`tanaka`、`たなか`、`タナカ`、`田中`、打ち間違いの `tanka` のどれでも、入力の途中でも田中さんが見つかります。照合する部分は<!--f:size.matcher-->4.7 kB<!--/f-->（gzip圧縮後）です。ほかに、ビルド時に読み方を調べる機能と、Reactのコンボボックスがあります。「どこかな」は、探しものをするときの言葉です。

## How right the automatic readings are / 自動で調べる読み方の正しさ

A name in kanji can be read in more than one way. Looked up automatically, the right reading was among those indexed for <!--f:auto.people-->67%<!--/f--> of 3,000 particular people in the public names dictionary JMnedict and <!--f:auto.athletes-->78%<!--/f--> of athletes. With JMnedict added as a second dictionary: <!--f:auto.people.dictionary-->82%<!--/f--> and <!--f:auto.athletes.dictionary-->87%<!--/f-->. The names the reader calls sure (one reading for each part) were right at least <!--f:auto.sure-->93%<!--/f--> of the time. **Use your own readings where you have them: they always come first**, and a correction by hand comes before everything. Without the right reading, a name is still found by its kanji.

漢字の名前は、読み方が一つとは限りません。自動で調べた場合、登録された読み方の中に正しいものがあった割合は、公開されている人名辞書JMnedictに載っている人物3,000人では<!--f:auto.people-->67%<!--/f-->、スポーツ選手では<!--f:auto.athletes-->78%<!--/f-->でした。JMnedictを2つ目の辞書として加えると、<!--f:auto.people.dictionary-->82%<!--/f-->と<!--f:auto.athletes.dictionary-->87%<!--/f-->です。姓と名の読み方が一つずつに決まり「確実」とされた名前は、少なくとも<!--f:auto.sure-->93%<!--/f-->が正しい読み方でした。**読み方のデータがあれば、それを使ってください。常に最優先になります。** 手で直した読み方は、それよりも優先されます。正しい読み方がなくても、漢字で入力すれば見つかります。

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

## Python / Python版

The [Python matcher](python/README.md) runs on Python 3.10 or later with no dependencies. Supply your own readings for kanji names.

[Python版](python/README.md)はPython 3.10以降で動作し、ほかのパッケージは必要ありません。漢字の名前には読み方を指定してください。

## Rust / Rust版

The [Rust crate](rust/README.md) runs on Rust 1.80 or later with no dependencies. Supply readings for kanji names and get the matching ranges in bytes, UTF-16 units or characters. Install it with `cargo add dokokana`.

[Rust版](rust/README.md)はRust 1.80以降で動作し、ほかのクレートは必要ありません。漢字の名前には読み方を指定します。一致した範囲はバイト、UTF-16のコード単位、文字で取得できます。`cargo add dokokana` で追加できます。

## C++ / C++版

The [C++ matcher](cpp/README.md) uses C++17 and the standard library. Supply readings for kanji names and link `dokokana::dokokana` with CMake.

[C++版](cpp/README.md)はC++17と標準ライブラリだけで動作します。漢字の名前には読み方を指定し、CMakeで `dokokana::dokokana` をリンクします。

## React

```tsx
import { DokokanaCombobox } from "@johnmorrisdotca/dokokana/react";

<DokokanaCombobox items={players} entry={entry} label="Player" onSelect={pick} />
```

It follows the WAI-ARIA combobox pattern, works with the keyboard and a screen reader, leaves Enter to the input method while Japanese is being typed, speaks English or Japanese, and sets no style on your page.

WAI-ARIAのコンボボックスのパターンに沿っていて、キーボードと読み上げソフトで使えます。日本語の変換中のEnterキーは確定に使われ、候補は選ばれません。表示や読み上げの文言は、英語と日本語に対応しています。ページの見た目は変えません。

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
  import { createSearch } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/dokokana@0.1.1/dist/index.js";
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
| Still listed at each key, English spelling typed: first five, % | 99 | 100 | Fuse.js |
| Kanji, the first two characters (田中): first place, % | 99 | 100 | Fuse.js, Fuse.js, set up, uFuzzy, set up, MiniSearch, set up, plain includes, WanaKana + filter, match-sorter, jsmigemo, kanasearch |
| Half-typed: family name and 2 letters (tanaka ma): first place, % | 95 | 96 | MiniSearch, set up |
| Half-typed during Japanese input (たなかm): first place, % | 89 | 90 | jsmigemo |
| random syllables: nonsense shown, % | 0.7 | 0 | uFuzzy, MiniSearch, plain includes, WanaKana + filter, jsmigemo, kanasearch |
| random kana: nonsense shown, % | 0.5 | 0 | uFuzzy, MiniSearch, MiniSearch, set up, plain includes, WanaKana + filter, match-sorter, jsmigemo, kanasearch |
| Hiragana (たなかまさみ): automatic readings, first five, % | 91 | 93 | Fuse.js |
| One typing mistake, full name: automatic readings, first five, % | 86 | 87 | Fuse.js |
| JMnedict people: Hiragana (たなかまさみ): automatic readings, first five, % | 86 | 90 | Fuse.js |
| JMnedict people: One typing mistake, full name: automatic readings, first five, % | 82 | 87 | Fuse.js, set up |
| Added to a page, kB | 4.7 | 0 | plain includes |
| Milliseconds, the middle key, 1,000 names | 0.05 | <0.01 | MiniSearch <0.01 |
| Milliseconds, the middle key, 10,000 names | 0.39 | <0.01 | MiniSearch <0.01, MiniSearch, set up 0.34 |
| Milliseconds, the middle key, 100,000 names | 4.0 | <0.01 | MiniSearch <0.01, MiniSearch, set up 2.5 |
| Milliseconds, the 95th of 100 keys, 1,000 names | 0.30 | 0.01 | MiniSearch 0.01, plain includes 0.07, WanaKana + filter 0.21 |
| Milliseconds, the 95th of 100 keys, 10,000 names | 2.6 | 0.03 | MiniSearch 0.03, plain includes 0.65, WanaKana + filter 1.7, uFuzzy 2.2 |
| Milliseconds, the 95th of 100 keys, 100,000 names | 27.0 | 0.39 | MiniSearch 0.39, plain includes 7.0, WanaKana + filter 17.2, uFuzzy 19.8 |

<!-- /bench:lost -->

<!-- bench:lost:ja -->

このページの数値のうち、ほかのツールのほうがDokokanaより良いものをすべて挙げます。

| 項目 | Dokokana | ほかで最も良い値 | ツール |
| --- | ---: | ---: | --- |
| 英語表記を入力する間ずっと結果に残る：上位5件（％） | 99 | 100 | Fuse.js |
| 漢字の最初の2文字（田中）：1番目（％） | 99 | 100 | Fuse.js、Fuse.js（推奨設定）、uFuzzy（推奨設定）、MiniSearch（推奨設定）、単純なincludes、WanaKana＋絞り込み、match-sorter、jsmigemo、kanasearch |
| 入力途中：姓と、名の最初の2文字（tanaka ma）：1番目（％） | 95 | 96 | MiniSearch（推奨設定） |
| 日本語入力の途中（たなかm）：1番目（％） | 89 | 90 | jsmigemo |
| でたらめな音節：でたらめな入力で表示（％） | 0.7 | 0 | uFuzzy、MiniSearch、単純なincludes、WanaKana＋絞り込み、jsmigemo、kanasearch |
| でたらめなかな：でたらめな入力で表示（％） | 0.5 | 0 | uFuzzy、MiniSearch、MiniSearch（推奨設定）、単純なincludes、WanaKana＋絞り込み、match-sorter、jsmigemo、kanasearch |
| ひらがな（たなかまさみ）：自動の読み方、上位5件（％） | 91 | 93 | Fuse.js |
| 氏名の打ち間違い1か所：自動の読み方、上位5件（％） | 86 | 87 | Fuse.js |
| JMnedictの人物：ひらがな（たなかまさみ）：自動の読み方、上位5件（％） | 86 | 90 | Fuse.js |
| JMnedictの人物：氏名の打ち間違い1か所：自動の読み方、上位5件（％） | 82 | 87 | Fuse.js（推奨設定） |
| ページに追加されるサイズ（kB） | 4.7 | 0 | 単純なincludes |
| 時間（ミリ秒）、中央値、1,000件 | 0.05 | <0.01 | MiniSearch <0.01 |
| 時間（ミリ秒）、中央値、1万件 | 0.39 | <0.01 | MiniSearch <0.01、MiniSearch（推奨設定） 0.34 |
| 時間（ミリ秒）、中央値、10万件 | 4.0 | <0.01 | MiniSearch <0.01、MiniSearch（推奨設定） 2.5 |
| 時間（ミリ秒）、100回中95番目、1,000件 | 0.30 | 0.01 | MiniSearch 0.01、単純なincludes 0.07、WanaKana＋絞り込み 0.21 |
| 時間（ミリ秒）、100回中95番目、1万件 | 2.6 | 0.03 | MiniSearch 0.03、単純なincludes 0.65、WanaKana＋絞り込み 1.7、uFuzzy 2.2 |
| 時間（ミリ秒）、100回中95番目、10万件 | 27.0 | 0.39 | MiniSearch 0.39、単純なincludes 7.0、WanaKana＋絞り込み 17.2、uFuzzy 19.8 |

<!-- /bench:lost:ja -->

<!-- bench:five -->

Right person in the first five, %. 1,000 people known for something other than sport, 1000 searched for. Every tool has the same names and readings, with both name orders.

| Way of typing | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 0 | 100 | 1 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 0 | 0 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 100 | 100 | 100 | 79 | 99 | 95 | 100 |
| The other order (masami tanaka) | 100 | 99 | 100 | 79 | 99 | 95 | 100 |
| Hepburn with ou and uu | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Kunrei (si, tu, hu) | 100 | 100 | 99 | 40 | 74 | 88 | 99 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 99 | 100 | 58 | 81 | 91 | 99 |
| Half-typed: family name and 2 letters (tanaka ma) | 100 | 99 | 98 | 96 | 95 | 81 | 99 |
| Half-typed during Japanese input (たなかm) | 100 | 94 | 86 | 2 | 46 | 0 | 95 |
| One typing mistake, full name | 100 | 99 | 96 | 9 | 83 | 70 | 98 |
| One typing mistake, family name only (many share it) | 82 | 80 | 71 | 1 | 80 | 0 | 70 |
| The other order, when the list is given one order | 100 | 54 | 100 | 4 | 99 | 95 | 100 |
| Still listed at each key, English spelling typed | 99 | 100 | 99 | 89 | 96 | 50 | 98 |
| Still listed at each key, kana typed | 100 | 100 | 100 | 0 | 100 | 34 | 100 |

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 100 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 100 | 0 | 72 | 98 | 76 | 0 |
| The other order (masami tanaka) | 100 | 0 | 69 | 98 | 68 | 0 |
| Hepburn with ou and uu | 100 | 0 | 100 | 100 | 99 | 0 |
| Kunrei (si, tu, hu) | 100 | 0 | 98 | 70 | 98 | 0 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 0 | 71 | 74 | 71 | 0 |
| Half-typed: family name and 2 letters (tanaka ma) | 100 | 0 | 87 | 98 | 91 | 0 |
| Half-typed during Japanese input (たなかm) | 100 | 0 | 89 | 0 | 100 | 0 |
| One typing mistake, full name | 100 | 0 | 2 | 23 | 4 | 0 |
| One typing mistake, family name only (many share it) | 82 | 0 | 2 | 23 | 2 | 0 |
| The other order, when the list is given one order | 100 | 0 | 3 | 4 | 3 | 0 |
| Still listed at each key, English spelling typed | 99 | 0 | 87 | 98 | 88 | 12 |
| Still listed at each key, kana typed | 100 | 100 | 100 | 100 | 100 | 100 |

<!-- /bench:five -->

<!-- bench:five:ja -->

探している人が上位5件に入った割合（％）。スポーツ以外で知られる人物1,000人の一覧で、1,000人を検索。どのツールにも同じ名前と読み方を、「姓・名」と「名・姓」の両方の順で渡しています。

| 入力の仕方 | Dokokana | Fuse.js | Fuse.js（推奨設定） | uFuzzy | uFuzzy（推奨設定） | MiniSearch | MiniSearch（推奨設定） |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 漢字の氏名（田中雅美） | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| 漢字の最初の2文字（田中） | 100 | 100 | 100 | 0 | 100 | 1 | 100 |
| ひらがな（たなかまさみ） | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| カタカナ（タナカマサミ） | 100 | 0 | 0 | 0 | 0 | 0 | 0 |
| 公表されている英語表記（tanaka masami） | 100 | 100 | 100 | 79 | 99 | 95 | 100 |
| 名と姓が逆の順（masami tanaka） | 100 | 99 | 100 | 79 | 99 | 95 | 100 |
| ヘボン式（ou、uu） | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| 訓令式（si、tu、hu） | 100 | 100 | 99 | 40 | 74 | 88 | 99 |
| 表記の混在（si/shi、oh/ou/o、nn） | 100 | 99 | 100 | 58 | 81 | 91 | 99 |
| 入力途中：姓と、名の最初の2文字（tanaka ma） | 100 | 99 | 98 | 96 | 95 | 81 | 99 |
| 日本語入力の途中（たなかm） | 100 | 94 | 86 | 2 | 46 | 0 | 95 |
| 氏名の打ち間違い1か所 | 100 | 99 | 96 | 9 | 83 | 70 | 98 |
| 姓だけを入力、打ち間違い1か所（同じ姓が多い） | 82 | 80 | 71 | 1 | 80 | 0 | 70 |
| 逆の順（一覧に片方の順だけを渡した場合） | 100 | 54 | 100 | 4 | 99 | 95 | 100 |
| 英語表記を入力する間ずっと結果に残る | 99 | 100 | 99 | 89 | 96 | 50 | 98 |
| かなを入力する間ずっと結果に残る | 100 | 100 | 100 | 0 | 100 | 34 | 100 |

| 入力の仕方 | Dokokana | 単純なincludes | WanaKana＋絞り込み | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 漢字の氏名（田中雅美） | 100 | 100 | 100 | 100 | 100 | 100 |
| 漢字の最初の2文字（田中） | 100 | 100 | 100 | 100 | 100 | 100 |
| ひらがな（たなかまさみ） | 100 | 100 | 100 | 100 | 100 | 100 |
| カタカナ（タナカマサミ） | 100 | 0 | 100 | 0 | 0 | 0 |
| 公表されている英語表記（tanaka masami） | 100 | 0 | 72 | 98 | 76 | 0 |
| 名と姓が逆の順（masami tanaka） | 100 | 0 | 69 | 98 | 68 | 0 |
| ヘボン式（ou、uu） | 100 | 0 | 100 | 100 | 99 | 0 |
| 訓令式（si、tu、hu） | 100 | 0 | 98 | 70 | 98 | 0 |
| 表記の混在（si/shi、oh/ou/o、nn） | 100 | 0 | 71 | 74 | 71 | 0 |
| 入力途中：姓と、名の最初の2文字（tanaka ma） | 100 | 0 | 87 | 98 | 91 | 0 |
| 日本語入力の途中（たなかm） | 100 | 0 | 89 | 0 | 100 | 0 |
| 氏名の打ち間違い1か所 | 100 | 0 | 2 | 23 | 4 | 0 |
| 姓だけを入力、打ち間違い1か所（同じ姓が多い） | 82 | 0 | 2 | 23 | 2 | 0 |
| 逆の順（一覧に片方の順だけを渡した場合） | 100 | 0 | 3 | 4 | 3 | 0 |
| 英語表記を入力する間ずっと結果に残る | 99 | 0 | 87 | 98 | 88 | 12 |
| かなを入力する間ずっと結果に残る | 100 | 100 | 100 | 100 | 100 | 100 |

<!-- /bench:five:ja -->

<!-- bench:speed -->

Milliseconds for each key: the middle one, and the 95th of 100.

| Tool | 1,000 names | 10,000 names | 100,000 names |
| --- | ---: | ---: | ---: |
| Dokokana | 0.05 / 0.30 | 0.39 / 2.6 | 4.0 / 27.0 |
| Fuse.js | 13.6 / 39.9 | 123.7 / 279.3 | 559.3 / 639.4 |
| Fuse.js, set up | 8.8 / 21.7 | 84.2 / 180.1 | 527.6 / 857.8 |
| uFuzzy | 0.17 / 0.35 | 1.4 / 2.2 | 13.0 / 19.8 |
| uFuzzy, set up | 0.39 / 12.5 | 1.7 / 6.1 | 17.9 / 40.0 |
| MiniSearch | <0.01 / 0.01 | <0.01 / 0.03 | <0.01 / 0.39 |
| MiniSearch, set up | 0.07 / 0.34 | 0.34 / 3.9 | 2.5 / 48.5 |
| plain includes | 0.05 / 0.07 | 0.50 / 0.65 | 5.3 / 7.0 |
| WanaKana + filter | 0.14 / 0.21 | 1.2 / 1.7 | 12.4 / 17.2 |
| match-sorter | 4.5 / 7.0 | 53.7 / 76.4 | 475.5 / 627.4 |
| jsmigemo | 0.38 / 10.1 | 1.9 / 12.9 | 11.0 / 37.8 |
| kanasearch | 0.36 / 1.4 | not run | not run |

<!-- /bench:speed -->

<!-- bench:speed:ja -->

1文字入力するごとにかかる時間（ミリ秒）。中央値と、速いほうから数えて100回中95番目の値。

| ツール | 1,000件 | 1万件 | 10万件 |
| --- | ---: | ---: | ---: |
| Dokokana | 0.05 / 0.30 | 0.39 / 2.6 | 4.0 / 27.0 |
| Fuse.js | 13.6 / 39.9 | 123.7 / 279.3 | 559.3 / 639.4 |
| Fuse.js（推奨設定） | 8.8 / 21.7 | 84.2 / 180.1 | 527.6 / 857.8 |
| uFuzzy | 0.17 / 0.35 | 1.4 / 2.2 | 13.0 / 19.8 |
| uFuzzy（推奨設定） | 0.39 / 12.5 | 1.7 / 6.1 | 17.9 / 40.0 |
| MiniSearch | <0.01 / 0.01 | <0.01 / 0.03 | <0.01 / 0.39 |
| MiniSearch（推奨設定） | 0.07 / 0.34 | 0.34 / 3.9 | 2.5 / 48.5 |
| 単純なincludes | 0.05 / 0.07 | 0.50 / 0.65 | 5.3 / 7.0 |
| WanaKana＋絞り込み | 0.14 / 0.21 | 1.2 / 1.7 | 12.4 / 17.2 |
| match-sorter | 4.5 / 7.0 | 53.7 / 76.4 | 475.5 / 627.4 |
| jsmigemo | 0.38 / 10.1 | 1.9 / 12.9 | 11.0 / 37.8 |
| kanasearch | 0.36 / 1.4 | 未測定 | 未測定 |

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
