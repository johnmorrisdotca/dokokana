---
title: "Comparison"
section: explanation
order: 6
description: "Measured against other tools, with where they do better."
---

Measured with `compare/`, on 25 December 2026, with Fuse.js 7.5.0, uFuzzy 1.0.19, MiniSearch 7.3.0, match-sorter 8.4.3,
WanaKana 5.3.1, jsmigemo 0.5.2 and kanasearch 1.0.1. The 1,000 names are public people from Wikidata known for something other than sport, and
nothing was worked on them. Every tool is given the same names, with readings in kana and in Latin letters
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

- With no readings at all, jsmigemo finds many names by sound; Dokokana finds only kanji.
- On automatic readings, jsmigemo asks its own dictionary about what you type, which Dokokana does not.

## Finding the person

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

<!-- bench:first -->

The same, with the right person first, %.

| Way of typing | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 99 | 100 | 100 | 0 | 100 | 1 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 0 | 0 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 99 | 99 | 98 | 79 | 95 | 86 | 98 |
| The other order (masami tanaka) | 99 | 99 | 98 | 79 | 95 | 87 | 98 |
| Hepburn with ou and uu | 100 | 100 | 100 | 100 | 95 | 100 | 100 |
| Kunrei (si, tu, hu) | 100 | 98 | 94 | 40 | 71 | 72 | 94 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 98 | 96 | 57 | 78 | 78 | 94 |
| Half-typed: family name and 2 letters (tanaka ma) | 95 | 95 | 86 | 93 | 70 | 56 | 96 |
| Half-typed during Japanese input (たなかm) | 89 | 64 | 59 | 1 | 33 | 0 | 64 |
| One typing mistake, full name | 99 | 96 | 91 | 9 | 81 | 47 | 90 |
| One typing mistake, family name only (many share it) | 55 | 47 | 42 | 0 | 49 | 0 | 45 |

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 99 | 100 | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 100 | 100 | 100 | 100 |
| Katakana (タナカマサミ) | 100 | 0 | 100 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 99 | 0 | 71 | 98 | 75 | 0 |
| The other order (masami tanaka) | 99 | 0 | 69 | 98 | 68 | 0 |
| Hepburn with ou and uu | 100 | 0 | 100 | 100 | 98 | 0 |
| Kunrei (si, tu, hu) | 100 | 0 | 98 | 69 | 97 | 0 |
| Mixed habits (si/shi, oh/ou/o, nn) | 100 | 0 | 71 | 74 | 70 | 0 |
| Half-typed: family name and 2 letters (tanaka ma) | 95 | 0 | 80 | 95 | 78 | 0 |
| Half-typed during Japanese input (たなかm) | 89 | 0 | 62 | 0 | 90 | 0 |
| One typing mistake, full name | 99 | 0 | 2 | 23 | 4 | 0 |
| One typing mistake, family name only (many share it) | 55 | 0 | 1 | 13 | 1 | 0 |

<!-- /bench:first -->

## Nonsense

<!-- bench:nonsense -->

Nonsense queries that still show something, %. 200 of each kind.

| Kind | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| random syllables | 0.7 | 99.4 | 6.7 | 0 | 0.3 | 0 | 0.5 |
| random letters | 0 | 39.3 | 0 | 0 | 0 | 0 | 0 |
| random kana | 0.5 | 99.2 | 0.8 | 0 | 0.5 | 0 | 0 |

| Kind | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| random syllables | 0.7 | 0 | 0 | 0.1 | 0 | 0 |
| random letters | 0 | 0 | 4 | 0.1 | 0 | 0 |
| random kana | 0.5 | 0 | 0 | 0 | 0 | 0 |

<!-- /bench:nonsense -->

## Automatic readings

<!-- bench:built -->

Readings looked up automatically (without JMnedict), right person in the first five, %. Every reading here was made by Dokokana's preparing step: the other tools are given its most usual reading of each part, and a site that uses them would have to make readings itself.

