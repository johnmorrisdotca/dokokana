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
  import { createSearch } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/dokokana@0.1.2/dist/index.js";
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

## The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Dokokana is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Dokokana は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font. Not on npm yet.
  日本の家紋を収録したフォント。npm ではまだ公開していません。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。


**This package is Dokokana.** All the demos share one header and footer and link to each other.

**このパッケージは Dokokana です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Licence and credits / ライセンスとクレジット

MIT. The build step uses Nanori (names from Wikidata, CC0) and Kirimoji. JMnedict is not part of this package; a site that adds it must credit it (see [Readings](docs/guides/readings.md)).

MITライセンスです。ビルド用の機能は、Nanori（Wikidataの名前、CC0）とKirimojiを使います。JMnedictはこのパッケージに含まれません。追加して使うサイトは、出典の表示が必要です（[読み方](docs/guides/ja/readings.md)をご覧ください）。
