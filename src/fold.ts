import { KANA, SPELLINGS, UNFINISHED, VARIANTS } from "./rules.js";

const kana = new Map(KANA.split(" ").map((pair) => [pair.slice(0, 1), pair.slice(1)]));
const variants = new Map<string, string>();
for (let i = 0; i < VARIANTS.length; i += 2) variants.set(VARIANTS[i] as string, VARIANTS[i + 1] as string);
const compile = (rules: typeof SPELLINGS) => rules.map(([from, to]) => [new RegExp(from, "g"), to] as const);
const spellings = compile(SPELLINGS);
const unfinished = UNFINISHED.map(([from, to]) => [new RegExp(from), to] as const);

/** Width, capitals, katakana, accents on Latin letters, variant kanji, spaces and punctuation. */
export function plain(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\u3400-\u9fff\uf900-\ufaff]/g, (c) => variants.get(c) ?? c)
    .replace(/[\u00c0-\u024f]/g, (c) => c.normalize("NFD").slice(0, 1))
    .replace(/[\s'’\-・.]/g, "");
}

function romanize(text: string): string {
  let out = "";
  let double = false;
  for (const c of text) {
    if (c === "っ") {
      double = true;
      continue;
    }
    if (c === "ー") continue;
    const r = kana.get(c);
    if (r === undefined) {
      out += c;
      continue;
    }
    if ("ゃゅょ".includes(c) && /[^aeiou]i$/.test(out)) out = out.slice(0, -1);
    else if ("ぁぃぅぇぉ".includes(c) && /(hu|vu|te|de)$/.test(out)) out = out.slice(0, -1);
    if (double) out += r.slice(0, 1);
    double = false;
    out += r;
  }
  return out;
}

const spell = (text: string): string => spellings.reduce((out, [from, to]) => out.replace(from, to), text);

/**
 * The one form that kana and the common Latin spellings of a name share. Two texts with the same form sound alike
 * enough for a search. Kanji stay as they are.
 *
 * @param text Any name, in any script.
 * @returns The common form, without spaces.
 *
 * @example
 * ```ts
 * import { fold } from "@johnmorrisdotca/dokokana";
 *
 * console.log(fold("Tōkyō") === fold("とうきょう")); // true
 * ```
 */
export function fold(text: string): string {
  return spell(romanize(plain(text)));
}

/** The forms of what has been typed so far, which may end half way through a syllable. */
export function queryForms(query: string): string[] {
  let text = romanize(plain(query));
  for (const [from, to] of unfinished) {
    if (!from.test(text)) continue;
    text = text.replace(from, to);
    break;
  }
  const forms = [spell(text)];
  // "hom" can still become "homma", which is compared as "honma".
  if (text.endsWith("m")) forms.push(spell(`${text.slice(0, -1)}n`));
  return forms.filter(Boolean);
}
