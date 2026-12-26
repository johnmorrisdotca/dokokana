"""Make the Unicode 17 supplement for older interpreters.

Run with Python 3.15 and python3.10 on PATH. Only properties that changed
since Unicode 13 need new data. Compare the resulting forms with Node's
String.normalize("NFKC"), toLowerCase() and Unicode mark properties.
"""

import json
import subprocess
import unicodedata as ud
from pathlib import Path

if ud.unidata_version != "17.0.0":
    raise SystemExit("Use Python with Unicode 17.0.0")

baseline = subprocess.check_output(
    [
        "python3.10",
        "-c",
        """import json, unicodedata as ud
assert ud.unidata_version == "13.0.0"
print(json.dumps({i: [ud.category(c), c.lower()] for i in range(0x110000)
                  if ud.category(c := chr(i)) != "Cn"}))""",
    ]
)
old = json.loads(baseline)
compatibility = {}
composition = {}
combining = {}
marks = []
lower = {}
cased = []
ignored = []
for code in range(0x110000):
    char = chr(code)
    category, previous = old.get(str(code), ("Cn", char))
    if char.lower() != previous:
        lower[char] = char.lower()
    if category == "Cn":
        if ud.category(char).startswith("M"):
            marks.append(char)
        if ud.combining(char):
            combining[char] = ud.combining(char)
        decomposition = ud.decomposition(char)
        if decomposition.startswith("<"):
            compatibility[char] = ud.normalize("NFKD", char)
        elif decomposition:
            pair = "".join(chr(int(n, 16)) for n in decomposition.split())
            if ud.normalize("NFC", pair) == char:
                composition[pair] = char

    # Final sigma looks past case-ignorable characters on each side.
    if ("AΣ" + char).lower()[1] == "σ":
        cased.append(char)
    elif ("A" + char + "Σ").lower()[-1] == "ς":
        ignored.append(char)


def ranges(chars):
    """Consecutive characters as inclusive ranges for a character class."""
    result = []
    start = end = chars[0]
    for char in chars[1:]:
        if ord(char) != ord(end) + 1:
            result.append(start if start == end else start + "-" + end)
            start = char
        end = char
    result.append(start if start == end else start + "-" + end)
    return "".join(result)


data = {
    "compatibility": compatibility,
    "composition": composition,
    "combining": combining,
    "marks": "".join(marks),
    "lower": lower,
    "cased": ranges(cased),
    "ignored": ranges(ignored),
}
path = Path(__file__).parents[1] / "src/dokokana/data/unicode.json"
path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
