---
title: "Comparison"
section: explanation
order: 6
description: "Measured against other tools, with where they do better."
---

Measured with `compare/`, on 25 December 2026, with WanaKana 5.3.1, match-sorter 8.4.3, jsmigemo 0.5.2 and kanasearch 1.0.1, each used as its documentation says. The list of athletes is public data from Wikidata, and is not the list the spelling rules were written on.

- **plain includes**: `includes` over the name and its reading.
- **WanaKana + filter**: a converter, with a small filter written for this comparison.
- **match-sorter**: its default settings.
- **jsmigemo**: its pattern run over the name and reading, with its own dictionary.
- **kanasearch**: it looks up characters for romaji and is not made to filter a list, so these figures say little about its own job.

## Where others do better

- With only the first two characters of a family name in kanji, the others put the person first a little more often.
- On names from JMnedict with automatic readings, jsmigemo finds an English spelling slightly more often than Dokokana does (76 against 74 of 100), because it asks its own dictionary about what you type.
- With no readings at all, jsmigemo finds many names by sound; Dokokana finds only kanji.
- match-sorter adds as little to a page as Dokokana, and plain `includes` adds nothing and is faster.

## Finding the person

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

<!-- bench:first -->

The same, with the right person first, %.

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
| Half-typed: family name and 2 letters (tanaka ma) | 92 | 0 | 78 | 92 | 76 | 0 |
| Half-typed during Japanese input (たなかm) | 88 | 0 | 58 | 0 | 89 | 0 |
| One typing mistake, full name | 94 | 0 | 3 | 21 | 6 | 0 |
| One typing mistake, family name only (many share it) | 45 | 0 | 0 | 11 | 0 | 0 |

<!-- /bench:first -->

## Nonsense

<!-- bench:nonsense -->

Nonsense queries that still show something, %. 200 of each kind.

| Kind | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| random syllables | 0 | 0 | 0 | 0 | 0 | 0 |
| random letters | 0 | 0 | 2 | 0 | 0 | 0 |
| random kana | 0.5 | 0 | 0 | 0 | 0 | 0 |

<!-- /bench:nonsense -->

## Automatic readings

<!-- bench:built -->

Readings looked up automatically (without JMnedict), right person in the first five, %. The other tools are given the most usual reading of each part.

| Way of typing | Dokokana | plain includes | WanaKana + filter | match-sorter | jsmigemo | kanasearch |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Athletes: Hiragana (たなかまさみ) | 83 | 72 | 72 | 74 | 72 | 72 |
| Athletes: Published English spelling (tanaka masami) | 82 | 0 | 54 | 71 | 66 | 0 |
| Athletes: One typing mistake, full name | 77 | 0 | 2 | 18 | 4 | 0 |
| JMnedict people: Hiragana (たなかまさみ) | 74 | 62 | 62 | 63 | 62 | 62 |
| JMnedict people: Published English spelling (tanaka masami) | 74 | 0 | 61 | 63 | 76 | 0 |
| JMnedict people: One typing mistake, full name | 69 | 0 | 1 | 14 | 4 | 0 |

<!-- /bench:built -->

## Size

<!-- bench:size -->

Added to a page, minified and gzipped.

| Tool | Code | Dictionary |
| --- | ---: | ---: |
| Dokokana | 3.8 kB | 0 |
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
| Dokokana | 0.08 / 0.60 | 0.63 / 4.3 | 6.3 / 43.9 |
| plain includes | 0.05 / 0.10 | 0.86 / 1.1 | 5.8 / 7.4 |
| WanaKana + filter | 0.16 / 0.41 | 1.7 / 2.3 | 12.0 / 16.7 |
| match-sorter | 4.2 / 6.2 | 43.2 / 60.6 | 430.0 / 558.5 |
| jsmigemo | 0.37 / 11.4 | 1.5 / 13.9 | 20.2 / 50.5 |
| kanasearch | 0.39 / 1.6 | not run | not run |

<!-- /bench:speed -->
