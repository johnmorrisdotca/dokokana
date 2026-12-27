# Dokokana どこかな

Search a list of Japanese names by kanji, kana or romaji. Dokokana finds names as you type and allows for typing mistakes. It runs on Python 3.10 or later with no dependencies.

日本人の名前の一覧を、漢字、かな、ローマ字で検索できます。入力の途中でも、打ち間違いがあっても名前が見つかります。Python 3.10以降で動作し、ほかのパッケージは必要ありません。

## Getting started / はじめに

Install with `python -m pip install dokokana`. Prepare the list once and call the resulting search for each query.

`python -m pip install dokokana` でインストールします。最初に一覧を用意しておけば、検索するたびに同じ関数を使えます。

```python
from dokokana import Entry, create_search, fold

search = create_search(
    [
        Entry("田中 雅美", reading="たなか まさみ"),
        Entry("佐藤 翼", reading="さとう つばさ"),
        "ジョン・スミス",
    ]
)

assert search("tanka")[0].match == "typo"
assert search("masami tanaka")[0].item.text == "田中 雅美"
assert search("サトウ")[0].index == 1
assert search("田中")[0].ranges == [(0, 2)]
assert search("sumisu")[0].ranges == []
assert fold("Tōkyō") == fold("とうきょう") == "tokyo"
```

