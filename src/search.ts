import { among, type Joined, joined } from "./among.js";
import { both, fold, plain, queryForms, short, typed } from "./fold.js";
import { nearest, ready } from "./near.js";
import { type Marks, mark, sieve } from "./sieve.js";

/**
 * A name in the site's list, with what the site knows about how it is read.
 *
 * @example
 * ```ts
 * import { createSearch, type Entry } from "@johnmorrisdotca/dokokana";
 *
 * const entry: Entry = { text: "田中 雅美", reading: "たなか まさみ" };
 * console.log(createSearch([entry])("masami").length); // 1
 * ```
 */
export interface Entry {
  /** The name as it is shown, in any script. A space between family and given name allows either order. */
  text: string;
  /**
   * How it is read, in kana: `"たなか まさみ"`, or for each part the readings it may have:
   * `[["たなか"], ["まさみ", "まさよし"]]`.
   */
  reading?: string | readonly (readonly string[])[] | undefined;
  /** The site's own Latin spellings, such as `"Masami Tanaka"`. */
  latin?: string | readonly string[] | undefined;
}

/**
 * How an item was found: the whole name or word, the start of one, inside one, with a typing mistake, or by one part
 * of the name when the rest does not fit.
 *
 * @example
 * ```ts
 * import { createSearch, type MatchKind } from "@johnmorrisdotca/dokokana";
 *
 * const kind: MatchKind | undefined = createSearch(["さくら"])("saku")[0]?.match;
 * console.log(kind); // "start"
 * ```
 */
export type MatchKind = "whole" | "start" | "inside" | "typo" | "part";

/**
 * One result of a search.
 *
 * @example
 * ```ts
 * import { createSearch, type Found } from "@johnmorrisdotca/dokokana";
 *
 * const found: Found<string>[] = createSearch(["田中 雅美"])("田中");
 * console.log(found[0]?.ranges); // [[0, 2]]
 * ```
 */
export interface Found<T> {
  item: T;
  /** Its place in the list that was given. */
  index: number;
  match: MatchKind;
  /** The parts of `text` that hold what was typed, as `[start, end]`. Empty when it was found by its sound. */
  readonly ranges: [number, number][];
}

/**
 * What one search may ask for.
 *
 * @example
 * ```ts
 * import { createSearch, type SearchOptions } from "@johnmorrisdotca/dokokana";
 *
 * const options: SearchOptions = { limit: 1, typos: false };
 * console.log(createSearch(["さくら", "さくらこ"])("sakura", options).length); // 1
 * ```
 */
export interface SearchOptions {
  /** The most results to return. All of them when left out. */
  limit?: number | undefined;
  /** Look for typing mistakes when nothing else matches. True when left out. */
  typos?: boolean | undefined;
}

/**
 * How a list is read, and the options every search of it starts with.
 *
 * @example
 * ```ts
 * import { type CreateOptions, createSearch } from "@johnmorrisdotca/dokokana";
 *
 * const options: CreateOptions<{ kana: string }> = { entry: (player) => ({ text: player.kana }) };
 * console.log(createSearch([{ kana: "たなか" }], options)("tanaka").length); // 1
 * ```
 */
export interface CreateOptions<T> extends SearchOptions {
  /** What to search in an item. Needed when the items are not strings or entries. */
  entry?: ((item: T) => Entry | string) | undefined;
}

/**
 * The function that searches a prepared list.
 *
 * @example
 * ```ts
 * import { createSearch, type Search } from "@johnmorrisdotca/dokokana";
 *
 * const search: Search<string> = createSearch(["もも"]);
 * console.log(search("momo")[0]?.item); // "もも"
 * ```
 */
export type Search<T> = (query: string, options?: SearchOptions) => Found<T>[];

/** What stands between two names: spaces, commas, the middle dot and the equals sign some foreign names are written with. */
const BETWEEN = /[\s,，、・･·=＝]+/;
const list = (value: string | readonly string[]) => (typeof value === "string" ? [value] : value);

