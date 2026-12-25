import { HEPBURN, KANA, PENDING, SPELLINGS, UNFINISHED, VARIANTS } from "./rules.js";

const kana = new Map(KANA.split(" ").map((pair) => [pair.slice(0, 1), pair.slice(1)]));
const variants = new Map<string, string>();
const pairs = Array.from(VARIANTS);
for (let i = 0; i < pairs.length; i += 2) variants.set(pairs[i] as string, pairs[i + 1] as string);
const compile = (rules: typeof SPELLINGS) => rules.map(([from, to]) => [new RegExp(from, "g"), to] as const);
const spellings = compile(SPELLINGS);
const hepburn = compile(HEPBURN);
const unfinished = UNFINISHED.map(([from, to]) => [new RegExp(from), to] as const);

/** Width, capitals, katakana, accents on Latin letters, variant kanji, spaces and punctuation. */
export function plain(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}]/gu, (c) => variants.get(c) ?? c)
    .replace(/[\u00c0-\u024f]/g, (c) => c.normalize("NFD").slice(0, 1))
    .replace(/[\s'’\-・·.,、=|]/g, "");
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

const apply = (rules: ReturnType<typeof compile>, text: string): string => rules.reduce((out, [from, to]) => out.replace(from, to), text);
const spell = (text: string): string => apply(spellings, text);

/** Long vowels written once, as most published English spellings do. */
export const short = (text: string): string => text.replace(/o[ou]+/g, "o").replace(/([aiue])\1+/g, "$1");

/** The Latin letters a person would type for a name, before the spelling rules: kana in its usual English spelling. */
export function typed(text: string): string {
  const same = plain(text);
  return asSpelled(same, romanize(same));
}

const asSpelled = (same: string, letters: string): string => (/[ぁ-ゖ]/.test(same) ? apply(hepburn, letters) : letters);

/** `fold` and `typed` of one text, reading its kana once: a long list is prepared in half the time. */
export function both(text: string): [folded: string, typed: string] {
  const same = plain(text);
  const letters = romanize(same);
  return [spell(letters), asSpelled(same, letters)];
}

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
  const same = plain(query);
  let text = romanize(same);
  // くりはらし may still become くりはらしゅうじ, whose "syu" does not begin with "si".
  const pending = PENDING.includes(same.slice(-1) || " ") ? spell(`${text.slice(0, -1)}y`) : "";
  for (const [from, to] of unfinished) {
    if (!from.test(text)) continue;
    text = text.replace(from, to);
    break;
  }
  const forms = [spell(text)];
  // "hom" can still become "homma", which is compared as "honma".
  if (text.endsWith("m")) forms.push(spell(`${text.slice(0, -1)}n`));
  if (pending) forms.push(pending);
  return forms.filter(Boolean);
}
