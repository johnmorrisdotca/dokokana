import { createSearch, type Entry, type Found } from "@johnmorrisdotca/dokokana";

interface Player {
  id: number;
  name: string;
  kana: string;
}

const players: Player[] = [{ id: 7, name: "田中 雅美", kana: "たなか まさみ" }];
const search = createSearch(players, { entry: (player): Entry => ({ text: player.name, reading: player.kana }) });
const found: Found<Player>[] = search("tanaka", { limit: 10 });
console.log(found[0]?.item.id);
