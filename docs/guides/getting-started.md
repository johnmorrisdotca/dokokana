---
title: "Getting started"
section: tutorial
order: 2
description: "Install it, make a list and search it."
---

```sh
npm install @johnmorrisdotca/dokokana
```

## A list

Each entry has a `text`, the name as it is shown. A `reading` in kana lets it be found by sound. A space between the family and given name lets either order be typed.

```ts
import { createSearch } from "@johnmorrisdotca/dokokana";

const search = createSearch([
  { text: "田中 雅美", reading: "たなか まさみ" },
  { text: "John Smith" },
  { text: "山田 太郎", reading: "やまだ たろう", latin: "Taro Yamada" },
]);
```

`latin` holds spellings your site already has. They are matched along with the reading.

## Your own items

```ts
import { createSearch } from "@johnmorrisdotca/dokokana";

const players = [{ name: "田中 雅美", kana: "たなか まさみ" }];
const search = createSearch(players, { entry: (p) => ({ text: p.name, reading: p.kana }) });
search("tanaka")[0].item; // the player
```

## Results

`search(query, { limit, typos })` returns `{ item, index, match, ranges }`.

- `match` is `"whole"`, `"start"`, `"inside"`, `"typo"` or `"part"`, and results come in that order.
- Within one kind, the order of your list is kept, so put the best-known first.
- `ranges` are the places in `text` that hold what was typed. It is empty when the name was found by its sound.

An empty query returns nothing.
