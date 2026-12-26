# Changes / 変更履歴

## 0.1.1

Typo matching now compares full UTF-16 units. Searching for `abcd` no longer finds `乡bc`. For long queries the candidate check uses the same first 31 units as the distance calculation.

打ち間違いの判定ではUTF-16のコード単位全体を比較します。`abcd` で検索しても `乡bc` は見つからなくなりました。長い検索語では、候補の絞り込みにも距離の計算と同じ先頭31単位を使います。

## 0.1.0

The first Python version of Dokokana. Search a list of Japanese names by kanji, kana or romaji, including partial input and typing mistakes.

Dokokanaの初めてのPython版です。漢字、かな、ローマ字で日本人の名前を検索できます。入力の途中や打ち間違いにも対応します。
