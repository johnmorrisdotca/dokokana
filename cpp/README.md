# Dokokana どこかな

Search a list of Japanese names by kanji, kana or romaji. Dokokana handles partial input and typing mistakes. It uses C++17 and the standard library.

日本人の名前の一覧を、漢字、かな、ローマ字で検索できます。入力の途中や打ち間違いにも対応します。C++17と標準ライブラリだけで動作します。

## Getting started / はじめに

Add this directory to a CMake 3.21 or later project with `add_subdirectory(cpp)` and link your target to `dokokana::dokokana`. For an installed copy, use `find_package(dokokana 0.1 REQUIRED)` and link the same target. Include `<dokokana.hpp>`.

CMake 3.21以降のプロジェクトで `add_subdirectory(cpp)` を使ってこのディレクトリを追加し、`dokokana::dokokana` をリンクします。インストール済みの場合は `find_package(dokokana 0.1 REQUIRED)` で読み込み、同じターゲットをリンクします。ヘッダーは `<dokokana.hpp>` です。

Prepare a `Search` once and reuse it for each keystroke. Supply readings for kanji names you want to find by sound. A space between the family and given names lets you search in either order.

最初に `Search` で一覧を用意しておけば、文字を入力するたびに同じ一覧を使えます。漢字の名前を読みで探すには、読み方を指定してください。姓と名を空白で区切ると、どちらの順でも検索できます。

```cpp
#include <dokokana.hpp>

int main() {
    using namespace dokokana;
    const Search names({
        Entry("田中 雅美").reading("たなか まさみ"),
        Entry("佐藤 翼").readings({{"さとう"}, {"つばさ", "たすく"}}).latin("T. Sato"),
        Entry("𠮷田 沙保里").reading("よしだ さおり"),
    });
    if (names.search("tanka").at(0).kind != MatchKind::Typo) return 1;
    if (names.search("masami tanaka").at(0).text != "田中 雅美") return 1;
    if (names.search("tasuku sato").at(0).index != 1) return 1;
    if (names.search("T. Sato").at(0).index != 1) return 1;
    if (!names.search_with("tanka", {1, false}).empty()) return 1;

    const auto hit = names.search("田").at(1);
    const auto span = hit.ranges.at(0);
    if (hit.text.substr(span.start, span.end - span.start) != "田") return 1;
    if (hit.utf16_ranges().at(0).start != 2 || hit.char_ranges().at(0).start != 1) return 1;

    const Search kana({"かんな", "かな", "かなこ"}, {1, true});
    if (kana.search("かな").at(0).index != 1) return 1;
    if (fold("Tōkyō") != fold("とうきょう")) return 1;
    if (typed("しみず") != "shimizu") return 1;
    if (query_forms("hom") != std::vector<std::string>{"hom", "hon"}) return 1;

    struct Player {
        int id;
        std::string name;
        std::string reading;
    };
    const std::vector<Player> players{{7, "清水 翔", "しみず しょう"}};
    const auto list = Search::by(players, [](const Player &p) { return Entry(p.name).reading(p.reading); });
    if (players.at(list.search("shimizu").at(0).index).id != 7) return 1;
}
```

## Names and ownership / 名前と文字列の所有

Pass a list of strings or a `std::vector<Entry>`. Use `reading` for a single reading or `readings` for choices for each part. All combinations are searched. Call `latin` once per Latin spelling. With `Search::by`, the function runs once per record and the result's zero-based `index` identifies the original record.

文字列の一覧か `std::vector<Entry>` を渡します。読み方が一つなら `reading`、姓や名ごとに候補があるなら `readings` を使います。すべての組み合わせを検索します。ローマ字表記は一つずつ `latin` で追加します。`Search::by` の関数は各項目について一度だけ呼ばれます。結果の `index` は元の一覧での位置で、0から始まります。

`Entry` copies its text. `Search` owns the prepared names and shares them with its copies. You can release the input strings after construction and the query after the call. Each result's `text` is a `std::string_view` into the prepared names. Keep a copy of the search alive while using the view or converting ranges. Several threads can search the same list concurrently.

`Entry` は文字列をコピーします。用意した名前は `Search` が所有し、そのコピーと共有します。元の文字列は一覧を作った後、検索語は検索が終わった後に破棄できます。結果の `text` は一覧の名前を参照する `std::string_view` です。参照を使ったり範囲を変換したりする間は、`Search` を一つ以上保持してください。同じ一覧を複数のスレッドから同時に検索できます。

Use UTF-8 throughout. Preparing a list, searching or converting malformed text throws `std::invalid_argument` with a UTF-8 error. Embedded zero bytes are allowed in a view with an explicit length.

文字列はすべてUTF-8で渡します。無効なUTF-8があると、一覧の作成、検索、文字列の変換時に `std::invalid_argument` が発生し、UTF-8のエラーが示されます。長さを指定したビューなら、途中にゼロバイトがあっても扱えます。

## Results and options / 検索結果と設定

The order is `Whole`, `Start`, `Inside`, `Typo` and `Part`. Among whole matches the spelling you typed comes first. The original list order breaks ties. Empty queries return no results. The default options allow typos and return all hits. Set defaults when constructing the search or use `search_with` for one query. A negative limit leaves that many results off the end.

