# Changelog

## [Unreleased]

## [0.1.2] - 2026-12-28

- The demo and the docs site have the family's new header, tabs, buttons and footer, from Kazoku UI 2.1. / デモとドキュメントサイトのヘッダー、タブ、ボタン、フッターを、Kazoku UI 2.1 の新しいものにしました。

## [0.1.1] - 2026-12-26

- Typo matching now compares full UTF-16 units. Searching for `abcd` no longer finds `乡bc`.
- For long queries, the candidate check now uses the same first 31 UTF-16 units as the distance calculation.

## [0.1.0]

- The matcher: kanji, kana and the common Latin spellings, either name order, half-typed queries and typing mistakes.
- A name is found by one part of it when the other does not fit, as when an automatic reading is half wrong.
- The build step: readings from corrections, the site's data, Nanori and Kirimoji, with a list of names to check.
- A React combobox that works with the keyboard, screen readers and Japanese input.
