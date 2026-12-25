# dokokana

## Facts

|                           |                                                                        |
| ------------------------- | ---------------------------------------------------------------------- |
| Package                   | `@johnmorrisdotca/dokokana`                                            |
| Repo                      | `johnmorrisdotca/dokokana` (public, not made yet)                      |
| Board                     | `modules`                                                              |
| Title prefix and `--area` | `dokokana`                                                             |
| Ports                     | 9525 to 9549: 9525 the demo, 9526 the tests, 9527 and up for worktrees |
| Checks                    | `pnpm check`, `pnpm docs:check`, `pnpm test:usage`, `pnpm test:browser`; `pnpm dev` serves the demo on 9525 |

## Rules of this package

- Finds Japanese names in a list however they are typed. The matcher depends on Ludishtein only.
- The site's own readings and hand corrections come before anything looked up.
- No dictionary reaches the page. No JMnedict data is in the package.
- `test/cases.json` is what every version in every language must give.
- The README says how often the automatic readings are right, from the measured figures.
- Original code only. Never open another package's source.
