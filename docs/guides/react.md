---
title: "The React combobox"
section: how-to
order: 4
description: "A search box with a list, for React."
---

```tsx
import { DokokanaCombobox } from "@johnmorrisdotca/dokokana/react";

const entry = (player) => ({ text: player.name, reading: player.kana });

export function PlayerSearch({ players, onPick }) {
  return <DokokanaCombobox items={players} entry={entry} label="Player" onSelect={onPick} />;
}
```

The module says `"use client"`, for the Next.js App Router. `onSelect` and `entry` are functions, so pass them from a client component.

Keep `items` and `entry` the same between renders, or the list is prepared again each time.

| Property | What it does |
| --- | --- |
| `items`, `entry` | the list, and what to search in an item |
| `label` | the visible name of the box |
| `onSelect(item, index)` | called when a row is chosen |
| `language` | `"en"` or `"ja"`, for the words the box says |
| `limit`, `typos` | at most this many rows (10); look for typing mistakes |
| `renderItem(found)` | your own row |
| `className`, `inputProps` | for your styles and your input's settings |

## Keys

Down and Up move through the rows, Enter chooses, Escape closes the list and a second Escape clears the box. With no list to close and nothing to clear, Escape is left to the page, so a dialog around the box can close. The highlight stays with its item when `items` changes.

While Japanese is being typed, those keys belong to the input method: Enter confirms the word and chooses nothing. Results follow as you type, before the word is confirmed.

## Screen readers

The box is a `combobox` with a `listbox` under it, and the number of matches is announced, all of them, not only the rows that are listed.

## Styles

The component sets none on what is seen. Style `label`, `input`, `ul[role=listbox]`, `li[role=option]` and `li[aria-selected="true"]` under your `className`.

## Your own list markup

```ts
import { useDokokana } from "@johnmorrisdotca/dokokana/react";

const players = [{ name: "田中 雅美", kana: "たなか まさみ" }];
const entry = (player: (typeof players)[number]) => ({ text: player.name, reading: player.kana });

export function useFound(query: string) {
  return useDokokana(players, query, { entry, limit: 20 });
}
```