| Way of typing | Dokokana | Fuse.js | Fuse.js, set up | uFuzzy | uFuzzy, set up | MiniSearch | MiniSearch, set up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 0 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 0 | 100 | 2 | 100 |
| Hiragana (たなかまさみ) | 91 | 93 | 84 | 0 | 77 | 70 | 77 |
| Katakana (タナカマサミ) | 91 | 0 | 0 | 0 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 93 | 89 | 90 | 56 | 74 | 83 | 90 |
| The other order (masami tanaka) | 91 | 89 | 90 | 56 | 74 | 83 | 90 |
| Hepburn with ou and uu | 93 | 91 | 90 | 70 | 74 | 90 | 92 |
| Kunrei (si, tu, hu) | 93 | 89 | 88 | 28 | 55 | 75 | 87 |
| Mixed habits (si/shi, oh/ou/o, nn) | 93 | 88 | 89 | 40 | 59 | 78 | 88 |
| Half-typed: family name and 2 letters (tanaka ma) | 90 | 90 | 81 | 75 | 76 | 69 | 87 |
| Half-typed during Japanese input (たなかm) | 91 | 87 | 78 | 2 | 39 | 0 | 81 |
| One typing mistake, full name | 86 | 87 | 86 | 7 | 61 | 57 | 85 |
| One typing mistake, family name only (many share it) | 72 | 72 | 63 | 1 | 70 | 0 | 59 |
| JMnedict people: Hiragana (たなかまさみ) | 86 | 90 | 75 | 0 | 68 | 62 | 69 |
| JMnedict people: Published English spelling (tanaka masami) | 88 | 86 | 84 | 62 | 65 | 83 | 88 |
| JMnedict people: One typing mistake, full name | 82 | 85 | 87 | 9 | 58 | 65 | 83 |

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 91 | 70 | 70 | 71 | 70 | 70 |
| Katakana (タナカマサミ) | 91 | 0 | 70 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 93 | 0 | 50 | 70 | 61 | 0 |
| The other order (masami tanaka) | 91 | 0 | 48 | 70 | 49 | 0 |
| Hepburn with ou and uu | 93 | 0 | 70 | 71 | 79 | 0 |
| Kunrei (si, tu, hu) | 93 | 0 | 69 | 50 | 78 | 0 |
| Mixed habits (si/shi, oh/ou/o, nn) | 93 | 0 | 49 | 53 | 57 | 0 |
| Half-typed: family name and 2 letters (tanaka ma) | 90 | 0 | 67 | 76 | 83 | 0 |
| Half-typed during Japanese input (たなかm) | 91 | 0 | 77 | 0 | 79 | 0 |
| One typing mistake, full name | 86 | 0 | 2 | 17 | 3 | 0 |
| One typing mistake, family name only (many share it) | 72 | 0 | 2 | 21 | 2 | 0 |
| JMnedict people: Hiragana (たなかまさみ) | 86 | 63 | 63 | 64 | 63 | 63 |
| JMnedict people: Published English spelling (tanaka masami) | 88 | 0 | 58 | 62 | 74 | 0 |
| JMnedict people: One typing mistake, full name | 82 | 0 | 2 | 15 | 4 | 0 |

<!-- /bench:built -->

<!-- bench:built-all -->

The same automatic readings, with Fuse.js and MiniSearch also given every reading Dokokana uses (up to three for each part, in every pairing and both name orders, as an array of strings). First five, %; nonsense is the share that showed anything.

| Way of typing | Dokokana | Fuse.js, all readings | Fuse.js, set up, all readings | MiniSearch, all readings | MiniSearch, set up, all readings |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 2 | 100 |
| Hiragana (たなかまさみ) | 91 | 92 | 87 | 76 | 81 |
| Katakana (タナカマサミ) | 91 | 0 | 0 | 0 | 0 |
| Published English spelling (tanaka masami) | 93 | 78 | 85 | 84 | 91 |
| The other order (masami tanaka) | 91 | 79 | 85 | 84 | 91 |
| Hepburn with ou and uu | 93 | 84 | 86 | 91 | 92 |
| Kunrei (si, tu, hu) | 93 | 75 | 84 | 76 | 88 |
| Mixed habits (si/shi, oh/ou/o, nn) | 93 | 77 | 85 | 80 | 89 |
| Half-typed: family name and 2 letters (tanaka ma) | 90 | 73 | 80 | 71 | 87 |
| Half-typed during Japanese input (たなかm) | 91 | 74 | 79 | 0 | 83 |
| One typing mistake, full name | 86 | 66 | 80 | 59 | 85 |
| One typing mistake, family name only (many share it) | 72 | 29 | 61 | 0 | 60 |
| Nonsense shown: random syllables | 0.8 | 99.8 | 9 | 0 | 0.6 |
| Nonsense shown: random letters | 0 | 42.2 | 0 | 0 | 0 |
| Nonsense shown: random kana | 0.4 | 99.3 | 0.8 | 0 | 0.1 |

