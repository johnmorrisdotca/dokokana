/* A list with the site's own readings, searched in several ways. */
import { createSearch } from "@johnmorrisdotca/dokokana";

const search = createSearch([
  { text: "田中 雅美", reading: "たなか まさみ" },
  { text: "佐藤 翼", reading: "さとう つばさ" },
]);

for (const query of ["tanaka", "タナカ", "masami tanaka", "tanka", "satoh", "つばs"]) {
  const [first] = search(query);
  console.log(query, "→", first?.item.text, first?.match);
}
// tanaka → 田中 雅美 whole
// タナカ → 田中 雅美 whole
// masami tanaka → 田中 雅美 whole
// tanka → 田中 雅美 typo
// satoh → 佐藤 翼 whole
// つばs → 佐藤 翼 start
