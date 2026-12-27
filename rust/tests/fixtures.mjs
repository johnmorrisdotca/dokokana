// Translate the shared JSON and the Python gzip fixture into length-prefixed
// sequences of NUL-separated fields. The matcher and its tests need no crates.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const read = (path) => readFileSync(new URL(path, import.meta.url));
const shared = JSON.parse(read("../../test/cases.json"));
const random = JSON.parse(gunzipSync(read("../../python/tests/random.json.gz")));
const fields = [];
function list(items, write) {
  fields.push(String(items.length));
  for (const item of items) write(item);
}
function put(text) {
  assert(!text.includes("\0"));
  fields.push(text);
}

// Rust strings cannot carry a lone UTF-16 surrogate. Reserve one private
// scalar per surrogate in these fixtures. Where a query contains half of
// a supplementary character, encode both halves of that character too.
// Preserve the original offsets, including the whole character in a hit.
const lone = /[\ud800-\udfff]/gu;
const variants = new Set(Array.from(shared.rules.variants).filter((_, i) => i % 2 === 0));
const privateUnit = (unit) => String.fromCharCode(unit.charCodeAt(0) + 0x800);
function encode(text, halves) {
  assert(!/[\ue000-\ue7ff]/u.test(text));
  return text
    .replace(/[\u{10000}-\u{10ffff}]/gu, (c) =>
      // A variant such as 𠮷 is folded to 吉 before matching.
      !variants.has(c) && c.normalize("NFKC") === c && (halves.has(c[0]) || halves.has(c[1]))
        ? privateUnit(c[0]) + privateUnit(c[1])
        : c,
    )
    .replace(lone, privateUnit);
}

function cases(entries, queries) {
  const halves = new Set(queries.flatMap(([q]) => q.match(lone) ?? []));
  const text = (s) => put(encode(s, halves));
  list(entries, (item) => {
    const { text: name, reading, latin = [] } = typeof item === "string" ? { text: item } : item;
    text(name);
    list(typeof latin === "string" ? [latin] : latin, text);
    if (typeof reading === "string") {
      put("text");
      text(reading);
    } else {
      put("parts");
      list(reading ?? [], (choices) => list(choices, text));
    }
  });
  list(queries, ([query, options, hits, fold, typed, forms]) => {
    text(query);
    put(String(options.limit ?? ""));
    put(String(options.typos ?? true));
    if (fold !== undefined) {
      text(fold);
      text(typed);
      list(forms, text);
    }
    list(hits, ([index, kind, ranges]) => {
      put(String(index));
      put(kind);
      if (ranges)
        list(ranges, ([start, end]) => {
          put(String(start));
          put(String(end));
        });
    });
  });
}

list(shared.fold, ({ input, form }) => {
  put(input);
  put(form);
});
list(shared.typed, ({ input, form }) => {
  put(input);
  put(form);
});
list(shared.queryForms, ({ input, forms }) => {
  put(input);
  list(forms, put);
});
cases(
  shared.list,
  shared.search.map(({ query, found }) => [query, {}, found]),
);
list(random, ([entries, queries]) => cases(entries, queries));
process.stdout.write(fields.join("\0"));