/** Every name an entry holds, each as its parts. */
function names(entry: Entry): string[][] {
  const split = (text: string) => text.split(BETWEEN).filter(Boolean);
  const out = [split(entry.text), ...list(entry.latin ?? []).map(split)];
  const reading = entry.reading;
  if (typeof reading === "string") out.push(split(reading));
  else if (reading)
    out.push(...reading.reduce<string[][]>((all, choices) => all.flatMap((a) => choices.map((b) => [...a, b])), [[]]));
  return out;
}

/**
 * The forms of an entry that a query is compared with, between bars: folded, and as they would be typed. Each part of
 * a name alone, all together, and two parts in the other order. The second is empty when nothing differs.
 */
function prepare(all: readonly string[][]): [string, string] {
  const folded = new Set<string>();
  const spelled = new Set<string>();
  const add = (text: string) => {
    const [one, two] = both(text);
    folded.add(one);
    spelled.add(two).add(short(two));
  };
  for (const parts of all) {
    for (const part of parts) add(part);
    add(parts.join(""));
    if (parts.length === 2) add(`${parts[1]}${parts[0]}`);
  }
  folded.delete("");
  spelled.delete("");
  const first = `|${[...folded].join("|")}|`;
  const second = `|${[...spelled].join("|")}|`;
  return [first, first === second ? "" : second];
}

/** Where the typed letters stand in the text itself. */
function rangesIn(text: string, query: string): [number, number][] {
  let folded = "";
  const at: [number, number][] = [];
  let offset = 0;
  // A letter and the voicing marks after it are read as one, as in ｶﾞ.
  for (const [character] of text.matchAll(/[\s\S][\p{M}ﾞﾟ]*/gu)) {
    for (const unit of plain(character).split("")) {
      folded += unit;
      at.push([offset, offset + character.length]);
    }
    offset += character.length;
  }
  const whole = plain(query);
  const words = folded.includes(whole) ? [whole] : query.split(BETWEEN).map(plain);
  const ranges: [number, number][] = [];
  for (const word of words) {
    const start = word ? folded.indexOf(word) : -1;
    if (start >= 0) ranges.push([(at[start] as [number, number])[0], (at[start + word.length - 1] as [number, number])[1]]);
  }
  return ranges.sort((a, b) => a[0] - b[0]);
}

/** A query, the forms it is compared with all in one, and those of one name. */
type Pass = [query: string, forms: Joined, form: (place: number) => string];
const KINDS = ["whole", "start", "inside"] as const;
/**
 * The fewest letters of one word that find a person by that part alone. In a query without spaces, a part followed by
 * another name of the list needs as many; before anything else it needs RUN, or KANA_RUN for a family name typed in
 * kana.
 */
const WORD = 3;
const KANA_RUN = 5;
const RUN = 6;
/** The fewest letters of a query in kana alone that is read for typing mistakes: a few kana are near too many names. */
const KANA_TYPO = 8;

/** How many of the first letters of two texts agree. */
function agree(a: string, b: string): number {
  let n = 0;
  while (n < a.length && a[n] === b[n]) n++;
  return n;
}

