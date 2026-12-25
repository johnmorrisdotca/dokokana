---
title: "はじめに"
section: tutorial
order: 2
description: "インストールし、一覧を作って検索します。"
---

```sh
npm install @johnmorrisdotca/dokokana
```

## 一覧を作る

それぞれの項目には、表示する名前 `text` があります。かなの読み方 `reading` を付けると、読みで検索できます。姓と名の間を空けると、どちらの順で入力しても見つかります。

```ts
import { createSearch } from "@johnmorrisdotca/dokokana";

const search = createSearch([
  { text: "田中 雅美", reading: "たなか まさみ" },
  { text: "John Smith" },
  { text: "山田 太郎", reading: "やまだ たろう", latin: "Taro Yamada" },
]);
```

`latin` には、サイトで使っているローマ字表記を入れます。読み方と一緒に照合します。

## 手元のデータを使う

```ts
import { createSearch } from "@johnmorrisdotca/dokokana";

const players = [{ name: "田中 雅美", kana: "たなか まさみ" }];
const search = createSearch(players, { entry: (p) => ({ text: p.name, reading: p.kana }) });
search("tanaka")[0].item; // 選手のデータ
```

## 検索結果

`search(query, { limit, typos })` は `{ item, index, match, ranges }` を返します。

- `match` は `"whole"`（全体が一致）、`"start"`（先頭が一致）、`"inside"`（途中が一致）、`"typo"`（打ち間違いを許して一致）、`"part"`（名前の一部だけが一致）のいずれかで、結果はこの順に並びます。
- 同じ種類の中では一覧の順になるので、よく知られた人を先に並べてください。
- `ranges` は、`text` の中で入力と同じ文字がある位置です。読みで見つかった場合は空です。

何も入力していないときは、何も返しません。
