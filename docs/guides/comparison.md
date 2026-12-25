---
title: "Comparison"
section: explanation
order: 6
description: "Measured against other tools, with where they do better."
---

Measured with `compare/`, on 25 December 2026, with Fuse.js 7.5.0, uFuzzy 1.0.19, MiniSearch 7.3.0, match-sorter 8.4.3,
WanaKana 5.3.1, jsmigemo 0.5.2 and kanasearch 1.0.1. The list of athletes is public data from Wikidata, and is not the
list the spelling rules were written on. Every tool is given the same names, with readings in kana and in Latin letters
and both name orders.

- **Fuse.js, uFuzzy, MiniSearch**: the settings each starts with.
- **Fuse.js, set up**: token search, diacritics ignored and a threshold of 0.3, as its documentation advises for
  searches of several words that need to be stricter.
- **uFuzzy, set up**: its settings for letters outside a to z, one mistake allowed in each word, words in any order.
- **MiniSearch, set up**: prefix search and a fuzziness of 0.2.
- **plain includes**: `includes` over the name and its reading.
- **WanaKana + filter**: a converter, with a small filter written for this comparison.
- **match-sorter**: its default settings.
- **jsmigemo**: its pattern run over the name and reading, with its own dictionary.
- **kanasearch**: it looks up characters for romaji and is not made to filter a list, so these figures say little about its own job.

## Where others do better

A tool that lists nearly everything also keeps the person listed, so read its rows here beside the [nonsense](#nonsense)
table.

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

- With no readings at all, jsmigemo finds many names by sound; Dokokana finds only kanji.
- On automatic readings, jsmigemo asks its own dictionary about what you type, which Dokokana does not.

## Finding the person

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

<!-- bench:first -->

The same, with the right person first, %.

| Way of typing | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 98 | 100 | 100 | 0 | 100 | 0 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 0 | 0 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 98 | 98 | 98 | 81 | 91 | 81 | 98 |
| The other order (masami tanaka) | 97 | 97 | 98 | 81 | 91 | 83 | 98 |
| Hepburn with ou and uu | 100 | 100 | 99 | 100 | 94 | 100 | 100 |
| Kunrei (si, tu, hu) | 100 | 97 | 93 | 41 | 74 | 67 | 92 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 97 | 96 | 55 | 74 | 73 | 92 |
| Half-typed: family name and 2 letters (tanaka ma) | 93 | 91 | 82 | 90 | 62 | 54 | 93 |
| Half-typed during Japanese input (たなかm) | 88 | 58 | 53 | 1 | 30 | 0 | 58 |
| One typing mistake, full name | 97 | 96 | 89 | 10 | 82 | 48 | 88 |
| One typing mistake, family name only (many share it) | 47 | 39 | 34 | 0 | 42 | 0 | 39 |

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 98 | 100 | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 100 | 99 | 99 | 100 | 99 | 99 |
| Katakana (タナカマサミ) | 100 | 0 | 99 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 98 | 0 | 75 | 95 | 78 | 0 |
| The other order (masami tanaka) | 97 | 0 | 74 | 95 | 71 | 0 |
| Hepburn with ou and uu | 100 | 0 | 99 | 100 | 96 | 0 |
| Kunrei (si, tu, hu) | 100 | 0 | 95 | 74 | 94 | 0 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 0 | 71 | 74 | 70 | 0 |
| Half-typed: family name and 2 letters (tanaka ma) | 93 | 0 | 78 | 92 | 76 | 0 |
| Half-typed during Japanese input (たなかm) | 88 | 0 | 58 | 0 | 89 | 0 |
| One typing mistake, full name | 97 | 0 | 3 | 21 | 6 | 0 |
| One typing mistake, family name only (many share it) | 47 | 0 | 0 | 11 | 0 | 0 |

<!-- /bench:first -->

## Nonsense

<!-- bench:nonsense -->

Nonsense queries that still show something, %. 200 of each kind.

| Kind | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| random syllables | 0 | 100 | 5.5 | 0 | 0 | 0 | 0 |
| random letters | 0 | 46.5 | 0 | 0 | 0 | 0 | 0 |
| random kana | 1 | 99.5 | 0 | 0 | 0 | 0 | 0 |

| Kind | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| random syllables | 0 | 0 | 0 | 0 | 0 | 0 |
| random letters | 0 | 0 | 2 | 0 | 0 | 0 |
| random kana | 1 | 0 | 0 | 0 | 0 | 0 |

<!-- /bench:nonsense -->

## Automatic readings

<!-- bench:built -->

Readings looked up automatically (without JMnedict), right person in the first five, %. The other tools are given the most usual reading of each part.

| Way of typing | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Athletes: Hiragana (たなかまさみ) | 83 | 92 | 86 | 0 | 82 | 72 | 81 |
| Athletes: Published English spelling (tanaka masami) | 82 | 91 | 87 | 59 | 74 | 90 | 93 |
| Athletes: One typing mistake, full name | 80 | 88 | 87 | 8 | 64 | 62 | 88 |
| JMnedict people: Hiragana (たなかまさみ) | 74 | 87 | 75 | 0 | 67 | 61 | 68 |
| JMnedict people: Published English spelling (tanaka masami) | 74 | 80 | 86 | 62 | 65 | 86 | 90 |
| JMnedict people: One typing mistake, full name | 70 | 78 | 84 | 7 | 57 | 63 | 86 |

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Athletes: Hiragana (たなかまさみ) | 83 | 72 | 72 | 74 | 72 | 72 |
| Athletes: Published English spelling (tanaka masami) | 82 | 0 | 54 | 71 | 66 | 0 |
| Athletes: One typing mistake, full name | 80 | 0 | 2 | 18 | 4 | 0 |
| JMnedict people: Hiragana (たなかまさみ) | 74 | 62 | 62 | 63 | 62 | 62 |
| JMnedict people: Published English spelling (tanaka masami) | 74 | 0 | 61 | 63 | 76 | 0 |
| JMnedict people: One typing mistake, full name | 70 | 0 | 1 | 14 | 4 | 0 |

<!-- /bench:built -->

## Size

<!-- bench:size -->

Added to a page, minified and gzipped.

| Tool | Code | Dictionary |
| --- | ---: | ---: |
| Dokokana | 4.8 kB | 0 |
| Fuse.js | 9.6 kB | 0 |
| uFuzzy | 4.3 kB | 0 |
| MiniSearch | 6.1 kB | 0 |
| WanaKana + filter | 4.8 kB | 0 |
| match-sorter | 3.8 kB | 0 |
| jsmigemo | 8.4 kB | 939.9 kB |
| kanasearch | 573 kB | 0 |

<!-- /bench:size -->

## Speed

Node on a busy desktop computer; a phone is several times slower.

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
