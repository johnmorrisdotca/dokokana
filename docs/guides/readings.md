---
title: "Readings"
section: how-to
order: 3
description: "Look readings up when the list is built, and check the unsure ones."
---

The matcher finds a name by its sound only if it knows how the name is read. There are four sources, in this order:

1. your corrections by hand;
2. a `reading` your data already has;
3. Nanori, up to three readings for each part of a name, the most usual first;
4. Kirimoji, when Nanori has none.

```ts
import { createReader } from "@johnmorrisdotca/dokokana/build";

const reader = await createReader({ corrections: { "羽生結弦": "はにゅう ゆづる" } });
const { entries, unsure } = reader.entries(["羽生 結弦", "田中 雅美", "山口 蛍"]);
```

Run it on a server or in your build, and send `text` and `reading` to the page. Install `@johnmorrisdotca/nanori` and `@johnmorrisdotca/kirimoji` for it.

Each entry says where its reading came from (`source`) and whether it is `sure`. `unsure` is the list to check by hand: a name with more than one reading, a name split by guesswork, or a reading that is a guess. Put what you fix in `corrections`.

## How often it is right

<!-- bench:readings -->

How often the right reading is among those indexed. “Sure” names are those with one reading for each part; the rest are listed for a person to check.

| Test list and dictionaries | Names | Right reading, % | Marked sure, % | Right among the sure, % |
| --- | ---: | ---: | ---: | ---: |
| JMnedict people, Nanori | 3000 | 68 | 35 | 94 |
| Athletes, Nanori | 4711 | 78 | 44 | 96 |
| JMnedict people, Nanori and JMnedict | 3000 | 82 | 2 | 100 |
| Athletes, Nanori and JMnedict | 4711 | 87 | 3 | 98 |

<!-- /bench:readings -->

A reading that differs only in a way the search does not tell apart, such as a long vowel, counts as right.

These figures are likely better than what an ordinary member list will get: the people tested are public figures, and the dictionaries are made from public figures.

## Adding JMnedict

JMnedict, the names dictionary of the Electronic Dictionary Research and Development Group, is not part of this package. Your site can bring it:

```ts
import { createReader } from "@johnmorrisdotca/dokokana/build";
import { dictionaryReadings, JMNEDICT_CREDIT } from "@johnmorrisdotca/nanori/jmnedict";

const reader = await createReader({ dictionary: dictionaryReadings });
```

It finds more names. Its data is under CC BY-SA 4.0 and the Group's conditions: where you show names with readings taken from it, show the credit line (`JMNEDICT_CREDIT`) on that screen, and share changes to the data under the same licence. Read [the Group's licence](https://www.edrdg.org/edrdg/licence.html) before using it.
