# Dokokana どこかな

Search a list of Japanese names by kanji, kana or romaji, including partial input and typing mistakes. Dokokana runs on Rust 1.80 or later with no dependencies.

日本人の名前の一覧を、漢字、かな、ローマ字で検索できます。入力の途中でも、打ち間違いがあっても名前が見つかります。Rust 1.80以降で動作し、ほかのクレートは必要ありません。

## Getting started / はじめに

Add `dokokana` with `cargo add dokokana`. Prepare the list once and reuse it for each query. A space between the family and given names lets you search in either order.

`cargo add dokokana` で追加します。最初に一覧を用意しておけば、検索するたびに同じ一覧を使えます。姓と名の間に空白を入れると、どちらの順でも検索できます。

```rust
use dokokana::{fold, Entry, MatchKind, Search};

let search = Search::new([
    Entry::new("田中 雅美").reading("たなか まさみ"),
    Entry::new("佐藤 翼").reading("さとう つばさ"),
    Entry::new("ジョン・スミス"),
]);

assert_eq!(search.search("tanka")[0].kind, MatchKind::Typo);
assert_eq!(search.search("masami tanaka")[0].text, "田中 雅美");
assert_eq!(search.search("サトウ")[0].index, 1);
assert_eq!(search.search("田中")[0].ranges, [0..6]);
assert!(search.search("sumisu")[0].ranges.is_empty());
assert_eq!(fold("Tōkyō"), fold("とうきょう"));
```

Supply the readings for kanji names you want to find by sound. The TypeScript build step can prepare those readings. For names with several readings, give the choices for each part. Call `latin` once for each spelling you use.

漢字の名前を読みで探すには、読み方を指定してください。TypeScript版のビルド処理で読み方を用意することもできます。読み方が複数あるときは、姓や名の順にそれぞれの候補を並べます。手元のローマ字表記は、一つずつ `latin` で追加します。

```rust
use dokokana::{Entry, MatchKind, Search};

let player = Entry::new("佐藤 翼")
    .readings([vec!["さとう"], vec!["つばさ", "たすく"]])
    .latin("T. Sato")
    .latin("Sato Wing");
let search = Search::new([player]);
assert_eq!(search.search("tasuku sato")[0].kind, MatchKind::Whole);
assert_eq!(search.search("wing sato")[0].index, 0);
```

## Your own records / 手元のデータを使う

`Search::new` accepts strings or entries. Use `Search::by` to read fields from your own records. Its function runs once per record. Each result borrows the original item and gives its zero-based index.

`Search::new` には文字列か `Entry` を渡せます。手元のデータから名前や読み方を取り出すには `Search::by` を使います。関数は各項目について一度だけ呼び出されます。検索結果には元の項目への参照と、0から始まる位置が入ります。

```rust
use dokokana::{Entry, Search};

let players = [(7, "清水 翔", "しみず しょう")];
let search = Search::by(players, |p| Entry::new(p.1).reading(p.2));
let hits = search.search("shimizu");
assert_eq!(hits[0].item.0, 7);
assert_eq!(hits[0].index, 0);
```

## Results and options / 検索結果と設定

The order is `Whole`, `Start`, `Inside`, `Typo` and `Part`. Among whole matches, the spelling you typed comes first. Within a rank, the original list order breaks ties. An empty query gives an empty list.

結果は `Whole`（全体）、`Start`（先頭）、`Inside`（途中）、`Typo`（打ち間違い）、`Part`（名前の一部）の順です。全体が一致した中では、入力どおりの表記が先です。同じ条件なら一覧の順に並びます。入力が空なら結果も空です。

The defaults return all results and allow typing mistakes. Set the defaults with `with_options` or pass settings for one query to `search_with`. A negative limit leaves that many results off the end.

初期設定では打ち間違いを許し、全件を返します。`with_options` で一覧の設定を指定でき、`search_with` で検索ごとに設定を変えられます。上限に負の数を指定すると、その数だけ末尾の結果を省きます。

```rust
use dokokana::{Search, SearchOptions};

let search = Search::new(["かんな", "かな", "かなこ"])
    .with_options(SearchOptions { limit: Some(1), typos: true });
assert_eq!(search.search("かな")[0].index, 1);
assert_eq!(search.search_with("kana", SearchOptions::default()).len(), 3);
assert!(search.search("").is_empty());
```

