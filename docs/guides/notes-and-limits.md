---
title: "Limits"
section: explanation
order: 7
description: "What it does not do."
---

- A name is found by sound only when its reading is known.
- Typing mistakes are looked for only when nothing else matches. A mistake that spells somebody else shows that person.
- Long and short vowels are not told apart: 小野 (Ono) and 大野 (Oono) are found by either. So are かな and かんな; the one
  spelled as typed comes first.
- A published spelling that does not follow the reading (a stage name, a married name, a foreign spelling) is found only
  if you give it in `latin`.
- Old and variant kanji are read from a list of the common ones. A form that is not in it is found only as written.
- Kanji and kana mixed in one query (田中まさみ) is not found.
- `ranges` mark only what stands in `text` as typed, not what was found by sound.
- A very long list takes time to prepare in the page: about <!--f:prepare.100000-->1.9<!--/f--> seconds for 100,000 names on a desktop.
- Family names that many share: with a typing mistake in the family name alone, the person wanted is often not the first.
- Ring names, one-word names and foreign names in katakana have not been measured.
- Speed: a search with a typing mistake reads the whole list again and is the slowest, about <!--f:typo.ms-->100<!--/f--> ms at the 95th of 100 keys for 100,000 names on a desktop. Plain `includes` and some other tools are faster; see [Comparison](comparison.md).
- In React, the list is prepared on the main thread at the first render.
