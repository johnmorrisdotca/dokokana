// Each tool the way its own documentation says, given the same names and readings. A sensible site adds both name
// orders, so every tool gets them.
import { readFileSync } from "node:fs";
import { CompactDictionary, Migemo } from "jsmigemo";
import { search as kanaSearch } from "kanasearch";
import { matchSorter } from "match-sorter";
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

export function tools({ both = true } = {}) {
  return {
    dokokana: (list) => {
      const search = createSearch(list);
      return (q) => search(q).map((found) => found.index);
    },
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
      const items = list.map((x, i) => {
        const kana = orders(x.reading, both);
        return { i, keys: [x.text, ...kana, ...kana.map((s) => wanakana.toRomaji(s))] };
      });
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
