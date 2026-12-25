---
title: "How it works"
section: explanation
order: 5
description: "The common form, the order of results and typing mistakes."
---

## One common form

Kana and Latin spellings are brought to one form before they are compared:

- katakana becomes hiragana, full-width and half-width letters become ordinary ones, and old kanji forms such as 髙, 﨑 and 𠮷 become 高, 崎 and 吉;
- kana become Latin letters;
- the spellings of one sound become one: shi and si, chi and ti, tsu and tu, fu and hu, ji and zi, ja and zya;
- long vowels are shortened: ou, oo, ō and oh become o;
- nn becomes n, m before b, p or m becomes n, and l, which Japanese does not have, becomes r.

A space, a comma and the middle dot `・` each stand between two names, so `Tanaka, Masami` and `ジョン・スミス` can be searched in either order.

So しみず, shimizu and simizu are one. The rules come from the two romanizations in common use, Hepburn and Kunrei-shiki, and from how people type.

## While typing

A query may end half way through a syllable: `tanak`, `たなk`, `sh`. The unfinished end is read as what it can still become. So is a last kana that a small one may follow: `くりはらし` finds くりはら しろう and くりはら しゅうじ.

## Order of results

A whole name or word first, then the start of one, then inside. Among whole names, the one spelled as you typed it comes first (かな before かんな). Otherwise, within one kind, the order of your list.

## Typing mistakes

Only when nothing else matches, and the query has four Latin letters or more: one mistake, or two from ten letters (eleven when typed in kana). A swap of neighbouring letters is one mistake. The letters you typed are compared both with the common form and with the usual spellings of each name, because a mistake can break a spelling rule (`chziaki` for Chiaki). A name you are still typing may have a letter missing or added. The distance is Damerau-Levenshtein, computed with bit vectors (Myers 1999, Hyyrö 2003).

## One part of a name

When nothing matches as a whole, a name is found by one part of it, so a wrong reading of the other part does not hide the person: a word of the query that is a whole part (`imaoka makoto`), or a query without spaces that is one part followed by another name in the list (`いまおかまこと`), or that begins or ends with a part of six letters or more, about three kana. A query typed in kana also finds a family name of five letters or more at its beginning. These come after typing mistakes, and their `match` is `"part"`.

## Other languages

The rules are data in `test/cases.json`, with the answers every version must give. See `PORT.md`.
