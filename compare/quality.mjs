// How often each tool finds the right person, and how often the automatic readings are right.
import { writeFileSync } from "node:fs";
import { dictionaryReadings } from "@johnmorrisdotca/nanori/jmnedict";
import { createReader } from "../dist/build.js";
import { fold } from "../dist/index.js";
import { athletes, heldOut, people, rng } from "./lists.mjs";
import { others as prepared, strings } from "./prepared.mjs";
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

/** The share of nonsense queries of each kind that show anything. */
function shown(find) {
  return Object.fromEntries(
    Object.entries(nonsense(rng(11), 1000)).map(([kind, qs]) => [kind, percent(qs.filter((q) => find(q).length).length, qs.length)]),
  );
}

// Nothing was worked on these names: see lists.mjs. Every one of them is searched for.
const list = heldOut();
const targets = list;
const given = list.map((a) => ({ text: a.text, reading: a.kana }));
const out = { listed: list.length, searched: targets.length, given: {}, kept: {}, keptKana: {}, nonsense: {}, nonsenseBuilt: {}, built: {}, builtAll: {}, nonsenseBuiltAll: {}, oneOrder: {}, prepared: {} };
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
  out.nonsense[name] = shown(find);
  console.error("given", name);
}
for (const [name, make] of Object.entries(tools({ both: false })))
  out.oneOrder[name] = score(make(given), list, targets, ways.reversed[2], rng(7));
// Automatic readings: the others are given the most usual reading of each part.
for (const [name, make] of Object.entries(tools())) {
  const find = make(built.map((e) => ({ text: e.text, reading: name === "dokokana" ? e.reading : first(e) })));
  out.built[name] = Object.fromEntries(Object.entries(ways).map(([id, [, , way]]) => [id, score(find, list, targets, way, rng(7))]));
  out.nonsenseBuilt[name] = shown(find);
  console.error("built", name);
}

// The same again with every reading Dokokana uses: each pair of the family and given readings, as an array of strings.
const all = (e) => (typeof e.reading === "string" ? [e.reading] : e.reading.reduce((done, choices) => done.flatMap((a) => choices.map((b) => (a ? `${a} ${b}` : b))), [""]));
for (const [name, make] of Object.entries(tools()).filter(([name]) => /^(fuse|minisearch)/.test(name))) {
  const find = make(built.map((e) => ({ text: e.text, reading: all(e) })));
  out.builtAll[name] = Object.fromEntries(Object.entries(ways).map(([id, [, , way]]) => [id, score(find, list, targets, way, rng(7))]));
  out.nonsenseBuiltAll[name] = shown(find);
  console.error("built, all readings", name);
}

// Two tools a site may have already, with the names as they are and with what Dokokana prepares from them. With no
// readings of its own, a site has only the written name to give them.
for (const [readings, without, with_] of [
  ["given", given.map((e) => [e.text, e.reading]), given.map(strings)],
  ["built", list.map((a) => [a.text]), built.map(strings)],
])
  for (const [tool, make] of Object.entries(prepared))
    for (const [state, keys] of [["without", without], ["with", with_]]) {
      const find = make(keys);
      out.prepared[`${readings}-${tool}-${state}`] = {
        ...Object.fromEntries(Object.entries(ways).map(([id, [, , way]]) => [id, score(find, list, targets, way, rng(7))])),
        nonsense: shown(find),
      };
      console.error("prepared", readings, tool, state);
    }

// A list that does not come from Wikidata: particular people in JMnedict, one reading each with no split.
// The first 3,000 of these were looked at while the reader was made.
const unseen = people(3000, 3000);
out.people = { listed: 1000, searched: 250, readings: {}, found: {} };
for (const [label, who] of [["nanori", reader], ["dictionary", rich]]) {
  for (const [set, rows] of [["people", unseen], ["athletes", athletes(6000)]]) {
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
const sub = unseen.slice(0, 1000);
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