/** As `createSearch`, and says how many matched before the limit cut the list. */
export function prepareSearch<T>(items: readonly T[], options: CreateOptions<T>) {
  const read = options.entry ?? ((item: T) => item as string | Entry);
  const entries = items.map((item) => {
    const entry = read(item);
    return typeof entry === "string" ? { text: entry } : entry;
  });
  const prepared: string[] = [];
  // The same forms as they would be typed, kept only where that differs.
  const spelled: string[] = [];
  // The single parts of each name, folded, between bars.
  const single: string[] = [];
  // Those that stand first in a name of two or more: the family names.
  const leading: string[] = [];
  for (const entry of entries) {
    const all = names(entry);
    const [one, two] = prepare(all);
    prepared.push(one);
    spelled.push(two);
    single.push(`|${[...new Set(all.flat().map(fold))].join("|")}|`);
    leading.push(`|${[...new Set(all.filter((parts) => parts.length > 1).map((parts) => fold(parts[0] as string)))].join("|")}|`);
  }
  const asTyped = (i: number) => spelled[i] || (prepared[i] as string);
  const folds = joined(prepared);
  let types: typeof folds | undefined;
  // The typed forms that no folded form already holds, for a query that is the same both ways.
  let extras: string[] | undefined;
  let others: typeof folds | undefined;

  const found = (index: number, match: MatchKind, query: string): Found<T> => ({
    item: items[index] as T,
    index,
    match,
    get ranges() {
      return rangesIn((entries[index] as Entry).text, query);
    },
  });

  const marked = new WeakMap<Joined, Marks>();
  function marks(forms: Joined, form: (place: number) => string): Marks {
    let made = marked.get(forms);
    if (!made) {
      made = mark(prepared.length, form);
      marked.set(forms, made);
    }
    return made;
  }

  /** With `most` mistakes, at least one of most * 2 + 1 pieces of the query is untouched, so the rest can be skipped. */
  function mistaken(folded: string, raw: string, most: number): number[] {
    const count = most * 2 + 1;
    // A mistake can break a spelling rule ("chziaki"), so the letters as typed are compared as well.
    const same = raw === folded;
    if (same)
      extras ??= spelled.map((forms, i) => {
        const held = new Set((prepared[i] as string).split("|"));
        const more = forms.split("|").filter((form) => !held.has(form));
        return more.length ? `|${more.join("|")}|` : "";
      });
    if (same) others ??= joined(extras as string[]);
    else types ??= joined(prepared.map((_, i) => asTyped(i)));
    const scores = new Float64Array(prepared.length).fill(Infinity);
    const seen = new Uint8Array(prepared.length);
    const second: Pass = same ? [raw, others as Joined, (i) => (extras as string[])[i] as string] : [raw, types as Joined, asTyped];
    for (const [query, forms, form] of [[folded, folds, (i) => prepared[i] as string], second] as Pass[]) {
      const made = ready(query);
      const far = sieve(marks(forms, form), query, most);
      const look = (i: number) => {
        if (far(i)) return;
        const hay = form(i);
        if (hay) scores[i] = Math.min(scores[i] as number, nearest(made, hay, most));
      };
      // Only the units compared by nearest can be required to occur in a candidate.
      const pieces = Array.from({ length: count }, (_, k) =>
        query.slice(Math.floor((k * made.size) / count), Math.floor(((k + 1) * made.size) / count)),
      ).filter(Boolean);
      // A piece of one letter is in nearly every name, so there is nothing to skip.
      if (pieces.some((piece) => piece.length < 3)) for (let i = 0; i < prepared.length; i++) look(i);
      else {
        seen.fill(0);
        for (const piece of pieces)
          among(forms, piece, (i) => {
            if (seen[i]) return;
            seen[i] = 1;
            look(i);
          });
      }
    }
    const out: number[] = [];
    for (let i = 0; i < scores.length; i++) if ((scores[i] as number) < Infinity) out.push(i);
    return out.sort((a, b) => (scores[a] as number) - (scores[b] as number) || a - b);
  }

  // Which names hold each part, made when it is first needed.
  let holders: Map<string, number[]> | undefined;
  function holding(part: string): number[] {
    if (!holders) {
      holders = new Map();
      for (let i = 0; i < single.length; i++)
        for (const one of (single[i] as string).split("|")) {
          const held = holders.get(one);
          if (held) held.push(i);
          else holders.set(one, [i]);
        }
    }
    return holders.get(part) ?? [];
  }

  /**
   * Names of which one part fits and the rest does not, as when half of a reading is wrong: a word of the query is a
   * whole part, or a query without spaces begins or ends with one.
   */
  function partly(query: string): number[] {
    const words = query.split(BETWEEN).filter(Boolean);
    const forms = words.map((word) => queryForms(word)[0] ?? "").filter((form) => /^[a-z]+$/.test(form));
    const sizes = new Map<number, [size: number, near: number]>();
    if (words.length > 1) {
      for (const form of forms)
        if (form.length >= WORD) for (const i of holding(form)) sizes.set(i, [(sizes.get(i)?.[0] ?? 0) + form.length, 0]);
    } else {
      const form = forms[0] ?? "";
      const inKana = /[ぁ-ヶｦ-ﾟ]/.test(query);
      for (let length = form.length; length >= WORD; length--)
        for (const starts of [true, false]) {
          const part = starts ? form.slice(0, length) : form.slice(-length);
          const rest = starts ? form.slice(length) : form.slice(0, -length);
          // Is what is left over a name somebody in the list has?
          const known = rest.length >= WORD && holding(rest).length > 0;
          for (const i of holding(part)) {
            const family = (leading[i] as string).includes(`|${part}|`);
            const enough =
              (known && (family || !starts)) ||
              (length >= RUN && (starts || length > RUN || known)) ||
              (inKana && starts && family && length >= KANA_RUN && rest.length > WORD);
            if (!enough) continue;
            // The family name is typed first far more often than last.
            const size = length + (starts && family ? 0.5 : 0);
            // Among many who share the part, the one whose other name begins the same way comes first.
            let near = sizes.get(i)?.[1] ?? 0;
            for (const other of (single[i] as string).split("|")) if (other !== part) near = Math.max(near, agree(rest, other));
            sizes.set(i, [Math.max(sizes.get(i)?.[0] ?? 0, size), near]);
          }
        }
    }
    return [...sizes].sort(([i, a], [j, b]) => b[0] - a[0] || b[1] - a[1] || i - j).map(([i]) => i);
  }

  return (query: string, asked: SearchOptions = {}): { total: number; results: Found<T>[] } => {
    const forms = queryForms(query);
    if (forms.length === 0) return { total: 0, results: [] };
    const raw = typed(query);
    const tiers: number[][] = [[], [], []];
    const kinds = new Uint8Array(prepared.length).fill(3);
    for (const form of forms) {
      // Two Latin letters in the middle of a word say too little.
      const inside = form.length > 2 || !/^[a-z]+$/.test(form);
      const prefix = `|${form}`;
      const whole = `${prefix}|`;
      among(folds, inside ? form : prefix, (i) => {
        const hay = prepared[i] as string;
        kinds[i] = Math.min(kinds[i] as number, hay.includes(whole) ? 0 : !inside || hay.includes(prefix) ? 1 : 2);
      });
    }
    for (let i = 0; i < kinds.length; i++) if ((kinds[i] as number) < 3) (tiers[kinds[i] as number] as number[]).push(i);
    // かな and かんな are one form: the one spelled as typed comes first.
    const exact = (i: number) => Number(asTyped(i).includes(`|${raw}|`));
    (tiers[0] as number[]).sort((a, b) => exact(b) - exact(a));
    let hits = tiers.flatMap((tier, kind) => tier.map((i) => [i, KINDS[kind] as MatchKind] as const));
    const first = forms[0] as string;
    const typos = asked.typos ?? options.typos ?? true;
    if (hits.length === 0) {
      // Kana say more in fewer letters, so two mistakes need one letter more.
      const two = /[ぁ-ヶｦ-ﾟ]/.test(query) ? 11 : 10;
      const least = two === 11 && !/[a-z]/i.test(query.normalize("NFKC")) ? KANA_TYPO : 4;
      if (typos && first.length >= least && /^[a-z]+$/.test(first))
        hits = mistaken(first, raw, first.length >= two ? 2 : 1).map((i) => [i, "typo"] as const);
      const seen = new Set(hits.map(([i]) => i));
      hits.push(...partly(query).filter((i) => !seen.has(i)).map((i) => [i, "part"] as const));
    }
    const limit = asked.limit ?? options.limit;
    const kept = limit === undefined ? hits : hits.slice(0, limit);
    return { total: hits.length, results: kept.map(([i, match]) => found(i, match, query)) };
  };
}

/**
 * Prepares a list and returns a function that searches it. Items of the same kind of match keep the order of the
 * list, so give the list in the order the best known should come.
 *
 * @param items The list: strings, entries, or your own items read with `options.entry`.
 * @param options How to read an item, and the limit and typing mistakes of every search.
 * @returns The search. An empty query finds nothing.
 *
 * @example
 * ```ts
 * import { createSearch } from "@johnmorrisdotca/dokokana";
 *
 * const search = createSearch([{ text: "田中 雅美", reading: "たなか まさみ" }]);
 * console.log(search("tanka")[0]?.match); // "typo"
 * ```
 */
export function createSearch<T = string | Entry>(items: readonly T[], options: CreateOptions<T> = {}): Search<T> {
  const search = prepareSearch(items, options);
  return (query, asked) => search(query, asked).results;
}
