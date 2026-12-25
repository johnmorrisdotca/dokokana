---
title: "Reactのコンボボックス"
section: how-to
order: 4
description: "React用の入力欄と候補の一覧。"
---

```tsx
import { DokokanaCombobox } from "@johnmorrisdotca/dokokana/react";

const entry = (player) => ({ text: player.name, reading: player.kana });

export function PlayerSearch({ players, onPick }) {
  return <DokokanaCombobox items={players} entry={entry} label="選手" language="ja" onSelect={onPick} />;
}
```

このモジュールには、Next.jsのApp Router向けの `"use client"` が付いています。`onSelect` と `entry` は関数なので、クライアントコンポーネントから渡してください。

`items` と `entry` は、描画のたびに同じものを渡してください。変わると、一覧の準備をやり直します。

| プロパティ | 内容 |
| --- | --- |
| `items`、`entry` | 一覧と、各項目の検索対象 |
| `label` | 入力欄のラベル（画面に表示されます） |
| `onSelect(item, index)` | 候補を選んだときに呼ばれます |
| `language` | 表示や読み上げの言語。`"en"` か `"ja"` |
| `limit`、`typos` | 候補の最大数（初期値は10）、打ち間違いを探すかどうか |
| `renderItem(found)` | 候補の行を自分で作る |
| `className`、`inputProps` | スタイルと入力欄の設定 |

## キー操作

下矢印キーと上矢印キーで候補を移動し、Enterで選びます。Escで一覧を閉じ、もう一度Escを押すと入力を消します。閉じる一覧も消す入力もないときは、Escをページ側に渡すので、検索欄を囲むダイアログを閉じられます。`items` が変わっても、選択中の項目はそのままです。

日本語の変換中は、これらのキーは日本語入力（IME）が使います。Enterは変換の確定になり、候補は選ばれません。候補は、確定する前から表示されます。

## 読み上げソフト

入力欄は `combobox`、候補は `listbox` です。一致した件数が読み上げられます。表示している行数ではなく、全体の件数です。

## スタイル

画面に見える部分には、スタイルを指定していません。`className` を指定して、その中の `label`、`input`、`ul[role=listbox]`、`li[role=option]`、`li[aria-selected="true"]` にスタイルを付けてください。

## 候補の表示を自分で作る

```ts
import { useDokokana } from "@johnmorrisdotca/dokokana/react";

const players = [{ name: "田中 雅美", kana: "たなか まさみ" }];
const entry = (player: (typeof players)[number]) => ({ text: player.name, reading: player.kana });

export function useFound(query: string) {
  return useDokokana(players, query, { entry, limit: 20 });
}
```
