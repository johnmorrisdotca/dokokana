// Which of many strings hold a piece of text. They are searched as one long string, so the engine's own search skips
// the ones that do not, far sooner than asking each in turn.

export interface Joined {
  all: string;
  starts: Int32Array;
}

export function joined(strings: readonly string[]): Joined {
  const starts = new Int32Array(strings.length + 1);
  for (let i = 0; i < strings.length; i++) starts[i + 1] = (starts[i] as number) + (strings[i] as string).length + 1;
  return { all: strings.join("\n"), starts };
}

/** Calls `found` once, in order, with the place of each string that holds `piece`. */
export function among({ all, starts }: Joined, piece: string, found: (place: number) => void): void {
  let place = 0;
  for (let at = all.indexOf(piece); at >= 0; at = all.indexOf(piece, starts[place] as number)) {
    // The hits come in order, so the place is found by walking on from the last one.
    while ((starts[place + 1] as number) <= at) place++;
    found(place);
    place++;
  }
}
