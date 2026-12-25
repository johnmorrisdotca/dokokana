/* The build step: look readings up once, and give the page only the names and their readings. */
import { createReader } from "@johnmorrisdotca/dokokana/build";

const reader = await createReader({ corrections: { 羽生結弦: "はにゅう ゆづる" } });
const { entries, unsure } = reader.entries(["羽生 結弦", "田中 雅美", "山口 蛍"]);

for (const entry of entries) console.log(entry.text, entry.source, entry.sure);
console.log("to check:", unsure.map((entry) => entry.text).join(", "));
// 羽生 結弦 correction true
// 田中 雅美 nanori false
// 山口 蛍 nanori false
// to check: 田中 雅美, 山口 蛍
