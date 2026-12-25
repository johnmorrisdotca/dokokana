// What Dokokana's preparing step would hand to another search tool: every reading of a name, in kana and as it is
// typed, in both orders, and the written name with its old kanji forms made plain. And each tool given that.
import Fuse from "fuse.js";
import MiniSearch from "minisearch";
import * as wanakana from "wanakana";
import { plain, short, typed } from "../dist/fold.js";

export function strings({ text, reading }) {
  const out = new Set([text, plain(text)]);
  if (!reading) return [...out];
  const names =
    typeof reading === "string"
      ? [reading.split(" ")]
      : reading.reduce((all, choices) => all.flatMap((a) => choices.map((b) => [...a, b])), [[]]);
  for (const parts of names)
    for (const order of parts.length === 2 ? [parts, [parts[1], parts[0]]] : [parts]) {
      for (const kana of [order.join(" "), order.join("")]) out.add(kana).add(wanakana.toKatakana(kana));
      const latin = order.map(typed);
      for (const form of [latin, latin.map(short)]) out.add(form.join(" ")).add(form.join(""));
    }
  return [...out];
}

/** The two tools, set up as for the other tables, over whatever strings each person has. */
export const others = {
  fuse: (keys) => {
    const index = new Fuse(keys.map((k, i) => ({ i, keys: k })), { keys: ["keys"], useTokenSearch: true, ignoreDiacritics: true, threshold: 0.3 });
    return (q) => index.search(q).map((hit) => hit.item.i);
  },
  minisearch: (keys) => {
    const index = new MiniSearch({ fields: ["keys"], idField: "i", searchOptions: { prefix: true, fuzzy: 0.2 } });
    index.addAll(keys.map((k, i) => ({ i, keys: k.join(" ") })));
    return (q) => index.search(q).map((hit) => hit.id);
  },
};
