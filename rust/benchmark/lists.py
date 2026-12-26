"""Feed the Rust benchmark the same seeded lists and keys as the Python benchmark."""

import sys
from pathlib import Path

python = Path(__file__).resolve().parents[2] / "python"
sys.path[:0] = [str(python / "scripts"), str(python / "src")]
from speed import INPUTS, names

sys.stdout.reconfigure(encoding="utf-8", newline="\n")
for word in INPUTS:
    print(word)
print()
for varied in (False, True):
    for item in names(100_000, varied):
        print(item.text, item.reading, sep="\t")
    print()
