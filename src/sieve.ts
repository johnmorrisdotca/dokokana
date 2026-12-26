// Which names cannot be near a query, told from the letters and the pairs of letters they hold, without reading them.
// A letter of the query that a name lacks costs a mistake, and one mistake spoils at most three pairs.

/** For each name, one word of bits for its letters and two for its pairs. */
export type Marks = Int32Array;

const pair = (a: number, b: number) => (a * 31 + b) & 63;

export function mark(count: number, form: (place: number) => string): Marks {
  const marks = new Int32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const hay = form(i);
    let letters = 0;
    let low = 0;
    let high = 0;
    let before = hay.charCodeAt(0);
    for (let at = 1; at < hay.length; at++) {
      const code = hay.charCodeAt(at);
      letters |= 1 << (code & 31);
      const bit = pair(before, code);
      if (bit < 32) low |= 1 << bit;
      else high |= 1 << (bit - 32);
      before = code;
    }
    marks[i * 3] = letters;
    marks[i * 3 + 1] = low;
    marks[i * 3 + 2] = high;
  }
  return marks;
}

/** A test that is true of a name with no form within `most` mistakes of the query. False says nothing. */
export function sieve(marks: Marks, query: string, most: number): (place: number) => boolean {
  const size = Math.min(query.length, 31);
  const letters = new Int32Array(size);
  const pairs = new Int32Array(size);
  let needed = 0;
  let needLow = 0;
  let needHigh = 0;
  for (let i = 0; i < size; i++) {
    letters[i] = 1 << (query.charCodeAt(i) & 31);
    needed |= letters[i] as number;
    if (i > 0) {
      const bit = pair(query.charCodeAt(i - 1), query.charCodeAt(i));
      pairs[i] = bit;
      if (bit < 32) needLow |= 1 << bit;
      else needHigh |= 1 << bit;
    }
  }
  return (place) => {
    const held = marks[place * 3] as number;
    // Count occurrences only when a bit is missing. Collisions can only hide a missing letter or pair.
    if ((held & needed) !== needed) {
      let lacking = 0;
      for (let i = 0; i < size; i++) if (!(held & (letters[i] as number)) && ++lacking > most) return true;
    }
    const low = marks[place * 3 + 1] as number;
    const high = marks[place * 3 + 2] as number;
    if ((low & needLow) === needLow && (high & needHigh) === needHigh) return false;
    let spoiled = 0;
    for (let i = 1; i < size; i++) {
      const bit = pairs[i] as number;
      // A shift counts from the low five bits, so both words are asked the same way.
      if (!((bit < 32 ? low : high) & (1 << bit)) && ++spoiled > most * 3) return true;
    }
    return false;
  };
}
