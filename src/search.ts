import { closest } from "@johnmorrisdotca/ludishtein/small";
import { fold, plain, queryForms } from "./fold.js";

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
 * How an item was found: the whole name or word, the start of one, inside one, or with a typing mistake.
 *
 * @example
 * ```ts
 * import { createSearch, type MatchKind } from "@johnmorrisdotca/dokokana";
 *
 * const kind: MatchKind | undefined = createSearch(["さくら"])("saku")[0]?.match;
 * console.log(kind); // "start"
 * ```
 */
export type MatchKind = "whole" | "start" | "inside" | "typo";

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

const SPACES = /[\s　]+/;
const list = (value: string | readonly string[]) => (typeof value === "string" ? [value] : value);

/** The parts of a name in either order, each alone and all together. */
function addName(segments: Set<string>, parts: readonly string[]): void {
  for (const part of parts) segments.add(fold(part));
  segments.add(fold(parts.join("")));
  if (parts.length === 2) segments.add(fold(`${parts[1]}${parts[0]}`));
}

/** Every form of an entry that a query is compared with, between bars. */
function prepare(entry: Entry): string {
  const segments = new Set<string>();
  addName(segments, entry.text.split(SPACES));
  for (const latin of list(entry.latin ?? [])) addName(segments, latin.split(SPACES));
  const reading = entry.reading;
  if (typeof reading === "string") addName(segments, reading.split(SPACES));
  else if (reading) {
    const names = reading.reduce<string[][]>((all, choices) => all.flatMap((a) => choices.map((b) => [...a, b])), [[]]);
    for (const parts of names) addName(segments, parts);
  }
  segments.delete("");
  return `|${[...segments].join("|")}|`;
}

/** Where the typed letters stand in the text itself. */
function rangesIn(text: string, query: string): [number, number][] {
  let folded = "";
  const at: [number, number][] = [];
  let offset = 0;
  for (const character of text) {
    for (const unit of plain(character).split("")) {
      folded += unit;
      at.push([offset, offset + character.length]);
    }
    offset += character.length;
  }
  const whole = plain(query);
  const words = folded.includes(whole) ? [whole] : query.split(SPACES).map(plain);
  const ranges: [number, number][] = [];
  for (const word of words) {
    const start = word ? folded.indexOf(word) : -1;
    if (start >= 0) ranges.push([(at[start] as [number, number])[0], (at[start + word.length - 1] as [number, number])[1]]);
  }
  return ranges.sort((a, b) => a[0] - b[0]);
}

const KINDS = ["whole", "start", "inside"] as const;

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
  const read = options.entry ?? ((item: T) => item as string | Entry);
  const entries = items.map((item) => {
    const entry = read(item);
    return typeof entry === "string" ? { text: entry } : entry;
  });
  const prepared = entries.map(prepare);

  const found = (index: number, match: MatchKind, query: string): Found<T> => ({
    item: items[index] as T,
    index,
    match,
    get ranges() {
      return rangesIn((entries[index] as Entry).text, query);
    },
  });

  /** With `most` mistakes, at least one of most * 2 + 1 pieces of the query is untouched, so the rest can be skipped. */
  function mistaken(query: string, most: number): number[] {
    const count = most * 2 + 1;
    const cut = (k: number) => Math.floor((k * query.length) / count);
    const pieces = Array.from({ length: count }, (_, k) => query.slice(cut(k), cut(k + 1))).filter(Boolean);
    const out: [number, number][] = [];
    const swaps = { swaps: true };
    for (let i = 0; i < prepared.length; i++) {
      const forms = prepared[i] as string;
      if (!pieces.some((piece) => forms.includes(piece))) continue;
      const segments = forms.split("|").filter((s) => s.length >= query.length - most);
      // A whole name comes before the start of a longer one, which is still being typed.
      const whole = closest(query, segments.filter((s) => s.length <= query.length + most), most, swaps);
      const starts = segments.filter((s) => s.length > query.length).map((s) => s.slice(0, query.length));
      const start = closest(query, starts, most, swaps);
      const best = Math.min(whole ? whole.distance * 2 : Infinity, start ? start.distance * 2 + 1 : Infinity);
      if (best < Infinity) out.push([i, best]);
    }
    return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([i]) => i);
  }

  return (query, asked = {}) => {
    const forms = queryForms(query);
    if (forms.length === 0) return [];
    const tiers: number[][] = [[], [], []];
    for (let i = 0; i < prepared.length; i++) {
      const hay = prepared[i] as string;
      let best = 3;
      for (const form of forms) {
        if (!hay.includes(form)) continue;
        // Two Latin letters in the middle of a word say too little.
        const inside = form.length > 2 || !/^[a-z]+$/.test(form) ? 2 : 3;
        best = Math.min(best, hay.includes(`|${form}|`) ? 0 : hay.includes(`|${form}`) ? 1 : inside);
      }
      if (best < 3) (tiers[best] as number[]).push(i);
    }
    let results = tiers.flatMap((tier, kind) => tier.map((i) => found(i, KINDS[kind] as MatchKind, query)));
    const first = forms[0] as string;
    const typos = asked.typos ?? options.typos ?? true;
    if (results.length === 0 && typos && first.length >= 4 && /^[a-z]+$/.test(first))
      results = mistaken(first, first.length >= 10 ? 2 : 1).map((i) => found(i, "typo", query));
    const limit = asked.limit ?? options.limit;
    return limit === undefined ? results : results.slice(0, limit);
  };
}
