// How often each tool finds the right person, and how often the automatic readings are right.
import { writeFileSync } from "node:fs";
import { dictionaryReadings } from "@johnmorrisdotca/nanori/jmnedict";
import { createReader } from "../dist/build.js";
import { fold } from "../dist/index.js";
import { athletes, people, rng } from "./lists.mjs";
import { nonsense, ways } from "./queries.mjs";
import { tools } from "./tools.mjs";

const percent = (n, of) => (100 * n) / of;

/** Looks up every fourth person of `list` (or `every`) and counts where they come. */
function score(find, list, targets, way, r) {
  let first = 0;
  let five = 0;
  for (const a of targets) {
    const q = way(a, r);
    const at = find(q).findIndex((i) => list[i].text === a.text || (way === ways.family[2] && list[i].text.startsWith(q)));
    if (at === 0) first++;
    if (at >= 0 && at < 5) five++;
  }
  return { first: percent(first, targets.length), five: percent(five, targets.length) };
}

const list = athletes();
const targets = list.filter((_, i) => i % 4 === 0);
const given = list.map((a) => ({ text: a.text, reading: a.kana }));
const out = { athletes: list.length, searched: targets.length, given: {}, kept: {}, keptKana: {}, nonsense: {}, built: {}, oneOrder: {} };
const reader = await createReader();
const rich = await createReader({ dictionary: dictionaryReadings });
const built = list.map((a) => reader.entry(a.text));
const first = (e) => (typeof e.reading === "string" ? e.reading : e.reading.map((x) => x[0]).join(" "));

for (const [name, make] of Object.entries(tools())) {
  const find = make(given);
  out.given[name] = {};
  for (const [id, [, , way]] of Object.entries(ways)) out.given[name][id] = score(find, list, targets, way, rng(7));
  // Typed a key at a time: the English spelling, and the kana reading as an input method sends it.
  for (const [field, way] of [["kept", ways.english[2]], ["keptKana", ways.hiragana[2]]]) {
    let keys = 0;
    let kept = 0;
    for (const a of targets.slice(0, 120)) {
      const q = way(a);
      for (let n = 2; n <= q.length; n++) {
        if (q[n - 1] === " ") continue;
        keys++;
        if (find(q.slice(0, n)).some((i) => list[i].text === a.text)) kept++;
      }
    }
    out[field][name] = percent(kept, keys);
  }
  out.nonsense[name] = Object.fromEntries(
    Object.entries(nonsense(rng(11), 200)).map(([kind, qs]) => [kind, percent(qs.filter((q) => find(q).length).length, qs.length)]),
  );
  console.error("given", name);
}
for (const [name, make] of Object.entries(tools({ both: false })))
  out.oneOrder[name] = score(make(given), list, targets, ways.reversed[2], rng(7));
// Automatic readings: the others are given the most usual reading of each part.
for (const [name, make] of Object.entries(tools())) {
  const find = make(built.map((e) => ({ text: e.text, reading: name === "dokokana" ? e.reading : first(e) })));
  out.built[name] = Object.fromEntries(["hiragana", "english", "typo"].map((id) => [id, score(find, list, targets, ways[id][2], rng(7))]));
  console.error("built", name);
}

// A list that does not come from Wikidata: particular people in JMnedict, one reading each with no split.
const others = people();
out.people = { listed: 1000, searched: 250, readings: {}, found: {} };
for (const [label, who] of [["nanori", reader], ["dictionary", rich]]) {
  for (const [set, rows] of [["people", others], ["athletes", athletes(6000)]]) {
    let right = 0;
    let sure = 0;
    let sureRight = 0;
    for (const a of rows) {
      const e = who.entry(a.text);
      const truth = a.kana.replace(" ", "");
      const all = e.reading.length === 2 ? e.reading[0].flatMap((x) => e.reading[1].map((y) => x + y)) : e.reading[0];
      // long vowels written another way are the same to the search
      const hit = all.some((x) => fold(x) === fold(truth));
      right += hit;
      sure += e.sure;
      sureRight += e.sure && hit;
    }
    out.people.readings[`${label}-${set}`] = { names: rows.length, found: percent(right, rows.length), sure: percent(sure, rows.length), sureFound: percent(sureRight, sure) };
    console.error("readings", label, set);
  }
}
const sub = others.slice(0, 1000);
for (const [label, who] of [["nanori", reader], ["dictionary", rich]]) {
  const entries = sub.map((a) => who.entry(a.text));
  for (const [name, make] of Object.entries(tools())) {
    if (label === "dictionary" && name !== "dokokana") continue;
    const find = make(entries.map((e) => ({ text: e.text, reading: name === "dokokana" ? e.reading : first(e) })));
    const every = sub.filter((_, i) => i % 4 === 0);
    out.people.found[`${label}-${name}`] = {
      english: score(find, sub, every, (a) => a.english.replace(/['’-]/g, ""), rng(7)),
      hiragana: score(find, sub, every, (a) => a.kana, rng(7)),
      typo: score(find, sub, every, (a, r) => ways.typo[2]({ english: a.english }, r), rng(7)),
    };
    console.error("people", label, name);
  }
}
writeFileSync(new URL("./figures-quality.json", import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
