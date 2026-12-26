// How near a query is to the forms of one entry, which stand between bars in one string. Every form is read once,
// letter by letter, and nothing is cut out of the string: the distance to each beginning of a form falls out on the
// way. The method is Myers' bit vectors (1999) with Hyyrö's step for a swap of two neighbours (2003), anchored at the
// start of each form.

/** A query made ready: for each letter, the places in the query that hold it, as bits. */
export interface Ready {
  size: number;
  places: Int32Array;
}

export function ready(query: string): Ready {
  // One word of bits holds the first 31 UTF-16 units.
  const size = Math.min(query.length, 31);
  let capacity = 128;
  for (let i = 0; i < size; i++) capacity = Math.max(capacity, query.charCodeAt(i) + 1);
  const places = new Int32Array(capacity);
  for (let i = 0; i < size; i++) {
    const code = query.charCodeAt(i);
    places[code] = (places[code] as number) | (1 << i);
  }
  return { size, places };
}

const BAR = 124;

/** Whether any cell of this column is `most` or less. Only those near the diagonal can be. */
function within(up: number, down: number, length: number, size: number, most: number): boolean {
  let cell = length;
  for (let i = 0; i < size && i < length + most; i++) {
    cell += ((up >> i) & 1) - ((down >> i) & 1);
    if (cell <= most) return true;
  }
  return length <= most;
}

/**
 * The score of the nearest form with at most `most` mistakes: twice the mistakes for a whole form, and then 1 more for
 * the start of a longer one of the query's length, or 1.5 for a start one letter shorter or longer. Infinity for none.
 */
export function nearest({ size, places }: Ready, hay: string, most: number): number {
  const top = 1 << (size - 1);
  let best = Number.POSITIVE_INFINITY;
  let at = 1;
  while (at < hay.length) {
    let up = -1;
    let down = 0;
    let same = 0;
    let before = 0;
    let score = size;
    let shorter = size === 1 ? 0 : 99;
    let level = 99;
    let longer = 99;
    let length = 0;
    let code = hay.charCodeAt(at);
    while (code !== BAR && length <= size + most) {
      // Unlike the sieve, the distance needs an exact match of the entire unit.
      const here = places[code] ?? 0;
      const swapped = ((~same & here) << 1) & before;
      same = (((here & up) + up) ^ up) | here | down | swapped;
      let more = down | ~(same | up);
      const less = same & up;
      if (more & top) score++;
      else if (less & top) score--;
      more = (more << 1) | 1;
      down = same & more;
      up = (less << 1) | ~(same | more);
      before = here;
      length++;
      if (length === size - 1) shorter = score;
      else if (length === size) level = score;
      else if (length === size + 1) longer = score;
      // Most forms are nowhere near after a few letters. No later cell of the table can be lower than the lowest of
      // this column, so the rest of such a form need not be read.
      if ((length === most + 2 || length === most + 4) && shorter > most && !within(up, down, length, size, most)) break;
      code = hay.charCodeAt(++at);
    }
    const ended = code === BAR;
    if (ended && length >= size - most && length <= size + most && score <= most) best = Math.min(best, score * 2);
    // A form longer than the query may still be being typed.
    if (length > size) {
      if (level <= most) best = Math.min(best, level * 2 + 1);
      const other = Math.min(shorter, longer);
      if (other <= most) best = Math.min(best, other * 2 + 1.5);
    }
    at = ended ? at + 1 : hay.indexOf("|", at) + 1;
  }
  return best;
}
