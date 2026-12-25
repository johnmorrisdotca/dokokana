// Milliseconds for each key, over every state of the box while names are typed.
import { writeFileSync } from "node:fs";
import { people } from "@johnmorrisdotca/nanori";
import { athletes, rng } from "./lists.mjs";
import { typo, ways } from "./queries.mjs";
import { tools } from "./tools.mjs";

const real = athletes();
const r = rng(5);
const states = [];
for (const a of real.filter((_, i) => i % 40 === 0)) {
  const english = ways.english[2](a);
  for (const q of [english, a.kana.replace(" ", ""), a.text, typo(r, english)]) for (let n = 1; n <= q.length; n++) states.push(q.slice(0, n));
}
for (let i = states.length - 1; i > 0; i--) {
  const j = Math.floor(r() * (i + 1));
  [states[i], states[j]] = [states[j], states[i]];
}
const out = {};
for (const size of [1000, 10_000, 100_000]) {
  const made = people({ count: size - 1000, seed: "speed", today: "2026-12-25", unique: false }).map((p) => ({ text: p.name.kanji.replace(" ", ""), reading: p.name.hiragana }));
  const list = real.map((a) => ({ text: a.text, reading: a.kana })).concat(made);
  out[size] = {};
  for (const [name, make] of Object.entries(tools())) {
    if (name === "kanasearch" && size > 1000) continue;
    let start = performance.now();
    const find = make(list);
    const setup = performance.now() - start;
    const warm = performance.now() + 2000;
    for (const q of states.slice(0, 30)) if (performance.now() < warm) find(q);
    const times = [];
    const end = performance.now() + 4000;
    for (const q of states) {
      start = performance.now();
      find(q);
      times.push(performance.now() - start);
      if (performance.now() > end) break;
    }
    times.sort((a, b) => a - b);
    const at = (p) => times[Math.floor(p * (times.length - 1))];
    out[size][name] = { setup, median: at(0.5), p95: at(0.95), keys: times.length };
    console.error(size, name);
  }
}
writeFileSync(new URL("./figures-speed.json", import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
