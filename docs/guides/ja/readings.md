---
title: "読み方"
section: how-to
order: 3
description: "一覧を作るときに読み方を調べ、不確かなものを確認します。"
---

名前を読みで見つけるには、読み方が必要です。読み方は、次の順で使います。

1. 手で直した読み方（corrections）
2. データにもともとある `reading`
3. Nanori（姓と名それぞれ最大3通り、よく使われる順）
4. Nanoriにない場合はKirimoji

```ts
import { createReader } from "@johnmorrisdotca/dokokana/build";

const reader = await createReader({ corrections: { "羽生結弦": "はにゅう ゆづる" } });
const { entries, unsure } = reader.entries(["羽生 結弦", "田中 雅美", "山口 蛍"]);
```

サーバー上かビルド時に実行し、ページには `text` と `reading` を送ります。`@johnmorrisdotca/nanori` と `@johnmorrisdotca/kirimoji` のインストールが必要です。

各項目には、読み方の出どころ `source` と、確実かどうか `sure` が付きます。`unsure` は人が確認する一覧です。読み方が複数ある名前、姓と名の区切りを推測した名前、読み方を推測した名前が入ります。直した読み方は `corrections` に入れてください。

## 読み方の正しさ

<!-- bench:readings -->

登録した読み方の中に正しいものがある割合。「確実」は姓と名の読み方が一つずつに決まった名前で、それ以外は人が確認する一覧に入ります。

| テストの一覧と辞書 | 件数 | 正しい読み方あり（％） | 確実とされた割合（％） | 「確実」のうち正しい割合（％） |
| --- | ---: | ---: | ---: | ---: |
| JMnedictの人物、Nanori | 3000 | 67 | 37 | 93 |
| 選手、Nanori | 4711 | 78 | 44 | 96 |
| JMnedictの人物、NanoriとJMnedict | 3000 | 82 | 2 | 97 |
| 選手、NanoriとJMnedict | 4711 | 87 | 3 | 98 |

<!-- /bench:readings -->

長音の有無など、検索で区別しない点だけが違う読み方は、正しいものとして数えています。

ふつうの会員名簿では、この数字より低くなる可能性があります。テストの対象は有名な人で、辞書も有名な人の名前から作られているためです。

## JMnedictを加える

JMnedictは、Electronic Dictionary Research and Development Group（電子辞書研究開発グループ）の人名辞書です。このパッケージには含まれません。サイト側で追加できます。

```ts
import { createReader } from "@johnmorrisdotca/dokokana/build";
import { dictionaryReadings, JMNEDICT_CREDIT } from "@johnmorrisdotca/nanori/jmnedict";

const reader = await createReader({ dictionary: dictionaryReadings });
```

見つかる名前が増えます。データはCC BY-SA 4.0と、同グループの条件で提供されています。JMnedictの読み方を使った名前を表示する画面には、出典の文（`JMNEDICT_CREDIT`）を表示してください。データを変更して配布する場合は、同じライセンスにしてください。使う前に[ライセンス](https://www.edrdg.org/edrdg/licence.html)を読んでください。
