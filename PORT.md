# Versions in other languages

The TypeScript package is the reference. A version in another language is a separate, small port of the matcher, not a
binding to one core: the matcher is a table of kana, about twenty spelling rules and eight for the usual English spelling, a bounded edit distance and a
ranking. The build step for readings stays in TypeScript; a port takes readings as input.

Planned order: Python and Rust, then C++ and Swift. Kotlin, C# and Go when somebody asks.

## What a port must do

`test/cases.json` holds the rules as data and the answers. A port passes every case in its tests.

- `rules.kana`: pairs of a kana and its spelling, separated by spaces.
- `rules.variants`: kanji in pairs, the variant and then the form it is compared as. Read it by code points, not by
  UTF-16 units: `𠮷` is outside the basic plane.
- `rules.spellings`: `[pattern, replacement]`, applied in order, each to the whole text. The patterns use only groups,
  classes, look-ahead and one back-reference (`$1` in a replacement). Rust's `regex` crate has neither look-ahead nor
  back-references: use `fancy-regex`, or write these rules by hand.
- `rules.unfinished`: `[pattern, replacement]`; the first that matches the end of the query is applied, and no other.
- `rules.pending`: kana that a small `ゃゅょ` may still follow.
- `rules.hepburn`: `[pattern, replacement]`, applied in order to the letters of kana, for the usual English spelling.
- `fold`, `queryForms`, `typed`: an input and what it becomes.
- `list`, `search`: a list, and for each query the places in the list that are found, in order, with the kind of match.

## The steps

**Plain text** (before everything): NFKC, lower case, katakana U+30A1 to U+30F6 moved down by 0x60, variant kanji,
accents removed from Latin letters U+00C0 to U+024F, and then spaces, apostrophes, hyphens, `・`, `·`, `.`, commas
(`,` and `、`), `=` and `|` removed. Use the language's own NFKC; if two languages disagree on a character, add a case
and fix it in the port.

**Kana to letters:** `っ` doubles the next consonant; `ー` is dropped; a small `ゃゅょ` after a syllable ending in a
consonant and `i` replaces the `i`; a small vowel after `hu`, `vu`, `te` or `de` replaces the vowel; anything that is
not in the table stays.

**Query forms:** the letters of the plain query, its unfinished end replaced, then the spelling rules; a second form
with `n` when it ends in `m`; and, when the last thing typed is a kana in `rules.pending`, a form with its last `i`
replaced by `y` (`くりはらし` may still become `くりはらしゅうじ`).

**Typed form** (`typed`): plain text, kana to letters, and, when there was kana, `rules.hepburn`. No spelling rules.

**Forms of a name:** split the written name, each Latin spelling and each reading at spaces, commas (`,` `，` `、`), the
middle dot (`・` `･` `·`) and the equals sign, leaving out empty parts. Take each part, all parts joined, and with two
parts, joined in the other order. Keep the folded forms between bars: `|tanaka|masami|tanakamasami|masamitanaka|`.
Keep a second set of typed forms, each also with long vowels written once (`o[ou]+` to `o`, a doubled `a`, `i`, `u`
or `e` to one).

**Ranking:** whole (`|q|` is in the forms), then start (`|q`), then inside. Two Latin letters do not match inside a
word. Among the whole matches, those whose typed forms hold the typed form of the query come first. Otherwise, within
a kind, the order of the list.

**Typing mistakes:** only when nothing else matches, the folded query is Latin letters and has at least 4 (8 when the query was typed in kana and holds no Latin
letter). One mistake,
or two from 10 letters (11 when the query was typed in kana); a swap of neighbours is one mistake. Compare the folded query with the folded forms, and the
typed query with the typed forms, and keep the better. A whole form comes first, then the start of a longer one of the
same length as the query, then a start one letter shorter or longer, at the same number of mistakes. Lengths are
counted in UTF-16 code units, and only the first 31 letters of the typed query are compared.

**One part of a name** (`part`): when nothing matched whole, start or inside. With several words, each word of at least
3 letters that is a whole part (folded) adds its length. With one word, a part of at least 3 letters that the folded
query begins or ends with counts its length, plus a half when it is a family name (the first of two or more parts) at
the beginning, if one of these holds: what is left over is a whole part of at least 3 letters of any name in the list,
and the part is a family name or stands at the end; the part has at least 6 letters, and it stands at the beginning, or
has 7, or what is left over is such a part; the query holds kana, the part is a family name of at least 5 letters at the
beginning, and at least 4 letters are left over; ties go to the longest common beginning of the rest and another part. Larger first, then list order.
They follow the typing mistakes and are not repeated.

`cases.json` is written by `pnpm cases` from the TypeScript package. Read its difference before committing it.
