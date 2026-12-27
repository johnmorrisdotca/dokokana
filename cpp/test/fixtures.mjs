// Reuse the Rust adapter, including its encoding for lone UTF-16 surrogates.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const adapter = fileURLToPath(new URL("../../rust/tests/fixtures.mjs", import.meta.url));
const data = execFileSync(process.execPath, [adapter], { encoding: "utf8", maxBuffer: 2_000_000 });
assert.ok(!/[\r\n]/.test(data), "A field contains a line break");
const lines = `${data.replaceAll("\0", "\n")}\n`;
assert.ok(Buffer.byteLength(lines) <= 2_000_000);
const file = new URL("cases.txt", import.meta.url);
if (process.argv.includes("--check")) {
  assert.ok(readFileSync(file, "utf8").replaceAll("\r\n", "\n") === lines, "Run node cpp/test/fixtures.mjs");
} else {
  writeFileSync(file, lines);
}
