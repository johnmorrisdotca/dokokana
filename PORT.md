# Versions in other languages

The TypeScript package is the reference. A version in another language is a separate, small port of the matcher, not a
binding to one core: the matcher is a table of kana, about twenty spelling rules, a bounded edit distance and a
ranking. The build step for readings stays in TypeScript; a port takes readings as input.

Planned order: Python and Rust, then C++ and Swift. Kotlin, C# and Go when somebody asks.

## What a port must do

`test/cases.json` holds the rules as data and the answers. A port passes every case in its tests.

- `rules.kana`: pairs of a kana and its spelling, separated by spaces.
- `rules.variants`: kanji in pairs, the variant and then the form it is compared as.
- `rules.spellings`: `[pattern, replacement]`, applied in order, each to the whole text. The patterns use only groups,
  classes, look-ahead and one back-reference (`$1` in a replacement). Rust's `regex` crate has neither look-ahead nor
  back-references: use `fancy-regex`, or write these rules by hand.
- `rules.unfinished`: `[pattern, replacement]`; the first that matches the end of the query is applied, and no other.
- `fold`, `queryForms`: an input and what it becomes.
- `list`, `search`: a list, and for each query the places in the list that are found, in order, with the kind of match.

## The steps

**Plain text** (before everything): NFKC, lower case, katakana U+30A1 to U+30F6 moved down by 0x60, variant kanji,
accents removed from Latin letters U+00C0 to U+024F, and then spaces, apostrophes, hyphens, `・` and `.` removed. Use
the language's own NFKC; if two languages disagree on a character, add a case and fix it in the port.

**Kana to letters:** `っ` doubles the next consonant; `ー` is dropped; a small `ゃゅょ` after a syllable ending in a
consonant and `i` replaces the `i`; a small vowel after `hu`, `vu`, `te` or `de` replaces the vowel; anything that is
not in the table stays.

**Forms of a name:** each part of the written name, of each Latin spelling and of each reading; all parts joined; and
with two parts, joined in the other order. Keep them between bars: `|tanaka|masami|tanakamasami|masamitanaka|`.

**Ranking:** whole (`|q|` is in the forms), then start (`|q`), then inside. Two Latin letters do not match inside a
word. Within a kind, the order of the list.

**Typing mistakes:** only when nothing else matches, the query is Latin letters and has at least 4. One mistake, or two
from 10 letters; a swap of neighbours is one mistake. A whole form comes before the start of a longer one with the same
number of mistakes. Lengths are counted in UTF-16 code units.

`cases.json` is written by `pnpm cases` from the TypeScript package. Read its difference before committing it.
