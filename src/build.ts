// The build step: readings for names that come without them. It runs on a server or when the list is built; the
// dictionaries never go to the page.
import { openModel, read } from "@johnmorrisdotca/kirimoji";
import model from "@johnmorrisdotca/kirimoji/models/m";
import { readingsOf, splitName } from "@johnmorrisdotca/nanori/full";
import type { Entry } from "./search.js";

/**
 * What a reader is told before it reads.
 *
 * @example
 * ```ts
 * import { createReader, type ReaderOptions } from "@johnmorrisdotca/dokokana/build";
 *
 * const options: ReaderOptions = { corrections: { "羽生結弦": "はにゅう ゆづる" }, perPart: 2 };
 * const reader = await createReader(options);
 * console.log(reader.entry("羽生結弦").source); // "correction"
 * ```
 */
export interface ReaderOptions {
  /**
   * Readings put right by hand, by written name without spaces: `{ "羽生結弦": "はにゅう ゆづる" }`. They come before
   * everything else.
   */
  corrections?: Readonly<Record<string, string>> | undefined;
  /**
   * A second source of readings, asked after Nanori for one part of a name. `dictionaryReadings` of
   * `@johnmorrisdotca/nanori/jmnedict` fits as it is; its data asks for a credit where the names are shown.
   */
  dictionary?: ((written: string) => readonly { hiragana: string; kind: string }[]) | undefined;
  /** The most readings to keep for each part. 3 when left out. */
  perPart?: number | undefined;
}

/**
 * Where a reading came from.
 *
 * @example
 * ```ts
 * import { createReader, type Source } from "@johnmorrisdotca/dokokana/build";
 *
 * const source: Source = (await createReader()).entry("たなか").source;
 * console.log(source); // "kana"
 * ```
 */
export type Source = "correction" | "site" | "kana" | "nanori" | "dictionary" | "model" | "none";

/**
 * An entry with where its reading came from, and whether a person should look at it.
 *
 * @example
 * ```ts
 * import { createReader, type ReadEntry } from "@johnmorrisdotca/dokokana/build";
 *
 * const entry: ReadEntry = (await createReader()).entry("John Smith");
 * console.log(entry.sure); // true
 * ```
 */
export interface ReadEntry extends Entry {
  source: Source;
  /** False for a name a person should look at: more than one reading, or a guess. */
  sure: boolean;
}

/**
 * Looks readings up, one name or a whole list at a time.
 *
 * @example
 * ```ts
 * import { createReader, type Reader } from "@johnmorrisdotca/dokokana/build";
 *
 * const reader: Reader = await createReader();
 * console.log(reader.entries(["田中 雅美"]).entries.length); // 1
 * ```
 */
export interface Reader {
  /** One name. A reading it already has is kept. */
  entry(name: string | Entry): ReadEntry;
  /** A list, and apart from it the names to check by hand. */
  entries(names: readonly (string | Entry)[]): { entries: ReadEntry[]; unsure: ReadEntry[] };
}

const KANA = /^[ぁ-ゖァ-ヶー]+$/;
const JAPANESE = /[぀-ヿ㐀-鿿豈-﫿々]/;
const SPACES = /[\s　]+/;

/**
 * Opens the dictionaries and returns a reader. For a server or a build step, not for a page.
 *
 * @param options Corrections by hand, a second dictionary and how many readings to keep.
 * @returns The reader.
 *
 * @example
 * ```ts
 * import { createReader } from "@johnmorrisdotca/dokokana/build";
 *
 * const reader = await createReader();
 * console.log(reader.entry("田中 雅美").source); // "nanori"
 * ```
 */
export async function createReader(options: ReaderOptions = {}): Promise<Reader> {
  const words = await openModel(model);
  const perPart = options.perPart ?? 3;

  function part(written: string, kind: "family" | "given"): { readings: string[]; source: Source } {
    if (KANA.test(written)) return { readings: [written], source: "kana" };
    const usual = [...readingsOf(written, { kind })].sort((a, b) => b.count - a.count).map((s) => s.hiragana);
    let readings = [...new Set(usual)];
    let source: Source = "nanori";
    if (options.dictionary && readings.length < perPart) {
      const more = options.dictionary(written).filter((d) => (d.kind === "family") === (kind === "family"));
      if (readings.length === 0 && more.length) source = "dictionary";
      readings = [...new Set([...readings, ...more.map((d) => d.hiragana)])];
    }
    if (readings.length === 0) return { readings: [read(words, written)], source: "model" };
    return { readings: readings.slice(0, perPart), source };
  }

  function entry(name: string | Entry): ReadEntry {
    const given = typeof name === "string" ? { text: name } : name;
    const joined = given.text.replace(/[\s　]+/g, "");
    const correction = options.corrections?.[joined];
    if (correction !== undefined) return { ...given, reading: correction, source: "correction", sure: true };
    if (given.reading !== undefined) return { ...given, source: "site", sure: true };
    if (!JAPANESE.test(joined)) return { ...given, source: "none", sure: true };
    if (KANA.test(joined)) return { ...given, reading: given.text, source: "kana", sure: true };
    let parts = given.text.trim().split(SPACES);
    let certain = parts.length === 2;
    if (parts.length === 1) {
      const split = splitName(joined);
      if (split) {
        parts = [split.family, split.given];
        certain = split.confidence === 1;
      }
    }
    if (parts.length !== 2) return { ...given, reading: [[read(words, joined)]], source: "model", sure: false };
    const family = part(parts[0] as string, "family");
    const first = part(parts[1] as string, "given");
    const sources = [family.source, first.source];
    const source = (["model", "dictionary", "nanori", "kana"] as const).find((s) => sources.includes(s)) as Source;
    const sure = certain && source === "nanori" && family.readings.length === 1 && first.readings.length === 1;
    return { ...given, reading: [family.readings, first.readings], source, sure };
  }

  return {
    entry,
    entries(names) {
      const entries = names.map(entry);
      return { entries, unsure: entries.filter((e) => !e.sure) };
    },
  };
}