A space between family and given names lets you search in either order. Supply the reading for each kanji name you want to find by sound. The [TypeScript build step](https://github.com/johnmorrisdotca/dokokana/blob/main/docs/guides/readings.md) handles automatic readings.

姓と名の間に空白を入れると、どちらの順でも検索できます。漢字の名前を読みで探すには、読み方を指定してください。読み方を自動で調べる機能は、[TypeScript版のビルド処理](https://github.com/johnmorrisdotca/dokokana/blob/main/docs/guides/ja/readings.md)にあります。

## Your own list / 手元の一覧を使う

Use strings, `Entry` objects or mappings with `text` and optional `reading` and `latin`. For multiple readings, give the choices for each part in order. Give your own Latin spellings as a string or a list of strings.

文字列、`Entry`、または `text` を含む辞書を使えます。辞書には `reading` と `latin` も指定できます。読み方が複数あるときは、姓や名の順にそれぞれの候補を並べます。手元のローマ字表記は、文字列か文字列のリストで渡します。

```python
from dokokana import create_search

search = create_search(
    [
        {"text": "佐藤 翼", "reading": [["さとう"], ["つばさ", "たすく"]], "latin": ["T. Sato"]},
    ]
)
assert search("tasuku sato")[0].match == "whole"
assert search("T. Sato")[0].index == 0
```

For other records, `text`, `reading` and `latin` can each be a mapping key, an attribute name or a function. You can also supply one `entry` function that returns a string, an `Entry` or a mapping. The result keeps the original item.

ほかの形式のデータでは、`text`、`reading`、`latin` にそれぞれ辞書のキー、属性名、関数を指定できます。文字列、`Entry`、辞書のいずれかを返す関数を `entry` に渡す方法もあります。検索結果には元の項目がそのまま入ります。

```python
from dokokana import Entry, create_search

players = [{"name": "清水 翔", "kana": "しみず しょう"}]
by_key = create_search(players, text="name", reading="kana")
by_function = create_search(players, entry=lambda p: Entry(p["name"], p["kana"]))
assert by_key("shimizu")[0].item is players[0]
assert by_function("simizu")[0].item is players[0]
```

## Results and options / 検索結果と設定

A `Search` returns a list of `Found` objects. Each has the original `item`, its zero-based `index`, a `match` and `ranges`. The match kinds in order are `whole`, `start`, `inside`, `typo` and `part`. Among whole matches the spelling you typed comes first. Otherwise the list order breaks ties.

`Search` は `Found` のリストを返します。各結果には元の項目 `item`、0から始まる位置 `index`、一致の種類 `match`、文字の範囲 `ranges` が入ります。結果は `whole`（全体）、`start`（先頭）、`inside`（途中）、`typo`（打ち間違い）、`part`（名前の一部）の順です。全体が一致した中では、入力どおりの表記が先です。同じ条件なら一覧の順に並びます。

Each `(start, end)` in `ranges` marks the text from `start` up to and excluding `end`, in UTF-16 units. A character such as 𠮷 takes two units. A match by sound alone has no ranges.

`ranges` の各 `(start, end)` は、表示する名前の `start` から `end` の直前までを示します。位置はUTF-16のコード単位で数え、𠮷のような文字は2単位です。読みだけで見つかった場合は空のリストになります。

Set `limit` and `typos` when preparing the list or override them for one query. The defaults return all results and allow typing mistakes. An empty query returns an empty list.

`limit`（件数の上限）と `typos`（打ち間違いを許すかどうか）は、一覧を作るときに指定でき、検索ごとにも変更できます。初期設定では打ち間違いを許し、全件を返します。入力が空なら結果も空です。

```python
from dokokana import CreateOptions, SearchOptions, create_search

search = create_search(["かんな", "かな", "かなこ"], CreateOptions(limit=1))
assert search("かな")[0].item == "かな"
assert len(search("kana", SearchOptions(limit=3))) == 3
assert search("kanako", typos=False)[0].match == "whole"
assert search("") == []
```

Typing mistakes are checked when there is no whole, start or inside match. The folded query needs at least four Latin letters, or eight for kana alone. Two mistakes are allowed from ten letters, or eleven when the query contains kana. A swap of neighbours counts as one. A matching part of a name can still appear after typo matches.

打ち間違いを調べるのは、全体、先頭、途中のいずれにも一致しないときです。表記をそろえた後のローマ字で4文字以上、かなだけの入力なら8文字以上が必要です。10文字以上、かなを含む入力なら11文字以上で、2か所までの間違いを許します。隣り合う文字の入れ替えは1か所と数えます。名前の一部だけが一致した候補は、打ち間違いの候補の後に表示されます。

## Command line / コマンドライン

With just a query, the command searches a small example list. Give it a UTF-8 file with one name on each line to search your own list. It prints one matching name per line.

検索語だけを指定すると、短い見本の一覧を検索します。1行に1人ずつ名前を書いたUTF-8のファイルを渡すと、その一覧を検索できます。見つかった名前を1行に1人ずつ表示します。

```sh
python -m dokokana tanka
python -m dokokana sakura names.txt
```

## Speed / 速さ

On a Mac Studio with an Apple M1 Ultra, 128 GB of memory and CPython 3.14.11, I timed 125 keystrokes with a prepared list and a limit of ten results. The first list draws from 225 names. The second adds synthetic combinations of kana and has 59,251 distinct entries at 100,000 rows. The figures are milliseconds per key, median and 95th percentile.

Apple M1 Ultra、メモリ128 GBのMac Studioで、CPython 3.14.11を使って測りました。一覧を用意してから、結果を10件までに絞って125回の入力を測定しました。最初の一覧は225種類の名前から作りました。もう一つは、かなの組み合わせで作った名前も加え、10万件のうち59,251件が異なる項目です。数値は1文字入力するごとにかかった時間の中央値と95パーセンタイルで、単位はミリ秒です。

| Names / 件数 | 225 names / 225種類 | More varied / 種類を増やした場合 |
| ---: | ---: | ---: |
| 1,000 | 0.057 / 1.920 | 0.247 / 7.462 |
| 10,000 | 0.096 / 2.316 | 0.894 / 59.879 |
| 100,000 | 0.162 / 6.576 | 3.492 / 233.659 |

## Licence / ライセンス

MIT. The Python and TypeScript matchers share the rules and examples in `test/cases.json`.

MITライセンスです。Python版とTypeScript版は、`test/cases.json` にある規則と例を共有しています。