Typing mistakes are checked when there is no whole, start or inside match. The folded query needs at least four Latin letters, or eight for kana alone. Two mistakes are allowed from ten letters, or eleven for queries containing kana. A swap of neighbours counts as one. The distance calculation uses the first 31 UTF-16 units. Part matches can follow typo matches.

打ち間違いを調べるのは、全体、先頭、途中のいずれにも一致しないときです。表記をそろえた後のローマ字で4文字以上、かなだけの入力なら8文字以上が必要です。10文字以上、かなを含む入力なら11文字以上で、2か所までの間違いを許します。隣り合う文字の入れ替えは1か所と数えます。距離の計算にはUTF-16の先頭31単位を使います。名前の一部が一致した候補は、打ち間違いの候補の後に表示されます。

## Ranges / 一致した範囲

Each range includes the start and excludes the end. Use `ranges` to slice the displayed text in bytes, `utf16_ranges()` for UTF-16 units and `char_ranges()` for Unicode scalar values. A match by sound alone has no ranges.

各範囲は開始位置から終了位置の直前までを示します。`ranges` は表示する名前のバイト位置で、そのまま文字列を切り出せます。`utf16_ranges()` はUTF-16のコード単位、`char_ranges()` はUnicodeのスカラー値で数えます。読みだけで見つかった場合は範囲が空になります。

```rust
use dokokana::Search;

let search = Search::new(["𠮷田 沙保里"]);
let results = search.search("田");
let hit = &results[0];
assert_eq!(&hit.text[hit.ranges[0].clone()], "田");
assert_eq!(hit.ranges, [4..7]);
assert_eq!(hit.utf16_ranges(), [2..3]);
assert_eq!(hit.char_ranges(), [1..2]);
```

## Command line / コマンドライン

Install the command with `cargo install dokokana`. With just a query it searches an example list. Give it a UTF-8 file with one name per line to search your own list.

`cargo install dokokana` でコマンドをインストールできます。検索語だけを指定すると見本の一覧を検索します。1行に1人ずつ名前を書いたUTF-8のファイルを渡すと、手元の一覧を検索できます。

```sh
dokokana tanka
dokokana sakura names.txt
```

## Speed / 速さ

On a Mac Studio with an Apple M1 Ultra, 128 GB of memory and Rust 1.101.0, I timed 125 keystrokes five times per prepared list, with a limit of ten results. The first list draws from 225 names. The second adds synthetic combinations of kana and has 59,251 distinct entries at 100,000 rows. The figures are milliseconds per key, median and 95th percentile.

Apple M1 Ultra、メモリ128 GBのMac Studioで、Rust 1.101.0を使って測りました。一覧を用意してから、結果を10件までに絞って125回の入力を5回ずつ測定しました。最初の一覧は225種類の名前から作りました。もう一つは、かなの組み合わせで作った名前も加え、10万件のうち59,251件が異なる項目です。数値は1文字入力するごとにかかった時間の中央値と95パーセンタイルで、単位はミリ秒です。

| Names / 件数 | 225 names / 225種類 | More varied / 種類を増やした場合 |
| ---: | ---: | ---: |
| 1,000 | 0.018 / 0.053 | 0.037 / 0.149 |
| 10,000 | 0.019 / 0.056 | 0.110 / 1.303 |
| 100,000 | 0.020 / 0.057 | 0.345 / 6.760 |

To repeat the measurements, run `python3 rust/benchmark/lists.py | cargo run --release --manifest-path rust/benchmark/Cargo.toml` from the repository root.

同じ測定を行うには、リポジトリのルートで `python3 rust/benchmark/lists.py | cargo run --release --manifest-path rust/benchmark/Cargo.toml` を実行します。

## Unicode and tests / Unicodeとテスト

The crate uses Unicode 17.0. The repository tests check the generated tables, all shared cases and 20,000 searches from the Python fixture. Running those tests from the repository requires Node 26 and Python with Unicode 17.0. From the repository root, run `cargo test --release --manifest-path rust/Cargo.toml`.

Unicode 17.0を使います。リポジトリのテストでは、生成した表、共通の全テスト例、Python版の検索例2万件を確認します。テストの実行にはNode 26とUnicode 17.0に対応するPythonが必要です。リポジトリのルートで `cargo test --release --manifest-path rust/Cargo.toml` を実行してください。

## Licence / ライセンス

MIT.

MITライセンスです。
