# Contributing

```sh
pnpm install
pnpm check
pnpm docs:check
pnpm test:usage
pnpm test:browser
```

- The matcher's one dependency is Ludishtein. Nanori, Kirimoji and React are optional and only for `/build` and `/react`.
- Methods are our own, from the public romanization standards and our measurements. No other package's source is copied or read for it.
- A change to a spelling rule changes `test/cases.json` (`pnpm cases`): read the difference.
- Every figure in the README and the guides comes from `compare/figures-*.json`. Measure again with `sh compare/data.sh`, then `node compare/quality.mjs`, `speed.mjs` and `size.mjs` after `pnpm build`, then `node scripts/tables.mjs`.
- Another tool is compared the way its documentation says, and a test in which it wins stays in.
- Guides are in English (`docs/guides`) and Japanese (`docs/guides/ja`).