結果は `Whole`（全体）、`Start`（先頭）、`Inside`（途中）、`Typo`（打ち間違い）、`Part`（名前の一部）の順です。全体が一致した中では、入力どおりの表記が先です。同じ条件なら一覧の順に並びます。空の検索語では結果は空です。初期設定では打ち間違いを許し、全件を返します。一覧を作るときに初期設定を指定でき、`search_with` で検索ごとに変更できます。上限が負の場合は、その数だけ末尾の結果を省きます。

When there is no direct match, typo matching needs at least four folded Latin letters, or eight for kana alone. Two mistakes are allowed from ten letters, or eleven when the query contains kana. Swapping neighbours counts as one mistake. The distance uses the first 31 UTF-16 units. Part matches can follow typo matches.

全体、先頭、途中のどれにも一致しない場合、打ち間違いを調べるには表記をそろえた後のローマ字で4文字以上、かなだけの入力なら8文字以上が必要です。10文字以上、かなを含む入力なら11文字以上で、2か所までの間違いを許します。隣り合う文字の入れ替えは1か所と数えます。距離の計算にはUTF-16の先頭31単位を使います。名前の一部が一致した候補は、打ち間違いの候補の後に並びます。

`ranges` gives half-open byte offsets in the displayed name. Use `utf16_ranges()` or `char_ranges()` to count UTF-16 units or Unicode scalar values on demand. A match by sound alone has no ranges.

`ranges` は表示する名前のバイト位置を、開始位置から終了位置の直前までで示します。必要に応じて `utf16_ranges()` でUTF-16のコード単位、`char_ranges()` でUnicodeのスカラー値に換算できます。読みだけで見つかった場合は範囲が空です。

`fold` returns the common spelling, `typed` keeps the Latin spelling and uses Hepburn for kana, and `query_forms` includes unfinished syllables.

`fold` は表記をそろえた形を返します。`typed` はローマ字の表記を保ち、かなをヘボン式に直します。`query_forms` は入力途中の音節も考慮します。

## Speed / 速さ

On a Mac Studio with an Apple M1 Ultra, 128 GB of memory and Apple Clang 21.0.0 (`-O3`), I timed 125 keystrokes five times per prepared list, with a limit of ten results. The first list draws from 225 names. The second adds synthetic combinations of kana and has 59,251 distinct entries at 100,000 rows. The figures are milliseconds per key, median and 95th percentile.

Apple M1 Ultra、メモリ128 GBのMac Studioで、Apple Clang 21.0.0（`-O3`）を使って測りました。一覧を用意してから、結果を10件までに絞って125回の入力を5回ずつ測定しました。最初の一覧は225種類の名前から作りました。もう一つは、かなの組み合わせで作った名前も加え、10万件のうち59,251件が異なる項目です。数値は1文字入力するごとにかかった時間の中央値と95パーセンタイルで、単位はミリ秒です。

| Names / 件数 | 225 names / 225種類 | More varied / 種類を増やした場合 |
| ---: | ---: | ---: |
| 1,000 | 0.013 / 0.034 | 0.021 / 0.123 |
| 10,000 | 0.015 / 0.035 | 0.049 / 1.002 |
| 100,000 | 0.015 / 0.035 | 0.175 / 3.957 |

To repeat the measurements, configure a Release build with `-DDOKOKANA_BENCHMARK=ON`. From the repository root, run `python3 rust/benchmark/lists.py | cpp/build/dokokana_benchmark` with the build in `cpp/build`.

同じ測定を行うには、`-DDOKOKANA_BENCHMARK=ON` を指定してReleaseビルドを作ります。ビルド先を `cpp/build` にした場合は、リポジトリのルートで `python3 rust/benchmark/lists.py | cpp/build/dokokana_benchmark` を実行します。

## Unicode and tests / Unicodeとテスト

The library uses Unicode 17.0. The repository tests require Node 26 and Python 3.15 with Unicode 17.0. From the repository root, run `cmake -S cpp -B cpp/build -DCMAKE_BUILD_TYPE=Release`, then `cmake --build cpp/build --config Release --parallel 8` and `ctest --test-dir cpp/build -C Release --output-on-failure`.

Unicode 17.0を使います。リポジトリのテストにはNode 26とUnicode 17.0に対応するPython 3.15が必要です。リポジトリのルートで `cmake -S cpp -B cpp/build -DCMAKE_BUILD_TYPE=Release`、`cmake --build cpp/build --config Release --parallel 8`、`ctest --test-dir cpp/build -C Release --output-on-failure` の順に実行します。

CTest checks the generated tables, all shared cases, 20,000 searches from the Python fixture and the example above. The fixture uses private-use characters to represent lone UTF-16 surrogates. The public API requires valid UTF-8. Set `-DDOKOKANA_TESTS=OFF` to build the library alone.

CTestでは、生成した表、共通の全テスト例、Python版の検索例2万件、上のコード例を確認します。テストデータでは、対になっていないUTF-16のサロゲートを私用領域の文字で表します。公開APIには有効なUTF-8を渡してください。ライブラリだけをビルドする場合は `-DDOKOKANA_TESTS=OFF` を指定します。

## Licence / ライセンス

MIT.

MITライセンスです。
