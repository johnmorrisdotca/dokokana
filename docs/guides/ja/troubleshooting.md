---
title: "困ったときは"
section: troubleshooting
order: 8
description: "名前が見つからない理由など。"
---

## 読みで名前が見つからない

読み方がないか、間違っています。`entry.reading` と `entry.source` を確認し、正しい読み方を `corrections` かデータに入れてください。

## 打ち間違いがあると見つからない

打ち間違いは、ほかに何も見つからず、ローマ字で4文字以上の場合だけ探します。かなだけの入力では、ローマ字にして8文字以上が必要です。

## 1文字入力するたびに一覧の準備がやり直される

`items` か `entry` が描画のたびに変わっています。コンポーネントの外に置くか、メモ化してください。

## 日本語の入力中にEnterで選べない

そういう仕様です。最初のEnterは変換の確定です。下矢印キーを押してからEnterを押してください。

## `createReader` がNanoriやKirimojiを見つけられない

どちらも任意の依存パッケージです。`npm install @johnmorrisdotca/nanori @johnmorrisdotca/kirimoji` で入れてください。
