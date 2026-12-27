// Run after pnpm build. Keep the seed fixed so changes to the answers can be reviewed.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createSearch, fold } from "../../dist/index.js";
import { queryForms, typed } from "../../dist/fold.js";

let seed = 0xdec26;
function random(n) {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) % n;
}
const pick = (items) => items[random(items.length)];
const shared = JSON.parse(readFileSync(new URL("../../test/cases.json", import.meta.url), "utf8"));
const words = shared.list.flatMap(({ reading }) => typeof reading === "string" ? reading.trim().split(" ") : []);
words.push("さくら", "かんな", "かな", "ちあき", "いで", "まこと", "つばさ", "ジョン", "ｶﾞﾝﾀﾞ", "ジーン", "しゅう", "っあ");
const other = ["髙橋", "山田", "𠮷田", "田中", "栁田", "吉野", "有希", "坂本", "森", "山本", "Tōkyō", "John", "Smith",
  "Jean", "Allen", "Ｏｎｏ", "JUN’ICHI", "Vera", "Ann", "chihiro", "ß", "İ", "か\u3099", "é", "𠮟", "😀", "\ud800",
  "\udfff", "ΑΣ", "乡bc", "a\u001c", "a\u0085", "x\ufeff", "a\u0301", "\u180e", "\ua7f1", "\u{1ccd6}", "ab|cd", "ＡＢＣ", "a_b"];
const separators = [" ", "　", "、", "，", ",", "・", "･", "·", "=", "＝", "\t", "\ufeff", ""];
const join = (left, right) => left + pick(separators) + right;

function name() {
  const first = pick(words);
  const second = pick(words);
  const text = join(pick(other), pick(other));
  switch (random(7)) {
    case 0: return pick(shared.list);
    case 1: return join(first, second);
    case 2: return join(typed(first), typed(second));
    case 3: return { text, reading: [[first, pick(words)], [second, pick(words)]] };
    case 4: return { text, reading: join(first, second), latin: [join(typed(second), typed(first)), pick(other)] };
    case 5: return { text, latin: join(typed(first), typed(second)) };
    default: return pick(other);
  }
}

function spelling(entry) {
  if (typeof entry === "string") return entry;
  const { reading, text, latin } = entry;
  if (reading && random(3)) return typeof reading === "string" ? reading : reading.map(pick).join(" ");
  if (latin && random(2)) return typeof latin === "string" ? latin : pick(latin);
  return text;
}

function mistake(text) {
  const at = random(text.length);
  const letter = pick("aeioukstnmyz");
  switch (random(4)) {
    case 0: return text.slice(0, at) + text.slice(at + 1);
    case 1: return text.slice(0, at) + letter + text.slice(at + 1);
    case 2: return text.slice(0, at) + letter + text.slice(at);
    default: return text.slice(0, at) + text.slice(at, at + 2).split("").reverse().join("") + text.slice(at + 2);
  }
}

function query(list, kind) {
  const text = spelling(pick(list) ?? name());
  const raw = typed(text);
  const common = fold(text);
  switch (kind % 10) {
    case 0: return text;
    case 1: return raw;
    case 2: return common.slice(0, 1 + random(common.length));
    case 3: return text.slice(0, random(text.length + 1));
    case 4: return mistake(raw);
    case 5: return mistake(mistake(common));
    case 6: return join(pick(words), pick(words));
    case 7: return join(pick(other), pick(words));
    case 8: return pick(["", " ", "っ", "ー", "sh", "hom", "ch", "dz", "ts", "abcd", "し", "き", "Ａ", "|", "a", "田", "🀄"]);
    default: return join(typed(pick(words)), typed(pick(words))) + pick(["", "z", "ma", "n", "m"]);
  }
}

const cases = [];
const count = 20;
for (let i = 0; i < 1000; i++) {
  const list = Array.from({ length: random(26) }, name);
  const search = createSearch(list);
  const queries = [];
  for (let j = 0; j < count; j++) {
    const input = query(list, j);
    const options = { limit: pick([undefined, undefined, undefined, 0, 1, 3, -1]), typos: pick([true, true, true, false]) };
    const results = search(input, options).map(({ index, match, ranges }) => [index, match, ranges]);
    queries.push([input, options, results, fold(input), typed(input), queryForms(input)]);
  }
  cases.push([list, queries]);
}
const data = gzipSync(JSON.stringify(cases), { level: 9 });
if (data.length > 1000000) throw new Error("The cases must fit in 1 MB");
writeFileSync(new URL("../tests/random.json.gz", import.meta.url), data);
console.log(cases.length, "lists,", cases.length * count, "queries,", data.length, "bytes");