<!-- /bench:built-all -->

## Size

<!-- bench:size -->

Added to a page, minified and gzipped.

| Tool | Code | Dictionary |
| --- | ---: | ---: |
| Dokokana | 4.7 kB | 0 |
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

## With a tool you already use

What the preparing step is worth to a site that keeps its own search. The package does not export that step: the strings
come from `compare/prepared.mjs`.

<!-- bench:prepared-given -->

A site with kana readings: the tool alone is given the written name and the reading, and then every string Dokokana prepares from them. First five, %; nonsense is the share that showed anything.

| Way of typing | Fuse.js alone | Fuse.js, prepared names | MiniSearch alone | MiniSearch, prepared names |
| --- | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 100 | 100 | 0 | 100 |
| Katakana (タナカマサミ) | 0 | 100 | 0 | 100 |
| Published English spelling (tanaka masami) | 0 | 100 | 0 | 100 |
| The other order (masami tanaka) | 0 | 100 | 0 | 100 |
| Hepburn with ou and uu | 0 | 100 | 0 | 100 |
| Kunrei (si, tu, hu) | 0 | 97 | 0 | 99 |
| Mixed habits (si/shi, oh/ou/o, nn) | 0 | 99 | 0 | 100 |
| Half-typed: family name and 2 letters (tanaka ma) | 0 | 97 | 0 | 100 |
| Half-typed during Japanese input (たなかm) | 86 | 86 | 95 | 95 |
| One typing mistake, full name | 0 | 96 | 0 | 99 |
| One typing mistake, family name only (many share it) | 0 | 69 | 0 | 77 |
| Nonsense shown: random syllables | 0 | 7 | 0 | 0.5 |
| Nonsense shown: random letters | 0 | 0 | 0 | 0 |
| Nonsense shown: random kana | 0.1 | 0.8 | 0 | 0 |

<!-- /bench:prepared-given -->

<!-- bench:prepared-built -->

A site with written names only: the tool alone is given the name, and then every string Dokokana prepares, readings included. First five, %; nonsense is the share that showed anything.

| Way of typing | Fuse.js alone | Fuse.js, prepared names | MiniSearch alone | MiniSearch, prepared names |
| --- | ---: | ---: | ---: | ---: |
| Kanji, full name (田中雅美) | 100 | 100 | 100 | 100 |
| Kanji, the first two characters (田中) | 100 | 100 | 100 | 100 |
| Hiragana (たなかまさみ) | 0 | 87 | 0 | 81 |
| Katakana (タナカマサミ) | 0 | 87 | 0 | 81 |
| Published English spelling (tanaka masami) | 0 | 86 | 0 | 92 |
| The other order (masami tanaka) | 0 | 86 | 0 | 92 |
| Hepburn with ou and uu | 0 | 86 | 0 | 92 |
| Kunrei (si, tu, hu) | 0 | 84 | 0 | 88 |
| Mixed habits (si/shi, oh/ou/o, nn) | 0 | 86 | 0 | 90 |
| Half-typed: family name and 2 letters (tanaka ma) | 0 | 79 | 0 | 85 |
| Half-typed during Japanese input (たなかm) | 0 | 79 | 0 | 83 |
| One typing mistake, full name | 0 | 82 | 0 | 87 |
| One typing mistake, family name only (many share it) | 0 | 60 | 0 | 66 |
| Nonsense shown: random syllables | 0 | 10 | 0 | 1 |
| Nonsense shown: random letters | 0 | 0 | 0 | 0 |
| Nonsense shown: random kana | 0 | 0.8 | 0 | 0.1 |

<!-- /bench:prepared-built -->
