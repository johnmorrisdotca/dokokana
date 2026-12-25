import type { Entry } from "@johnmorrisdotca/dokokana";
import { DokokanaCombobox } from "@johnmorrisdotca/dokokana/react";

// Keep the list and `entry` outside the component, so the list is prepared once.
const players = [{ id: 7, name: "田中 雅美", kana: "たなか まさみ" }];
const entry = (player: (typeof players)[number]): Entry => ({ text: player.name, reading: player.kana });

export function PlayerSearch({ onPick }: { onPick: (id: number) => void }) {
  return <DokokanaCombobox items={players} entry={entry} label="Player" onSelect={(player) => onPick(player.id)} />;
}
