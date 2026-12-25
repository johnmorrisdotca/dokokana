// The two test lists. Neither is the list the spelling rules were written on.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const data = (name) => new URL(`./data/${name}`, import.meta.url);

/**
 * Athletes from Wikidata, without the 1,000 the rules were written on. Most widely written about first. The first
 * 1,000 are the list the figures are measured on; `skip` 1,000 to work on names that are not in it.
 */
export function athletes(size = 1000, skip = 0) {
  const rest = shuffle(rng(1), wikidata("athletes-raw.json")).slice(1000);
  return chosen(shuffle(rng(2), rest).slice(skip, skip + size));
}

/**
 * The held-out list the published figures are measured on: public Japanese people from Wikidata known for something
 * other than sport, drawn at random. Left out before the draw: everybody in the athletes' file, every name among the
 * JMnedict people, and the 1,000 of an earlier draw (seed 4). Nothing is tuned on these names.
 */
export function heldOut(size = 1000) {
  const squeeze = (name) => name.replace(/[\s　]+/g, "");
  const athlete = JSON.parse(readFileSync(data("athletes-raw.json")));
  const seen = new Set([...Object.values(athlete).map((a) => squeeze(a.ja)), ...people(Number.POSITIVE_INFINITY).map((a) => a.text)]);
  const others = wikidata("others-raw.json").filter((a) => !athlete[a.id] && !seen.has(squeeze(a.ja)));
  const earlier = new Set(shuffle(rng(4), [...others]).slice(0, 1000).map((a) => squeeze(a.ja)));
  const rest = others.filter((a) => !earlier.has(squeeze(a.ja)));
  // One person for each written name, so a search has one right answer.
  const unique = [...new Map(rest.map((a) => [squeeze(a.ja), a])).values()];
  return chosen(shuffle(rng(6), unique).slice(0, size));
}

const wikidata = (file) =>
  Object.entries(JSON.parse(readFileSync(data(file))))
    .map(([id, a]) => ({ id, ...a }))
    .filter(
      (a) =>
        /^[\u3400-\u9fff々ヶノケ\s　]+$/.test(a.ja) &&
        /^[ぁ-ゖー]+[\s　][ぁ-ゖー]+$/.test(a.kana) &&
        /^[\p{Script=Latin}'’-]+ [\p{Script=Latin}'’-]+$/u.test(a.en),
    );

const chosen = (rows) =>
  rows
    .sort((a, b) => b.n - a.n)
    .map((a) => {
      const [given, family] = a.en.split(" ");
      return { text: a.ja.replace(/[\s　]+/g, ""), kana: a.kana.replace(/[\s　]+/, " "), written: a.ja, english: `${family} ${given}` };
    });

/** Full names of particular people in JMnedict (EDRDG): kanji, one kana reading, a Latin spelling. */
export function people(size = 3000, skip = 0) {
  const xml = gunzipSync(readFileSync(data("JMnedict.xml.gz"))).toString("utf8");
  const out = [];
  for (const entry of xml.split("<entry>")) {
    if (!entry.includes("&person;")) continue;
    const keb = entry.match(/<keb>([^<]+)<\/keb>/)?.[1];
    const reb = entry.match(/<reb>([^<]+)<\/reb>/)?.[1];
    const det = entry.match(/<trans_det>([^<(]+)/)?.[1]?.trim();
    if (!keb || !reb || !det) continue;
    if (!/^[\u3400-\u9fff々ヶ]{3,8}$/.test(keb) || !/^[ぁ-ゖー]+$/.test(reb)) continue;
    if (!/^[A-Z][a-z'’-]+ [A-Z][a-z'’-]+$/.test(det)) continue;
    out.push({ text: keb, kana: reb, english: det.toLowerCase() });
  }
  return shuffle(rng(3), out).slice(skip, skip + size);
}
