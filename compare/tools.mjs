// Each tool the way its own documentation says, given the same names and readings. A sensible site adds both name
// orders, so every tool gets them. A name ending in "-set" is that tool with the settings its documentation advises
// for this kind of search; without it, the settings it starts with.
import { readFileSync } from "node:fs";
import uFuzzy from "@leeoniya/ufuzzy";
import Fuse from "fuse.js";
import { CompactDictionary, Migemo } from "jsmigemo";
import { search as kanaSearch } from "kanasearch";
import { matchSorter } from "match-sorter";
import MiniSearch from "minisearch";
import * as wanakana from "wanakana";
import { createSearch } from "../dist/index.js";

const mdict = readFileSync(new URL("./node_modules/jsmigemo/migemo-compact-dict", import.meta.url));
const migemo = new Migemo();
migemo.setDict(new CompactDictionary(mdict.buffer.slice(mdict.byteOffset, mdict.byteOffset + mdict.byteLength)));

/** The reading as "family given" and, when asked, "given family", each with and without the space. */
function orders(reading, both) {
  if (!reading) return [];
  const parts = reading.split(" ");
  const names = [parts, ...(both && parts.length === 2 ? [[parts[1], parts[0]]] : [])];
  return names.flatMap((p) => (p.length > 1 ? [p.join(" "), p.join("")] : p));
}
const where = (list, test) => {
  const out = [];
  for (let i = 0; i < list.length; i++) if (test(list[i], i)) out.push(i);
  return out;
};

/** Every string one person can be found by, for the tools that are given strings. */
function strings(list, both) {
  return list.map((x, i) => {
    // One reading, or an array of them: Fuse.js and MiniSearch both take an array of strings for one record.
    const kana = [x.reading].flat().flatMap((reading) => orders(reading, both));
    return { i, keys: [x.text, ...kana, ...kana.map((s) => wanakana.toRomaji(s))] };
  });
}

const fuse = (options) => (list, both) => {
  const index = new Fuse(strings(list, both), { keys: ["keys"], ...options });
  return (q) => index.search(q).map((hit) => hit.item.i);
};
const fuzzy = (options, ...search) => (list, both) => {
  const owner = [];
  const haystack = strings(list, both).flatMap(({ i, keys }) => {
    owner.push(...keys.map(() => i));
    return keys;
  });
  const u = new uFuzzy(options);
  return (q) => {
    const [idxs, info, order] = u.search(haystack, q, ...search);
    const found = order ? order.map((o) => info.idx[o]) : (idxs ?? []);
    return [...new Set(found.map((at) => owner[at]))];
  };
};
const mini = (searchOptions) => (list, both) => {
  const index = new MiniSearch({ fields: ["keys"], idField: "i", searchOptions });
  index.addAll(strings(list, both).map(({ i, keys }) => ({ i, keys: keys.join(" ") })));
  return (q) => index.search(q).map((hit) => hit.id);
};
/** uFuzzy's settings for letters outside a to z, from its documentation, with one mistake allowed in each word. */
const UNICODE = {
  unicode: true,
  interSplit: "[^\\p{L}\\d']+",
  intraSplit: "\\p{Ll}\\p{Lu}",
  intraBound: "\\p{L}\\d|\\d\\p{L}|\\p{Ll}\\p{Lu}",
  intraChars: "[\\p{L}\\d']",
  intraContr: "'\\p{L}{1,2}\\b",
  intraMode: 1,
};

export function tools({ both = true } = {}) {
  return {
    dokokana: (list) => {
      const search = createSearch(list);
      return (q) => search(q).map((found) => found.index);
    },
    fuse: (list) => fuse({})(list, both),
    "fuse-set": (list) => fuse({ useTokenSearch: true, ignoreDiacritics: true, threshold: 0.3 })(list, both),
    ufuzzy: (list) => fuzzy({})(list, both),
    "ufuzzy-set": (list) => fuzzy(UNICODE, 1)(list, both),
    minisearch: (list) => mini({})(list, both),
    "minisearch-set": (list) => mini({ prefix: true, fuzzy: 0.2 })(list, both),
    includes: (list) => {
      const keys = list.map((x) => [x.text, ...orders(x.reading, both)].map((s) => s.toLowerCase()));
      return (q) => {
        const low = q.toLowerCase();
        return where(keys, (k) => k.some((s) => s.includes(low)));
      };
    },
    wanakana: (list) => {
      const keys = list.map((x) => {
        const kana = orders(x.reading, both);
        return { text: x.text, kana, latin: kana.map((s) => wanakana.toRomaji(s)) };
      });
      return (q) => {
        const low = q.toLowerCase();
        const kana = wanakana.toHiragana(low).replace(/[a-z\s]+$/, "");
        return where(
          keys,
          (k) => k.text.includes(q) || k.latin.some((s) => s.includes(low)) || (kana && !/[a-z]/.test(kana) && k.kana.some((s) => s.includes(kana))),
        );
      };
    },
    "match-sorter": (list) => {
      const items = strings(list, both);
      return (q) => matchSorter(items, q, { keys: [(x) => x.keys], baseSort: (a, b) => a.index - b.index }).map((x) => x.i);
    },
    jsmigemo: (list) => {
      const keys = list.map((x) => [x.text, ...orders(x.reading, both)]);
      return (q) => {
        const pattern = new RegExp(migemo.query(q), "i");
        return where(keys, (k) => k.some((s) => pattern.test(s)));
      };
    },
    kanasearch: (list) => {
      const keys = list.map((x) => [x.text, ...orders(x.reading, both)]);
      return (q) => {
        const words = kanaSearch(q)
          .filter((h) => h.score === 1)
          .flatMap((h) => [h.hiragana, h.katakana, ...h.kanji.map((k) => k.char)])
          .filter(Boolean);
        words.push(q);
        return where(keys, (k) => words.some((w) => k.some((s) => s.includes(w))));
      };
    },
  };
}
